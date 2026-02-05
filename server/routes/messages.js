const express = require('express');
const { list, create, markRead } = require('../controllers/messageController');
const { auth } = require('../middlewares/auth');

const router = express.Router();
router.use(auth);

router.get('/', list);
router.post('/', create);
router.patch('/:id/read', markRead);

module.exports = router;
