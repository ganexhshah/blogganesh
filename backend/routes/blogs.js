const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult, query } = require('express-validator');
const Blog = require('../models/Blog');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { uploadImage } = require('../config/cloudinary');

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

// @desc    Get all blogs
// @route   GET /api/blogs
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('category').optional().isLength({ min: 1 }).withMessage('Category cannot be empty'),
  query('sort').optional().isIn(['latest', 'oldest', 'popular', 'trending'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // Build query
    let query = { status: 'published' };
    
    if (req.query.category) {
      // Handle case-insensitive category matching
      query.categories = { $regex: new RegExp(req.query.category, 'i') };
    }
    
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { excerpt: { $regex: req.query.search, $options: 'i' } },
        { content: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    if (req.query.tags) {
      const tags = req.query.tags.split(',').map(tag => tag.trim());
      query.tags = { $in: tags.map(tag => new RegExp(tag, 'i')) };
    }

    // Build sort
    let sort = {};
    switch (req.query.sort) {
      case 'oldest':
        sort = { publishedAt: 1 };
        break;
      case 'popular':
        sort = { likesCount: -1, views: -1 };
        break;
      case 'trending':
        sort = { views: -1, createdAt: -1 };
        break;
      default:
        sort = { publishedAt: -1 };
    }

    const blogs = await Blog.find(query)
      .populate('author', 'name avatar bio')
      .select('title slug excerpt featuredImage categories tags views likesCount createdAt publishedAt readTime')
      .sort(sort)
      .limit(limit)
      .skip(startIndex);

    const total = await Blog.countDocuments(query);

    // Pagination info
    const pagination = {
      current: page,
      pages: Math.ceil(total / limit),
      total,
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    };

    res.json({
      success: true,
      count: blogs.length,
      pagination,
      data: blogs
    });
  } catch (error) {
    console.error('Get blogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get single blog
// @route   GET /api/blogs/:slug
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, status: 'published' })
      .populate('author', 'name avatar bio socialLinks stats')
      .populate('comments');

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Increment views with basic spam protection
    const clientIP = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;
    const userAgent = req.get('User-Agent') || '';
    
    // Create a simple session key based on IP and User-Agent
    const sessionKey = `view_${blog._id}_${clientIP}_${userAgent}`;
    
    // Check if this session has already viewed this blog recently (within 1 hour)
    const viewCooldown = 60 * 60 * 1000; // 1 hour in milliseconds
    const lastViewTime = req.session?.[sessionKey] || 0;
    const now = Date.now();
    
    if (now - lastViewTime > viewCooldown) {
      // Increment views only if cooldown period has passed
      await blog.incrementViews();
      
      // Store the view time in session (if session is available)
      if (req.session) {
        req.session[sessionKey] = now;
      }
    }

    res.json({
      success: true,
      data: blog
    });
  } catch (error) {
    console.error('Get blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Create new blog
// @route   POST /api/blogs
// @access  Private (Author/Admin)
router.post('/', protect, authorize('author', 'admin'), upload.single('featuredImage'), [
  body('title').trim().isLength({ min: 5, max: 100 }).withMessage('Title must be between 5 and 100 characters'),
  body('excerpt').trim().isLength({ min: 10, max: 300 }).withMessage('Excerpt must be between 10 and 300 characters'),
  body('content').trim().isLength({ min: 100 }).withMessage('Content must be at least 100 characters'),
  body('categories').custom((value) => {
    let categories;
    try {
      categories = typeof value === 'string' ? JSON.parse(value) : value;
    } catch (error) {
      throw new Error('Categories must be valid JSON array');
    }
    if (!Array.isArray(categories) || categories.length === 0) {
      throw new Error('At least one category is required');
    }
    const validCategories = ['TECHNOLOGY', 'BUSINESS', 'TRENDS', 'NEWS', 'TUTORIAL', 'REVIEW', 'OPINION'];
    for (const category of categories) {
      if (!validCategories.includes(category)) {
        throw new Error(`Invalid category: ${category}`);
      }
    }
    return true;
  }),
  body('tags').optional().custom((value) => {
    if (value) {
      let tags;
      try {
        tags = typeof value === 'string' ? JSON.parse(value) : value;
      } catch (error) {
        throw new Error('Tags must be valid JSON array');
      }
      if (!Array.isArray(tags)) {
        throw new Error('Tags must be an array');
      }
    }
    return true;
  })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Clean up uploaded file if validation fails
      if (req.file) {
        const fs = require('fs');
        try {
          fs.unlinkSync(req.file.path);
        } catch (cleanupError) {
          console.error('File cleanup error:', cleanupError);
        }
      }
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Parse JSON fields
    const categories = typeof req.body.categories === 'string' 
      ? JSON.parse(req.body.categories) 
      : req.body.categories;
    
    const tags = req.body.tags 
      ? (typeof req.body.tags === 'string' ? JSON.parse(req.body.tags) : req.body.tags)
      : [];

    const blogData = {
      ...req.body,
      categories,
      tags,
      author: req.user.id
    };

    // Handle featured image upload
    if (req.file) {
      try {
        const result = await uploadImage(req.file, 'blog-images');
        blogData.featuredImage = {
          url: result.url,
          alt: req.body.title
        };
        
        // Clean up temp file
        const fs = require('fs');
        fs.unlinkSync(req.file.path);
      } catch (uploadError) {
        console.error('Image upload error:', uploadError);
        // Clean up temp file
        const fs = require('fs');
        try {
          fs.unlinkSync(req.file.path);
        } catch (cleanupError) {
          console.error('File cleanup error:', cleanupError);
        }
        return res.status(500).json({
          success: false,
          message: 'Failed to upload featured image'
        });
      }
    }

    const blog = await Blog.create(blogData);
    await blog.populate('author', 'name avatar');

    // Update user stats
    await req.user.updateStats();

    res.status(201).json({
      success: true,
      message: 'Blog created successfully',
      data: blog
    });
  } catch (error) {
    console.error('Create blog error:', error);
    
    // Clean up uploaded file if error occurs
    if (req.file) {
      const fs = require('fs');
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupError) {
        console.error('File cleanup error:', cleanupError);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Update blog
// @route   PUT /api/blogs/:id
// @access  Private (Author/Admin)
router.put('/:id', protect, authorize('author', 'admin'), [
  body('title').optional().trim().isLength({ min: 5, max: 100 }),
  body('excerpt').optional().trim().isLength({ min: 10, max: 300 }),
  body('content').optional().trim().isLength({ min: 100 }),
  body('categories').optional().isArray({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    let blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Check ownership (unless admin)
    if (blog.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this blog'
      });
    }

    blog = await Blog.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('author', 'name avatar');

    res.json({
      success: true,
      message: 'Blog updated successfully',
      data: blog
    });
  } catch (error) {
    console.error('Update blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Delete blog
// @route   DELETE /api/blogs/:id
// @access  Private (Author/Admin)
router.delete('/:id', protect, authorize('author', 'admin'), async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Check ownership (unless admin)
    if (blog.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this blog'
      });
    }

    await blog.deleteOne();

    // Update user stats
    const user = await User.findById(blog.author);
    await user.updateStats();

    res.json({
      success: true,
      message: 'Blog deleted successfully'
    });
  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Increment blog views
// @route   POST /api/blogs/:slug/view
// @access  Public
router.post('/:slug/view', async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, status: 'published' });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Enhanced view tracking with spam protection
    const clientIP = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;
    const userAgent = req.get('User-Agent') || '';
    
    // Create a unique session key
    const sessionKey = `view_${blog._id}_${clientIP}_${userAgent}`;
    
    // Check if this session has already viewed this blog recently (within 30 minutes)
    const viewCooldown = 30 * 60 * 1000; // 30 minutes in milliseconds
    const lastViewTime = req.session?.[sessionKey] || 0;
    const now = Date.now();
    
    if (now - lastViewTime > viewCooldown) {
      // Increment views only if cooldown period has passed
      await blog.incrementViews();
      
      // Store the view time in session (if session is available)
      if (req.session) {
        req.session[sessionKey] = now;
      }

      res.json({
        success: true,
        message: 'View counted',
        views: blog.views + 1
      });
    } else {
      res.json({
        success: true,
        message: 'View already counted recently',
        views: blog.views
      });
    }
  } catch (error) {
    console.error('Increment view error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Like/Unlike blog
// @route   POST /api/blogs/:id/like
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    await blog.toggleLike(req.user.id);

    res.json({
      success: true,
      message: 'Blog like toggled successfully',
      likesCount: blog.likesCount
    });
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Bookmark/Unbookmark blog
// @route   POST /api/blogs/:id/bookmark
// @access  Private
router.post('/:id/bookmark', protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    await blog.toggleBookmark(req.user.id);

    res.json({
      success: true,
      message: 'Blog bookmark toggled successfully',
      bookmarksCount: blog.bookmarksCount
    });
  } catch (error) {
    console.error('Toggle bookmark error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get featured blogs
// @route   GET /api/blogs/featured
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 3;
    const blogs = await Blog.getFeatured(limit);

    res.json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (error) {
    console.error('Get featured blogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get blog analytics
// @route   GET /api/blogs/:slug/analytics
// @access  Public
router.get('/:slug/analytics', async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug, status: 'published' })
      .select('title slug views likesCount bookmarksCount createdAt publishedAt');

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Calculate some basic analytics
    const daysSincePublished = Math.floor((Date.now() - new Date(blog.publishedAt).getTime()) / (1000 * 60 * 60 * 24));
    const avgViewsPerDay = daysSincePublished > 0 ? Math.round(blog.views / daysSincePublished) : blog.views;

    res.json({
      success: true,
      data: {
        title: blog.title,
        slug: blog.slug,
        views: blog.views,
        likes: blog.likesCount,
        bookmarks: blog.bookmarksCount,
        publishedAt: blog.publishedAt,
        daysSincePublished,
        avgViewsPerDay,
        engagementRate: blog.views > 0 ? ((blog.likesCount + blog.bookmarksCount) / blog.views * 100).toFixed(2) : 0
      }
    });
  } catch (error) {
    console.error('Get blog analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get trending blogs
// @route   GET /api/blogs/trending
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 5;
    const blogs = await Blog.getTrending(limit);

    res.json({
      success: true,
      count: blogs.length,
      data: blogs
    });
  } catch (error) {
    console.error('Get trending blogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;