/*
  Centralized 404 and error-handling middleware for Express.

  | Function     | Purpose |
  | notFound     | Creates a 404 error when no API route matches. |
  | errorHandler | Converts errors into consistent JSON responses. |
*/

// Forward unmatched URLs to the error handler as a 404 error.
const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Format application and Mongoose errors into clean JSON responses.
const errorHandler = (err, req, res, next) => {
  // Preserve an existing error status code, or default to 500.
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';

  // Handle invalid MongoDB ObjectId values.
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Requested resource was not found';
  }

  // Handle duplicate unique field errors (such as duplicate email or orderId).
  if (err.code === 11000) {
    statusCode = 400;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `An account or record with that ${duplicateField} already exists`;
  }

  // Combine Mongoose schema validation messages into one readable string.
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join('. ');
  }

  // Hide stack traces in production for security.
  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

module.exports = { notFound, errorHandler };
