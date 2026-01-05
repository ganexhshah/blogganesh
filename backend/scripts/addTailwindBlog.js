const mongoose = require('mongoose');
const Blog = require('../models/Blog');
const User = require('../models/User');
require('dotenv').config();

const tailwindBlogData = {
  title: "✅ BEST WAY (Tailwind CSS – Recommended) - Professional Blog Layout Guide",
  excerpt: "Learn the professional way to create centered, readable blog layouts using Tailwind CSS with proper spacing and responsive design.",
  content: `<div class="prose prose-lg max-w-none">

<h2 id="table-of-contents">📋 Table of Contents</h2>
<ul>
<li><a href="#core-idea">🔹 Core Idea</a></li>
<li><a href="#tailwind-example">🧩 Tailwind CSS Example</a></li>
<li><a href="#professional-widths">📐 Common Professional Widths</a></li>
<li><a href="#pro-enhancements">🎨 Make It Look EVEN MORE PRO</a></li>
<li><a href="#why-professionals">🧠 Why Professionals Use This</a></li>
<li><a href="#bonus-component">🔥 BONUS - Next.js Layout Component</a></li>
</ul>

<h2 id="core-idea">🔹 Core Idea</h2>
<p>The secret to professional blog layouts is simple:</p>
<ul>
<li><strong>Content is centered</strong></li>
<li><strong>Fixed max width</strong> (not full screen)</li>
<li><strong>Left & right side have empty space</strong></li>
</ul>

<p>This approach creates better readability, reduces eye strain, and gives your blog a premium, professional appearance that users love.</p>

<h2 id="tailwind-example">🧩 Tailwind CSS Example (Perfect & Simple)</h2>

<pre><code class="language-jsx">&lt;div className="min-h-screen bg-gray-50"&gt;
  &lt;main className="max-w-3xl mx-auto px-4 py-10"&gt;
    &lt;h1 className="text-3xl font-bold mb-4"&gt;
      My Blog Title
    &lt;/h1&gt;
    &lt;p className="text-gray-700 leading-relaxed"&gt;
      This is my blog content. It stays centered with space on both sides,
      which looks professional and easy to read.
    &lt;/p&gt;
  &lt;/main&gt;
&lt;/div&gt;</code></pre>

<h2 id="professional-widths">📐 Common Professional Widths</h2>

<table class="w-full border-collapse border border-gray-300">
<thead>
<tr class="bg-gray-100">
<th class="border border-gray-300 px-4 py-2 text-left">Style</th>
<th class="border border-gray-300 px-4 py-2 text-left">Tailwind Class</th>
</tr>
</thead>
<tbody>
<tr>
<td class="border border-gray-300 px-4 py-2">Medium-style blog</td>
<td class="border border-gray-300 px-4 py-2"><code>max-w-2xl</code></td>
</tr>
<tr>
<td class="border border-gray-300 px-4 py-2">Dev blog ⭐</td>
<td class="border border-gray-300 px-4 py-2"><code>max-w-3xl</code></td>
</tr>
<tr>
<td class="border border-gray-300 px-4 py-2">Tech articles</td>
<td class="border border-gray-300 px-4 py-2"><code>max-w-4xl</code></td>
</tr>
<tr>
<td class="border border-gray-300 px-4 py-2">Dashboard</td>
<td class="border border-gray-300 px-4 py-2"><code>max-w-6xl</code></td>
</tr>
</tbody>
</table>

<p><strong>👉 Best for blogs: <code>max-w-3xl</code></strong></p>

<h2 id="pro-enhancements">🎨 Optional: Make It Look EVEN MORE PRO</h2>

<h3>✨ Card Effect</h3>
<pre><code class="language-jsx">&lt;main className="max-w-3xl mx-auto px-6 py-10 bg-white rounded-xl shadow-sm"&gt;</code></pre>

<h3>🌙 Dark Mode Ready</h3>
<pre><code class="language-jsx">bg-white dark:bg-neutral-900 text-black dark:text-white</code></pre>

<h2 id="why-professionals">🧠 Why Professionals Use This</h2>

<ul>
<li>✔ <strong>Better readability</strong> - Optimal line length for human eyes</li>
<li>✔ <strong>Less eye strain</strong> - Prevents wide text spans</li>
<li>✔ <strong>Looks premium</strong> - Professional, polished appearance</li>
<li>✔ <strong>SEO friendly</strong> - Better user engagement metrics</li>
<li>✔ <strong>Mobile friendly</strong> - Responsive by default</li>
</ul>

<h2 id="bonus-component">🔥 BONUS (Next.js / React Layout Component)</h2>

<pre><code class="language-jsx">export default function Container({ children }) {
  return (
    &lt;div className="mx-auto max-w-3xl px-4"&gt;
      {children}
    &lt;/div&gt;
  )
}</code></pre>

<p><strong>Use everywhere:</strong></p>
<pre><code class="language-jsx">&lt;Container&gt;
  &lt;BlogPost /&gt;
&lt;/Container&gt;</code></pre>

<h2>🚀 Ready to Implement?</h2>

<p>If you want, I can help you with:</p>
<ul>
<li>🎨 Design full blog UI</li>
<li>📱 Make mobile-first layout</li>
<li>🌙 Add dark/light mode</li>
<li>🧩 Give ready Next.js template</li>
</ul>

<p><strong>Just tell me:</strong> 👉 Plain blog or blog + sidebar?</p>

<p>This approach has been battle-tested by thousands of professional blogs and will give your content the premium look it deserves!</p>

</div>`,
  categories: ['TUTORIAL', 'TECHNOLOGY'],
  tags: ['tailwind', 'css', 'frontend', 'design', 'layout'],
  status: 'published',
  views: 0,
  featuredImage: {
    url: 'https://res.cloudinary.com/do67kredn/image/upload/v1767596564/public-uploads/qt1xkqqbomkebmuzshik.jpg',
    alt: 'Tailwind CSS Professional Blog Layout Guide'
  },
  featured: true,
  seo: {
    metaTitle: 'Professional Blog Layout with Tailwind CSS - Best Practices Guide',
    metaDescription: 'Learn how to create professional, centered blog layouts using Tailwind CSS. Includes responsive design, dark mode, and Next.js components.',
    keywords: ['tailwind css', 'blog layout', 'responsive design', 'frontend', 'web development']
  }
};

async function addTailwindBlog() {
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

    // Check if blog already exists
    const existingBlog = await Blog.findOne({ 
      title: tailwindBlogData.title 
    });
    
    if (!existingBlog) {
      const blog = await Blog.create({
        ...tailwindBlogData,
        author: author._id,
        publishedAt: new Date()
      });
      console.log(`✅ Created blog: ${blog.title}`);
      console.log(`📝 Slug: ${blog.slug}`);
      console.log(`👀 Views: ${blog.views}`);
      console.log(`🖼️ Featured Image: ${blog.featuredImage.url}`);
    } else {
      console.log(`❌ Blog already exists: ${tailwindBlogData.title}`);
    }

    console.log('🎉 Tailwind CSS blog added successfully!');
    
  } catch (error) {
    console.error('❌ Error adding Tailwind blog:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

addTailwindBlog();