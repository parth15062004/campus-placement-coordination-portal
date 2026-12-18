import mongoose from 'mongoose';

const questionBankSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  topic: { type: String, required: true, index: true },
  description: String
}, {
  timestamps: true,
  collection: 'question_banks'
});

export const QuestionBank = mongoose.models.QuestionBank || mongoose.model('QuestionBank', questionBankSchema);

