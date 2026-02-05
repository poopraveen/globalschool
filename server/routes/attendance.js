const express = require('express');
const { mark, markBulk, list } = require('../controllers/attendanceController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.post('/', requireRole('admin', 'teacher'), mark);
router.post('/bulk', requireRole('admin', 'teacher'), markBulk);
router.get('/', requireRole('admin', 'teacher', 'parent'), list);

module.exports = router;
