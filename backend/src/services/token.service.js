import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { RefreshSession } from '../models/RefreshSession.js';
import { hashToken, generateRandomToken } from '../utils/password.js';

export class TokenService {
  /**
   * Generates a signed short-lived JWT access token (15 mins).
   */
  static generateAccessToken(user) {
    const payload = {
      sub: String(user._id || user.id),
      role: user.role,
      name: user.name,
      email: user.email,
      departmentCode: user.departmentCode || null,
      companyId: user.companyId || null,
      studentProfileId: user.studentProfileId || null
    };

    return jwt.sign(payload, ENV.JWT_ACCESS_SECRET, {
      expiresIn: ENV.ACCESS_TOKEN_TTL,
      issuer: 'mitaoe-placement-portal',
      audience: 'mitaoe-placement-client'
    });
  }

  /**
   * Creates and persists a cryptographically secure rotating refresh session (7 days).
   */
  static async createRefreshSession(userId, userAgent = '', ipAddress = '', existingFamilyId = null) {
    const rawRefreshToken = generateRandomToken(40);
    const tokenHash = hashToken(rawRefreshToken);
    const sessionFamilyId = existingFamilyId || generateRandomToken(16);
    const expiresAt = new Date(Date.now() + ENV.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);

    const session = await RefreshSession.create({
      userId: String(userId),
      tokenHash,
      sessionFamilyId,
      userAgent,
      ipAddress,
      expiresAt,
      lastUsedAt: new Date()
    });

    return {
      rawRefreshToken,
      session
    };
  }

  /**
   * Verifies access token signature and claims.
   */
  static verifyAccessToken(token) {
    try {
      return jwt.verify(token, ENV.JWT_ACCESS_SECRET, {
        issuer: 'mitaoe-placement-portal',
        audience: 'mitaoe-placement-client'
      });
    } catch (err) {
      return null;
    }
  }

  /**
   * Rotates a refresh token session atomically with reuse detection.
   */
  static async rotateRefreshSession(rawRefreshToken, userAgent = '', ipAddress = '') {
    const tokenHash = hashToken(rawRefreshToken);

    const session = await RefreshSession.findOne({ tokenHash });
    if (!session) {
      return null;
    }

    // Reuse detection: If token was already revoked, someone may be replaying tokens!
    // Invalidate the entire session family for security.
    if (session.revokedAt || session.expiresAt < new Date()) {
      await RefreshSession.updateMany(
        { sessionFamilyId: session.sessionFamilyId, revokedAt: null },
        { revokedAt: new Date() }
      );
      return null;
    }

    // Atomically revoke current session
    session.revokedAt = new Date();
    await session.save();

    // Create new session in same family
    const newSession = await this.createRefreshSession(
      session.userId,
      userAgent,
      ipAddress,
      session.sessionFamilyId
    );

    return {
      userId: session.userId,
      rawRefreshToken: newSession.rawRefreshToken
    };
  }

  /**
   * Revokes a specific refresh session by raw token.
   */
  static async revokeSession(rawRefreshToken) {
    if (!rawRefreshToken) return;
    const tokenHash = hashToken(rawRefreshToken);
    await RefreshSession.updateOne(
      { tokenHash, revokedAt: null },
      { revokedAt: new Date() }
    );
  }

  /**
   * Revokes all active refresh sessions for a user (e.g. on logout-all or password reset).
   */
  static async revokeAllUserSessions(userId) {
    await RefreshSession.updateMany(
      { userId: String(userId), revokedAt: null },
      { revokedAt: new Date() }
    );
  }
}
