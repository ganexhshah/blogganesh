const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Comment = require('../models/Comment');
const Blog = require('../models/Blog');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @desc    Get comments for a blog
// @route   GET /api/comments/blog/:blogId
// @access  Public
router.get('/blog/:blogId', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('sort').optional().isIn(['latest', 'oldest', 'popular'])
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
    
    // Check if blog exists
    const blog = await Blog.findById(req.params.blogId);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Build sort options
    let sortBy = 'createdAt';
    let sortOrder = -1;
    
    switch (req.query.sort) {
      case 'oldest':
        sortOrder = 1;
        break;
      case 'popular':
        sortBy = 'likesCount';
        sortOrder = -1;
        break;
      default:
        sortBy = 'createdAt';
        sortOrder = -1;
    }

    const comments = await Comment.getCommentsWithReplies(req.params.blogId, {
      page,
      limit,
      sortBy,
      sortOrder
    });

    const total = await Comment.countDocuments({
      blog: req.params.blogId,
      parentComment: null,
      status: 'active'
    });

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
      count: comments.length,
      pagination,
      data: comments
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Create new comment
// @route   POST /api/comments
// @access  Private
router.post('/', protect, [
  body('content').trim().isLength({ min: 1, max: 500 }).withMessage('Comment must be between 1 and 500 characters'),
  body('blog').isMongoId().withMessage('Valid blog ID is required'),
  body('parentComment').optional().isMongoId().withMessage('Valid parent comment ID required')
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

    const { content, blog, parentComment } = req.body;

    // Check if blog exists and allows comments
    const blogPost = await Blog.findById(blog);
    if (!blogPost) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    if (!blogPost.allowComments) {
      return res.status(403).json({
        success: false,
        message: 'Comments are disabled for this blog'
      });
    }

    // If it's a reply, check if parent comment exists
    if (parentComment) {
      const parentCommentDoc = await Comment.findById(parentComment);
      if (!parentCommentDoc) {
        return res.status(404).json({
          success: false,
          message: 'Parent comment not found'
        });
      }

      // Ensure parent comment belongs to the same blog
      if (parentCommentDoc.blog.toString() !== blog) {
        return res.status(400).json({
          success: false,
          message: 'Parent comment does not belong to this blog'
        });
      }
    }

    const comment = await Comment.create({
      content,
      blog,
      author: req.user.id,
      parentComment: parentComment || null
    });

    await comment.populate('author', 'name avatar');

    // Update user stats
    await req.user.updateStats();

    res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      data: comment
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Update comment
// @route   PUT /api/comments/:id
// @access  Private
router.put('/:id', protect, [
  body('content').trim().isLength({ min: 1, max: 500 }).withMessage('Comment must be between 1 and 500 characters')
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

    let comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check ownership
    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this comment'
      });
    }

    // Check if comment is not too old (e.g., 15 minutes)
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    if (comment.createdAt < fifteenMinutesAgo) {
      return res.status(403).json({
        success: false,
        message: 'Comment can only be edited within 15 minutes of posting'
      });
    }

    comment.content = req.body.content;
    await comment.save();
    await comment.populate('author', 'name avatar');

    res.json({
      success: true,
      message: 'Comment updated successfully',
      data: comment
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check ownership or admin role
    if (comment.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment'
      });
    }

    // Soft delete the comment
    await comment.softDelete();

    // Update user stats
    const user = await User.findById(comment.author);
    await user.updateStats();

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Like/Unlike comment
// @route   POST /api/comments/:id/like
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    if (comment.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Cannot like this comment'
      });
    }

    await comment.toggleLike(req.user.id);

    res.json({
      success: true,
      message: 'Comment like toggled successfully',
      likesCount: comment.likesCount
    });
  } catch (error) {
    console.error('Toggle comment like error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Report comment
// @route   POST /api/comments/:id/report
// @access  Private
router.post('/:id/report', protect, [
  body('reason').isIn(['spam', 'inappropriate', 'harassment', 'other']).withMessage('Valid reason is required')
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

    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    if (comment.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Cannot report this comment'
      });
    }

    // Cannot report own comment
    if (comment.author.toString() === req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Cannot report your own comment'
      });
    }

    await comment.addReport(req.user.id, req.body.reason);

    res.json({
      success: true,
      message: 'Comment reported successfully'
    });
  } catch (error) {
    console.error('Report comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get user's comments
// @route   GET /api/comments/user/:userId
// @access  Public
router.get('/user/:userId', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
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

    const comments = await Comment.find({
      author: req.params.userId,
      status: 'active'
    })
      .populate('blog', 'title slug')
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(startIndex);

    const total = await Comment.countDocuments({
      author: req.params.userId,
      status: 'active'
    });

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
    console.error('Get user comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;