import mongoose from 'mongoose';

const passwordResetOtpSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, index: true },
  otpHash: { type: String, required: true },
  attemptsCount: { type: Number, default: 0 },
  maxAttempts: { type: Number, default: 5 },
  expiresAt: { type: Date, required: true },
  isUsed: { type: Boolean, default: false, index: true },
  resetTokenHash: { type: String, index: true },
  resetTokenExpiresAt: { type: Date }
}, {
  timestamps: true,
  collection: 'password_reset_otps'
});

// TTL index to automatically purge expired OTP requests when expiresAt is reached
passwordResetOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PasswordResetOtp = mongoose.models.PasswordResetOtp || mongoose.model('PasswordResetOtp', passwordResetOtpSchema);
