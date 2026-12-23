/*
  Routes for order endpoints (mounted at /api/orders).

  | Package / Module   | Purpose |
  | express            | Creates the modular route handler. |
  | orderController    | Handles order creation, tracking, and admin updates. |
  | protect, adminOnly | Verifies login and restricts management routes to admins. |
*/
const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  updateOrderPaymentStatus,
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Require login for all order routes.
router.use(protect);

// Customer endpoints; keep /my-orders before /:id so it is not treated as an ID.
router.post('/', createOrder);
router.get('/my-orders', getMyOrders);

// Admin-only endpoints for managing all orders and COD payment status.
router.get('/', adminOnly, getAllOrders);
router.patch('/:id/status', adminOnly, updateOrderStatus);
router.patch('/:id/payment-status', adminOnly, updateOrderPaymentStatus);

// Shared endpoint for the order owner or an admin to view one order.
router.get('/:id', getOrderById);

module.exports = router;
