const mongoose = require('mongoose');

const userSettingsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  notificationSettings: {
    messageNotifications: {
      type: Boolean,
      default: true
    },
    groupNotifications: {
      type: Boolean,
      default: true
    },
    callNotifications: {
      type: Boolean,
      default: true
    },
    showNotificationPreview: {
      type: Boolean,
      default: true
    },
    sound: {
      type: Boolean,
      default: true
    },
    vibration: {
      type: Boolean,
      default: true
    }
  },
  privacySettings: {
    lastSeen: {
      type: String,
      enum: ['everyone', 'contacts', 'nobody'],
      default: 'everyone'
    },
    profilePhoto: {
      type: String,
      enum: ['everyone', 'contacts', 'nobody'],
      default: 'everyone'
    },
    about: {
      type: String,
      enum: ['everyone', 'contacts', 'nobody'],
      default: 'everyone'
    },
    readReceipts: {
      type: Boolean,
      default: true
    },
    groupsAddPermission: {
      type: String,
      enum: ['everyone', 'contacts', 'nobody'],
      default: 'everyone'
    }
  },
  securitySettings: {
    twoFactorAuth: {
      type: Boolean,
      default: false
    }
  },
  themeSettings: {
    darkMode: {
      type: Boolean,
      default: false
    },
    chatBackground: {
      type: String,
      default: 'default'
    },
    fontSize: {
      type: String,
      enum: ['small', 'medium', 'large'],
      default: 'medium'
    }
  },
  language: {
    type: String,
    default: 'en'
  }
}, {
  timestamps: true
});

// Index for efficient queries
userSettingsSchema.index({ user: 1 });

const UserSettings = mongoose.model('UserSettings', userSettingsSchema);

module.exports = UserSettings;