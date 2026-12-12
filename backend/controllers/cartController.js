// Import the User model (each signed-in user's cart is stored inside User.cart).
const User = require('../models/User');
// Import the Product model to check live stock and existence before updating the cart.
const Product = require('../models/Product');

/**
 * Loads the user's cart from MongoDB, replaces each Product ID with live product details,
 * cleans up references to deleted products, and calculates line totals and overall subtotal.
 * Parameter `userId`: MongoDB _id of the authenticated user.
 * Return value: { items, subtotal, itemCount } matching what frontend CartContext expects.
 */
const formatCartResponse = async (userId) => {
  // `.populate()` replaces each `cart.product` ObjectId with the selected fields from the Product collection.
  const user = await User.findById(userId).populate({
    path: 'cart.product',
    select: 'name price image category stock ecoBadge ecoScore material',
  });

  // Return an empty cart structure if the user record cannot be found.
  if (!user) return { items: [], subtotal: 0, itemCount: 0 };

  // If an admin deleted a product that was in this user's cart, `.populate()` sets `item.product` to null.
  // Filter those stale entries out and save the cleaned cart back to MongoDB.
  const validItems = user.cart.filter((item) => item.product !== null);
  if (validItems.length !== user.cart.length) {
    user.cart = validItems.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
    }));
    await user.save();
  }

  // Accumulators for the total cart cost (in INR) and total number of units.
  let subtotal = 0;
  let itemCount = 0;

  // Loop through every valid cart item to compute its line total (`price * quantity`) and update totals.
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

/**
 * @desc    Get current user's shopping cart
 * @route   GET /api/cart
 * @access  Private (called by CartContext.loadCart after login)
 */
const getCart = async (req, res, next) => {
  try {
    // Build the populated cart response for the user identified by `protect` middleware.
    const cartData = await formatCartResponse(req.user._id);
    return res.status(200).json({
      success: true,
      data: cartData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a product to cart (or increment quantity if already present)
 * @route   POST /api/cart
 * @access  Private (called by CartContext.addToCart when logged in)
 */
const addToCart = async (req, res, next) => {
  try {
    // Read productId and quantity (defaulting to 1) from the request body.
    const { productId, quantity = 1 } = req.body;
    // Convert quantity to a Number so string inputs like "2" are handled properly.
    const qty = Number(quantity);

    // Reject missing product IDs or invalid quantities less than 1.
    if (!productId || Number.isNaN(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: 'Valid productId and quantity (>= 1) are required.',
      });
    }

    // Look up the product in MongoDB to verify it exists and check available stock.
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    // Prevent adding products that currently have 0 units in stock.
    if (product.stock < 1) {
      return res.status(400).json({
        success: false,
        message: 'This product is currently out of stock.',
      });
    }

    // Load the user's document so we can inspect and update their `cart` array.
    const user = await User.findById(req.user._id);
    // Find whether this product is already in the user's cart (`toString()` compares ObjectId vs string).
    const existingIndex = user.cart.findIndex(
      (item) => item.product.toString() === productId
    );

    // Compute the resulting quantity whether incrementing an existing entry or adding a new one.
    const nextQuantity =
      existingIndex > -1 ? user.cart[existingIndex].quantity + qty : qty;

    // Stop if the combined quantity exceeds available inventory in MongoDB.
    if (nextQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} unit(s) available in stock.`,
      });
    }

    // Update existing cart entry or push a new { product, quantity } item.
    if (existingIndex > -1) {
      user.cart[existingIndex].quantity = nextQuantity;
    } else {
      user.cart.push({ product: productId, quantity: qty });
    }

    // Save the updated User document and return the freshly populated cart totals.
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

/**
 * @desc    Update quantity of a specific product in cart
 * @route   PUT /api/cart/:productId
 * @access  Private (called by CartPage quantity +/- buttons)
 */
const updateCartItem = async (req, res, next) => {
  try {
    // Read the target product ID from the URL path and the desired quantity from req.body.
    const { productId } = req.params;
    const { quantity } = req.body;
    const qty = Number(quantity);

    // Allow 0 (which removes the item) or positive numbers, but reject negative or non-numeric values.
    if (Number.isNaN(qty) || qty < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be 0 or greater.',
      });
    }

    // Load the user and locate the product inside their saved cart array.
    const user = await User.findById(req.user._id);
    const itemIndex = user.cart.findIndex(
      (item) => item.product.toString() === productId
    );

    // Return 404 if the user tries to update a product not in their cart.
    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart.',
      });
    }

    // If quantity is 0, remove the item; otherwise verify live stock before setting the new quantity.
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

    // Save changes and return updated cart totals.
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

/**
 * @desc    Remove a single product from cart
 * @route   DELETE /api/cart/:productId
 * @access  Private (called by CartPage "Remove" button)
 */
const removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);

    // Keep every cart item except the one matching `productId`.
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

/**
 * @desc    Clear entire shopping cart
 * @route   DELETE /api/cart
 * @access  Private (called by CartPage "Clear Cart" button)
 */
const clearCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    // Reset the cart array to empty and save to MongoDB.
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

// Export all cart handlers for backend/routes/cartRoutes.js.
module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};
