import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true },
  priority: {
    type: String,
    enum: ['NORMAL', 'HIGH', 'URGENT'],
    default: 'NORMAL',
    index: true
  },
  targetDepartments: [{ type: String }],
  targetBatches: [{ type: Number }],
  publishedBy: { type: String, required: true },
  publishedAt: { type: String, default: () => new Date().toISOString() },
  isArchived: { type: Boolean, default: false, index: true }
}, {
  timestamps: true,
  collection: 'announcements'
});

announcementSchema.index({ isArchived: 1, publishedAt: -1 });

export const Announcement = mongoose.models.Announcement || mongoose.model('Announcement', announcementSchema);

