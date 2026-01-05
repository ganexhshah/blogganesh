'use client';

import Link from 'next/link'
import { ArrowRight, Github, Twitter, Linkedin, Rss, Calendar, User, Eye } from 'lucide-react'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BentoDemo } from '@/components/bento-demo'
import { useEffect, useState } from 'react'
import { blogApi, Blog } from '@/lib/api'

export default function Home() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        console.log('Fetching blogs...');
        const response = await blogApi.getBlogs({ limit: 4, sort: 'latest' });
        console.log('API response:', response);
        if (response.success && response.data) {
          console.log('Blogs fetched:', response.data.length);
          setBlogs(response.data);
          setError(null);
        } else {
          console.error('API response not successful:', response);
          setError('Failed to load blogs');
        }
      } catch (error) {
        console.error('Failed to fetch blogs:', error);
        setError('Network error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatViews = (views: number) => {
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}k`;
    }
    return views.toString();
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Main Content - Scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          {/* Welcome Section */}
          <div className="mb-8 sm:mb-12">
            <div className="border border-gray-200 rounded-lg p-4 sm:p-6 bg-white">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">Welcome</h1>
              <p className="text-sm text-gray-500 mb-3 sm:mb-4">by Ganesh Shah</p>
              
              <div className="text-gray-700 text-sm sm:text-base leading-relaxed">
                <p className="mb-3">
                  Welcome to my blog! This is a full-stack blogging platform built with{' '}
                  <span className="font-medium">Next.js</span>,{' '}
                  <span className="font-medium">Node.js</span>,{' '}
                  <span className="font-medium">MongoDB</span> and{' '}
                  <span className="font-medium">Cloudinary</span>.
                </p>
                <p>
                  Here I share my thoughts on technology, development, and more. Check out my latest posts below or visit my{' '}
                  <Link href="/about" className="text-blue-600 hover:underline">
                    about page
                  </Link>{' '}
                  to learn more about me.
                </p>
              </div>
            </div>
          </div>

          {/* Latest Posts Section */}
          <div className="mb-8 sm:mb-12">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Latest posts</h2>
            
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {[...Array(4)].map((_, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 sm:p-6 bg-white animate-pulse">
                    <div className="h-40 sm:h-48 bg-gray-200 rounded mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-600 mb-2">Error: {error}</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="text-blue-600 hover:text-blue-700"
                >
                  Retry
                </button>
              </div>
            ) : blogs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {blogs.map((blog, index) => (
                  <Card key={blog._id} className="overflow-hidden hover:shadow-lg transition-all duration-300 border-0 cursor-pointer">
                    {/* Featured Image */}
                    <div className="h-48 sm:h-52 relative overflow-hidden">
                      {blog.featuredImage?.url ? (
                        <img
                          src={blog.featuredImage.url}
                          alt={blog.featuredImage.alt || blog.title}
                          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      ) : (
                        <div className={`w-full h-full bg-gradient-to-br ${
                          index % 4 === 0 ? 'from-orange-400 to-red-500' :
                          index % 4 === 1 ? 'from-blue-300 to-purple-400' :
                          index % 4 === 2 ? 'from-pink-400 to-rose-500' :
                          'from-purple-500 to-indigo-600'
                        }`} />
                      )}
                      
                      {/* Category badges overlay */}
                      <div className="absolute top-3 sm:top-4 left-3 sm:left-4 flex gap-2 z-10">
                        {blog.categories.map((category) => (
                          <Badge key={category} variant="secondary" className="bg-white/90 text-gray-800 text-xs px-2 py-1">
                            {category}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <CardContent className="p-4 sm:p-6">
                      <div className="flex items-center text-xs text-gray-500 mb-3 space-x-2">
                        <div className="flex items-center">
                          <User className="w-3 h-3 mr-1" />
                          <span className="text-blue-600 font-medium">{blog.author.name}</span>
                        </div>
                        <span className="text-gray-400">•</span>
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          <span>{formatDate(blog.publishedAt)}</span>
                        </div>
                        <span className="text-gray-400">•</span>
                        <div className="flex items-center">
                          <Eye className="w-3 h-3 mr-1" />
                          <span>{formatViews(blog.views)} views</span>
                        </div>
                      </div>
                      
                      <CardTitle className="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3 leading-tight line-clamp-2">
                        <Link href={`/blog/${blog.slug}`} className="hover:text-blue-600 transition-colors">
                          {blog.title}
                        </Link>
                      </CardTitle>
                      
                      <CardDescription className="text-sm text-gray-600 leading-relaxed line-clamp-3">
                        {blog.excerpt}
                      </CardDescription>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600">No blog posts found. Check the console for errors.</p>
                <Link href="/blog" className="text-blue-600 hover:text-blue-700 mt-2 inline-block">
                  Go to Blog Page
                </Link>
              </div>
            )}

            {/* See All Posts Link */}
            <div className="flex justify-center mt-8">
              <Link 
                href="/blog" 
                className="inline-flex items-center text-sm text-gray-700 hover:text-gray-900 transition-colors"
              >
                See all posts
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>
          </div>

          {/* Featured Section - Bento Grid */}
          <div className="mb-12">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Explore Our Platform</h2>
            <BentoDemo />
          </div>
        </div>
      </div>

      {/* Footer - Fixed at bottom */}
      <footer className="bg-white shrink-0">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="text-xs text-gray-500">
              © 2025 All rights reserved. | Made with ❤️ by{' '}
              <Link href="/about" className="text-gray-700 hover:underline">
                Ganesh Shah
              </Link>
            </div>
            
            {/* Social Links */}
            <div className="flex items-center space-x-3">
              <a href="#" className="text-gray-500 hover:text-gray-700 transition-colors">
                <Github className="w-4 h-4" />
              </a>
              <a href="#" className="text-gray-500 hover:text-gray-700 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="text-gray-500 hover:text-gray-700 transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="text-gray-500 hover:text-gray-700 transition-colors">
                <Rss className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}