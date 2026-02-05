const express = require('express');
const { list, getOne, create, update, remove, bulkAssignToClass } = require('../controllers/studentController');
const { getFeed, createPost, listMyFeedStudents } = require('../controllers/postController');
const { getOrCreateChat, getHistory, sendMessage } = require('../controllers/chatController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/', requireRole('admin', 'teacher'), list);
router.get('/feed-students', listMyFeedStudents);
router.get('/:studentId/feed', getFeed);
router.post('/:studentId/posts', requireRole('admin', 'teacher'), createPost);
router.get('/:studentId/chat/history', getHistory);
router.get('/:studentId/chat', getOrCreateChat);
router.post('/:studentId/chat/messages', sendMessage);
router.post('/bulk-assign', requireRole('admin'), bulkAssignToClass);
router.get('/:id', requireRole('admin', 'teacher', 'student', 'parent'), getOne);
router.post('/', requireRole('admin'), create);
router.put('/:id', requireRole('admin'), update);
router.delete('/:id', requireRole('admin'), remove);

module.exports = router;
