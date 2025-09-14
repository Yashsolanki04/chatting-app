const mongoose = require('mongoose');

const MediaSchema = new mongoose.Schema({
  fileName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true,
    enum: ['image', 'video', 'audio', 'document']
  },
  mimeType: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  publicUrl: {
    type: String
  },
  thumbnail: {
    type: String
  },
  duration: {
    type: Number // For audio/video files
  },
  dimensions: {
    width: Number,
    height: Number
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  isProfilePicture: {
    type: Boolean,
    default: false
  },
  isGroupPicture: {
    type: Boolean,
    default: false
  },
  encryptionInfo: {
    type: Object // For end-to-end encrypted media
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const Media = mongoose.model('Media', MediaSchema);

module.exports = Media;