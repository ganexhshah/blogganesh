'use client';

import Link from 'next/link'
import { ArrowLeft, Calendar, User, Eye, MapPin, Mail, Github, Twitter, Linkedin } from 'lucide-react'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { userApi, blogApi, User as UserType, Blog } from '@/lib/api'

export default function AuthorProfilePage() {
  const params = useParams()
  const userId = params.id as string
  
  const [author, setAuthor] = useState<UserType | null>(null)
  const [authorPosts, setAuthorPosts] = useState<Blog[]>([])
  const [loading, setLoading] = useState(true)
  const [postsLoading, setPostsLoading] = useState(true)

  useEffect(() => {
    const fetchAuthorData = async () => {
      try {
        // Fetch author details
        const authorResponse = await userApi.getUser(userId)
        if (authorResponse.success && authorResponse.data) {
          setAuthor(authorResponse.data)
        }
        
        // Fetch author's posts
        const postsResponse = await userApi.getUserBlogs(userId, { limit: 10 })
        if (postsResponse.success && postsResponse.data) {
          setAuthorPosts(postsResponse.data)
        }
      } catch (error) {
        console.error('Failed to fetch author data:', error)
      } finally {
        setLoading(false)
        setPostsLoading(false)
      }
    }

    if (userId) {
      fetchAuthorData()
    }
  }, [userId])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatViews = (views: number) => {
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}k`
    }
    return views.toString()
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')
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

  if (!author) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 py-12">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Author Not Found</h1>
              <p className="text-gray-600 mb-8">The author you're looking for doesn't exist.</p>
              <Link href="/authors" className="text-blue-600 hover:text-blue-700">
                ← Back to Authors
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
              href="/authors" 
              className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Authors
            </Link>
            
            {/* Author Profile Header */}
            <div className="border border-gray-200 rounded-lg p-4 sm:p-6 bg-white mb-6 sm:mb-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 mb-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-600 rounded-full flex items-center justify-center text-white font-bold text-xl sm:text-2xl mx-auto sm:mx-0">
                  {author.avatar ? (
                    <img 
                      src={author.avatar} 
                      alt={author.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    getInitials(author.name)
                  )}
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{author.name}</h1>
                  <p className="text-base sm:text-lg text-gray-600 mb-3">{author.role === 'author' ? 'Content Creator' : author.role}</p>
                  
                  <div className="flex flex-col sm:flex-row items-center text-sm text-gray-500 mb-4 space-y-1 sm:space-y-0 sm:space-x-4">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>Joined {formatDate(author.createdAt)}</span>
                    </div>
                  </div>

                  <div className="text-gray-700 text-sm sm:text-base leading-relaxed mb-4">
                    <p>
                      {author.bio || 'Passionate writer and content creator sharing insights and knowledge with the community.'}
                    </p>
                  </div>

                  {/* Social Links */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4">
                    {author.email && (
                      <a 
                        href={`mailto:${author.email}`} 
                        className="flex items-center space-x-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Email</span>
                      </a>
                    )}
                    {author.socialLinks?.github && (
                      <a 
                        href={author.socialLinks.github} 
                        className="flex items-center space-x-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                      >
                        <Github className="w-4 h-4" />
                        <span>GitHub</span>
                      </a>
                    )}
                    {author.socialLinks?.twitter && (
                      <a 
                        href={author.socialLinks.twitter} 
                        className="flex items-center space-x-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                      >
                        <Twitter className="w-4 h-4" />
                        <span>Twitter</span>
                      </a>
                    )}
                    {author.socialLinks?.linkedin && (
                      <a 
                        href={author.socialLinks.linkedin} 
                        className="flex items-center space-x-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                      >
                        <Linkedin className="w-4 h-4" />
                        <span>LinkedIn</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">{author.stats.postsCount}</div>
                  <div className="text-xs sm:text-sm text-gray-600">Posts</div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">{formatViews(author.stats.likesReceived)}</div>
                  <div className="text-xs sm:text-sm text-gray-600">Likes</div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">{author.stats.commentsCount}</div>
                  <div className="text-xs sm:text-sm text-gray-600">Comments</div>
                </div>
              </div>
            </div>
          </div>

          {/* Author's Posts */}
          <div className="mb-8 sm:mb-12">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Latest Posts by {author.name}</h2>
            
            {postsLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-6">
                    <div className="h-32 bg-gray-200 rounded mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            ) : authorPosts.length > 0 ? (
              <div className="space-y-6">
                {authorPosts.map((post) => (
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
                      <div className="flex items-center text-xs text-gray-500 mb-3 space-x-2">
                        <div className="flex items-center">
                          <User className="w-3 h-3 mr-1" />
                          <span className="text-blue-600 font-medium">{post.author.name}</span>
                        </div>
                        <span className="text-gray-400">•</span>
                        <div className="flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          <span>{formatDate(post.publishedAt)}</span>
                        </div>
                        <span className="text-gray-400">•</span>
                        <div className="flex items-center">
                          <Eye className="w-3 h-3 mr-1" />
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
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600">No posts found for this author.</p>
              </div>
            )}
                      </div>
                    </div>
                    
                    <CardTitle className="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3 leading-tight line-clamp-2">
                      <Link href={`/blog/${post.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')}`} className="hover:text-blue-600 transition-colors">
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

            {/* Load More Posts */}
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

          {/* About Section */}
          <div className="mb-12">
            <h2 className="text-xl font-bold text-gray-900 mb-6">About Ganesh</h2>
            
            <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border-0">
              <div className="h-48 sm:h-52 bg-gradient-to-br from-blue-100 to-purple-100 relative p-4 sm:p-6 flex items-center justify-center overflow-hidden">
                <div className="absolute top-3 sm:top-4 left-3 sm:left-4 flex gap-2 z-10">
                  <Badge variant="secondary" className="bg-white/90 text-gray-800 text-xs px-2 py-1">
                    ABOUT
                  </Badge>
                </div>
                {/* About Illustration */}
                <div className="w-20 sm:w-24 h-16 sm:h-20 bg-blue-500 rounded-full shadow-xl flex items-center justify-center text-white font-bold text-2xl">
                  GS
                </div>
              </div>
              
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center text-xs text-gray-500 mb-3 space-x-2">
                  <div className="flex items-center">
                    <User className="w-3 h-3 mr-1" />
                    <span className="text-blue-600 font-medium">Ganesh Shah</span>
                  </div>
                  <span className="text-gray-400">•</span>
                  <div className="flex items-center">
                    <MapPin className="w-3 h-3 mr-1" />
                    <span>San Francisco, CA</span>
                  </div>
                  <span className="text-gray-400">•</span>
                  <div className="flex items-center">
                    <Calendar className="w-3 h-3 mr-1" />
                    <span>5+ years experience</span>
                  </div>
                </div>
                
                <CardTitle className="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3 leading-tight line-clamp-2">
                  Passionate Developer & Tech Writer
                </CardTitle>
                
                <CardDescription className="text-sm text-gray-600 leading-relaxed">
                  <p className="mb-3">
                    With over 5 years of experience in full-stack development, I specialize in building modern web applications 
                    using React, Node.js, and cutting-edge technologies. My passion lies in creating scalable, user-friendly solutions 
                    that solve real-world problems.
                  </p>
                  <p className="mb-3">
                    Beyond coding, I'm dedicated to sharing knowledge through technical writing and mentoring. I believe in the power 
                    of community and continuous learning, which drives me to contribute to open-source projects and help fellow developers 
                    grow in their careers.
                  </p>
                  <p>
                    When I'm not coding or writing, you can find me exploring new technologies, attending tech meetups, or enjoying 
                    the beautiful outdoors of San Francisco.
                  </p>
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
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