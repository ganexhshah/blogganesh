'use client';

import Link from 'next/link'
import { ArrowLeft, Calendar, User, Eye, Clock, Share2, Heart, Bookmark } from 'lucide-react'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ContentRenderer } from '@/components/content-renderer'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { blogApi, commentApi, Blog, Comment } from '@/lib/api'
import { useViewTracking } from '@/hooks/useViewTracking'
import { useAuth } from '@/contexts/AuthContext'

export default function BlogPostPage() {
  const params = useParams()
  const slug = params.slug as string
  const { user, loginWithGoogle } = useAuth()
  
  const [blog, setBlog] = useState<Blog | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [relatedPosts, setRelatedPosts] = useState<Blog[]>([])
  const [loading, setLoading] = useState(true)
  const [commentsLoading, setCommentsLoading] = useState(true)

  // Use the view tracking hook
  const { viewCounted } = useViewTracking({
    slug,
    threshold: 0.4, // Count view when user scrolls 40% through the page
    timeThreshold: 8000, // Or after 8 seconds
    enabled: !!blog // Only enable after blog is loaded
  })

  useEffect(() => {
    const fetchBlogData = async () => {
      try {
        // Fetch blog post
        const blogResponse = await blogApi.getBlog(slug)
        if (blogResponse.success && blogResponse.data) {
          setBlog(blogResponse.data)
          
          // Fetch comments for this blog
          const commentsResponse = await commentApi.getComments(blogResponse.data._id)
          if (commentsResponse.success && commentsResponse.data) {
            setComments(commentsResponse.data)
          }
        }
        
        // Fetch related posts
        const relatedResponse = await blogApi.getBlogs({ limit: 2, sort: 'latest' })
        if (relatedResponse.success && relatedResponse.data) {
          setRelatedPosts(relatedResponse.data.filter(post => post.slug !== slug))
        }
      } catch (error) {
        console.error('Failed to fetch blog data:', error)
      } finally {
        setLoading(false)
        setCommentsLoading(false)
      }
    }

    if (slug) {
      fetchBlogData()
    }
  }, [slug])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatViews = (views: number) => {
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}k`
    }
    return views.toString()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-12">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-24 mb-4"></div>
              <div className="border border-gray-200 rounded-lg p-6 bg-white mb-8">
                <div className="h-8 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="space-y-4">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-12">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Blog Post Not Found</h1>
              <p className="text-gray-600 mb-8">The blog post you're looking for doesn't exist.</p>
              <Link href="/blog" className="text-blue-600 hover:text-blue-700">
                ← Back to Blog
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Main Content - Scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          {/* Header Section */}
          <div className="mb-8 sm:mb-12">
            <Link 
              href="/blog" 
              className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Blog
            </Link>
            
            {/* Article Header */}
            <div className="border border-gray-200 rounded-lg p-4 sm:p-6 bg-white mb-6 sm:mb-8">
              <div className="flex flex-wrap items-center text-xs text-gray-500 mb-4 gap-x-4 gap-y-2">
                <div className="flex items-center">
                  <User className="w-3 h-3 mr-1.5 flex-shrink-0" />
                  <span className="text-blue-600 font-medium">{blog.author.name}</span>
                </div>
                <div className="flex items-center">
                  <Calendar className="w-3 h-3 mr-1.5 flex-shrink-0" />
                  <span>{formatDate(blog.publishedAt)}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="w-3 h-3 mr-1.5 flex-shrink-0" />
                  <span>{blog.readTime} min read</span>
                </div>
                <div className="flex items-center">
                  <Eye className="w-3 h-3 mr-1.5 flex-shrink-0" />
                  <span>{formatViews(blog.views)} views</span>
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 leading-tight">
                {blog.title}
              </h1>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  {blog.categories.map((category) => (
                    <Badge key={category} variant="secondary" className="bg-blue-100 text-blue-800 text-xs px-2 py-1">
                      {category.toUpperCase()}
                    </Badge>
                  ))}
                </div>
                
                <div className="flex items-center space-x-3">
                  <button className="flex items-center space-x-1 text-sm text-gray-600 hover:text-red-600 transition-colors">
                    <Heart className="w-4 h-4" />
                    <span>{blog.likesCount}</span>
                  </button>
                  <button className="flex items-center space-x-1 text-sm text-gray-600 hover:text-blue-600 transition-colors">
                    <Bookmark className="w-4 h-4" />
                    <span>{blog.bookmarksCount}</span>
                  </button>
                  <button className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-900 transition-colors">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Article Content */}
          <div className="mb-8 sm:mb-12">
            <ContentRenderer content={blog.content} />
          </div>

          {/* Author Bio */}
          <div className="mb-8 sm:mb-12">
            <Card className="overflow-hidden border-0 bg-gray-50">
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-4">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-600 rounded-full flex items-center justify-center text-white font-bold text-lg sm:text-xl">
                    {blog.author.avatar ? (
                      <img 
                        src={blog.author.avatar} 
                        alt={blog.author.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      blog.author.name.split(' ').map(n => n[0]).join('').toUpperCase()
                    )}
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-2">{blog.author.name}</h3>
                    <p className="text-sm text-gray-600 mb-3">
                      {blog.author.bio || 'Passionate writer and content creator sharing insights and knowledge with the community.'}
                    </p>
                    <div className="flex items-center justify-center sm:justify-start space-x-4">
                      <Link href={`/authors/${blog.author._id}`} className="text-sm text-blue-600 hover:text-blue-700 transition-colors">
                        View Profile
                      </Link>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Related Posts */}
          <div className="mb-8 sm:mb-12">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Related Posts</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {relatedPosts.map((post) => (
                <Card key={post._id} className="overflow-hidden hover:shadow-lg transition-all duration-300 border-0">
                  <div className="h-32 sm:h-40 bg-gradient-to-br from-gray-100 to-gray-200 relative p-4 sm:p-6 flex items-center justify-center overflow-hidden">
                    <div className="absolute top-3 sm:top-4 left-3 sm:left-4 flex gap-2 z-10">
                      <Badge variant="secondary" className="bg-white/90 text-gray-800 text-xs px-2 py-1">
                        {post.categories[0] || 'ARTICLE'}
                      </Badge>
                    </div>
                    <div className="w-16 sm:w-20 h-12 sm:h-16 bg-gray-600 rounded shadow-xl"></div>
                  </div>
                  
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-wrap items-center text-xs text-gray-500 mb-3 gap-x-3 gap-y-1">
                      <div className="flex items-center">
                        <User className="w-3 h-3 mr-1.5 flex-shrink-0" />
                        <span className="text-blue-600 font-medium">{post.author.name}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-3 h-3 mr-1.5 flex-shrink-0" />
                        <span>{formatDate(post.publishedAt)}</span>
                      </div>
                      <div className="flex items-center">
                        <Eye className="w-3 h-3 mr-1.5 flex-shrink-0" />
                        <span>{formatViews(post.views)} views</span>
                      </div>
                    </div>
                    
                    <CardTitle className="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3 leading-tight line-clamp-2">
                      <Link href={`/blog/${post.slug}`} className="hover:text-blue-600 transition-colors">
                        {post.title}
                      </Link>
                    </CardTitle>
                    
                    <CardDescription className="text-sm text-gray-600 leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* More Posts Link */}
            <div className="flex justify-center mt-8">
              <Link 
                href="/blog" 
                className="inline-flex items-center text-sm text-gray-700 hover:text-gray-900 transition-colors"
              >
                View all posts
                <ArrowLeft className="w-3.5 h-3.5 ml-1 rotate-180" />
              </Link>
            </div>
          </div>

          {/* Comments Section */}
          <div className="mb-8 sm:mb-12">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Comments</h2>
            
            {/* Comment Form */}
            {user ? (
              // Signed In - Show Comment Form
              <div className="border border-gray-200 rounded-lg p-4 sm:p-6 bg-white mb-6 sm:mb-8">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                    {user.avatar ? (
                      <img 
                        src={user.avatar} 
                        alt={user.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      user.name.split(' ').map(n => n[0]).join('').toUpperCase()
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="mb-3">
                      <span className="text-sm font-medium text-gray-900">{user.name}</span>
                    </div>
                    <textarea
                      placeholder="Share your thoughts..."
                      className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={4}
                    />
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs text-gray-500">
                        Comments are moderated and will appear after approval.
                      </span>
                      <button className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
                        Post Comment
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              // Signed Out - Show Sign In Prompt
              <div className="border border-gray-200 rounded-lg p-4 sm:p-6 bg-white mb-6 sm:mb-8">
                <div className="text-center py-6 sm:py-8">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                    </svg>
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Join the Discussion</h3>
                  <p className="text-sm text-gray-600 mb-4 sm:mb-6">
                    Sign in with Google to share your thoughts and engage with other readers.
                  </p>
                  
                  <button 
                    onClick={loginWithGoogle}
                    className="inline-flex items-center px-4 sm:px-6 py-2 sm:py-3 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm"
                  >
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Continue with Google
                  </button>
                </div>
              </div>
            )}

            {/* Sample Comments Display */}
            {commentsLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-6">
                    <div className="flex items-start space-x-4">
                      <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : comments.length > 0 ? (
              <div className="space-y-6">
                <div className="text-sm text-gray-500 mb-4">{comments.length} comments</div>
                
                {comments.map((comment) => (
                  <div key={comment._id} className="border border-gray-200 rounded-lg p-6 bg-white">
                    <div className="flex items-start space-x-4">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                        {comment.author.avatar ? (
                          <img 
                            src={comment.author.avatar} 
                            alt={comment.author.name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          comment.author.name.split(' ').map(n => n[0]).join('').toUpperCase()
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-medium text-gray-900">{comment.author.name}</h4>
                          <span className="text-xs text-gray-500">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed">
                          {comment.content}
                        </p>
                        <div className="flex items-center space-x-4 mt-3">
                          <button className="flex items-center space-x-1 text-xs text-gray-500 hover:text-blue-600 transition-colors">
                            <Heart className="w-3 h-3" />
                            <span>{comment.likesCount}</span>
                          </button>
                          <button className="text-xs text-gray-500 hover:text-gray-700 transition-colors">
                            Reply
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600">No comments yet. Be the first to share your thoughts!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white shrink-0">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-gray-500 text-center sm:text-left">
              © 2025 All rights reserved. | Made with ❤️ by{' '}
              <Link href="/about" className="text-gray-700 hover:underline">
                Ganesh Shah
              </Link>
            </div>
            
            {/* Social Links */}
            <div className="flex items-center space-x-3">
              <a href="#" className="text-gray-500 hover:text-gray-700 transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.30.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.30 3.297-1.30.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </a>
              <a href="#" className="text-gray-500 hover:text-gray-700 transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
              </a>
              <a href="#" className="text-gray-500 hover:text-gray-700 transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}