const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const User = require('../models/User');
require('dotenv').config();

const sampleBlogs = [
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

<h2>useEffect Hook</h2>

<p>The useEffect hook lets you perform side effects in function components:</p>

<pre><code class="language-javascript">import React, { useState, useEffect } from 'react';

function Example() {
  const [count, setCount] = useState(0);

  useEffect(() =&gt; {
    document.title = \`You clicked \${count} times\`;
  });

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
    readTime: 8
  },
  {
    title: "Building Scalable Node.js Applications",
    slug: "building-scalable-nodejs-applications",
    excerpt: "Best practices and patterns for building scalable and maintainable Node.js applications.",
    content: `<p>Node.js has become one of the most popular platforms for building server-side applications. In this article, we'll explore best practices for building scalable Node.js applications.</p>

<h2>Architecture Patterns</h2>

<h3>MVC Pattern</h3>
<p>The Model-View-Controller pattern helps organize your code:</p>

<pre><code class="language-javascript">// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: String
});

module.exports = mongoose.model('User', userSchema);</code></pre>

<h3>Middleware Pattern</h3>
<p>Express.js middleware allows you to process requests:</p>

<pre><code class="language-javascript">const express = require('express');
const app = express();

// Logging middleware
app.use((req, res, next) =&gt; {
  console.log(\`\${req.method} \${req.path}\`);
  next();
});</code></pre>

<h2>Performance Optimization</h2>

<ol>
<li><strong>Use clustering</strong> to take advantage of multi-core systems</li>
<li><strong>Implement caching</strong> with Redis or Memcached</li>
<li><strong>Optimize database queries</strong> with proper indexing</li>
<li><strong>Use compression</strong> middleware to reduce response sizes</li>
</ol>

<p>Building scalable Node.js applications requires careful planning and adherence to best practices. Focus on clean architecture, proper error handling, and performance optimization.</p>`,
    categories: ['TECHNOLOGY', 'TUTORIAL'],
    tags: ['nodejs', 'javascript', 'backend'],
    status: 'published',
    views: 890,
    likesCount: 32,
    readTime: 12
  },
  {
    title: "The Future of Remote Work",
    slug: "the-future-of-remote-work",
    excerpt: "Exploring how remote work is reshaping the business landscape and what it means for the future.",
    content: `The COVID-19 pandemic accelerated the adoption of remote work, fundamentally changing how we think about work and productivity. Let's explore what the future holds.

## The Remote Work Revolution

Remote work has evolved from a perk to a necessity, and now to a competitive advantage. Companies that embrace remote work are finding benefits in:

- **Talent acquisition**: Access to global talent pool
- **Cost reduction**: Lower office overhead costs
- **Employee satisfaction**: Better work-life balance
- **Productivity**: Reduced commute time and distractions

## Challenges and Solutions

### Communication
- **Challenge**: Maintaining team cohesion
- **Solution**: Regular video calls and async communication tools

### Collaboration
- **Challenge**: Coordinating complex projects
- **Solution**: Project management tools and clear processes

### Company Culture
- **Challenge**: Building relationships remotely
- **Solution**: Virtual team building and informal check-ins

## Technology Enablers

The success of remote work depends heavily on technology:

1. **Video conferencing** platforms like Zoom and Teams
2. **Collaboration tools** like Slack and Microsoft Teams
3. **Project management** software like Asana and Trello
4. **Cloud computing** for accessible file storage

## The Hybrid Model

Many companies are adopting a hybrid approach, combining remote and in-office work. This model offers:

- Flexibility for employees
- Reduced office space requirements
- Maintained face-to-face collaboration opportunities

The future of work is flexible, technology-enabled, and focused on outcomes rather than location.`,
    categories: ['BUSINESS', 'TRENDS'],
    tags: ['remote work', 'productivity', 'business'],
    status: 'published',
    views: 2100,
    likesCount: 78,
    readTime: 6
  },
  {
    title: "Modern UI/UX Design Principles",
    slug: "modern-ui-ux-design-principles",
    excerpt: "Essential design principles every designer should know to create exceptional user experiences.",
    content: `Great design is invisible. It seamlessly guides users through their journey while solving real problems. Here are the fundamental principles of modern UI/UX design.

## User-Centered Design

Everything starts with understanding your users:

### User Research
- Conduct interviews and surveys
- Create user personas
- Map user journeys
- Analyze user behavior data

### Empathy Mapping
Understanding user emotions, thoughts, and motivations is crucial for creating meaningful experiences.

## Core Design Principles

### 1. Clarity
- Use clear, concise language
- Maintain visual hierarchy
- Eliminate unnecessary elements
- Guide users with purposeful design

### 2. Consistency
- Establish design systems
- Use consistent patterns
- Maintain brand coherence
- Create predictable interactions

### 3. Accessibility
- Design for all users
- Follow WCAG guidelines
- Ensure keyboard navigation
- Provide alternative text for images

## Visual Design Elements

### Typography
Choose fonts that enhance readability and reflect your brand personality.

### Color Theory
Use color strategically to:
- Create visual hierarchy
- Convey emotions
- Guide user attention
- Ensure accessibility

### White Space
Effective use of white space:
- Improves readability
- Creates focus
- Reduces cognitive load
- Enhances visual appeal

## Interaction Design

### Micro-interactions
Small animations and feedback that:
- Provide system status
- Guide user actions
- Add personality
- Improve usability

### Progressive Disclosure
Present information in digestible chunks to avoid overwhelming users.

## Testing and Iteration

### Usability Testing
- Conduct regular user testing
- Gather feedback early and often
- Test with real users
- Iterate based on insights

### A/B Testing
Test different design variations to optimize for user engagement and conversion.

Great design is an iterative process. Start with user needs, apply solid principles, and continuously refine based on feedback and data.`,
    categories: ['TUTORIAL', 'REVIEW'],
    tags: ['ui/ux', 'design', 'user experience'],
    status: 'published',
    views: 1680,
    likesCount: 92,
    readTime: 10
  },
  {
    title: "AI and Machine Learning in 2025",
    slug: "ai-machine-learning-2025",
    excerpt: "Exploring the latest trends and developments in artificial intelligence and machine learning.",
    content: `Artificial Intelligence and Machine Learning continue to evolve at a rapid pace. Let's explore the key trends and developments shaping 2025.

## Current State of AI

AI has moved from experimental technology to practical applications across industries:

### Natural Language Processing
- Advanced chatbots and virtual assistants
- Real-time language translation
- Content generation and summarization
- Sentiment analysis and understanding

### Computer Vision
- Medical image analysis
- Autonomous vehicle navigation
- Quality control in manufacturing
- Facial recognition and security

### Predictive Analytics
- Financial risk assessment
- Supply chain optimization
- Personalized recommendations
- Predictive maintenance

## Emerging Trends

### 1. Generative AI
The rise of tools like GPT and DALL-E has democratized AI:
- Content creation assistance
- Code generation
- Art and design automation
- Educational applications

### 2. Edge AI
Moving AI processing closer to data sources:
- Reduced latency
- Improved privacy
- Lower bandwidth requirements
- Real-time decision making

### 3. Explainable AI
Making AI decisions more transparent:
- Understanding model decisions
- Building trust with users
- Regulatory compliance
- Bias detection and mitigation

## Industry Applications

### Healthcare
- Drug discovery acceleration
- Personalized treatment plans
- Medical imaging analysis
- Epidemic prediction and response

### Finance
- Fraud detection and prevention
- Algorithmic trading
- Credit risk assessment
- Customer service automation

### Transportation
- Autonomous vehicles
- Traffic optimization
- Route planning
- Predictive maintenance

## Challenges and Considerations

### Ethical AI
- Bias in algorithms
- Privacy concerns
- Job displacement
- Decision accountability

### Technical Challenges
- Data quality and availability
- Model interpretability
- Computational requirements
- Integration complexity

## The Future Outlook

AI will continue to transform industries and society. Key focus areas include:

1. **Responsible AI development**
2. **Human-AI collaboration**
3. **Democratization of AI tools**
4. **Sustainable AI practices**

The future of AI lies not in replacing humans, but in augmenting human capabilities and solving complex global challenges.`,
    categories: ['TECHNOLOGY', 'TRENDS'],
    tags: ['ai/ml', 'technology', 'innovation'],
    status: 'published',
    views: 3200,
    likesCount: 156,
    readTime: 15
  }
];

async function addSampleBlogs() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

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

    // Add sample blogs
    for (const blogData of sampleBlogs) {
      const existingBlog = await Blog.findOne({ slug: blogData.slug });
      
      if (!existingBlog) {
        const blog = await Blog.create({
          ...blogData,
          author: author._id,
          publishedAt: new Date()
        });
        console.log(`Created blog: ${blog.title}`);
      } else {
        console.log(`Blog already exists: ${blogData.title}`);
      }
    }

    console.log('Sample blogs added successfully!');
    
  } catch (error) {
    console.error('Error adding sample blogs:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

addSampleBlogs();