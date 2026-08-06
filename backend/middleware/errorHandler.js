/**
 * Centralized error handling middleware
 * Always keep this as the last app.use() in server.js
 */
const errorHandler = (err, req, res, next) => {
  // Log error for debugging
  console.error('❌ Error caught by errorHandler:', err);

  // Fallback to 500 if statusCode is not set
  let statusCode = err.statusCode || 500;
  let message = 'Internal server error';
  let errors = undefined;

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token has expired';
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((error) => error.message);
  }

  // Handle duplicate key error (e.g., unique email)
  if (err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate field value already exists';
  }

  // Standardized JSON response
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

module.exports = errorHandler;
