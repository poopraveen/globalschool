const express = require('express');
const { listChats, markMessageRead, flagMessage } = require('../controllers/chatController');
const { auth, requireRole } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/', listChats);

module.exports = router;
