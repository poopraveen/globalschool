const express = require('express');
const { list, create, createBulk, update, remove } = require('../controllers/timetableController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/', requireRole('admin', 'teacher', 'student', 'parent'), list);
router.post('/', requireRole('admin'), create);
router.post('/bulk', requireRole('admin'), createBulk);
router.put('/:id', requireRole('admin'), update);
router.delete('/:id', requireRole('admin'), remove);

module.exports = router;
