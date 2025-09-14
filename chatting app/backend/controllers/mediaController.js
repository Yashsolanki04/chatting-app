const { Media } = require('../models');
const path = require('path');

// @desc    Upload media file
// @route   POST /api/media/upload
// @access  Private
const uploadMedia = async (req, res) => {
  try {
    // File should be available in req.file thanks to multer middleware
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    // Determine file type based on mimetype
    let fileType = 'document';
    if (req.file.mimetype.startsWith('image/')) {
      fileType = 'image';
    } else if (req.file.mimetype.startsWith('video/')) {
      fileType = 'video';
    } else if (req.file.mimetype.startsWith('audio/')) {
      fileType = 'audio';
    }
    
    // Extract dimensions and duration from request body if provided
    const { dimensions, duration } = req.body;
    
    // Create relative path for public URL
    const relativePath = path.relative(path.join(__dirname, '..', 'uploads'), req.file.path);
    const publicUrl = `/uploads/${relativePath.replace(/\\/g, '/')}`;
    
    // Create a new media record
    const media = await Media.create({
      fileName: req.file.originalname,
      fileType,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      filePath: req.file.path,
      publicUrl,
      dimensions: dimensions ? JSON.parse(dimensions) : undefined,
      duration: duration ? parseFloat(duration) : undefined,
      uploadedBy: req.user._id
    });
    
    // Generate thumbnail if it's an image or video
    // This would be handled by a cloud function or service in a real app
    if (fileType === 'image' || fileType === 'video') {
      // Placeholder for thumbnail generation logic
      media.thumbnail = `${filePath}-thumbnail`;
      await media.save();
    }
    
    res.status(201).json(media);
  } catch (error) {
    console.error('Upload media error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get media by ID
// @route   GET /api/media/:id
// @access  Private
const getMediaById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const media = await Media.findById(id);
    
    if (!media) {
      return res.status(404).json({ message: 'Media not found' });
    }
    
    // Check if the user has permission to access this media
    // This could be based on message access, chat membership, etc.
    // For simplicity, we'll just check if they uploaded it
    if (media.uploadedBy.toString() !== req.user._id.toString()) {
      // In a real app, we would check if the user is part of the chat where this media was shared
      // For now, we'll allow access to all authenticated users
    }
    
    res.json(media);
  } catch (error) {
    console.error('Get media error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete media
// @route   DELETE /api/media/:id
// @access  Private
const deleteMedia = async (req, res) => {
  try {
    const { id } = req.params;
    
    const media = await Media.findById(id);
    
    if (!media) {
      return res.status(404).json({ message: 'Media not found' });
    }
    
    // Check if the user has permission to delete this media
    if (media.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this media' });
    }
    
    // In a real app, we would also delete the file from storage
    // For example: await deleteFromS3(media.filePath);
    
    await Media.findByIdAndDelete(id);
    
    res.json({ message: 'Media deleted successfully' });
  } catch (error) {
    console.error('Delete media error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update media details
// @route   PUT /api/media/:id
// @access  Private
const updateMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const { fileName } = req.body;
    
    const media = await Media.findById(id);
    
    if (!media) {
      return res.status(404).json({ message: 'Media not found' });
    }
    
    // Check if the user has permission to update this media
    if (media.uploadedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this media' });
    }
    
    // Update allowed fields
    if (fileName) {
      media.fileName = fileName;
    }
    
    await media.save();
    
    res.json(media);
  } catch (error) {
    console.error('Update media error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  uploadMedia,
  getMediaById,
  deleteMedia,
  updateMedia
};