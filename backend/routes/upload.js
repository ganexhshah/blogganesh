const express = require('express');
const multer = require('multer');
const path = require('path');
const { uploadImage, deleteImage } = require('../config/cloudinary');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/temp/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Check file type
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter
});

// @desc    Upload single image (Public)
// @route   POST /api/upload/public
// @access  Public
router.post('/public', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    // Upload to Cloudinary
    const result = await uploadImage(req.file, 'public-uploads');

    // Clean up temp file
    const fs = require('fs');
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        url: result.url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        size: result.bytes
      }
    });
  } catch (error) {
    console.error('Public image upload error:', error);
    
    // Clean up temp file if it exists
    if (req.file && req.file.path) {
      const fs = require('fs');
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Temp file cleanup error:', cleanupError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Image upload failed'
    });
  }
});

// @desc    Upload single image
// @route   POST /api/upload/image
// @access  Private
router.post('/image', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    // Upload to Cloudinary
    const result = await uploadImage(req.file, 'blog-images');

    // Clean up temp file
    const fs = require('fs');
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        url: result.url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        size: result.bytes
      }
    });
  } catch (error) {
    console.error('Image upload error:', error);
    
    // Clean up temp file if it exists
    if (req.file && req.file.path) {
      const fs = require('fs');
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Temp file cleanup error:', cleanupError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Image upload failed'
    });
  }
});

// @desc    Upload multiple images
// @route   POST /api/upload/images
// @access  Private
router.post('/images', protect, upload.array('images', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No image files provided'
      });
    }

    const uploadPromises = req.files.map(file => uploadImage(file, 'blog-images'));
    const results = await Promise.all(uploadPromises);

    // Clean up temp files
    const fs = require('fs');
    req.files.forEach(file => {
      try {
        fs.unlinkSync(file.path);
      } catch (error) {
        console.error('Temp file cleanup error:', error);
      }
    });

    const uploadedImages = results.map(result => ({
      url: result.url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      size: result.bytes
    }));

    res.json({
      success: true,
      message: 'Images uploaded successfully',
      data: uploadedImages
    });
  } catch (error) {
    console.error('Multiple images upload error:', error);
    
    // Clean up temp files
    if (req.files) {
      const fs = require('fs');
      req.files.forEach(file => {
        try {
          fs.unlinkSync(file.path);
        } catch (cleanupError) {
          console.error('Temp file cleanup error:', cleanupError);
        }
      });
    }

    res.status(500).json({
      success: false,
      message: 'Images upload failed'
    });
  }
});

// @desc    Upload avatar
// @route   POST /api/upload/avatar
// @access  Private
router.post('/avatar', protect, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No avatar file provided'
      });
    }

    // Upload to Cloudinary with avatar-specific transformations
    const result = await uploadImage(req.file, 'avatars');

    // Clean up temp file
    const fs = require('fs');
    fs.unlinkSync(req.file.path);

    // Update user's avatar
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    
    // Delete old avatar if it exists and is from Cloudinary
    if (user.avatar && user.avatar.includes('cloudinary')) {
      try {
        const oldPublicId = user.avatar.split('/').pop().split('.')[0];
        await deleteImage(`avatars/${oldPublicId}`);
      } catch (deleteError) {
        console.error('Old avatar deletion error:', deleteError);
      }
    }

    user.avatar = result.url;
    await user.save();

    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        url: result.url,
        publicId: result.public_id
      }
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    
    // Clean up temp file if it exists
    if (req.file && req.file.path) {
      const fs = require('fs');
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('Temp file cleanup error:', cleanupError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Avatar upload failed'
    });
  }
});

// @desc    Delete image
// @route   DELETE /api/upload/image/:publicId
// @access  Private
router.delete('/image/:publicId', protect, authorize('author', 'admin'), async (req, res) => {
  try {
    const { publicId } = req.params;
    
    if (!publicId) {
      return res.status(400).json({
        success: false,
        message: 'Public ID is required'
      });
    }

    await deleteImage(publicId);

    res.json({
      success: true,
      message: 'Image deleted successfully'
    });
  } catch (error) {
    console.error('Image deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Image deletion failed'
    });
  }
});

// @desc    Get upload statistics (Admin only)
// @route   GET /api/upload/stats
// @access  Private/Admin
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const { cloudinary } = require('../config/cloudinary');
    
    // Get Cloudinary usage stats
    const usage = await cloudinary.api.usage();
    
    res.json({
      success: true,
      data: {
        totalImages: usage.resources,
        storageUsed: usage.bytes,
        bandwidth: usage.bandwidth,
        transformations: usage.transformations,
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Upload stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get upload statistics'
    });
  }
});

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 5MB.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum is 5 files.'
      });
    }
  }
  
  if (error.message === 'Only image files are allowed') {
    return res.status(400).json({
      success: false,
      message: 'Only image files are allowed'
    });
  }

  next(error);
});

module.exports = router;