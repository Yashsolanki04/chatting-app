const { Message, Chat, User, Media } = require('../models');

// @desc    Send a new message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { content, chatId, contentType = 'text', mediaId } = req.body;

    if (!content && !mediaId) {
      return res.status(400).json({ message: 'Message content or media is required' });
    }

    if (!chatId) {
      return res.status(400).json({ message: 'Chat ID is required' });
    }

    // Create a new message
    const newMessage = {
      sender: req.user._id,
      content: content || '',
      chat: chatId,
      contentType
    };

    // If media is included, link it to the message
    if (mediaId) {
      const media = await Media.findById(mediaId);
      if (!media) {
        return res.status(404).json({ message: 'Media not found' });
      }
      
      newMessage.mediaUrl = media.publicUrl;
      newMessage.fileName = media.fileName;
      newMessage.fileSize = media.fileSize;
      newMessage.thumbnail = media.thumbnail;
      
      // Update the media document with the message reference
      media.message = newMessage._id;
      await media.save();
    }

    // Create and save the message
    let message = await Message.create(newMessage);

    // Populate message with sender and chat details
    message = await Message.findById(message._id)
      .populate('sender', 'name profilePicture email')
      .populate('chat');

    // Update the last message in the chat
    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: message._id
    });

    res.status(201).json(message);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all messages for a chat
