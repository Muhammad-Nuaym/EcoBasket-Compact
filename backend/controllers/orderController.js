/*
  Handles Cash on Delivery orders, status updates, and admin dashboard statistics.

  | Package / Module | Purpose |
  | crypto           | Generates random codes for readable order IDs. |
  | Order            | Saves and queries customer orders and status enums. |
  | Product          | Checks live prices/stock and reduces inventory after checkout. |
  | User             | Reads and clears the customer's cart after order placement. |
*/
const crypto = require('crypto');
const Order = require('../models/Order');
const { ORDER_STATUSES, PAYMENT_STATUSES } = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// Delivery address fields required to place an order.
const REQUIRED_ADDRESS_FIELDS = [
  'fullName',
  'phone',
  'addressLine',
  'city',
  'state',
  'postalCode',
];

// Generate a readable order ID such as ECO-2026-A3F9B2.
const generateOrderId = () => {
  const year = new Date().getFullYear();
  const randomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ECO-${year}-${randomCode}`;
};

// Create a new Cash on Delivery order (POST /api/orders).
const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod, items: bodyItems } = req.body;

    // Allow only Cash on Delivery (COD) orders.
    if (paymentMethod !== undefined && String(paymentMethod).trim().toUpperCase() !== 'COD') {
      return res.status(400).json({
        success: false,
        message: 'Unsupported payment method. Cash on Delivery (COD) is the only supported payment method.',
      });
    }

    // Ensure all mandatory shipping address fields are filled in.
    const hasMissingAddress =
      !shippingAddress ||
      REQUIRED_ADDRESS_FIELDS.some((field) => !shippingAddress[field]);

    if (hasMissingAddress) {
      return res.status(400).json({
        success: false,
        message: 'Please provide complete delivery address details.',
      });
    }

    // Use the saved database cart first, falling back to request items only if it is empty.
    const user = await User.findById(req.user._id).populate('cart.product');

    let sourceItems = [];
    if (user.cart && user.cart.length > 0) {
      sourceItems = user.cart
        .filter((entry) => entry.product)
        .map((entry) => ({
          productId: entry.product._id,
          quantity: entry.quantity,
        }));
    } else if (Array.isArray(bodyItems) && bodyItems.length > 0) {
      sourceItems = bodyItems.map((entry) => ({
        productId: entry.productId || entry.product,
        quantity: Number(entry.quantity || 1),
      }));
    }

    if (sourceItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Add sustainable products before checking out.',
      });
    }

    // Validate stock and read real prices from the database so client requests cannot alter totals.
    const orderItems = [];
    let subtotal = 0;

    for (const entry of sourceItems) {
      const product = await Product.findById(entry.productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'One of the products in your cart is no longer available.',
        });
      }

      if (!Number.isInteger(entry.quantity) || entry.quantity < 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity for ${product.name}.`,
        });
      }

      if (product.stock < entry.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}.`,
        });
      }

      // Store a snapshot of product details inside the order record.
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: entry.quantity,
      });

      subtotal += product.price * entry.quantity;
    }

    // Apply free shipping for orders of ₹999 or more; otherwise charge ₹49.
    subtotal = Number(subtotal.toFixed(2));
    const shippingCost = subtotal >= 999 ? 0 : 49;
    const totalAmount = Number((subtotal + shippingCost).toFixed(2));

    // Save the order with initial status 'Placed' and payment status 'Pending'.
    const order = await Order.create({
      orderId: generateOrderId(),
      user: req.user._id,
      items: orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        email: (shippingAddress.email || req.user.email || '').trim(),
        phone: shippingAddress.phone.trim(),
        houseNumber: (shippingAddress.houseNumber || '').trim(),
        addressLine: shippingAddress.addressLine.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        postalCode: shippingAddress.postalCode.trim(),
        country: (shippingAddress.country || 'India').trim(),
      },
      paymentMethod: 'COD',
      paymentStatus: 'Pending',
      subtotal,
      shippingCost,
      totalAmount,
      status: 'Placed',
      statusHistory: [
        {
          status: 'Placed',
          updatedAt: new Date(),
          note: 'Order placed with Cash on Delivery (COD). Payment pending collection.',
        },
      ],
    });

    // Reduce product inventory using MongoDB's $inc operator.
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear the customer's cart after the order succeeds.
    user.cart = [];
    await user.save();

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully with Cash on Delivery (COD).',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// Return the logged-in customer's order history, newest first (GET /api/orders/my-orders).
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// Fetch one order by MongoDB _id or readable orderId (GET /api/orders/:id).
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    // Match either a 24-character hex ObjectId or a readable ECO-YYYY-XXXXXX ID.
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);

    const order = isObjectId
      ? await Order.findById(id).populate('user', 'name email')
      : await Order.findOne({ orderId: id }).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Allow only the order owner or an admin to view this order.
    const orderOwnerId = order.user._id ? order.user._id.toString() : order.user.toString();
    if (orderOwnerId !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order.',
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// Return all orders for the admin panel with optional status filtering (GET /api/orders).
const getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'All') {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// Update an order's fulfillment status without changing COD payment status (PATCH /api/orders/:id/status).
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${ORDER_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Update status and append a timeline entry for customer tracking.
    order.status = status;
    order.statusHistory.push({
      status,
      updatedAt: new Date(),
      note: note || `Order status updated to ${status} by admin.`,
    });

    await order.save();

    return res.status(200).json({
      success: true,
      message: `Order ${order.orderId} updated to ${status}.`,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// Update COD cash collection status separately from delivery status (PATCH /api/orders/:id/payment-status).
const updateOrderPaymentStatus = async (req, res, next) => {
  try {
    const { paymentStatus, note } = req.body;

    if (!PAYMENT_STATUSES.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid payment status. Allowed values: ${PAYMENT_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    order.paymentStatus = paymentStatus;
    order.statusHistory.push({
      status: order.status,
      updatedAt: new Date(),
      note: note || `COD payment status updated to ${paymentStatus} by admin.`,
    });

    await order.save();

    return res.status(200).json({
      success: true,
      message: `Payment status for ${order.orderId} updated to ${paymentStatus}.`,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// Gather summary counts, revenue, low-stock items, and recent orders for admins (GET /api/admin/stats).
const getAdminStats = async (req, res, next) => {
  try {
    // Run all independent dashboard queries in parallel for faster response times.
    const [
      totalProducts,
      totalUsers,
      totalOrders,
      lowStockProducts,
      allOrders,
      recentOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      Order.countDocuments(),
      Product.find({ stock: { $lte: 10 } })
        .select('name category stock price')
        .sort({ stock: 1 })
        .limit(8),
      Order.find().select('status totalAmount'),
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    // Count orders per fulfillment stage and sum total order value.
    const statusCounts = {
      Placed: 0,
      Confirmed: 0,
      Processing: 0,
      Shipped: 0,
      Delivered: 0,
    };

    let revenueSum = 0;
    for (const order of allOrders) {
      if (statusCounts[order.status] !== undefined) {
        statusCounts[order.status] += 1;
      }
      revenueSum += order.totalAmount || 0;
    }

    const totalRevenue = Number(revenueSum.toFixed(2));

    return res.status(200).json({
      success: true,
      data: {
        totalProducts,
        totalUsers,
        totalOrders,
        totalRevenue,
        statusCounts,
        lowStockProducts,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  updateOrderPaymentStatus,
  getAdminStats,
};
