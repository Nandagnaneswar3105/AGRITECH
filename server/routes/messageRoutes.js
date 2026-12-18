const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, messageController.sendMessage);
router.get('/conversations', protect, messageController.getConversations);
router.get('/with/:userId', protect, messageController.getMessagesWithUser);
router.put('/:id/report', protect, messageController.reportMessage);

module.exports = router;
