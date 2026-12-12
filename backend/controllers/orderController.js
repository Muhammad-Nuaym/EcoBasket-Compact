// Import Node's built-in crypto module to generate random hex codes for human-readable order IDs.
const crypto = require('crypto');
// Import Order model and allowed status/payment enums defined in backend/models/Order.js.
const Order = require('../models/Order');
const { ORDER_STATUSES, PAYMENT_STATUSES } = require('../models/Order');
// Import Product model to check live stock, read authoritative prices, and decrement stock on checkout.
const Product = require('../models/Product');
// Import User model to load and clear the customer's saved shopping cart after order placement.
const User = require('../models/User');

// List of mandatory shipping address keys checked before an order can be placed.
const REQUIRED_ADDRESS_FIELDS = [
  'fullName',
  'phone',
  'addressLine',
  'city',
  'state',
  'postalCode',
];

/**
 * Generates a unique, human-readable order ID like ECO-2026-A3F9B2
 * using the current year and 3 random bytes (6 uppercase hex characters).
 */
const generateOrderId = () => {
  const year = new Date().getFullYear();
  const randomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ECO-${year}-${randomCode}`;
};

/**
 * @desc    Place a new Cash on Delivery (COD) order
 * @route   POST /api/orders
 * @access  Private (called by CheckoutPage.jsx when the user clicks "Place Order")
 */
const createOrder = async (req, res, next) => {
  try {
    // Extract delivery address, payment method, and optional fallback items from the request body.
    const { shippingAddress, paymentMethod, items: bodyItems } = req.body;

    // Enforce Cash on Delivery (COD) as the only accepted payment method on the backend as well as the UI.
    if (paymentMethod !== undefined && String(paymentMethod).trim().toUpperCase() !== 'COD') {
      return res.status(400).json({
        success: false,
        message: 'Unsupported payment method. Cash on Delivery (COD) is the only supported payment method.',
      });
    }

    // Check that shippingAddress exists and every required address field has a non-empty value.
    const hasMissingAddress =
      !shippingAddress ||
      REQUIRED_ADDRESS_FIELDS.some((field) => !shippingAddress[field]);

    if (hasMissingAddress) {
      return res.status(400).json({
        success: false,
        message: 'Please provide complete delivery address details.',
      });
    }

    // Load the logged-in user's saved cart from MongoDB (populated with product refs).
    const user = await User.findById(req.user._id).populate('cart.product');

    // Prefer the database cart; fall back to request body items only if the DB cart is empty (useful for API clients/tests).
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

    // Reject checkout if there are no items to order.
    if (sourceItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Add sustainable products before checking out.',
      });
    }

    // Build order line-item snapshots from live MongoDB product records.
    // Checking stock and reading prices on the server ensures tampered browser requests cannot alter prices.
    const orderItems = [];
    let subtotal = 0;

    // Loop sequentially through each requested item to verify existence, integer quantity, and available stock.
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

      // Save a snapshot of product name, image, and price so future product edits never alter past orders.
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: entry.quantity,
      });

      subtotal += product.price * entry.quantity;
    }

    // Round subtotal to 2 decimal places and apply EcoBasket's shipping rule: free at ₹999+, otherwise ₹49.
    subtotal = Number(subtotal.toFixed(2));
    const shippingCost = subtotal >= 999 ? 0 : 49;
    const totalAmount = Number((subtotal + shippingCost).toFixed(2));

    // Create the Order document in MongoDB with initial fulfillment status 'Placed' and COD paymentStatus 'Pending'.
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

    // Reduce product stock using MongoDB's atomic $inc operator only after the order is saved.
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // Empty the customer's saved database cart now that the order has been placed.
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

/**
 * @desc    Get logged-in customer's previous orders (newest first)
 * @route   GET /api/orders/my-orders
 * @access  Private (used by OrdersPage.jsx)
 */
const getMyOrders = async (req, res, next) => {
  try {
    // Query only orders belonging to req.user._id and sort descending by creation date.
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

/**
 * @desc    Get single order details by Mongo _id or human-readable orderId (e.g., ECO-2026-104A2B)
 * @route   GET /api/orders/:id
 * @access  Private (Owner or Admin; used by OrderDetailPage.jsx)
 */
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    // Check whether the URL parameter looks like a 24-character hex MongoDB ObjectId.
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);

    // Search by _id if it is an ObjectId, otherwise search by the readable orderId field.
    const order = isObjectId
      ? await Order.findById(id).populate('user', 'name email')
      : await Order.findOne({ orderId: id }).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    // Authorization check: only the customer who placed the order or an admin may view its details.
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

/**
 * @desc    Get all customer orders across the store with optional status filter
 * @route   GET /api/orders
 * @access  Private/Admin (used by AdminDashboardPage.jsx Orders tab)
 */
const getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    // Apply status filter only when a specific status (not 'All') is selected.
    if (status && status !== 'All') {
      filter.status = status;
    }

    // Load matching orders with customer name/email populated, newest first.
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

/**
 * @desc    Update order fulfillment status (Admin only)
 *          Does not automatically mark COD payment as Paid.
 * @route   PATCH /api/orders/:id/status
 * @access  Private/Admin (used by AdminDashboardPage.jsx)
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;

    // Validate against the 5 allowed fulfillment statuses from Order.js.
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

    // Update order fulfillment status only; COD cash collection is tracked separately
    // via `updateOrderPaymentStatus` so marking an order Delivered does not assume cash was collected.
    order.status = status;
    // Append an entry to statusHistory so customers see a full timeline on OrderDetailPage.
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

/**
 * @desc    Update COD payment status after cash collection (Admin only)
 * @route   PATCH /api/orders/:id/payment-status
 * @access  Private/Admin (used by AdminDashboardPage.jsx "Mark Cash Collected" button/dropdown)
 */
const updateOrderPaymentStatus = async (req, res, next) => {
  try {
    const { paymentStatus, note } = req.body;

    // Allow only 'Pending' or 'Paid'.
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

    // Update paymentStatus and record the event in statusHistory.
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

/**
 * @desc    Get admin dashboard summary metrics, low-stock items, status counts, and recent orders
 * @route   GET /api/admin/stats
 * @access  Private/Admin (mounted in adminRoutes.js; called by AdminDashboardPage.jsx)
 */
const getAdminStats = async (req, res, next) => {
  try {
    // Run all 7 independent database operations in parallel using Promise.all()
    // instead of awaiting them one after another, keeping dashboard load time fast.
    const [
      totalProducts,
      totalUsers,
      totalOrders,
      lowStockProducts,
      orderStatusAgg,
      revenueAgg,
      recentOrders,
    ] = await Promise.all([
      // Total count of products in the catalogue.
      Product.countDocuments(),
      // Total count of registered user accounts.
      User.countDocuments(),
      // Total count of orders placed.
      Order.countDocuments(),
      // Up to 8 products whose stock is 10 or less, sorted lowest stock first.
      Product.find({ stock: { $lte: 10 } })
        .select('name category stock price')
        .sort({ stock: 1 })
        .limit(8),
      // Group orders by status to count how many orders are in each stage.
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      // Sum totalAmount across all orders in MongoDB.
      Order.aggregate([
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
      // Load the 5 most recent orders with customer names for the dashboard snapshot table.
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    // Initialize every order status to 0 so the UI always displays all 5 stages even if a count is zero.
    const statusCounts = {
      Placed: 0,
      Confirmed: 0,
      Processing: 0,
      Shipped: 0,
      Delivered: 0,
    };

    // Fill in counts returned by the MongoDB aggregation pipeline.
    orderStatusAgg.forEach((entry) => {
      if (statusCounts[entry._id] !== undefined) {
        statusCounts[entry._id] = entry.count;
      }
    });

    // Extract summed order value (or 0 when there are no orders yet).
    const totalRevenue =
      revenueAgg.length > 0 ? Number(revenueAgg[0].totalRevenue.toFixed(2)) : 0;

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

// Export order and admin stat handlers for orderRoutes.js and adminRoutes.js.
module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  updateOrderPaymentStatus,
  getAdminStats,
};
