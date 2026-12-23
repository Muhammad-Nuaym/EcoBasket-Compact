/*
  Handles user registration, login, and profile retrieval.

  | Package / Module | Purpose |
  | jsonwebtoken     | Creates signed JWT tokens for logged-in users. |
  | User             | Queries and creates user accounts in MongoDB. |
*/
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Create a signed JWT containing the user's ID and role.
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Return only safe user fields so password hashes are never exposed.
const formatUserSummary = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// Send a standard authentication response with the user summary and JWT token.
const sendAuthResponse = (res, statusCode, message, user) => {
  const token = generateToken(user);
  return res.status(statusCode).json({
    success: true,
    message,
    data: {
      user: formatUserSummary(user),
      token,
    },
  });
};

// Register a new customer account (POST /api/auth/register).
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.',
      });
    }

    // Standardize email so duplicates are caught regardless of letter casing.
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Always assign the customer role on public registration; password hashes via pre-save hook.
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'customer',
    });

    return sendAuthResponse(res, 201, 'Account registered successfully.', user);
  } catch (error) {
    next(error);
  }
};

// Verify login credentials and return a JWT token (POST /api/auth/login).
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Explicitly select password because the User schema hides it by default.
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Compare the entered password with the stored bcrypt hash.
    const isPasswordMatch = await user.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    return sendAuthResponse(res, 200, 'Logged in successfully.', user);
  } catch (error) {
    next(error);
  }
};

// Return the currently logged-in user's profile (GET /api/auth/profile).
const getUserProfile = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      ...formatUserSummary(req.user),
      createdAt: req.user.createdAt,
    },
  });
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
};
