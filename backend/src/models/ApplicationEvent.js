import mongoose from 'mongoose';

const applicationEventSchema = new mongoose.Schema({
  applicationId: { type: String, required: true, index: true },
  fromStage: String,
  toStage: { type: String, required: true },
  performedBy: { type: String, required: true },
  note: String,
  timestamp: { type: Date, default: Date.now, index: true }
}, {
  timestamps: false,
  collection: 'application_events'
});

applicationEventSchema.index({ applicationId: 1, timestamp: -1 });

export const ApplicationEvent = mongoose.models.ApplicationEvent || mongoose.model('ApplicationEvent', applicationEventSchema);

