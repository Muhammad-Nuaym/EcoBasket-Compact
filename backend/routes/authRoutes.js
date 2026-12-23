/*
  Routes for authentication endpoints (mounted at /api/auth).

  | Package / Module | Purpose |
  | express          | Creates the modular route handler. |
  | authController   | Handles register, login, and profile requests. |
  | protect          | Verifies the JWT token before accessing private routes. |
*/
const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public registration and login endpoints.
router.post('/register', registerUser);
router.post('/login', loginUser);

// Private profile endpoint requiring a valid JWT.
router.get('/profile', protect, getUserProfile);

module.exports = router;
