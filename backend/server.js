/*
  Main backend entry point for the EcoBasket Express server.

  | Package / Module | Purpose |
  | express          | Creates the backend server and handles HTTP requests. |
  | cors             | Allows the frontend to communicate with the backend. |
  | dotenv           | Loads environment variables from `.env`. |
  | mongoose         | Checks MongoDB connection status in `/api/health`. |
  | connectDB        | Connects the backend to MongoDB. |
  | notFound         | Handles requests to unavailable routes. |
  | errorHandler     | Handles application errors. |
*/
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables from .env.
dotenv.config();

// Create the Express application.
const app = express();

// Trust the first reverse proxy (used on hosting platforms like Render).
app.set('trust proxy', 1);

// Convert CLIENT_URL into a clean list of allowed frontend origins.
const getAllowedOrigins = () => {
  const raw = process.env.CLIENT_URL || 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
};

// Allow only approved frontend URLs to call this API.
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g., Postman, curl, health checks).
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/+$/, '');
      const allowedOrigins = getAllowedOrigins();

      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
  })
);

// Parse incoming JSON and form-encoded request bodies.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root endpoint to confirm the API server is running.
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'EcoBasket API',
    health: '/api/health',
  });
});

// Health endpoint reporting server and MongoDB connection status.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'EcoBasket API is running smoothly',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Connect feature API routes under their base URL paths.
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Register 404 and error handlers after all routes.
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Validate required secrets, connect to MongoDB, and start the server.
const startServer = async () => {
  if (!process.env.JWT_SECRET?.trim()) {
    console.error('Startup Error: JWT_SECRET environment variable is required.');
    process.exit(1);
  }

  await connectDB();
  app.listen(PORT, () => {
    console.log(`EcoBasket backend server running on port ${PORT}`);
  });
};

// Start listening only when run directly, not when imported by tests.
if (require.main === module) {
  startServer();
}

module.exports = app;
