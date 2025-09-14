const { UserSettings, User } = require('../models');
const { asyncHandler, ApiError } = require('../utils/errorHandler');

/**
 * @desc    Get user settings
 * @route   GET /api/settings
 * @access  Private
 */
const getUserSettings = asyncHandler(async (req, res) => {
  // Find settings for the logged-in user
  let settings = await UserSettings.findOne({ user: req.user._id });
  
  // If settings don't exist, create default settings
  if (!settings) {
    settings = await UserSettings.create({
      user: req.user._id,
      notificationSettings: {
        messageNotifications: true,
        groupNotifications: true,
        callNotifications: true,
        showNotificationPreview: true,
        sound: true,
        vibration: true
      },
      privacySettings: {
        lastSeen: 'everyone',
        profilePhoto: 'everyone',
        about: 'everyone',
        readReceipts: true,
        groupsAddPermission: 'everyone'
      },
      securitySettings: {
        twoFactorAuth: false
      },
      themeSettings: {
        darkMode: false,
        chatBackground: 'default',
        fontSize: 'medium'
      },
      language: 'en'
    });
  }
  
  res.json(settings);
});

/**
 * @desc    Update user settings
 * @route   PUT /api/settings
 * @access  Private
 */
const updateUserSettings = asyncHandler(async (req, res) => {
  // Find settings for the logged-in user
  let settings = await UserSettings.findOne({ user: req.user._id });
  
  // If settings don't exist, create them
  if (!settings) {
    settings = await UserSettings.create({
      user: req.user._id,
      ...req.body
    });
  } else {
    // Update specific settings fields
    if (req.body.notificationSettings) {
      settings.notificationSettings = {
        ...settings.notificationSettings,
        ...req.body.notificationSettings
      };
    }
    
    if (req.body.privacySettings) {
      settings.privacySettings = {
        ...settings.privacySettings,
        ...req.body.privacySettings
      };
    }
    
    if (req.body.securitySettings) {
      settings.securitySettings = {
        ...settings.securitySettings,
        ...req.body.securitySettings
      };
    }
    
    if (req.body.themeSettings) {
      settings.themeSettings = {
        ...settings.themeSettings,
        ...req.body.themeSettings
      };
    }
    
    if (req.body.language) {
      settings.language = req.body.language;
    }
    
    await settings.save();
  }
  
  res.json(settings);
});

/**
 * @desc    Update notification settings
 * @route   PUT /api/settings/notifications
 * @access  Private
 */
const updateNotificationSettings = asyncHandler(async (req, res) => {
  // Find settings for the logged-in user
  let settings = await UserSettings.findOne({ user: req.user._id });
  
  // If settings don't exist, create them with default values
  if (!settings) {
    settings = await UserSettings.create({
      user: req.user._id,
      notificationSettings: req.body
    });
  } else {
    // Update notification settings
    settings.notificationSettings = {
      ...settings.notificationSettings,
      ...req.body
    };
    
    await settings.save();
  }
  
  res.json(settings.notificationSettings);
});

/**
 * @desc    Update privacy settings
 * @route   PUT /api/settings/privacy
 * @access  Private
 */
const updatePrivacySettings = asyncHandler(async (req, res) => {
  // Find settings for the logged-in user
  let settings = await UserSettings.findOne({ user: req.user._id });
  
  // If settings don't exist, create them with default values
  if (!settings) {
    settings = await UserSettings.create({
      user: req.user._id,
      privacySettings: req.body
    });
  } else {
    // Update privacy settings
    settings.privacySettings = {
      ...settings.privacySettings,
      ...req.body
    };
    
    await settings.save();
  }
  
  res.json(settings.privacySettings);
});

/**
 * @desc    Update theme settings
 * @route   PUT /api/settings/theme
 * @access  Private
 */
const updateThemeSettings = asyncHandler(async (req, res) => {
  // Find settings for the logged-in user
  let settings = await UserSettings.findOne({ user: req.user._id });
  
  // If settings don't exist, create them with default values
  if (!settings) {
    settings = await UserSettings.create({
      user: req.user._id,
      themeSettings: req.body
    });
  } else {
    // Update theme settings
    settings.themeSettings = {
      ...settings.themeSettings,
      ...req.body
    };
    
    await settings.save();
  }
  
  res.json(settings.themeSettings);
});

/**
 * @desc    Update language setting
 * @route   PUT /api/settings/language
 * @access  Private
 */
const updateLanguage = asyncHandler(async (req, res) => {
  const { language } = req.body;
  
  if (!language) {
    throw new ApiError('Language is required', 400);
  }
  
  // Find settings for the logged-in user
  let settings = await UserSettings.findOne({ user: req.user._id });
  
  // If settings don't exist, create them with default values
  if (!settings) {
    settings = await UserSettings.create({
      user: req.user._id,
      language
    });
  } else {
    // Update language setting
    settings.language = language;
    await settings.save();
  }
  
  res.json({ language: settings.language });
});

module.exports = {
  getUserSettings,
  updateUserSettings,
  updateNotificationSettings,
  updatePrivacySettings,
  updateThemeSettings,
  updateLanguage
};