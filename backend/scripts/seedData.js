const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

// Sample data
const users = [
  {
    name: 'Ganesh Shah',
    email: 'ganesh@example.com',
    password: 'password123',
    role: 'admin',
    bio: 'Full-stack developer and tech writer passionate about modern web technologies. Sharing insights on React, Node.js, and the future of web development.',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    isVerified: true,
    socialLinks: {
      website: 'https://ganeshshah.dev',
      twitter: 'ganeshshah',
      linkedin: 'ganesh-shah',
      github: 'ganeshshah'
    }
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'user',
    bio: 'Software engineer with a passion for clean code and user experience.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    isVerified: true
  },
  {
    name: 'Sarah Miller',
    email: 'sarah@example.com',
    password: 'password123',
    role: 'user',
    bio: 'HR professional interested in the future of work and remote collaboration.',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    isVerified: true
  },
  {
    name: 'Mike Kumar',
    email: 'mike@example.com',
    password: 'password123',
    role: 'user',
    bio: 'Tech enthusiast and continuous learner.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    isVerified: true
  }
];

const blogs = [
  {
    title: 'How Tech Shapes the Future of Work in 2025',
    excerpt: 'The workplace is evolving at an unprecedented pace, driven by technological innovations that are reshaping how we work, collaborate, and think about productivity.',
    content: `
      <p>The workplace is evolving at an unprecedented pace, driven by technological innovations that are reshaping how we work, collaborate, and think about productivity.</p>
      
      <p>In today's ever-evolving world, storytelling has become a powerful tool for connection. Technology is not just changing what we do—it's fundamentally altering where, when, and how we work. From artificial intelligence automating routine tasks to virtual reality enabling immersive remote collaboration, the future of work is being written in code.</p>
      
      <h2>The Rise of Remote-First Culture</h2>
      
      <p>The pandemic accelerated a trend that was already underway: the shift toward remote and hybrid work models. But this isn't just about working from home—it's about creating a distributed workforce that can tap into global talent pools and operate across time zones seamlessly.</p>
      
      <p>Companies are investing heavily in digital infrastructure to support this new reality. Cloud computing, collaboration platforms, and project management tools have become the backbone of modern organizations. The result? Increased flexibility, reduced overhead costs, and access to a broader range of talent.</p>
      
      <h2>Artificial Intelligence as a Collaborative Partner</h2>
      
      <p>Rather than replacing human workers, AI is increasingly becoming a collaborative partner. Machine learning algorithms can analyze vast datasets to provide insights that inform strategic decisions, while automation handles repetitive tasks, freeing up human workers to focus on creative and strategic work.</p>
      
      <p>This shift requires workers to develop new skills—not just technical skills, but also the ability to work alongside AI systems effectively. The most successful professionals of 2025 will be those who can leverage AI to amplify their capabilities rather than compete with it.</p>
      
      <h2>The Skills Revolution</h2>
      
      <p>As technology continues to evolve, so too must our skill sets. The half-life of technical skills is shrinking, making continuous learning not just beneficial but essential. Organizations are responding by investing in upskilling and reskilling programs, recognizing that their workforce's adaptability is a competitive advantage.</p>
      
      <p>The most in-demand skills combine technical proficiency with uniquely human capabilities: emotional intelligence, creative problem-solving, and the ability to navigate complex, ambiguous situations. These skills become more valuable as routine tasks become automated.</p>
      
      <h2>Looking Ahead</h2>
      
      <p>The future of work isn't just about technology—it's about how we adapt to and shape the technological landscape around us. Organizations that embrace flexibility, invest in their people, and maintain a human-centered approach to technology adoption will thrive in this new era.</p>
      
      <p>As we move forward, the key is not to fear change but to embrace it as an opportunity to create more meaningful, productive, and fulfilling work experiences. The future of work is bright, and it's being shaped by the choices we make today.</p>
    `,
    categories: ['TECHNOLOGY', 'BUSINESS'],
    tags: ['future-of-work', 'technology', 'remote-work', 'ai', 'productivity'],
    status: 'published',
    featured: true,
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=1200&h=800&fit=crop',
      alt: 'Future of work technology'
    },
    views: 1250
  },
  {
    title: 'The Future of Work: Tech and Remote Trends',
    excerpt: 'Find out why 2024 is predicted to be a pivotal year for sports technology and its impact on the industry. Discover emerging trends and innovations.',
    content: `
      <p>The landscape of work continues to evolve rapidly, with technology serving as the primary catalyst for change. As we navigate through 2025, several key trends are emerging that will define how we work, collaborate, and succeed in the digital age.</p>
      
      <h2>Remote Work Evolution</h2>
      
      <p>Remote work has evolved from a temporary pandemic solution to a permanent fixture in the modern workplace. Companies are now designing their entire operational strategies around distributed teams, leading to innovative approaches in management, communication, and productivity measurement.</p>
      
      <h2>Technology Integration</h2>
      
      <p>The integration of advanced technologies like AI, machine learning, and automation tools has become essential for maintaining competitive advantage. Organizations are leveraging these technologies not to replace human workers, but to augment their capabilities and free them up for more strategic, creative work.</p>
      
      <h2>Skills Development</h2>
      
      <p>The rapid pace of technological change has made continuous learning and skill development more important than ever. Workers who can adapt quickly and learn new technologies will be the most valuable assets in the future economy.</p>
    `,
    categories: ['TRENDS', 'BUSINESS'],
    tags: ['remote-work', 'technology-trends', 'workplace-evolution'],
    status: 'published',
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=800&fit=crop',
      alt: 'Remote work technology trends'
    },
    views: 856
  },
  {
    title: 'Remote Work Trends in the Digital Age',
    excerpt: 'Discover the cutting-edge tech gadgets making travel smarter and more convenient in 2024. Explore innovative solutions for modern professionals.',
    content: `
      <p>The digital age has fundamentally transformed how we approach work, with remote work becoming not just an option but a preferred mode of operation for many organizations and professionals.</p>
      
      <h2>Digital Transformation</h2>
      
      <p>Companies are undergoing massive digital transformations to support remote work effectively. This includes investing in cloud infrastructure, collaboration tools, and security measures that enable seamless remote operations.</p>
      
      <h2>Work-Life Balance</h2>
      
      <p>Remote work has brought new challenges and opportunities for work-life balance. While it offers flexibility, it also requires new strategies for maintaining boundaries and ensuring productivity.</p>
      
      <h2>Global Talent Access</h2>
      
      <p>One of the most significant advantages of remote work is the ability to access global talent pools. Companies are no longer limited by geographical boundaries when hiring the best candidates.</p>
    `,
    categories: ['TRENDS', 'TECHNOLOGY'],
    tags: ['remote-work', 'digital-transformation', 'work-life-balance'],
    status: 'published',
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&h=800&fit=crop',
      alt: 'Digital age remote work'
    },
    views: 2100
  }
];

