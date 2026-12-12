// Import Express and create a Router for shopping cart endpoints (mounted at /api/cart in server.js).
const express = require('express');
const router = express.Router();
// Import cart CRUD handlers from cartController.js.
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require('../controllers/cartController');
// Import JWT authentication middleware.
const { protect } = require('../middleware/authMiddleware');

// Apply `protect` to EVERY route in this file so only signed-in users can read or modify a database cart.
// (Guest carts are handled entirely in browser localStorage by frontend CartContext.jsx.)
router.use(protect);

// Fetch the signed-in user's cart with populated products and totals.
router.get('/', getCart);
// Add a product (or increase quantity) in the cart.
router.post('/', addToCart);
// Set a specific product's quantity (0 removes it).
router.put('/:productId', updateCartItem);
// Remove one product from the cart.
router.delete('/:productId', removeFromCart);
// Remove all items from the cart.
router.delete('/', clearCart);

// Export the router so backend/server.js can mount it under /api/cart.
module.exports = router;
