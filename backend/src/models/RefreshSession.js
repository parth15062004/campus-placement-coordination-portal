import mongoose from 'mongoose';

const refreshSessionSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  tokenHash: { type: String, required: true, unique: true, index: true },
  sessionFamilyId: { type: String, required: true, index: true },
  userAgent: { type: String },
  ipAddress: { type: String },
  expiresAt: { type: Date, required: true },
  revokedAt: { type: Date, default: null, index: true },
  lastUsedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'refresh_sessions'
});

// TTL index to automatically purge old sessions when expiresAt is reached
refreshSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshSession = mongoose.models.RefreshSession || mongoose.model('RefreshSession', refreshSessionSchema);
