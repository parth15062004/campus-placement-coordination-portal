import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  userId: { type: String, index: true }, // null or empty string represents broadcast
  targetRole: {
    type: String,
    enum: [
      'STUDENT',
      'CRPC_COORDINATOR',
      'DEPARTMENT_COORDINATOR',
      'COMPANY_RECRUITER',
      'COMPANY_INTERVIEWER',
      'CRPC_SUPER_ADMIN',
      'CRPC_OFFICER',
      'DEPT_COORDINATOR',
      'ALL'
    ],
    index: true
  },
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true },
  category: {
    type: String,
    enum: ['DRIVE', 'APPLICATION', 'ASSESSMENT', 'INTERVIEW', 'OFFER', 'VERIFICATION', 'GENERAL'],
    required: true,
    index: true
  },
  linkUrl: String,
  read: { type: Boolean, default: false, index: true },
  createdAt: { type: String, default: () => new Date().toISOString() }
}, {
  timestamps: true,
  collection: 'notifications'
});

notificationSchema.index({ userId: 1, read: 1 });

export const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

