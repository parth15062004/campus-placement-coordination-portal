import mongoose from 'mongoose';

const mediaFileSchema = new mongoose.Schema({
  ownerUserId: { type: String, required: true, index: true },
  fileType: {
    type: String,
    enum: ['PROFILE_PHOTO', 'RESUME_PDF', 'DOCUMENT'],
    required: true,
    index: true
  },
  storageKey: { type: String, required: true, unique: true },
  originalFilename: { type: String },
  mimeType: { type: String, required: true },
  sizeBytes: { type: Number, required: true },
  isPublic: { type: Boolean, default: false }
}, {
  timestamps: true,
  collection: 'media_files'
});

export const MediaFile = mongoose.models.MediaFile || mongoose.model('MediaFile', mediaFileSchema);
