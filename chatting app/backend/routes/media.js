const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { upload, handleUploadError } = require('../middleware/uploadMiddleware');
const { 
  uploadMedia, 
  getMediaById, 
  deleteMedia, 
  updateMedia 
} = require('../controllers/mediaController');

// Media routes
router.post('/upload', protect, upload.single('file'), handleUploadError, uploadMedia);
router.get('/:id', protect, getMediaById);
router.delete('/:id', protect, deleteMedia);
router.put('/:id', protect, updateMedia);

module.exports = router;