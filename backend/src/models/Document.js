import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  documentId: { type: String, required: true, unique: true, index: true },
  displayName: { type: String, required: true, trim: true },
  documentType: {
    type: String,
    enum: ['RESUME', 'MARKSHEET', 'CERTIFICATE', 'ID_PROOF', 'OFFER_LETTER', 'OTHER'],
    required: true,
    index: true
  },
  fileName: { type: String, required: true },
  fileSizeKb: { type: Number, required: true },
  mimeType: { type: String, default: 'application/pdf' },
  storageKey: { type: String, required: true }, // S3/GCS Object Key (No binary content in DB)
  ownerId: { type: String, required: true, index: true }, // Student PRN or User ID
  uploadedAt: { type: Date, default: Date.now },
  verificationStatus: {
    type: String,
    enum: ['VERIFIED', 'PENDING', 'REJECTED', 'ACTION_REQUIRED'],
    default: 'PENDING',
    index: true
  },
  verificationComment: String,
  verifiedBy: String,
  verifiedAt: Date
}, {
  timestamps: true,
  collection: 'documents'
});

export const Document = mongoose.models.Document || mongoose.model('Document', documentSchema);