// Seed function
const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Blog.deleteMany({});
    await Comment.deleteMany({});
    
    console.log('🗑️ Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of users) {
      // Don't hash password here - let the User model's pre-save hook handle it
      const user = await User.create(userData);
      createdUsers.push(user);
    }
    
    console.log('👥 Created users');

    // Create blogs (assign to first user - Ganesh Shah)
    const createdBlogs = [];
    for (const blogData of blogs) {
      blogData.author = createdUsers[0]._id;
      blogData.publishedAt = new Date();
      const blog = await Blog.create(blogData);
      createdBlogs.push(blog);
    }
    
    console.log('📝 Created blogs');

    // Create sample comments
    const comments = [
      {
        content: 'Great insights on the future of work! I particularly found the section on AI as a collaborative partner very interesting. It\'s refreshing to see a balanced perspective that doesn\'t paint AI as a job killer but rather as a tool for enhancement.',
        author: createdUsers[1]._id, // John Doe
        blog: createdBlogs[0]._id,
        likes: [{ user: createdUsers[2]._id }, { user: createdUsers[3]._id }]
      },
      {
        content: 'As someone working in HR, I can definitely confirm the shift towards remote-first culture. The challenge now is maintaining company culture and ensuring effective collaboration across distributed teams.',
        author: createdUsers[2]._id, // Sarah Miller
        blog: createdBlogs[0]._id,
        likes: [{ user: createdUsers[1]._id }]
      },
      {
        content: 'The skills revolution section really resonates with me. Continuous learning has become essential in tech. What resources would you recommend for staying updated with the latest trends?',
        author: createdUsers[3]._id, // Mike Kumar
        blog: createdBlogs[0]._id,
        likes: [{ user: createdUsers[1]._id }, { user: createdUsers[2]._id }]
      }
    ];

    const createdComments = [];
    for (const commentData of comments) {
      const comment = await Comment.create(commentData);
      createdComments.push(comment);
    }

    // Create a reply to Mike's comment
    await Comment.create({
      content: 'Great question, Mike! I\'d recommend following tech blogs like TechCrunch, Hacker News, and subscribing to newsletters like JavaScript Weekly. Also, platforms like Pluralsight and Udemy are excellent for hands-on learning.',
      author: createdUsers[0]._id, // Ganesh Shah (author reply)
      blog: createdBlogs[0]._id,
      parentComment: createdComments[2]._id,
      likes: [{ user: createdUsers[3]._id }]
    });

    console.log('💬 Created comments');

    // Update user stats
    for (const user of createdUsers) {
      await user.updateStats();
    }

    console.log('📊 Updated user stats');
    console.log('✅ Seed data created successfully!');
    
    // Display created data summary
    console.log('\n📋 Summary:');
    console.log(`Users: ${createdUsers.length}`);
    console.log(`Blogs: ${createdBlogs.length}`);
    console.log(`Comments: ${createdComments.length + 1}`); // +1 for the reply
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed data creation failed:', error);
    process.exit(1);
  }
};

// Run the seed function
const runSeed = async () => {
  await connectDB();
  await seedData();
};

// Check if this script is being run directly
if (require.main === module) {
  runSeed();
}

module.exports = { seedData, connectDB };