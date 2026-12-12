// Import Express, a Node.js web framework used to build REST API routes and handle HTTP requests.
const express = require('express');
// Import CORS (Cross-Origin Resource Sharing) so the browser allows our React frontend to call this backend API.
const cors = require('cors');
// Import dotenv to read configuration values (like MONGO_URI and JWT_SECRET) from the backend/.env file.
const dotenv = require('dotenv');
// Import Mongoose, an ODM (Object Data Modeling) library for MongoDB; used here to check connection state in /api/health.
const mongoose = require('mongoose');
// Import our custom database connection function from backend/config/db.js.
const connectDB = require('./config/db');
// Import custom error-handling middleware from backend/middleware/errorMiddleware.js.
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load key-value pairs from .env into process.env (platform variables on Render take priority if already set).
dotenv.config();

// Create the main Express application object that receives requests and sends responses.
const app = express();

// Tell Express to trust the first proxy (needed on hosting platforms like Render so client IP/protocol headers stay accurate).
app.set('trust proxy', 1);

/**
 * Reads the CLIENT_URL environment variable and converts it into a clean array of allowed frontend URLs.
 * Return value: an array of origin strings without trailing slashes (for example, ['http://localhost:5173']).
 */
const getAllowedOrigins = () => {
  // Use CLIENT_URL from .env if present, or fall back to Vite's local development URL.
  const raw = process.env.CLIENT_URL || 'http://localhost:5173';
  return raw
    // Split comma-separated URLs so both production and preview Vercel URLs can be listed together.
    .split(',')
    // Remove extra spaces and any trailing '/' characters so origin matching is exact.
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    // Drop empty entries in case there is an extra comma.
    .filter(Boolean);
};

// Register CORS middleware so only approved frontend websites can read responses from this API.
app.use(
  cors({
    // Express/CORS calls this function on each request with the browser's Origin header.
    origin: (origin, callback) => {
      // Allow requests with no Origin header (for example, server health checks, Postman, or curl).
      if (!origin) {
        return callback(null, true);
      }

      // Remove any trailing slash from the incoming origin before comparing.
      const normalizedOrigin = origin.replace(/\/+$/, '');
      // Load the allowed origins list from environment settings.
      const allowedOrigins = getAllowedOrigins();

      // Allow the request if its origin matches one of our configured frontend URLs.
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      // Reject unapproved browser origins without crashing the server.
      return callback(null, false);
    },
    // Allow cookies or Authorization headers to be sent in cross-origin requests.
    credentials: true,
  })
);
// Parse incoming JSON request bodies (for example, login credentials or order data) into req.body.
app.use(express.json());
// Parse URL-encoded form submissions into req.body; extended: true allows nested objects.
app.use(express.urlencoded({ extended: true }));

// Root GET endpoint: confirms the API server is reachable when visiting the base backend URL.
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'EcoBasket API',
    health: '/api/health',
  });
});

// Health-check GET endpoint: reports whether Express is running and whether MongoDB is currently connected (readyState === 1).
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'EcoBasket API is running smoothly',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Mount each feature's router file under its URL prefix.
// Each router connects specific paths (like /login or /:id) to controller functions.
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/newsletter', require('./routes/newsletterRoutes'));

// Register 404 and centralized error middleware AFTER all routes so unmatched URLs and thrown errors are caught cleanly.
app.use(notFound);
app.use(errorHandler);

// Read the port from environment variables (Render sets PORT automatically) or default to 5000 locally.
const PORT = process.env.PORT || 5000;

/**
 * Validates required secrets, connects to MongoDB, and starts listening for HTTP requests.
 * Runs asynchronously because connecting to MongoDB takes network time.
 */
const startServer = async () => {
  // Stop startup immediately if JWT_SECRET is missing, because login tokens cannot be signed safely without it.
  if (!process.env.JWT_SECRET?.trim()) {
    console.error('Startup Error: JWT_SECRET environment variable is required.');
    process.exit(1);
  }

  // Wait for MongoDB to connect before accepting API requests.
  await connectDB();
  // Start the HTTP server on the chosen port.
  app.listen(PORT, () => {
    console.log(`EcoBasket backend server running on port ${PORT}`);
  });
};

// Only start listening when this file is executed directly (`node server.js` or `nodemon server.js`).
// Automated tests in backend/tests/deployment.test.js import `app` without starting a fixed port.
if (require.main === module) {
  startServer();
}

// Export the configured Express app so test files can import and test it directly.
module.exports = app;
