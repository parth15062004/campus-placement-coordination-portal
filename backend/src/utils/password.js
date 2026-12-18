import argon2 from 'argon2';
import crypto from 'crypto';

/**
 * Hashes plaintext password using Argon2id with recommended memory and parallelism parameters.
 */
export async function hashPassword(plainTextPassword) {
  if (!plainTextPassword || typeof plainTextPassword !== 'string') {
    throw new Error('Password must be a non-empty string');
  }
  return await argon2.hash(plainTextPassword, {
    type: argon2.argon2id,
    memoryCost: 65536, // 64 MB
    timeCost: 3,
    parallelism: 4
  });
}

/**
 * Verifies plaintext password against stored hash.
 * Handles Argon2id format and transparently verifies legacy bcrypt hashes if encountered.
 */
export async function verifyPassword(plainTextPassword, storedHash) {
  if (!plainTextPassword || !storedHash) {
    return false;
  }
  try {
    if (storedHash.startsWith('$argon2')) {
      return await argon2.verify(storedHash, plainTextPassword);
    }
    // Backward compatibility for bcrypt hashes ($2a$, $2b$)
    if (storedHash.startsWith('$2')) {
      const bcrypt = await import('bcryptjs');
      return await bcrypt.default.compare(plainTextPassword, storedHash);
    }
    return false;
  } catch (err) {
    console.error('[Auth] Password verification error:', err);
    return false;
  }
}

/**
 * Generates a SHA-256 hash of an opaque token or OTP.
 * Used for storing indexed refresh token hashes and OTP hashes in MongoDB.
 */
export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

/**
 * Generates a cryptographically secure random opaque string.
 */
export function generateRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

/**
 * Generates a 6-digit numeric OTP for demo password reset.
 */
export function generateNumericOtp(digits = 6) {
  const min = Math.pow(10, digits - 1);
  const max = Math.pow(10, digits) - 1;
  return String(crypto.randomInt(min, max + 1));
}
