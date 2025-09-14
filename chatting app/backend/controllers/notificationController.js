const { Notification, User } = require('../models');
const { asyncHandler, ApiError } = require('../utils/errorHandler');

/**
 * @desc    Create a new notification
 * @route   POST /api/notifications
 * @access  Private
 */
const createNotification = asyncHandler(async (req, res) => {
  const { recipientId, type, content, chatId, messageId } = req.body;
  
  // Validate required fields
  if (!recipientId || !type) {
    throw new ApiError('Recipient and notification type are required', 400);
  }
  
  // Check if recipient exists
  const recipientExists = await User.findById(recipientId);
  if (!recipientExists) {
    throw new ApiError('Recipient not found', 404);
  }
  
  // Create notification
  const notification = await Notification.create({
    recipient: recipientId,
    sender: req.user._id,
    type,
    content,
    chat: chatId,
    message: messageId
  });
  
  // Populate sender information
  const populatedNotification = await Notification.findById(notification._id)
    .populate('sender', 'name email profilePicture')
    .populate('chat', 'name isGroupChat');
  
  res.status(201).json(populatedNotification);
});

/**
 * @desc    Get all notifications for the logged-in user
 * @route   GET /api/notifications
 * @access  Private
 */
const getNotifications = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('sender', 'name email profilePicture')
    .populate('chat', 'name isGroupChat')
    .populate('message', 'content contentType');
  
  // Get total count for pagination
  const total = await Notification.countDocuments({ recipient: req.user._id });
  
  res.json({
    notifications,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit),
      limit
    }
  });
});

/**
 * @desc    Mark notification as read
 * @route   PUT /api/notifications/:id/read
 * @access  Private
 */
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);
  
  if (!notification) {
    throw new ApiError('Notification not found', 404);
  }
  
  // Check if the notification belongs to the logged-in user
  if (notification.recipient.toString() !== req.user._id.toString()) {
    throw new ApiError('Not authorized to access this notification', 403);
  }
  
  notification.isRead = true;
  await notification.save();
  
  res.json(notification);
});

/**
 * @desc    Mark all notifications as read
 * @route   PUT /api/notifications/read-all
 * @access  Private
 */
const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  );
  
  res.json({ message: 'All notifications marked as read' });
});

/**
 * @desc    Delete a notification
 * @route   DELETE /api/notifications/:id
 * @access  Private
 */
const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);
  
  if (!notification) {
    throw new ApiError('Notification not found', 404);
  }
  
  // Check if the notification belongs to the logged-in user
  if (notification.recipient.toString() !== req.user._id.toString()) {
    throw new ApiError('Not authorized to delete this notification', 403);
  }
  
  await notification.remove();
  
  res.json({ message: 'Notification removed' });
});

/**
 * @desc    Delete all notifications
 * @route   DELETE /api/notifications
 * @access  Private
 */
const deleteAllNotifications = asyncHandler(async (req, res) => {
  await Notification.deleteMany({ recipient: req.user._id });
  
  res.json({ message: 'All notifications deleted' });
});

/**
 * @desc    Get unread notification count
 * @route   GET /api/notifications/unread-count
 * @access  Private
 */
const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({
    recipient: req.user._id,
    isRead: false
  });
  
  res.json({ unreadCount: count });
});

module.exports = {
  createNotification,
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
  getUnreadCount
};