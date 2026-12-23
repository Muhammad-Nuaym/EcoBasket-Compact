/*
  Authentication and admin role-check middleware.

  | Package / Module | Purpose |
  | jsonwebtoken     | Verifies signed JWT tokens from incoming requests. |
  | User             | Loads the authenticated user record from MongoDB. |
*/
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify the Bearer JWT token and attach the logged-in user to req.user.
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Stop if the Authorization header is missing or malformed.
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Missing authentication token.',
      });
    }

    // Extract the token after "Bearer " and verify it with JWT_SECRET.
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch the user without the password hash.
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. User account no longer exists.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Invalid or expired token.',
    });
  }
};

// Allow access only when the logged-in user has the admin role.
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Access denied. Admin privileges are required.',
  });
};

module.exports = { protect, adminOnly };
