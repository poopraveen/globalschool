const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  body: { type: String, trim: true },
  type: { type: String, trim: true },
  targetRole: { type: String, enum: ['admin', 'teacher', 'student', 'parent', 'all'] },
  targetUserIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  targetClassIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Class' }],
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

const Notification = mongoose.model('Notification', notificationSchema);
module.exports = Notification;
