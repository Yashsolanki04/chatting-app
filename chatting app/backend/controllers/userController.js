const { User, UserSettings } = require('../models');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Search users by name or email
// @route   GET /api/users/search
// @access  Private
const searchUsers = async (req, res) => {
  try {
    const keyword = req.query.keyword
      ? {
          $or: [
            { name: { $regex: req.query.keyword, $options: 'i' } },
            { email: { $regex: req.query.keyword, $options: 'i' } },
            { phoneNumber: { $regex: req.query.keyword, $options: 'i' } }
          ]
        }
      : {};

    // Exclude the current user from search results
    const users = await User.find({
      ...keyword,
      _id: { $ne: req.user._id }
    }).select('-password');

    res.json(users);
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Add user to contacts
// @route   POST /api/users/contacts
// @access  Private
const addContact = async (req, res) => {
  try {
    const { userId } = req.body;

    // Check if user exists
    const contactUser = await User.findById(userId);
    if (!contactUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get current user
    const currentUser = await User.findById(req.user._id);

    // Check if user is already in contacts
    if (currentUser.contacts.includes(userId)) {
      return res.status(400).json({ message: 'User already in contacts' });
    }

    // Add user to contacts
    currentUser.contacts.push(userId);
    await currentUser.save();

    res.json({ message: 'Contact added successfully', contacts: currentUser.contacts });
  } catch (error) {
    console.error('Add contact error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Remove user from contacts
// @route   DELETE /api/users/contacts/:id
// @access  Private
const removeContact = async (req, res) => {
  try {
    const contactId = req.params.id;

    // Get current user
    const currentUser = await User.findById(req.user._id);

    // Check if user is in contacts
    if (!currentUser.contacts.includes(contactId)) {
      return res.status(400).json({ message: 'User not in contacts' });
    }

    // Remove user from contacts
    currentUser.contacts = currentUser.contacts.filter(
      (contact) => contact.toString() !== contactId
    );
    await currentUser.save();

    res.json({ message: 'Contact removed successfully', contacts: currentUser.contacts });
  } catch (error) {
    console.error('Remove contact error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user contacts
// @route   GET /api/users/contacts
// @access  Private
const getContacts = async (req, res) => {
  try {
    // Get current user with populated contacts
    const user = await User.findById(req.user._id).populate('contacts', '-password');

    res.json(user.contacts);
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Block a user
// @route   POST /api/users/block
// @access  Private
const blockUser = async (req, res) => {
  try {
    const { userId } = req.body;

    // Check if user exists
    const userToBlock = await User.findById(userId);
    if (!userToBlock) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get current user's settings
    const userSettings = await UserSettings.findOne({ user: req.user._id });

    // Check if user is already blocked
    if (userSettings.privacy.blockedContacts.includes(userId)) {
      return res.status(400).json({ message: 'User already blocked' });
    }

    // Add user to blocked contacts
    userSettings.privacy.blockedContacts.push(userId);
    await userSettings.save();

    res.json({ message: 'User blocked successfully' });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Unblock a user
// @route   POST /api/users/unblock
// @access  Private
const unblockUser = async (req, res) => {
  try {
    const { userId } = req.body;

    // Get current user's settings
    const userSettings = await UserSettings.findOne({ user: req.user._id });

    // Check if user is blocked
    if (!userSettings.privacy.blockedContacts.includes(userId)) {
      return res.status(400).json({ message: 'User is not blocked' });
    }

    // Remove user from blocked contacts
    userSettings.privacy.blockedContacts = userSettings.privacy.blockedContacts.filter(
      (contact) => contact.toString() !== userId
    );
    await userSettings.save();

    res.json({ message: 'User unblocked successfully' });
  } catch (error) {
    console.error('Unblock user error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get blocked users
// @route   GET /api/users/blocked
// @access  Private
const getBlockedUsers = async (req, res) => {
  try {
    // Get current user's settings with populated blocked contacts
    const userSettings = await UserSettings.findOne({ user: req.user._id }).populate(
      'privacy.blockedContacts',
      '-password'
    );

    res.json(userSettings.privacy.blockedContacts);
  } catch (error) {
    console.error('Get blocked users error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update user online status
// @route   PUT /api/users/status
// @access  Private
const updateOnlineStatus = async (req, res) => {
  try {
    const { isOnline } = req.body;

    // Update user's online status
    const user = await User.findById(req.user._id);
    user.isOnline = isOnline;
    
    if (!isOnline) {
      user.lastSeen = Date.now();
    }
    
    await user.save();

    res.json({ message: 'Status updated successfully', isOnline, lastSeen: user.lastSeen });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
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
};