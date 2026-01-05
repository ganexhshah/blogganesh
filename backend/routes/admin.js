const express = require('express');
const { query, validationResult } = require('express-validator');
const Blog = require('../models/Blog');
const User = require('../models/User');
const Comment = require('../models/Comment');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply admin protection to all routes
router.use(protect);
router.use(authorize('admin', 'author'));

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard/stats
// @access  Private (Admin/Author)
router.get('/dashboard/stats', async (req, res) => {
  try {
    const [totalBlogs, totalUsers, totalComments, recentBlogs] = await Promise.all([
      Blog.countDocuments(),
      User.countDocuments(),
      Comment.countDocuments(),
      Blog.find()
        .populate('author', 'name avatar')
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title slug status views likesCount createdAt author')
    ]);

    // Calculate total views
    const viewsAggregation = await Blog.aggregate([
      { $group: { _id: null, totalViews: { $sum: '$views' } } }
    ]);
    const totalViews = viewsAggregation[0]?.totalViews || 0;

    res.json({
      success: true,
      data: {
        totalBlogs,
        totalUsers,
        totalComments,
        totalViews,
        recentBlogs
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get all blogs for admin
// @route   GET /api/admin/blogs
// @access  Private (Admin/Author)
router.get('/blogs', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('status').optional().isIn(['draft', 'published', 'archived']),
  query('search').optional().isString()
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

    // Build query - authors can only see their own blogs, admins see all
    let query = {};
    if (req.user.role === 'author') {
      query.author = req.user.id;
    }

    if (req.query.status) {
      query.status = req.query.status;
    }

    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { excerpt: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const blogs = await Blog.find(query)
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(startIndex);

    const total = await Blog.countDocuments(query);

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
    console.error('Admin get blogs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get single blog by ID for admin
// @route   GET /api/admin/blogs/:id
// @access  Private (Admin/Author)
router.get('/blogs/:id', async (req, res) => {
  try {
    let query = { _id: req.params.id };
    
    // Authors can only access their own blogs
    if (req.user.role === 'author') {
      query.author = req.user.id;
    }

    const blog = await Blog.findOne(query)
      .populate('author', 'name avatar bio');

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    res.json({
      success: true,
      data: blog
    });
  } catch (error) {
    console.error('Admin get blog error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get all users for admin
// @route   GET /api/admin/users
// @access  Private (Admin only)
router.get('/users', authorize('admin'), [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('role').optional().isIn(['user', 'author', 'admin']),
  query('search').optional().isString()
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

    let query = { isActive: true };

    if (req.query.role) {
      query.role = req.query.role;
    }

    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('name email avatar role stats createdAt isActive')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(startIndex);

    const total = await User.countDocuments(query);

    const pagination = {
      current: page,
      pages: Math.ceil(total / limit),
      total,
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    };

    res.json({
      success: true,
      count: users.length,
      pagination,
      data: users
    });
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin only)
router.put('/users/:id/role', authorize('admin'), async (req, res) => {
  try {
    const { role } = req.body;

    if (!['user', 'author', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('name email role');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
router.delete('/users/:id', authorize('admin'), async (req, res) => {
  try {
    // Prevent admin from deleting themselves
    if (req.params.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Soft delete by setting isActive to false
    user.isActive = false;
    await user.save();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get all comments for admin
// @route   GET /api/admin/comments
// @access  Private (Admin/Author)
router.get('/comments', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('search').optional().isString()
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

    let query = {};

    if (req.query.search) {
      query.content = { $regex: req.query.search, $options: 'i' };
    }

    const comments = await Comment.find(query)
      .populate('author', 'name avatar')
      .populate('blog', 'title slug')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(startIndex);

    const total = await Comment.countDocuments(query);

    const pagination = {
      current: page,
      pages: Math.ceil(total / limit),
      total,
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    };

    res.json({
      success: true,
      count: comments.length,
      pagination,
      data: comments
    });
  } catch (error) {
    console.error('Admin get comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Approve comment
// @route   PUT /api/admin/comments/:id/approve
// @access  Private (Admin/Author)
router.put('/comments/:id/approve', async (req, res) => {
  try {
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    ).populate('author', 'name avatar');

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    res.json({
      success: true,
      message: 'Comment approved successfully',
      data: comment
    });
  } catch (error) {
    console.error('Approve comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Reject comment
// @route   PUT /api/admin/comments/:id/reject
// @access  Private (Admin/Author)
router.put('/comments/:id/reject', async (req, res) => {
  try {
    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    ).populate('author', 'name avatar');

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    res.json({
      success: true,
      message: 'Comment rejected successfully',
      data: comment
    });
  } catch (error) {
    console.error('Reject comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get analytics data
// @route   GET /api/admin/analytics
// @access  Private (Admin/Author)
router.get('/analytics', async (req, res) => {
  try {
    const timeRange = req.query.timeRange || '30d';
    
    // Calculate date range
    let startDate = new Date();
    switch (timeRange) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    // Get basic counts
    const [totalBlogs, totalUsers, totalComments] = await Promise.all([
      Blog.countDocuments(),
      User.countDocuments(),
      Comment.countDocuments()
    ]);

    // Get total views
    const viewsAggregation = await Blog.aggregate([
      { $group: { _id: null, totalViews: { $sum: '$views' } } }
    ]);
    const totalViews = viewsAggregation[0]?.totalViews || 0;

    // Get top posts
    const topPosts = await Blog.find({ status: 'published' })
      .select('title slug views')
      .sort({ views: -1 })
      .limit(5);

    // Mock growth data (you can implement real growth calculation)
    const mockAnalytics = {
      totalViews,
      totalUsers,
      totalPosts: totalBlogs,
      totalComments,
      viewsGrowth: 12.5,
      usersGrowth: 8.3,
      postsGrowth: 15.7,
      commentsGrowth: 22.1,
      topPosts: topPosts.map(post => ({
        title: post.title,
        views: post.views,
        slug: post.slug
      })),
      monthlyViews: [
        { month: 'Jan', views: 3200 },
        { month: 'Feb', views: 3800 },
        { month: 'Mar', views: 4200 },
        { month: 'Apr', views: 3900 },
        { month: 'May', views: 4500 },
        { month: 'Jun', views: 5100 }
      ],
      userActivity: [
        { date: '2025-01-01', users: 45 },
        { date: '2025-01-02', users: 52 },
        { date: '2025-01-03', users: 38 },
        { date: '2025-01-04', users: 61 },
        { date: '2025-01-05', users: 48 }
      ]
    };

    res.json({
      success: true,
      data: mockAnalytics
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get site settings
// @route   GET /api/admin/settings
// @access  Private (Admin only)
router.get('/settings', authorize('admin'), async (req, res) => {
  try {
    // Mock settings - you can implement a Settings model
    const settings = {
      siteName: 'My Blog',
      siteDescription: 'A modern blog built with Next.js',
      siteUrl: 'https://myblog.com',
      adminEmail: 'admin@myblog.com',
      emailProvider: 'smtp',
      enableRegistration: true,
      requireEmailVerification: true,
      enableCommentModeration: true,
      maxLoginAttempts: 5,
      emailNotifications: true,
      commentNotifications: true,
      newUserNotifications: false,
      theme: 'light',
      primaryColor: '#3C50E0',
      postsPerPage: 10,
      allowComments: true,
      autoPublish: false,
      enableSEO: true
    };

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Update site settings
// @route   PUT /api/admin/settings
// @access  Private (Admin only)
router.put('/settings', authorize('admin'), async (req, res) => {
  try {
    // Mock settings update - you can implement a Settings model
    console.log('Updating settings:', req.body);

    res.json({
      success: true,
      message: 'Settings updated successfully'
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;