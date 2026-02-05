const express = require('express');
const {
  list,
  getOne,
  create,
  update,
  remove,
  submit,
  gradeSubmission,
} = require('../controllers/assignmentController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/', requireRole('admin', 'teacher', 'student', 'parent'), list);
router.get('/:id', requireRole('admin', 'teacher', 'student', 'parent'), getOne);
router.post('/', requireRole('admin', 'teacher'), create);
router.put('/:id', requireRole('admin', 'teacher'), update);
router.delete('/:id', requireRole('admin', 'teacher'), remove);
router.post('/:id/submit', requireRole('student'), submit);
router.put('/submissions/:submissionId', requireRole('admin', 'teacher'), gradeSubmission);

module.exports = router;
