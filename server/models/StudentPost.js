const mongoose = require('mongoose');

const studentPostSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  postType: { type: String, enum: ['photo', 'text', 'video'], default: 'photo' },
  caption: { type: String, trim: true },
  imageUrl: { type: String, trim: true },
  videoUrl: { type: String, trim: true },
  /** Single URL for primary media (photo or video); mirrors imageUrl/videoUrl for API */
  mediaUrl: { type: String, trim: true },
  /** Strict privacy: only these user IDs can see this post (student, parents, assigned teachers) */
  visibleTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  /** Set by AI or admin when content is flagged for review */
  flaggedForReview: { type: Boolean, default: false },
  /** AI-generated caption when staff uploads photo only */
  autoCaption: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

studentPostSchema.index({ studentId: 1, createdAt: -1 });
studentPostSchema.index({ studentId: 1, postType: 1, createdAt: -1 });

const StudentPost = mongoose.model('StudentPost', studentPostSchema);
module.exports = StudentPost;
