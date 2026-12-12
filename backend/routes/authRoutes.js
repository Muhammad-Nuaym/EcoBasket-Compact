// Import Express and create a modular Router instance for authentication endpoints (mounted at /api/auth in server.js).
const express = require('express');
const router = express.Router();
// Import controller functions that handle registration, login, and profile retrieval.
const {
  registerUser,
  loginUser,
  getUserProfile,
} = require('../controllers/authController');
// Import `protect` middleware to verify JWTs on private routes.
const { protect } = require('../middleware/authMiddleware');

// Public POST route to create a new customer account (no token required).
router.post('/register', registerUser);
// Public POST route to verify credentials and issue a JWT token.
router.post('/login', loginUser);
// Protected GET route: runs `protect` first to verify the JWT and attach req.user before running getUserProfile.
router.get('/profile', protect, getUserProfile);

// Export the router so backend/server.js can mount it under /api/auth.
module.exports = router;
