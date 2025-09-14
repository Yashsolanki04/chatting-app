const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getUserSettings,
  updateUserSettings,
  updateNotificationSettings,
  updatePrivacySettings,
  updateThemeSettings,
  updateLanguage
} = require('../controllers/userSettingsController');

// User settings routes
router.get('/', protect, getUserSettings);
router.put('/', protect, updateUserSettings);
router.put('/notifications', protect, updateNotificationSettings);
router.put('/privacy', protect, updatePrivacySettings);
router.put('/theme', protect, updateThemeSettings);
router.put('/language', protect, updateLanguage);

module.exports = router;