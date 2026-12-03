const mongoose = require('mongoose');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || null;

  // Mongoose duplicate key (e.g., duplicate SKU or rollId)
  if (err && err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyPattern || err.keyValue || {});
    errors = {};
    for (const field of fields) {
      errors[field] = `${field.toUpperCase()} already exists.`;
    }
    message = fields.length
      ? `Duplicate value for ${fields.join(', ')}.`
      : 'Duplicate resource conflict.';
  }

  // Mongoose schema validation error
  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 422;
    errors = {};
    for (const [key, val] of Object.entries(err.errors)) {
      errors[key] = val.message;
    }
    message = 'Database validation failed.';
  }

  // Invalid MongoDB ObjectId cast
  if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (statusCode >= 500 && env.NODE_ENV !== 'test') {
    console.error('[API Error]', err);
  }

  const payload = {
    success: false,
    data: null,
    message,
  };
  if (errors) {
    payload.errors = errors;
  }
  if (env.NODE_ENV === 'development' && statusCode >= 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
