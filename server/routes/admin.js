const express = require('express');
const { validateBulkAssignment, suggestTeacherAssignments, suggestNaming } = require('../controllers/adminController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);
router.use(requireRole('admin'));

router.post('/validate-bulk-assignment', validateBulkAssignment);
router.get('/suggestions/teacher-assignments', suggestTeacherAssignments);
router.get('/suggestions/naming', suggestNaming);

module.exports = router;