// @route   GET /api/messages/:chatId
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Find the chat
    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if the user is part of the chat
    if (!chat.users.includes(req.user._id)) {
      return res.status(403).json({ message: 'You are not part of this chat' });
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get messages for the chat with pagination
    const messages = await Message.find({ chat: chatId })
      .populate('sender', 'name profilePicture email')
      .populate('replyTo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination info
    const totalMessages = await Message.countDocuments({ chat: chatId });

    // Mark messages as delivered for the current user
    await Message.updateMany(
      {
        chat: chatId,
        sender: { $ne: req.user._id },
        deliveredTo: { $ne: req.user._id }
      },
      {
        $addToSet: { deliveredTo: req.user._id }
      }
    );

    res.json({
      messages: messages.reverse(), // Return in chronological order
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(totalMessages / parseInt(limit)),
        totalMessages
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Mark messages as read
// @route   PUT /api/messages/read
// @access  Private
const markMessagesAsRead = async (req, res) => {
  try {
    const { chatId } = req.body;

    // Find the chat
    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if the user is part of the chat
    if (!chat.users.includes(req.user._id)) {
      return res.status(403).json({ message: 'You are not part of this chat' });
    }

    // Mark all unread messages as read
    const result = await Message.updateMany(
      {
        chat: chatId,
        sender: { $ne: req.user._id },
        readBy: { $ne: req.user._id }
      },
      {
        $addToSet: { readBy: req.user._id }
      }
    );

    // Reset unread count for the user in this chat
    await Chat.updateOne(
      { _id: chatId, 'unreadCounts.user': req.user._id },
      { $set: { 'unreadCounts.$.count': 0 } }
    );

    res.json({ message: 'Messages marked as read', modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error('Mark messages as read error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete a message
// @route   DELETE /api/messages/:id
// @access  Private
const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { deleteForEveryone } = req.body;

    // Find the message
    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Check if the user is the sender or deleting for themselves
    const isSender = message.sender.toString() === req.user._id.toString();

    if (deleteForEveryone && !isSender) {
      return res.status(403).json({ message: 'Only the sender can delete for everyone' });
    }

    if (deleteForEveryone) {
      // Mark as deleted for everyone
      message.isDeleted = true;
      await message.save();
    } else {
      // Mark as deleted only for the current user
      message.deletedFor.push(req.user._id);
      await message.save();
    }

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Forward a message
// @route   POST /api/messages/forward
// @access  Private
const forwardMessage = async (req, res) => {
  try {
    const { messageId, chatIds } = req.body;

    if (!messageId || !chatIds || !chatIds.length) {
      return res.status(400).json({ message: 'Message ID and chat IDs are required' });
    }

    // Find the original message
    const originalMessage = await Message.findById(messageId);

    if (!originalMessage) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Create forwarded messages for each chat
    const forwardedMessages = [];

    for (const chatId of chatIds) {
      // Check if the chat exists and the user is part of it
      const chat = await Chat.findById(chatId);
      
      if (!chat || !chat.users.includes(req.user._id)) {
        continue; // Skip this chat
      }

      // Create a new forwarded message
      const newMessage = await Message.create({
        sender: req.user._id,
        content: originalMessage.content,
        chat: chatId,
        contentType: originalMessage.contentType,
        mediaUrl: originalMessage.mediaUrl,
        fileName: originalMessage.fileName,
        fileSize: originalMessage.fileSize,
        thumbnail: originalMessage.thumbnail,
        isForwarded: true,
        forwardedFrom: originalMessage._id
      });

      // Populate the new message
      const populatedMessage = await Message.findById(newMessage._id)
        .populate('sender', 'name profilePicture email')
        .populate('chat');

      // Update the last message in the chat
      await Chat.findByIdAndUpdate(chatId, {
        lastMessage: newMessage._id
      });

      forwardedMessages.push(populatedMessage);
    }

    res.status(201).json({
      message: 'Messages forwarded successfully',
      forwardedMessages
    });
  } catch (error) {
    console.error('Forward message error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Reply to a message
// @route   POST /api/messages/reply
// @access  Private
const replyToMessage = async (req, res) => {
  try {
    const { content, chatId, replyToId, contentType = 'text', mediaId } = req.body;

    if (!content && !mediaId) {
      return res.status(400).json({ message: 'Message content or media is required' });
    }

    if (!chatId || !replyToId) {
      return res.status(400).json({ message: 'Chat ID and reply message ID are required' });
    }

    // Check if the original message exists
    const originalMessage = await Message.findById(replyToId);
    if (!originalMessage) {
      return res.status(404).json({ message: 'Original message not found' });
    }

    // Create a new reply message
    const newMessage = {
      sender: req.user._id,
      content: content || '',
      chat: chatId,
      contentType,
      replyTo: replyToId
    };

    // If media is included, link it to the message
    if (mediaId) {
      const media = await Media.findById(mediaId);
      if (!media) {
        return res.status(404).json({ message: 'Media not found' });
      }
      
      newMessage.mediaUrl = media.publicUrl;
      newMessage.fileName = media.fileName;
      newMessage.fileSize = media.fileSize;
      newMessage.thumbnail = media.thumbnail;
      
      // Update the media document with the message reference
      media.message = newMessage._id;
      await media.save();
    }

    // Create and save the message
    let message = await Message.create(newMessage);

    // Populate message with sender, chat, and reply details
    message = await Message.findById(message._id)
      .populate('sender', 'name profilePicture email')
      .populate('chat')
      .populate('replyTo');

    // Update the last message in the chat
    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: message._id
    });

    res.status(201).json(message);
  } catch (error) {
    console.error('Reply to message error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Add reaction to a message
// @route   POST /api/messages/:id/react
// @access  Private
const addReaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { emoji } = req.body;

    if (!emoji) {
      return res.status(400).json({ message: 'Emoji is required' });
    }

    // Find the message
    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Check if the user has already reacted
    const existingReaction = message.reactions.find(
      (reaction) => reaction.user.toString() === req.user._id.toString()
    );

    if (existingReaction) {
      // Update the existing reaction
      existingReaction.emoji = emoji;
    } else {
      // Add a new reaction
      message.reactions.push({
        user: req.user._id,
        emoji
      });
    }

    await message.save();

    // Populate the reactions with user details
    const updatedMessage = await Message.findById(id)
      .populate('reactions.user', 'name profilePicture');

    res.json(updatedMessage.reactions);
  } catch (error) {
    console.error('Add reaction error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Remove reaction from a message
// @route   DELETE /api/messages/:id/react
// @access  Private
const removeReaction = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the message
    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Remove the user's reaction
    message.reactions = message.reactions.filter(
      (reaction) => reaction.user.toString() !== req.user._id.toString()
    );

    await message.save();

    // Populate the reactions with user details
    const updatedMessage = await Message.findById(id)
      .populate('reactions.user', 'name profilePicture');

    res.json(updatedMessage.reactions);
  } catch (error) {
    console.error('Remove reaction error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  sendMessage,
  getMessages,
  markMessagesAsRead,
  deleteMessage,
  forwardMessage,
  replyToMessage,
  addReaction,
  removeReaction
};