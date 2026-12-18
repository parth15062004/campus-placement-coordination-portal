import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  timestamp: { type: String, default: () => new Date().toISOString(), index: true },
  actorName: { type: String, required: true },
  actorRole: { type: String, required: true },
  action: { type: String, required: true, index: true },
  targetType: {
    type: String,
    enum: ['COMPANY', 'DRIVE', 'APPLICATION', 'STUDENT', 'INTERVIEW', 'OFFER', 'POLICY', 'ASSESSMENT', 'SESSION'],
    required: true,
    index: true
  },
  targetName: { type: String, required: true },
  details: { type: String, required: true }
}, {
  timestamps: true,
  collection: 'audit_logs'
});

auditLogSchema.index({ timestamp: -1 });

export const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);

