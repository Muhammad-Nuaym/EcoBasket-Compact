// Import jsonwebtoken to verify signed JWT authentication tokens sent by the React frontend.
const jwt = require('jsonwebtoken');
// Import the User model to look up the authenticated user in MongoDB by their token ID.
const User = require('../models/User');

/**
 * Authentication middleware (`protect`):
 * Runs before protected route controllers to confirm the caller is signed in.
 * 1. Reads the JWT from the `Authorization: Bearer <token>` HTTP header.
 * 2. Verifies the token signature using process.env.JWT_SECRET.
 * 3. Loads the matching user from MongoDB (without password) and attaches it to `req.user`.
 * 4. Calls `next()` to pass control to the route handler, or returns 401 Unauthorized on failure.
 */
const protect = async (req, res, next) => {
  try {
    // Read the Authorization header sent by Axios (attached by frontend/src/services/api.js).
    const authHeader = req.headers.authorization;

    // Reject the request if no Bearer token header is present.
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Missing authentication token.',
      });
    }

    // Split "Bearer <token>" on the space character to extract only the JWT string.
    const token = authHeader.split(' ')[1];
    // Verify the token signature and expiration; throws an error if tampered with or expired.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch the user account from MongoDB using the ID encoded inside the JWT payload, excluding password.
    const user = await User.findById(decoded.id).select('-password');
    // Reject if the user account was deleted after the token was issued.
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. User account no longer exists.',
      });
    }

    // Store the authenticated user on req.user so downstream controllers know who made the request.
    req.user = user;
    // Continue to the next middleware or route controller.
    next();
  } catch (error) {
    // Return 401 Unauthorized if jwt.verify() fails (invalid signature, malformed token, or expired).
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Invalid or expired token.',
    });
  }
};

/**
 * Authorization middleware (`adminOnly`):
 * Restricts route access to users whose role is 'admin'.
 * Must be placed AFTER `protect` in the route definition because it relies on `req.user`.
 */
const adminOnly = (req, res, next) => {
  // Allow the request to continue only if req.user exists and has admin privileges.
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  // Return 403 Forbidden (authenticated, but lacking admin permission) for regular customers.
  return res.status(403).json({
    success: false,
    message: 'Access denied. Admin privileges are required.',
  });
};

// Export both middlewares for use across backend/routes/*.js.
module.exports = { protect, adminOnly };
