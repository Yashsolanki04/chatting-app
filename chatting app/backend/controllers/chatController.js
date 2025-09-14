const { Chat, User, Message } = require('../models');

// @desc    Create or access one-on-one chat
// @route   POST /api/chats
// @access  Private
const accessChat = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'UserId param not sent with request' });
    }

    // Check if chat exists between the two users
    let chat = await Chat.find({
      isGroupChat: false,
      $and: [
        { users: { $elemMatch: { $eq: req.user._id } } },
        { users: { $elemMatch: { $eq: userId } } }
      ]
    })
      .populate('users', '-password')
      .populate('lastMessage');

    // Populate the sender field in the last message
    chat = await User.populate(chat, {
      path: 'lastMessage.sender',
      select: 'name profilePicture email'
    });

    if (chat.length > 0) {
      res.json(chat[0]);
    } else {
      // Create a new chat if it doesn't exist
      const newChat = await Chat.create({
        name: 'sender',
        isGroupChat: false,
        users: [req.user._id, userId]
      });

      const fullChat = await Chat.findOne({ _id: newChat._id }).populate(
        'users',
        '-password'
      );

      res.status(201).json(fullChat);
    }
  } catch (error) {
    console.error('Access chat error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all chats for a user
// @route   GET /api/chats
// @access  Private
const getChats = async (req, res) => {
  try {
    // Find all chats that the user is part of
    let chats = await Chat.find({ users: { $elemMatch: { $eq: req.user._id } } })
      .populate('users', '-password')
      .populate('groupAdmin', '-password')
      .populate('lastMessage')
      .sort({ updatedAt: -1 });

    // Populate the sender field in the last message
    chats = await User.populate(chats, {
      path: 'lastMessage.sender',
      select: 'name profilePicture email'
    });

    res.json(chats);
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create a group chat
// @route   POST /api/chats/group
// @access  Private
const createGroupChat = async (req, res) => {
  try {
    const { name, users, description } = req.body;

    if (!name || !users) {
      return res.status(400).json({ message: 'Please fill all the required fields' });
    }

    // Parse the users array if it's sent as a string
    let userArray = users;
    if (typeof users === 'string') {
      userArray = JSON.parse(users);
    }

    // Check if there are at least 2 users
    if (userArray.length < 2) {
      return res.status(400).json({ message: 'More than 2 users are required to form a group chat' });
    }

    // Add the current user to the group
    userArray.push(req.user._id);

    // Create the group chat
    const groupChat = await Chat.create({
      name,
      isGroupChat: true,
      users: userArray,
      groupAdmin: req.user._id,
      description: description || ''
    });

    // Fetch the complete group chat with populated user details
    const fullGroupChat = await Chat.findOne({ _id: groupChat._id })
      .populate('users', '-password')
      .populate('groupAdmin', '-password');

    res.status(201).json(fullGroupChat);
  } catch (error) {
    console.error('Create group chat error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Rename a group chat
// @route   PUT /api/chats/group/:id
// @access  Private
const renameGroupChat = async (req, res) => {
  try {
    const { name } = req.body;
    const { id } = req.params;

    // Find and update the chat
    const updatedChat = await Chat.findByIdAndUpdate(
      id,
      { name },
      { new: true }
    )
      .populate('users', '-password')
      .populate('groupAdmin', '-password');

    if (!updatedChat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if the user is the group admin
    if (updatedChat.groupAdmin._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only admin can rename the group' });
    }

    res.json(updatedChat);
  } catch (error) {
    console.error('Rename group chat error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Add user to a group
// @route   PUT /api/chats/group/:id/add
// @access  Private
const addToGroup = async (req, res) => {
  try {
    const { userId } = req.body;
    const { id } = req.params;

    // Find the chat
    const chat = await Chat.findById(id);

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if the user is the group admin
    if (chat.groupAdmin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only admin can add users to the group' });
    }

    // Check if the user is already in the group
    if (chat.users.includes(userId)) {
      return res.status(400).json({ message: 'User already in the group' });
    }

    // Add the user to the group
    const updatedChat = await Chat.findByIdAndUpdate(
      id,
      { $push: { users: userId } },
      { new: true }
    )
      .populate('users', '-password')
      .populate('groupAdmin', '-password');

    res.json(updatedChat);
  } catch (error) {
    console.error('Add to group error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Remove user from a group
// @route   PUT /api/chats/group/:id/remove
// @access  Private
const removeFromGroup = async (req, res) => {
  try {
    const { userId } = req.body;
    const { id } = req.params;

    // Find the chat
    const chat = await Chat.findById(id);

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if the user is the group admin or removing themselves
    if (
      chat.groupAdmin.toString() !== req.user._id.toString() &&
      userId !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Only admin can remove users from the group' });
    }

    // Check if the user is in the group
    if (!chat.users.includes(userId)) {
      return res.status(400).json({ message: 'User not in the group' });
    }

    // Remove the user from the group
    const updatedChat = await Chat.findByIdAndUpdate(
      id,
      { $pull: { users: userId } },
      { new: true }
    )
      .populate('users', '-password')
      .populate('groupAdmin', '-password');

    res.json(updatedChat);
  } catch (error) {
    console.error('Remove from group error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Leave a group chat
// @route   PUT /api/chats/group/:id/leave
// @access  Private
const leaveGroup = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the chat
    const chat = await Chat.findById(id);

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if the user is in the group
    if (!chat.users.includes(req.user._id)) {
      return res.status(400).json({ message: 'You are not in this group' });
    }

    // If the user is the admin and there are other users, transfer admin role
    if (
      chat.groupAdmin.toString() === req.user._id.toString() &&
      chat.users.length > 1
    ) {
      // Find another user to make admin
      const newAdminId = chat.users.find(
        (user) => user.toString() !== req.user._id.toString()
      );

      // Update the group admin
      await Chat.findByIdAndUpdate(id, { groupAdmin: newAdminId });
    }

    // Remove the user from the group
    const updatedChat = await Chat.findByIdAndUpdate(
      id,
      { $pull: { users: req.user._id } },
      { new: true }
    )
      .populate('users', '-password')
      .populate('groupAdmin', '-password');

    // If no users left, delete the group
    if (updatedChat.users.length === 0) {
      await Chat.findByIdAndDelete(id);
      return res.json({ message: 'Group deleted as no users remain' });
    }

    res.json(updatedChat);
  } catch (error) {
    console.error('Leave group error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Archive a chat
// @route   PUT /api/chats/:id/archive
// @access  Private
const archiveChat = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the chat
    const chat = await Chat.findById(id);

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if the user is part of the chat
    if (!chat.users.includes(req.user._id)) {
      return res.status(403).json({ message: 'You are not part of this chat' });
    }

    // Check if the user has already archived the chat
    const userArchiveIndex = chat.isArchived.findIndex(
      (archive) => archive.user.toString() === req.user._id.toString()
    );

    if (userArchiveIndex !== -1) {
      // Update the archive status
      chat.isArchived[userArchiveIndex].archived = true;
    } else {
      // Add a new archive entry
      chat.isArchived.push({
        user: req.user._id,
        archived: true
      });
    }

    await chat.save();

    res.json({ message: 'Chat archived successfully' });
  } catch (error) {
    console.error('Archive chat error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Unarchive a chat
// @route   PUT /api/chats/:id/unarchive
// @access  Private
const unarchiveChat = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the chat
    const chat = await Chat.findById(id);

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if the user is part of the chat
    if (!chat.users.includes(req.user._id)) {
      return res.status(403).json({ message: 'You are not part of this chat' });
    }

    // Check if the user has archived the chat
    const userArchiveIndex = chat.isArchived.findIndex(
      (archive) => archive.user.toString() === req.user._id.toString()
    );

    if (userArchiveIndex !== -1) {
      // Update the archive status
      chat.isArchived[userArchiveIndex].archived = false;
      await chat.save();
    }

    res.json({ message: 'Chat unarchived successfully' });
  } catch (error) {
    console.error('Unarchive chat error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  accessChat,
  getChats,
  createGroupChat,
  renameGroupChat,
  addToGroup,
  removeFromGroup,
  leaveGroup,
  archiveChat,
  unarchiveChat
};