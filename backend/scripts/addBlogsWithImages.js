const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const User = require('../models/User');
require('dotenv').config();

const blogsWithImages = [
  {
    title: "Getting Started with React Hooks",
    slug: "getting-started-with-react-hooks",
    excerpt: "Learn how to use React Hooks to manage state and side effects in functional components.",
    content: `<p>React Hooks revolutionized how we write React components. In this comprehensive guide, we'll explore the most commonly used hooks and how they can simplify your code.</p>

<h2>What are React Hooks?</h2>

<p>Hooks are functions that let you "hook into" React state and lifecycle features from function components. They were introduced in React 16.8 and have become the standard way to write React components.</p>

<h2>useState Hook</h2>

<p>The useState hook allows you to add state to functional components:</p>

<pre><code class="language-javascript">import React, { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    &lt;div&gt;
      &lt;p&gt;You clicked {count} times&lt;/p&gt;
      &lt;button onClick={() =&gt; setCount(count + 1)}&gt;
        Click me
      &lt;/button&gt;
    &lt;/div&gt;
  );
}</code></pre>

<p>React Hooks provide a more direct API to the React concepts you already know. They offer a powerful and flexible way to reuse stateful logic between components.</p>`,
    categories: ['TECHNOLOGY', 'TUTORIAL'],
    tags: ['react', 'javascript', 'frontend'],
    status: 'published',
    views: 1250,
    likesCount: 45,
    readTime: 8,
    featuredImage: {
      url: 'https://res.cloudinary.com/demo/image/upload/c_scale,w_800/v1312461204/sample.jpg',
      alt: 'React Hooks Tutorial'
    }
  },
  {
    title: "Building Scalable Node.js Applications",
    slug: "building-scalable-nodejs-applications",
    excerpt: "Best practices and patterns for building scalable and maintainable Node.js applications.",
    content: `<p>Node.js has become one of the most popular platforms for building server-side applications. In this article, we'll explore best practices for building scalable Node.js applications.</p>

<h2>Architecture Patterns</h2>

<p>Building scalable Node.js applications requires careful planning and adherence to best practices. Focus on clean architecture, proper error handling, and performance optimization.</p>`,
    categories: ['TECHNOLOGY', 'TUTORIAL'],
    tags: ['nodejs', 'javascript', 'backend'],
    status: 'published',
    views: 890,
    likesCount: 32,
    readTime: 12,
    featuredImage: {
      url: 'https://res.cloudinary.com/demo/image/upload/c_scale,w_800/v1571218039/woman.jpg',
      alt: 'Node.js Development'
    }
  },
  {
    title: "The Future of Remote Work",
    slug: "the-future-of-remote-work",
    excerpt: "Exploring how remote work is reshaping the business landscape and what it means for the future.",
    content: `<p>The COVID-19 pandemic accelerated the adoption of remote work, fundamentally changing how we think about work and productivity. Let's explore what the future holds.</p>

<p>The future of work is flexible, technology-enabled, and focused on outcomes rather than location.</p>`,
    categories: ['BUSINESS', 'TRENDS'],
    tags: ['remote work', 'productivity', 'business'],
    status: 'published',
    views: 2100,
    likesCount: 78,
    readTime: 6,
    featuredImage: {
      url: 'https://res.cloudinary.com/demo/image/upload/c_scale,w_800/v1566394116/balloons.jpg',
      alt: 'Remote Work Future'
    }
  },
  {
    title: "Modern UI/UX Design Principles",
    slug: "modern-ui-ux-design-principles",
    excerpt: "Essential design principles every designer should know to create exceptional user experiences.",
    content: `<p>Great design is invisible. It seamlessly guides users through their journey while solving real problems. Here are the fundamental principles of modern UI/UX design.</p>

<p>Great design is an iterative process. Start with user needs, apply solid principles, and continuously refine based on feedback and data.</p>`,
    categories: ['TUTORIAL', 'REVIEW'],
    tags: ['ui/ux', 'design', 'user experience'],
    status: 'published',
    views: 1680,
    likesCount: 92,
    readTime: 10,
    featuredImage: {
      url: 'https://res.cloudinary.com/demo/image/upload/c_scale,w_800/v1566394116/bike.jpg',
      alt: 'UI/UX Design'
    }
  },
  {
    title: "AI and Machine Learning in 2025",
    slug: "ai-machine-learning-2025",
    excerpt: "Exploring the latest trends and developments in artificial intelligence and machine learning.",
    content: `<p>Artificial Intelligence and Machine Learning continue to evolve at a rapid pace. Let's explore the key trends and developments shaping 2025.</p>

<p>The future of AI lies not in replacing humans, but in augmenting human capabilities and solving complex global challenges.</p>`,
    categories: ['TECHNOLOGY', 'TRENDS'],
    tags: ['ai/ml', 'technology', 'innovation'],
    status: 'published',
    views: 3200,
    likesCount: 156,
    readTime: 15,
    featuredImage: {
      url: 'https://res.cloudinary.com/demo/image/upload/c_scale,w_800/v1566394116/cld-sample-5.jpg',
      alt: 'AI and Machine Learning'
    }
  }
];

async function addBlogsWithImages() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing blogs
    await Blog.deleteMany({});
    console.log('Cleared existing blogs');

    // Find or create a default author
    let author = await User.findOne({ email: 'admin@example.com' });
    
    if (!author) {
      author = await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        role: 'admin',
        isVerified: true
      });
      console.log('Created default author');
    }

    // Add blogs with images
    for (const blogData of blogsWithImages) {
      const blog = await Blog.create({
        ...blogData,
        author: author._id,
        publishedAt: new Date()
      });
      console.log(`Created blog: ${blog.title}`);
    }

    console.log('Blogs with images added successfully!');
    
  } catch (error) {
    console.error('Error adding blogs with images:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

addBlogsWithImages();