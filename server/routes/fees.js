const express = require('express');
const { list, create, update, getOne } = require('../controllers/feeController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/', requireRole('admin', 'teacher', 'parent'), list);
router.get('/:id', requireRole('admin', 'teacher', 'parent'), getOne);
router.post('/', requireRole('admin'), create);
router.put('/:id', requireRole('admin'), update);

module.exports = router;
