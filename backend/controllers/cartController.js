/*
  Handles persistent shopping cart operations for logged-in users.

  | Package / Module | Purpose |
  | User             | Stores and updates each signed-in user's saved cart array. |
  | Product          | Checks product existence and available stock before updating. |
*/
const User = require('../models/User');
const Product = require('../models/Product');

// Load the user's cart with product details, remove deleted products, and compute totals.
const formatCartResponse = async (userId) => {
  const user = await User.findById(userId).populate({
    path: 'cart.product',
    select: 'name price image category stock ecoBadge ecoScore material',
  });

  if (!user) return { items: [], subtotal: 0, itemCount: 0 };

  // Remove cart entries whose referenced product was deleted by an admin.
  const validItems = user.cart.filter((item) => item.product !== null);
  if (validItems.length !== user.cart.length) {
    user.cart = validItems.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
    }));
    await user.save();
  }

  let subtotal = 0;
  let itemCount = 0;

  // Calculate each item's line total and overall cart totals.
  const items = validItems.map((item) => {
    const lineTotal = Number((item.product.price * item.quantity).toFixed(2));
    subtotal += lineTotal;
    itemCount += item.quantity;

    return {
      product: item.product,
      quantity: item.quantity,
      lineTotal,
    };
  });

  return {
    items,
    subtotal: Number(subtotal.toFixed(2)),
    itemCount,
  };
};

// Return the logged-in user's shopping cart (GET /api/cart).
const getCart = async (req, res, next) => {
  try {
    const cartData = await formatCartResponse(req.user._id);
    return res.status(200).json({
      success: true,
      data: cartData,
    });
  } catch (error) {
    next(error);
  }
};

// Add a product to the cart or increase its quantity (POST /api/cart).
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = Number(quantity);

    if (!productId || Number.isNaN(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: 'Valid productId and quantity (>= 1) are required.',
      });
    }

    // Verify the product exists and is in stock.
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    if (product.stock < 1) {
      return res.status(400).json({
        success: false,
        message: 'This product is currently out of stock.',
      });
    }

    const user = await User.findById(req.user._id);
    const existingIndex = user.cart.findIndex(
      (item) => item.product.toString() === productId
    );

    // Ensure the combined quantity does not exceed available stock.
    const nextQuantity =
      existingIndex > -1 ? user.cart[existingIndex].quantity + qty : qty;

    if (nextQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) available in stock.`,
      });
    }

    // Update the existing entry or append a new cart item.
    if (existingIndex > -1) {
      user.cart[existingIndex].quantity = nextQuantity;
    } else {
      user.cart.push({ product: productId, quantity: qty });
    }

    await user.save();
    const cartData = await formatCartResponse(req.user._id);

    return res.status(200).json({
      success: true,
      message: `${product.name} added to cart.`,
      data: cartData,
    });
  } catch (error) {
    next(error);
  }
};

// Update the quantity of a cart item, or remove it if quantity is 0 (PUT /api/cart/:productId).
const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    const qty = Number(quantity);

    if (Number.isNaN(qty) || qty < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be 0 or greater.',
      });
    }

    const user = await User.findById(req.user._id);
    const itemIndex = user.cart.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart.',
      });
    }

    // Remove the item when quantity is 0; otherwise check stock first.
    if (qty === 0) {
      user.cart.splice(itemIndex, 1);
    } else {
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product no longer exists.',
        });
      }
      if (qty > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} unit(s) available in stock.`,
        });
      }
      user.cart[itemIndex].quantity = qty;
    }

    await user.save();
    const cartData = await formatCartResponse(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Cart updated.',
      data: cartData,
    });
  } catch (error) {
    next(error);
  }
};

// Remove a single product from the cart (DELETE /api/cart/:productId).
const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);

    user.cart = user.cart.filter(
      (item) => item.product.toString() !== productId
    );

    await user.save();
    const cartData = await formatCartResponse(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Item removed from cart.',
      data: cartData,
    });
  } catch (error) {
    next(error);
  }
};

// Empty the entire shopping cart (DELETE /api/cart).
const clearCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = [];
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Cart cleared.',
      data: { items: [], subtotal: 0, itemCount: 0 },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
