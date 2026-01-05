const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const User = require('../models/User');
const Comment = require('../models/Comment');
require('dotenv').config();

async function clearAllData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Delete all blogs
    const deletedBlogs = await Blog.deleteMany({});
    console.log(`Deleted ${deletedBlogs.deletedCount} blogs`);

    // Delete all comments
    const deletedComments = await Comment.deleteMany({});
    console.log(`Deleted ${deletedComments.deletedCount} comments`);

    // Delete all users (optional - uncomment if you want to delete users too)
    // const deletedUsers = await User.deleteMany({});
    // console.log(`Deleted ${deletedUsers.deletedCount} users`);

    console.log('All demo data and blogs have been cleared successfully!');
    
  } catch (error) {
    console.error('Error clearing data:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

clearAllData();