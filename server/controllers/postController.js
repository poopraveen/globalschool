const StudentPost = require('../models/StudentPost');
const PostComment = require('../models/PostComment');
const Notification = require('../models/Notification');
const Student = require('../models/Student');
const { resolveVisibleTo, canViewStudentFeed, canViewPost } = require('../utils/feedPrivacy');

/**
 * Staff uploads a photo/post for a student.
 * - Attaches to student profile
 * - visibleTo = only that student, their parents, teachers assigned to the student (never unrelated users)
 * - Notifies every user in visibleTo
 * - Returns structured JSON for backend/API
 */
async function createPost(req, res) {
  try {
    const { studentId } = req.params;
    const { postType, caption, imageUrl, videoUrl, mediaUrl, autoCaption, flaggedForReview } = req.body;

    const { student, visibleTo } = await resolveVisibleTo(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found.' });

    const type = postType || 'photo';
    const media = mediaUrl || imageUrl || videoUrl || '';
    const captionText =
      caption && caption.trim()
        ? caption.trim()
        : (autoCaption && autoCaption.trim()
            ? autoCaption.trim()
            : type === 'photo' && media
              ? 'Photo shared'
              : '');

    const post = new StudentPost({
      studentId,
      postedBy: req.user._id,
      postType: type,
      caption: captionText,
      imageUrl: imageUrl || (type === 'photo' ? media : undefined),
      videoUrl: videoUrl || (type === 'video' ? media : undefined),
      mediaUrl: media || imageUrl || videoUrl,
      visibleTo,
      autoCaption: autoCaption || undefined,
      flaggedForReview: !!flaggedForReview,
    });
    await post.save();

    const postPopulated = await StudentPost.findById(post._id)
      .populate('postedBy', 'name')
      .populate('studentId', 'name class');

    const studentName = (postPopulated.studentId && postPopulated.studentId.name) || student.name || 'Student';
    const title = `New post for ${studentName}`;
    const body = captionText ? captionText.slice(0, 100) : 'New photo posted.';

    await Notification.create({
      title,
      body,
      type: 'student_post',
      targetUserIds: visibleTo,
      createdBy: req.user._id,
    });

    const visibleToIds = visibleTo.map((id) => id.toString());

    const payload = {
      studentId: studentId.toString(),
      postId: post._id.toString(),
      postedBy: req.user._id.toString(),
      postType: type,
      caption: captionText,
      mediaUrl: post.mediaUrl || post.imageUrl || post.videoUrl || '',
      timestamp: post.createdAt.toISOString(),
      visibleTo: visibleToIds,
      notifications: visibleToIds,
      flaggedForReview: post.flaggedForReview,
    };

    res.status(201).json(payload);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Get feed for a student. Only returns posts if the requester is allowed to see this student's feed.
 * Query: dateFrom, dateTo, postType for filtering.
 */
async function getFeed(req, res) {
  try {
    const { studentId } = req.params;
    const { dateFrom, dateTo, postType } = req.query;

    const allowed = await canViewStudentFeed(req.user._id, req.user.role, studentId);
    if (!allowed) return res.status(403).json({ message: 'You do not have access to this student\'s feed.' });

    const filter = { studentId };
    if (postType) filter.postType = postType;
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo);
    }

    const posts = await StudentPost.find(filter)
      .populate('postedBy', 'name')
      .sort({ createdAt: -1 })
      .lean();

    const list = posts.map((p) => ({
      studentId: p.studentId.toString(),
      postId: p._id.toString(),
      postedBy: p.postedBy ? p.postedBy.name : '',
      postType: p.postType,
      caption: p.caption || p.autoCaption || '',
      mediaUrl: p.mediaUrl || p.imageUrl || p.videoUrl || '',
      timestamp: p.createdAt.toISOString(),
      flaggedForReview: p.flaggedForReview,
    }));

    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Get a single post with comments. Enforces privacy: only visibleTo (or admin) can view.
 */
async function getPost(req, res) {
  try {
    const { postId } = req.params;
    const post = await StudentPost.findById(postId).populate('postedBy', 'name').populate('studentId', 'name class').lean();
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    const allowed = canViewPost(req.user._id, req.user.role, post);
    if (!allowed) return res.status(403).json({ message: 'You do not have access to this post.' });

    const comments = await PostComment.find({ postId }).populate('userId', 'name').sort({ createdAt: 1 }).lean();
    const commentsFormatted = comments.map((c) => ({
      userId: c.userId._id.toString(),
      userName: c.userId && c.userId.name,
      comment: c.comment,
      timestamp: c.createdAt.toISOString(),
    }));

    const studentIdStr = post.studentId && (post.studentId._id ? post.studentId._id.toString() : post.studentId.toString());
    const payload = {
      studentId: studentIdStr,
      postId: post._id.toString(),
      postedBy: post.postedBy ? post.postedBy.name : '',
      postType: post.postType,
      caption: post.caption || post.autoCaption || '',
      mediaUrl: post.mediaUrl || post.imageUrl || post.videoUrl || '',
      timestamp: post.createdAt.toISOString(),
      visibleTo: (post.visibleTo || []).map((id) => (id && typeof id.toString === 'function' ? id.toString() : String(id))),
      comments: commentsFormatted,
      flaggedForReview: post.flaggedForReview,
    };

    res.json(payload);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Add a comment. Only users in the post's visibleTo (or admin) can comment.
 */
async function addComment(req, res) {
  try {
    const { postId } = req.params;
    const { comment } = req.body;

    const post = await StudentPost.findById(postId).lean();
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    const allowed = canViewPost(req.user._id, req.user.role, post);
    if (!allowed) return res.status(403).json({ message: 'You do not have access to this post.' });

    if (!comment || !String(comment).trim()) return res.status(400).json({ message: 'Comment text is required.' });

    const doc = new PostComment({
      postId,
      userId: req.user._id,
      comment: String(comment).trim(),
    });
    await doc.save();
    const populated = await PostComment.findById(doc._id).populate('userId', 'name');
    res.status(201).json({
      commentId: populated._id.toString(),
      userId: req.user._id.toString(),
      userName: req.user.name,
      comment: populated.comment,
      timestamp: populated.createdAt.toISOString(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * List students whose feed the current user can view (for parent/teacher dashboards).
 */
async function listMyFeedStudents(req, res) {
  try {
    if (req.user.role === 'admin') {
      const students = await Student.find().select('name class section _id').sort({ name: 1 }).lean();
      return res.json(students.map((s) => ({ studentId: s._id.toString(), name: s.name, class: s.class, section: s.section })));
    }

    const userId = req.user._id.toString();
    const students = await Student.find({
      $or: [
        { userId: req.user._id },
        { parentUserIds: req.user._id },
      ],
    })
      .select('name class section _id')
      .lean();

    if (req.user.role === 'teacher') {
      const Teacher = require('../models/Teacher');
      const teacher = await Teacher.findOne({ userId: req.user._id }).select('classes').lean();
      const teacherClasses = (teacher && teacher.classes) || [];
      if (teacherClasses.length) {
        const byClass = await Student.find({ class: { $in: teacherClasses } }).select('name class section _id').lean();
        const seen = new Set(students.map((s) => s._id.toString()));
        byClass.forEach((s) => {
          if (!seen.has(s._id.toString())) {
            seen.add(s._id.toString());
            students.push(s);
          }
        });
      }
    }

    res.json(students.map((s) => ({ studentId: s._id.toString(), name: s.name, class: s.class, section: s.section })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * Admin (or staff) flags a post for inappropriate content review.
 */
async function flagForReview(req, res) {
  try {
    const { postId } = req.params;
    const post = await StudentPost.findByIdAndUpdate(
      postId,
      { flaggedForReview: true, updatedAt: new Date() },
      { new: true }
    );
    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json({ postId: post._id.toString(), flaggedForReview: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { createPost, getFeed, getPost, addComment, listMyFeedStudents, flagForReview };
