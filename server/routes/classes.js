const express = require('express');
const { list, getOne, create, update, remove, bulkAssignStudents, bulkAssignTeachers } = require('../controllers/classController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/', requireRole('admin', 'teacher'), list);
router.post('/bulk-students', requireRole('admin'), bulkAssignStudents);
router.post('/bulk-teachers', requireRole('admin'), bulkAssignTeachers);
router.get('/:id', requireRole('admin', 'teacher'), getOne);
router.post('/', requireRole('admin'), create);
router.put('/:id', requireRole('admin'), update);
router.delete('/:id', requireRole('admin'), remove);

module.exports = router;
