const express = require('express');
const { list, create, markRead } = require('../controllers/notificationController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/', list);
router.post('/', requireRole('admin', 'teacher'), create);
router.patch('/:id/read', markRead);

module.exports = router;
