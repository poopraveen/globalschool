const mongoose = require('mongoose');

const postCommentSchema = new mongoose.Schema({
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudentPost', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  comment: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
});

postCommentSchema.index({ postId: 1, createdAt: 1 });

const PostComment = mongoose.model('PostComment', postCommentSchema);
module.exports = PostComment;
