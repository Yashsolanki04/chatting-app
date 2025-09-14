// Export all models for easier imports
const User = require('./User');
const Chat = require('./Chat');
const Message = require('./Message');
const Media = require('./Media');
const Notification = require('./Notification');
const UserSettings = require('./UserSettings');

module.exports = {
  User,
  Chat,
  Message,
  Media,
  Notification,
  UserSettings
};