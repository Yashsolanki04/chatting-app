const express = require('express');
const router = express.Router();
const {
  sendMessage,
  getMessages,
  markMessagesAsRead,
  deleteMessage,
  forwardMessage,
  replyToMessage,
  addReaction,
  removeReaction
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

// Message routes
router.post('/', protect, sendMessage);
router.get('/:chatId', protect, getMessages);
router.put('/read', protect, markMessagesAsRead);
router.delete('/:id', protect, deleteMessage);
router.post('/forward', protect, forwardMessage);
router.post('/reply', protect, replyToMessage);
router.post('/:id/react', protect, addReaction);
router.delete('/:id/react', protect, removeReaction);

module.exports = router;