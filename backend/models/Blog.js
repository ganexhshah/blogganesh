const mongoose = require('mongoose');
const slugify = require('slugify');

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  excerpt: {
    type: String,
    required: [true, 'Excerpt is required'],
    maxlength: [300, 'Excerpt cannot be more than 300 characters']
  },
  content: {
    type: String,
    required: [true, 'Content is required']
  },
  author: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  featuredImage: {
    url: String,
    publicId: String,
    alt: String
  },
  categories: [{
    type: String,
    required: true,
    enum: ['TECHNOLOGY', 'BUSINESS', 'TRENDS', 'NEWS', 'TUTORIAL', 'REVIEW', 'OPINION']
  }],
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  publishedAt: {
    type: Date
  },
  readTime: {
    type: Number, // in minutes
    default: 1
  },
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  bookmarks: [{
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: [String]
  },
  featured: {
    type: Boolean,
    default: false
  },
  allowComments: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for comments
blogSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'blog',
  count: true
});

// Virtual for likes count
blogSchema.virtual('likesCount').get(function() {
  return this.likes ? this.likes.length : 0;
});

// Virtual for bookmarks count
blogSchema.virtual('bookmarksCount').get(function() {
  return this.bookmarks ? this.bookmarks.length : 0;
});

// Create slug from title
blogSchema.pre('save', function(next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

// Set publishedAt when status changes to published
blogSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// Calculate read time based on content
blogSchema.pre('save', function(next) {
  if (this.isModified('content')) {
    const wordsPerMinute = 200;
    const wordCount = this.content.split(/\s+/).length;
    this.readTime = Math.ceil(wordCount / wordsPerMinute);
  }
  next();
});

// Static method to get trending blogs
blogSchema.statics.getTrending = function(limit = 5) {
  return this.find({ status: 'published' })
    .sort({ views: -1, createdAt: -1 })
    .limit(limit)
    .populate('author', 'name avatar')
    .select('title slug excerpt featuredImage views likesCount createdAt');
};

// Static method to get featured blogs
blogSchema.statics.getFeatured = function(limit = 3) {
  return this.find({ status: 'published', featured: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('author', 'name avatar')
    .select('title slug excerpt featuredImage views likesCount createdAt');
};

// Instance method to increment views
blogSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Instance method to toggle like
blogSchema.methods.toggleLike = function(userId) {
  const existingLike = this.likes.find(like => like.user.toString() === userId.toString());
  
  if (existingLike) {
    this.likes = this.likes.filter(like => like.user.toString() !== userId.toString());
  } else {
    this.likes.push({ user: userId });
  }
  
  return this.save();
};

// Instance method to toggle bookmark
blogSchema.methods.toggleBookmark = function(userId) {
  const existingBookmark = this.bookmarks.find(bookmark => bookmark.user.toString() === userId.toString());
  
  if (existingBookmark) {
    this.bookmarks = this.bookmarks.filter(bookmark => bookmark.user.toString() !== userId.toString());
  } else {
    this.bookmarks.push({ user: userId });
  }
  
  return this.save();
};

// Indexes for better query performance
blogSchema.index({ slug: 1 });
blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ author: 1, status: 1 });
blogSchema.index({ categories: 1, status: 1 });
blogSchema.index({ tags: 1, status: 1 });
blogSchema.index({ views: -1 });
blogSchema.index({ featured: 1, status: 1 });

// Text index for search
blogSchema.index({
  title: 'text',
  excerpt: 'text',
  content: 'text',
  tags: 'text'
});

module.exports = mongoose.model('Blog', blogSchema);