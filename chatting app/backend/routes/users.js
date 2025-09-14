const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  searchUsers,
  addContact,
  removeContact,
  getContacts,
  blockUser,
  unblockUser,
  getBlockedUsers,
  updateOnlineStatus
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

// Admin routes
router.get('/', protect, admin, getUsers);

// User routes
router.get('/search', protect, searchUsers);
router.get('/contacts', protect, getContacts);
router.post('/contacts', protect, addContact);
router.delete('/contacts/:id', protect, removeContact);
router.get('/blocked', protect, getBlockedUsers);
router.post('/block', protect, blockUser);
router.post('/unblock', protect, unblockUser);
router.put('/status', protect, updateOnlineStatus);
router.get('/:id', protect, getUserById);

module.exports = router;