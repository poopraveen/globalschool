const express = require('express');
const { markMessageRead, flagMessage } = require('../controllers/chatController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.patch('/:messageId/read', markMessageRead);
router.patch('/:messageId/flag', requireRole('admin', 'teacher', 'parent'), flagMessage);

module.exports = router;
