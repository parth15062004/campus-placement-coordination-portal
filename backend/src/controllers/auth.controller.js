import { AuthService } from '../services/auth.service.js';
import { TokenService } from '../services/token.service.js';
import { User } from '../models/User.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { ENV } from '../config/env.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: ENV.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
  maxAge: ENV.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000
};

export class AuthController {
  static async registerStudent(req, res, next) {
    try {
      const result = await AuthService.registerStudent(req.body);
      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
      return successResponse(res, {
        user: result.user,
        accessToken: result.accessToken
      }, 'Student registered successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async login(req, res, next) {
    try {
      const { portal, identifier, password } = req.body;
      const userAgent = req.headers['user-agent'] || '';
      const ipAddress = req.ip || req.connection.remoteAddress || '';

      const result = await AuthService.login(portal, identifier, password, userAgent, ipAddress);
      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
      return successResponse(res, {
        user: result.user,
        accessToken: result.accessToken
      }, 'Authenticated successfully');
    } catch (err) {
      return errorResponse(res, err.message, 401);
    }
  }

  static async refresh(req, res, next) {
    try {
      const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
      if (!rawRefreshToken) {
        return errorResponse(res, 'No refresh session found', 401);
      }

      const userAgent = req.headers['user-agent'] || '';
      const ipAddress = req.ip || '';

      const result = await AuthService.refreshSession(rawRefreshToken, userAgent, ipAddress);
      res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
      return successResponse(res, {
        user: result.user,
        accessToken: result.accessToken
      }, 'Session refreshed');
    } catch (err) {
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return errorResponse(res, err.message || 'Session expired. Please sign in again.', 401);
    }
  }

  static async logout(req, res, next) {
    try {
      const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
      if (rawRefreshToken) {
        await TokenService.revokeSession(rawRefreshToken);
      }
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return successResponse(res, null, 'Signed out successfully');
    } catch (err) {
      next(err);
    }
  }

  static async logoutAll(req, res, next) {
    try {
      if (req.user) {
        await TokenService.revokeAllUserSessions(req.user._id);
      }
      res.clearCookie('refreshToken', { path: '/api/auth' });
      return successResponse(res, null, 'All sessions revoked');
    } catch (err) {
      next(err);
    }
  }

  static async me(req, res, next) {
    try {
      const user = req.user;
      const role = AuthService.normalizeRole(user.role);
      const profile = role === 'STUDENT' ? await StudentProfile.findOne({
        $or: [
          { userId: String(user._id) },
          ...(user.legacyId ? [{ userId: user.legacyId }] : []),
          ...(user.studentProfileId ? [{ _id: user.studentProfileId }, { legacyId: user.studentProfileId }] : [])
        ]
      }) : null;
      const sanitized = AuthService.sanitizeUser(user, profile);
      return successResponse(res, { user: sanitized, ...sanitized });
    } catch (err) {
      next(err);
    }
  }

  static async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const result = await AuthService.forgotPassword(email);
      return successResponse(res, result, result.message);
    } catch (err) {
      next(err);
    }
  }

  static async verifyResetOtp(req, res, next) {
    try {
      const { email, otp } = req.body;
      const result = await AuthService.verifyResetOtp(email, otp);
      return successResponse(res, result, result.message);
    } catch (err) {
      return errorResponse(res, err.message, 400);
    }
  }

  static async resetPassword(req, res, next) {
    try {
      const { email, resetToken, newPassword } = req.body;
      const result = await AuthService.resetPassword(email, resetToken, newPassword);
      return successResponse(res, null, result.message);
    } catch (err) {
      return errorResponse(res, err.message, 400);
    }
  }

  static async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = await User.findById(req.user._id).select('+passwordHash');
      const isMatch = await AuthService.verifyPassword(currentPassword, user.passwordHash);
      if (!isMatch) {
        return errorResponse(res, 'Current password is incorrect', 400);
      }
      user.passwordHash = await AuthService.hashPassword(newPassword);
      await user.save();
      await TokenService.revokeAllUserSessions(user._id);
      return successResponse(res, null, 'Password updated successfully. Please sign in again.');
    } catch (err) {
      next(err);
    }
  }
}
