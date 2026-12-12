// Import jsonwebtoken to create signed JWT (JSON Web Token) session tokens after registration or login.
const jwt = require('jsonwebtoken');
// Import the User Mongoose model to query and create user records in MongoDB.
const User = require('../models/User');

/**
 * Generates a signed JWT containing the user's MongoDB _id and role.
 * Parameter `user`: the saved Mongoose User document.
 * Return value: a signed JWT string that expires after JWT_EXPIRES_IN (default 7 days).
 * Connected to: backend/middleware/authMiddleware.js, which later verifies this token on protected routes.
 */
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Picks only safe public fields from a User document so the password hash is never sent to the browser.
 * Parameter `user`: Mongoose User document.
 * Return value: plain object containing _id, name, email, and role.
 */
const formatUserSummary = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

/**
 * @desc    Register a new customer account
 * @route   POST /api/auth/register
 * @access  Public (called by frontend RegisterPage via AuthContext.register)
 */
const registerUser = async (req, res, next) => {
  try {
    // Extract form fields sent by the React registration form in the JSON request body.
    const { name, email, password } = req.body;

    // Validate that all three required fields were provided.
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    // Enforce minimum password length before creating the account (matches User schema minlength: 6).
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // Standardize email to lowercase without extra spaces so 'User@Mail.com' and 'user@mail.com' match.
    const normalizedEmail = email.toLowerCase().trim();

    // Query MongoDB to see if an account already uses this email address.
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Create the new user in MongoDB; User.js pre('save') hook hashes `password` automatically.
    // Always force role to 'customer' so public sign-up requests cannot grant themselves 'admin' access.
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'customer',
    });

    // Create an authentication token so the user is logged in immediately after registering.
    const token = generateToken(user);

    // Send HTTP 201 Created with safe user fields and the JWT token for frontend localStorage.
    return res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      data: {
        user: formatUserSummary(user),
        token,
      },
    });
  } catch (error) {
    // Forward unexpected Mongoose validation or database errors to errorMiddleware.js.
    next(error);
  }
};

/**
 * @desc    Authenticate user and return JWT token
 * @route   POST /api/auth/login
 * @access  Public (called by frontend LoginPage via AuthContext.login)
 */
const loginUser = async (req, res, next) => {
  try {
    // Extract login credentials from the JSON request body.
    const { email, password } = req.body;

    // Require both email and password before querying MongoDB.
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    // Normalize email to match how it was saved in MongoDB.
    const normalizedEmail = email.toLowerCase().trim();

    // Query the user and explicitly include `.select('+password')` because User schema hides `password` by default.
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    // Return 401 Unauthorized with a generic message (do not reveal whether the email or password was wrong).
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Verify the entered password against the stored bcrypt hash using the instance method on User.js.
    const isPasswordMatch = await user.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Issue a fresh JWT token for this verified session.
    const token = generateToken(user);

    // Return HTTP 200 OK with public user details and the JWT.
    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        user: formatUserSummary(user),
        token,
      },
    });
  } catch (error) {
    // Forward any unexpected error to the centralized error handler.
    next(error);
  }
};

/**
 * @desc    Get currently logged-in user's profile
 * @route   GET /api/auth/profile
 * @access  Private (requires `protect` middleware; called by AuthContext on startup to verify saved token)
 */
const getUserProfile = async (req, res) => {
  // req.user was already loaded from MongoDB by `protect` middleware in authMiddleware.js.
  return res.status(200).json({
    success: true,
    data: {
      ...formatUserSummary(req.user),
      createdAt: req.user.createdAt,
    },
  });
};

// Export all auth controller handlers for backend/routes/authRoutes.js.
module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
};
