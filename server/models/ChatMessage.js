const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudentChat', required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['teacher', 'parent'], required: true },
  text: { type: String, required: true, trim: true },
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  flaggedForReview: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

chatMessageSchema.index({ chatId: 1, createdAt: 1 });

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
module.exports = ChatMessage;
