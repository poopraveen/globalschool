const express = require('express');
const { list, create, createBulk, update, reportCard } = require('../controllers/gradeController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/', requireRole('admin', 'teacher', 'student', 'parent'), list);
router.get('/report-card/:studentId', requireRole('admin', 'teacher', 'student', 'parent'), reportCard);
router.post('/', requireRole('admin', 'teacher'), create);
router.post('/bulk', requireRole('admin', 'teacher'), createBulk);
router.put('/:id', requireRole('admin', 'teacher'), update);

module.exports = router;
