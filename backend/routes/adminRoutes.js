/*
  Routes for admin dashboard endpoints (mounted at /api/admin).

  | Package / Module   | Purpose |
  | express            | Creates the modular route handler. |
  | getAdminStats      | Returns dashboard counts, revenue, and recent orders. |
  | protect, adminOnly | Ensures only logged-in admins can access these routes. |
*/
const express = require('express');
const router = express.Router();
const { getAdminStats } = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Get admin dashboard summary metrics.
router.get('/stats', protect, adminOnly, getAdminStats);

module.exports = router;
