/*
  Routes for shopping cart endpoints (mounted at /api/cart).

  | Package / Module | Purpose |
  | express          | Creates the modular route handler. |
  | cartController   | Handles reading, adding, updating, and clearing cart items. |
  | protect          | Ensures only signed-in users can modify database carts. |
*/
const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

// Protect every cart route; guest carts are stored in browser localStorage instead.
router.use(protect);

// Cart CRUD endpoints for the signed-in user.
router.get('/', getCart);
router.post('/', addToCart);
router.put('/:productId', updateCartItem);
router.delete('/:productId', removeFromCart);
router.delete('/', clearCart);

module.exports = router;
