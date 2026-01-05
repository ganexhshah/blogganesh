'use client';

import Link from 'next/link'
import { ArrowLeft, Calendar, User, Eye, MapPin } from 'lucide-react'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useEffect, useState } from 'react'
import { userApi, User as UserType } from '@/lib/api'

export default function AuthorsPage() {
  const [authors, setAuthors] = useState<UserType[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAuthors = async () => {
      try {
        const response = await userApi.getAuthors({ limit: 10 })
        if (response.success && response.data) {
          setAuthors(response.data)
        }
      } catch (error) {
        console.error('Failed to fetch authors:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAuthors()
  }, [])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short'
    })
  }

  const formatViews = (views: number) => {
    if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}k`
    }
    return views.toString()
  }

  const getInitials = (name: string) => {
    if (!name) return 'U';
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
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="border border-gray-200 rounded-lg p-6">
                    <div className="h-32 bg-gray-200 rounded mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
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
              href="/" 
              className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
            
            <div className="border border-gray-200 rounded-lg p-4 sm:p-6 bg-white mb-6 sm:mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">Authors</h1>
              <p className="text-sm text-gray-500 mb-3 sm:mb-4">by Ganesh Shah</p>
              
              <div className="text-gray-700 text-sm sm:text-base leading-relaxed">
                <p className="mb-3">
                  Meet our talented team of writers and creators. Each author brings unique expertise and perspective to help you learn and grow in your journey.
                </p>
                <p>
                  From full-stack development to design and data science, our authors cover a wide range of topics to keep you updated with the latest trends and best practices.
                </p>
              </div>
            </div>
          </div>

          {/* Authors Section */}
          <div className="mb-8 sm:mb-12">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Our Authors</h2>
            
            {/* Authors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {authors.map((author) => (
                <Card key={author._id} className="overflow-hidden hover:shadow-lg transition-all duration-300 border-0">
                  <div className="h-48 sm:h-52 bg-gradient-to-br from-gray-100 to-gray-200 relative p-4 sm:p-6 flex items-center justify-center overflow-hidden">
                    <div className="absolute top-3 sm:top-4 left-3 sm:left-4 flex gap-2 z-10">
                      <Badge variant="secondary" className="bg-white/90 text-gray-800 text-xs px-2 py-1">
                        AUTHOR
                      </Badge>
                    </div>
                    {/* Avatar */}
                    <div className="w-20 sm:w-24 h-20 sm:h-24 bg-gray-600 rounded-full shadow-xl flex items-center justify-center text-white font-bold text-xl sm:text-2xl">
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
                  </div>
                  
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center text-xs text-gray-500 mb-3 space-x-2">
                      <div className="flex items-center">
                        <User className="w-3 h-3 mr-1" />
                        <span className="text-blue-600 font-medium">{author.name}</span>
                      </div>
                      <span className="text-gray-400">•</span>
                      <div className="flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        <span>Joined {formatDate(author.createdAt)}</span>
                      </div>
                    </div>
                    
                    <CardTitle className="text-base sm:text-lg font-bold text-gray-900 mb-2 sm:mb-3 leading-tight line-clamp-2">
                      <Link href={`/authors/${author._id}`} className="hover:text-blue-600 transition-colors">
                        {(author.role || 'user') === 'author' ? 'Content Creator' : (author.role || 'user')}
                      </Link>
                    </CardTitle>
                    
                    <CardDescription className="text-sm text-gray-600 leading-relaxed line-clamp-3 mb-4">
                      {author.bio || 'Passionate writer and content creator sharing insights and knowledge with the community.'}
                    </CardDescription>

                    {/* Stats */}
                    <div className="flex items-center text-xs text-gray-500 mb-3 space-x-4">
                      <div className="flex items-center">
                        <Eye className="w-3 h-3 mr-1" />
                        <span>{formatViews(author.stats?.likesReceived || 0)} likes</span>
                      </div>
                      <span className="text-gray-400">•</span>
                      <span>{author.stats?.postsCount || 0} posts</span>
                    </div>

                    {/* Role Badge */}
                    <div className="flex flex-wrap gap-1">
                      <Badge 
                        variant="secondary" 
                        className="bg-blue-100 text-blue-700 text-xs px-2 py-1"
                      >
                        {(author.role || 'user').toUpperCase()}
                      </Badge>
                      {(author.stats?.postsCount || 0) > 10 && (
                        <Badge 
                          variant="secondary" 
                          className="bg-green-100 text-green-700 text-xs px-2 py-1"
                        >
                          ACTIVE WRITER
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* See All Authors Link */}
            <div className="flex justify-center mt-8">
              <Link 
                href="/contact" 
                className="inline-flex items-center text-sm text-gray-700 hover:text-gray-900 transition-colors"
              >
                Become an Author
                <ArrowLeft className="w-3.5 h-3.5 ml-1 rotate-180" />
              </Link>
            </div>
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
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.30.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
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