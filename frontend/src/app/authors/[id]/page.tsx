'use client';

import Link from 'next/link'
import { ArrowLeft, Calendar, User, Eye } from 'lucide-react'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { userApi, User as UserType, Blog } from '@/lib/api'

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
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <div className="mb-8 sm:mb-12">
            <Link 
              href="/authors" 
              className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Authors
            </Link>
            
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
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">{author.stats?.postsCount || 0}</div>
                  <div className="text-xs sm:text-sm text-gray-600">Posts</div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">{formatViews(author.stats?.likesReceived || 0)}</div>
                  <div className="text-xs sm:text-sm text-gray-600">Likes</div>
                </div>
                <div className="text-center">
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">{author.stats?.commentsCount || 0}</div>
                  <div className="text-xs sm:text-sm text-gray-600">Comments</div>
                </div>
              </div>
            </div>
          </div>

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
        </div>
      </div>
    </div>
  )
}