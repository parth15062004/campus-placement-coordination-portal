import { TokenService } from '../services/token.service.js';
import { User } from '../models/User.js';
import { errorResponse } from '../utils/response.js';

/**
 * Authentication middleware verifying Bearer access token and active user status.
 */
export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'Authentication required. No bearer token provided.', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = TokenService.verifyAccessToken(token);

    if (!decoded || !decoded.sub) {
      return errorResponse(res, 'Invalid or expired access token.', 401);
    }

    const user = await User.findById(decoded.sub);
    if (!user || user.accountStatus !== 'ACTIVE' || user.isActive === false) {
      return errorResponse(res, 'Account is inactive or disabled.', 403);
    }

    req.user = user;
    req.tokenClaims = decoded;
    next();
  } catch (err) {
    console.error('[AuthMiddleware] Error:', err);
    return errorResponse(res, 'Authentication failed.', 401);
  }
}
