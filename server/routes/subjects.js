const express = require('express');
const { list, getOne, create, update, remove } = require('../controllers/subjectController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/', requireRole('admin', 'teacher', 'student', 'parent'), list);
router.get('/:id', requireRole('admin', 'teacher', 'student', 'parent'), getOne);
router.post('/', requireRole('admin'), create);
router.put('/:id', requireRole('admin'), update);
router.delete('/:id', requireRole('admin'), remove);

module.exports = router;
