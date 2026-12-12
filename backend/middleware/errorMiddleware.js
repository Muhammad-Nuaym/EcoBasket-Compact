/**
 * 404 Not-Found middleware (`notFound`):
 * Runs in backend/server.js only when no mounted route matched the incoming URL.
 * Sets status 404, creates an Error describing the missing route, and forwards it to `errorHandler`.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  res.status(404);
  // Passing an argument to next() tells Express to skip normal handlers and jump to errorHandler.
  next(error);
};

/**
 * Centralized Express error handler (`errorHandler`):
 * Express recognizes error-handling middleware by its 4 parameters: `(err, req, res, next)`.
 * Whenever a controller calls `next(error)` or `notFound` forwards a 404, execution lands here
 * so Mongoose errors and unexpected failures always return clean, consistent JSON.
 */
const errorHandler = (err, req, res, next) => {
  // Keep an already-set error status code (like 404), or default to 500 Internal Server Error if status is still 200.
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';

  // Handle malformed MongoDB ObjectIds (for example, GET /api/products/invalid-id).
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Requested resource was not found';
  }

  // Handle MongoDB duplicate unique key error (error code 11000, such as duplicate email or orderId).
  if (err.code === 11000) {
    statusCode = 400;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `An account or record with that ${duplicateField} already exists`;
  }

  // Handle Mongoose schema validation errors (combine all field messages into one readable string).
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join('. ');
  }

  // Send standardized JSON error response; hide stack traces in production for security.
  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

// Export both middlewares to be mounted at the end of backend/server.js.
module.exports = { notFound, errorHandler };
