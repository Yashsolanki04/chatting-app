const express = require('express');
const router = express.Router();
const {
  accessChat,
  getChats,
  createGroupChat,
  renameGroupChat,
  addToGroup,
  removeFromGroup,
  leaveGroup,
  archiveChat,
  unarchiveChat
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

// Chat routes
router.post('/', protect, accessChat);
router.get('/', protect, getChats);
router.post('/group', protect, createGroupChat);
router.put('/group/:id', protect, renameGroupChat);
router.put('/group/:id/add', protect, addToGroup);
router.put('/group/:id/remove', protect, removeFromGroup);
router.put('/group/:id/leave', protect, leaveGroup);
router.put('/:id/archive', protect, archiveChat);
router.put('/:id/unarchive', protect, unarchiveChat);

module.exports = router;