// Import Express and create a Router for admin dashboard endpoints (mounted at /api/admin in server.js).
const express = require('express');
const router = express.Router();
// Import the dashboard statistics handler from orderController.js.
const { getAdminStats } = require('../controllers/orderController');
// Import JWT and admin-role middlewares.
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Protected GET route returning counts, order-value total, low-stock alerts, and recent orders for admins only.
router.get('/stats', protect, adminOnly, getAdminStats);

// Export the router so backend/server.js can mount it under /api/admin.
module.exports = router;
