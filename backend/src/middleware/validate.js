import { errorResponse } from '../utils/response.js';

/**
 * Validates request body, query, or params against a Zod schema.
 */
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req[source]);
      req[source] = parsed;
      next();
    } catch (err) {
      if (err.issues && Array.isArray(err.issues)) {
        const errorMessages = err.issues.map(i => `${i.path.join('.')}: ${i.message}`);
        return errorResponse(res, 'Request validation failed', 400, errorMessages);
      }
      return errorResponse(res, 'Invalid request parameters', 400);
    }
  };
}
