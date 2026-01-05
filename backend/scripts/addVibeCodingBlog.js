const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const User = require('../models/User');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

const addVibeCodingBlog = async () => {
  try {
    await connectDB();

    // Find the first author (Ganesh Shah)
    const author = await User.findOne({ $or: [{ role: 'author' }, { role: 'admin' }] });
    if (!author) {
      console.error('No author found. Please run the seed script first.');
      console.log('Available users:');
      const users = await User.find({});
      users.forEach(user => {
        console.log(`- ${user.name} (${user.email}) - Role: ${user.role}`);
      });
      process.exit(1);
    }

    const blogContent = `
      <div class="space-y-6">
        <p class="text-lg text-gray-800 font-medium">
          In 2026, coding is no longer only about syntax, frameworks, or writing the most optimized algorithm. A new mindset has taken over the developer world — <strong>Vibe Coding</strong>.
        </p>

        <p>
          Vibe Coding is not a tool, a language, or a framework. It's a feeling, a workflow, and a culture.
        </p>

        <p>
          Welcome to the era where developers code with flow, intuition, and creative energy.
        </p>

        <h2 class="text-xl font-bold text-gray-900 mt-8 mb-4">What Is Vibe Coding?</h2>
        
        <p>
          Vibe Coding means building software while being fully aligned with:
        </p>

        <ul class="list-disc pl-6 space-y-2">
          <li>🎧 Your mental state</li>
          <li>⚡ Your creative momentum</li>
          <li>🤖 AI-assisted intelligence</li>
          <li>🌍 Real-world impact</li>
        </ul>

        <p>
          Instead of forcing productivity, developers in 2026 design their environment, tools, and mindset so coding feels natural — almost effortless.
        </p>

        <p class="font-medium text-gray-800">
          You don't fight the code. You flow with it.
        </p>

        <h2 class="text-xl font-bold text-gray-900 mt-8 mb-4">Why Vibe Coding Exploded in 2026</h2>

        <p>Several big shifts made Vibe Coding mainstream:</p>

        <h3 class="text-lg font-semibold text-gray-900 mt-6 mb-3">1. AI Became a Coding Partner</h3>
        
        <p>AI is no longer just autocomplete. In 2026:</p>
        
        <ul class="list-disc pl-6 space-y-2">
          <li>AI understands intent, not just syntax</li>
          <li>It reasons with you</li>
          <li>It suggests architecture, UX, and even product ideas</li>
        </ul>

        <p>Developers now focus on thinking and creativity, while AI handles repetition.</p>

        <h3 class="text-lg font-semibold text-gray-900 mt-6 mb-3">2. Burnout Culture Finally Died</h3>

        <p>The "code 12 hours a day" hustle culture collapsed. Developers realized:</p>

        <ul class="list-disc pl-6 space-y-2">
          <li>Burnout kills creativity</li>
          <li>Calm minds write better code</li>
          <li>Sustainable pace > fast pace</li>
        </ul>

        <p>Vibe Coding promotes mental health as a productivity tool.</p>

        <h3 class="text-lg font-semibold text-gray-900 mt-6 mb-3">3. Indie Developers Took Over</h3>

        <p>Solo devs and small teams are building:</p>

        <ul class="list-disc pl-6 space-y-2">
          <li>Profitable SaaS</li>
          <li>Viral apps</li>
          <li>Global products</li>
        </ul>

        <p>They don't follow rigid corporate rules — they follow vibes.</p>

        <h2 class="text-xl font-bold text-gray-900 mt-8 mb-4">Core Principles of Vibe Coding</h2>

        <h3 class="text-lg font-semibold text-gray-900 mt-6 mb-3">✨ 1. Flow Over Force</h3>
        <p>If your brain isn't aligned, you don't code. You switch tasks, rest, or redesign the problem.</p>

        <h3 class="text-lg font-semibold text-gray-900 mt-6 mb-3">🎵 2. Environment Matters</h3>
        <p>Developers optimize:</p>
        <ul class="list-disc pl-6 space-y-1">
          <li>Music playlists</li>
          <li>Lighting</li>
          <li>Desk aesthetics</li>
          <li>Minimal UIs</li>
        </ul>
        <p>Your setup becomes part of your stack.</p>

        <h3 class="text-lg font-semibold text-gray-900 mt-6 mb-3">🤖 3. AI as a Creative Assistant</h3>
        <p>AI writes boilerplate. You design:</p>
        <ul class="list-disc pl-6 space-y-1">
          <li>Logic</li>
          <li>Experience</li>
          <li>Emotion</li>
        </ul>
        <p>Coding becomes closer to digital art.</p>

        <h3 class="text-lg font-semibold text-gray-900 mt-6 mb-3">🧠 4. Emotion-Driven Development</h3>
        <p>You ask: "Does this feature feel right?"</p>
        <p>UX and emotional impact matter as much as performance.</p>

        <h2 class="text-xl font-bold text-gray-900 mt-8 mb-4">How Vibe Coding Looks in Real Life</h2>

        <p>A Vibe Coder in 2026 might:</p>

        <ul class="list-disc pl-6 space-y-2">
          <li>Speak ideas instead of typing everything</li>
          <li>Build apps using voice + AI</li>
          <li>Switch between coding, design, and writing seamlessly</li>
          <li>Prototype fast, polish later</li>
          <li>Ship imperfect but meaningful products</li>
        </ul>

        <p class="font-medium text-gray-800">
          Perfection is replaced by progress with purpose.
        </p>

        <h2 class="text-xl font-bold text-gray-900 mt-8 mb-4">Vibe Coding vs Traditional Coding</h2>

        <div class="overflow-x-auto">
          <table class="min-w-full border-collapse border border-gray-300">
            <thead>
              <tr class="bg-gray-50">
                <th class="border border-gray-300 px-4 py-2 text-left font-semibold">Traditional Coding</th>
                <th class="border border-gray-300 px-4 py-2 text-left font-semibold">Vibe Coding</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="border border-gray-300 px-4 py-2">Strict plans</td>
                <td class="border border-gray-300 px-4 py-2">Flexible flow</td>
              </tr>
              <tr class="bg-gray-50">
                <td class="border border-gray-300 px-4 py-2">Long meetings</td>
                <td class="border border-gray-300 px-4 py-2">Deep focus</td>
              </tr>
              <tr>
                <td class="border border-gray-300 px-4 py-2">Manual repetition</td>
                <td class="border border-gray-300 px-4 py-2">AI automation</td>
              </tr>
              <tr class="bg-gray-50">
                <td class="border border-gray-300 px-4 py-2">Burnout risk</td>
                <td class="border border-gray-300 px-4 py-2">Sustainable energy</td>
              </tr>
              <tr>
                <td class="border border-gray-300 px-4 py-2">Code-first</td>
                <td class="border border-gray-300 px-4 py-2">Experience-first</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 class="text-xl font-bold text-gray-900 mt-8 mb-4">Is Vibe Coding for Beginners?</h2>

        <p class="font-medium text-gray-800">Absolutely.</p>

        <p>In fact, beginners benefit the most:</p>

        <ul class="list-disc pl-6 space-y-2">
          <li>Less fear of syntax</li>
          <li>More focus on ideas</li>
          <li>Faster feedback loops</li>
        </ul>

        <p>You don't need to "know everything" anymore. You need to understand problems and vibes.</p>

        <h2 class="text-xl font-bold text-gray-900 mt-8 mb-4">The Future of Vibe Coding</h2>

        <p>By the end of 2026:</p>

        <ul class="list-disc pl-6 space-y-2">
          <li>Coding will feel more like conversation than typing</li>
          <li>Developers will be valued for thinking, not memorizing</li>
          <li>Software will feel more human</li>
        </ul>

        <p class="font-medium text-gray-800">
          Vibe Coding is not replacing skills — it's unlocking creativity.
        </p>

        <h2 class="text-xl font-bold text-gray-900 mt-8 mb-4">Final Thoughts</h2>

        <p>Vibe Coding in 2026 is a reminder that:</p>

        <p class="font-medium text-gray-800">
          Great software is built by humans, not just machines.
        </p>

        <p>
          When your mind is calm, your tools are smart, and your purpose is clear — coding becomes art.
        </p>

        <p class="text-lg font-medium text-gray-800">
          Don't just write code. Code the vibe. 🚀✨
        </p>
      </div>
    `;

    const newBlog = new Blog({
      title: 'Vibe Coding in 2026: When Developers Code with Flow, Not Just Logic',
      slug: 'vibe-coding-in-2026-when-developers-code-with-flow-not-just-logic',
      excerpt: 'In 2026, coding is no longer only about syntax, frameworks, or writing the most optimized algorithm. A new mindset has taken over the developer world — Vibe Coding. Discover how developers are coding with flow, intuition, and creative energy.',
      content: blogContent,
      author: author._id,
      categories: ['TECHNOLOGY', 'TRENDS', 'OPINION'],
      tags: ['vibe-coding', 'ai', 'developer-culture', 'productivity', 'creativity', 'future-of-coding', '2026'],
      status: 'published',
      publishedAt: new Date(),
      readTime: 8,
      views: Math.floor(Math.random() * 2000) + 500, // Random views between 500-2500
      likesCount: Math.floor(Math.random() * 50) + 10, // Random likes between 10-60
      bookmarksCount: Math.floor(Math.random() * 20) + 5, // Random bookmarks between 5-25
    });

    await newBlog.save();

    console.log('✅ Vibe Coding blog post added successfully!');
    console.log(`📝 Title: ${newBlog.title}`);
    console.log(`🔗 Slug: ${newBlog.slug}`);
    console.log(`👀 Views: ${newBlog.views}`);
    console.log(`❤️ Likes: ${newBlog.likesCount}`);
    console.log(`🔖 Bookmarks: ${newBlog.bookmarksCount}`);

    process.exit(0);
  } catch (error) {
    console.error('Error adding blog post:', error);
    process.exit(1);
  }
};

addVibeCodingBlog();