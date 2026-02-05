const express = require('express');
const { getPost, addComment, flagForReview } = require('../controllers/postController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/:postId', getPost);
router.post('/:postId/comments', addComment);
router.patch('/:postId/flag', requireRole('admin', 'teacher'), flagForReview);

module.exports = router;
