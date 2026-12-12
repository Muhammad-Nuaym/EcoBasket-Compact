// Import Express and create a Router for order endpoints (mounted at /api/orders in server.js).
const express = require('express');
const router = express.Router();
// Import customer and admin order handlers from orderController.js.
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  updateOrderPaymentStatus,
} = require('../controllers/orderController');
// Import JWT verification (`protect`) and administrator guard (`adminOnly`).
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Require a valid JWT login on all order routes (neither guests nor unauthenticated callers can access orders).
router.use(protect);

// Customer routes: place a new COD order and view the logged-in customer's own order history.
// Note: '/my-orders' is placed before '/:id' so Express does not treat "my-orders" as an order ID.
router.post('/', createOrder);
router.get('/my-orders', getMyOrders);

// Admin-only routes: list all orders, update fulfillment progress, and mark COD cash as Paid.
router.get('/', adminOnly, getAllOrders);
router.patch('/:id/status', adminOnly, updateOrderStatus);
router.patch('/:id/payment-status', adminOnly, updateOrderPaymentStatus);

// Shared customer/admin route: view one order (getOrderById checks that req.user owns the order or is admin).
router.get('/:id', getOrderById);

// Export the router so backend/server.js can mount it under /api/orders.
module.exports = router;
