/**
 * Error Handling Middleware
 * 
 * Centralized error handling for the application
 */

class AppError extends Error {
  constructor(message, statusCode, code = null) {
    super(message);
    
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log error for debugging
  console.error('🚨 Error:', {
    message: err.message,
    statusCode: err.statusCode,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip
  });

  // Don't leak error details in production
  const isDevelopment = process.env.NODE_ENV === 'development';

  let error = { ...err };
  error.message = err.message;

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(val => val.message);
    error = new AppError(`Validation Error: ${errors.join('. ')}`, 400);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error = new AppError(`${field} already exists`, 400, 'DUPLICATE_FIELD');
  }

  // Mongoose cast error
  if (err.name === 'CastError') {
    error = new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  }

  // JWT error
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid token', 401, 'INVALID_TOKEN');
  }

  // JWT expired error
  if (err.name === 'TokenExpiredError') {
    error = new AppError('Token expired', 401, 'TOKEN_EXPIRED');
  }

  // Stripe errors
  if (err.type === 'StripeCardError') {
    error = new AppError(err.message, 400, 'CARD_ERROR');
  }

  if (err.type === 'StripeInvalidRequestError') {
    error = new AppError('Invalid payment request', 400, 'PAYMENT_ERROR');
  }

  // Send response
  res.status(error.statusCode).json({
    success: false,
    error: error.message,
    code: error.code,
    ...(isDevelopment && { stack: err.stack })
  });
};

module.exports = {
  AppError,
  asyncHandler,
  globalErrorHandler
};