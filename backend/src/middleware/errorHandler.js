import { errorResponse } from '../utils/response.js';
import { ENV } from '../config/env.js';

/**
 * Centralized express error handling middleware.
 */
export function errorHandler(err, req, res, next) {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return errorResponse(res, 'Database validation error', 400, messages);
  }

  // Duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return errorResponse(res, `Duplicate record found for ${field}`, 409);
  }

  // CastError (invalid ObjectId or format)
  if (err.name === 'CastError') {
    return errorResponse(res, `Invalid ID format for ${err.path}`, 400);
  }

  // Zod validation error
  if (err.issues && Array.isArray(err.issues)) {
    const messages = err.issues.map(i => `${i.path.join('.')}: ${i.message}`);
    return errorResponse(res, 'Validation error', 400, messages);
  }

  let statusCode = err.status || err.statusCode;
  const message = err.message || 'Internal server error';

  if (!statusCode) {
    const lower = message.toLowerCase();
    if (lower.includes('already exists') || lower.includes('already submitted') || lower.includes('duplicate')) {
      statusCode = 409;
    } else if (lower.includes('not found')) {
      statusCode = 404;
    } else if (lower.includes('invalid credentials') || lower.includes('invalid email or password') || lower.includes('unauthorized') || lower.includes('authentication required')) {
      statusCode = 401;
    } else if (lower.includes('forbidden') || lower.includes('not allowed') || lower.includes('access denied')) {
      statusCode = 403;
    } else if (lower.includes('deadline') || lower.includes('cutoff') || lower.includes('backlog') || lower.includes('required') || lower.includes('must')) {
      statusCode = 400;
    } else {
      statusCode = 500;
    }
  }

  return errorResponse(
    res,
    message,
    statusCode,
    ENV.NODE_ENV === 'development' ? err.stack : null
  );
}
