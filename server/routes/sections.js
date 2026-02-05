const express = require('express');
const { list, getOne, create, update, remove } = require('../controllers/sectionController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/', requireRole('admin', 'teacher'), list);
router.get('/:id', requireRole('admin', 'teacher'), getOne);
router.post('/', requireRole('admin'), create);
router.put('/:id', requireRole('admin'), update);
router.delete('/:id', requireRole('admin'), remove);

module.exports = router;
