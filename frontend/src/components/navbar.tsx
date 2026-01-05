'use client';

import Link from 'next/link'
import { Menu, Sun, BookOpen, Users, Info, X, User, LogOut, Settings } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { user, loginWithGoogle, logout } = useAuth()

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo/Brand */}
          <div className="flex items-center space-x-2">
            <button 
              onClick={toggleMobileMenu}
              className="sm:hidden w-4 h-4 text-gray-500 hover:text-gray-700 transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <Menu className="hidden sm:block w-4 h-4 text-gray-500" />
            <Link href="/" className="text-base sm:text-lg font-normal text-gray-900">
              Ganesh shah
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden sm:flex items-center space-x-4 md:space-x-6">
            <Link 
              href="/blog" 
              className="flex items-center space-x-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Blog</span>
            </Link>
            <Link 
              href="/authors" 
              className="flex items-center space-x-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Authors</span>
            </Link>
            <Link 
              href="/about" 
              className="flex items-center space-x-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              <Info className="w-3.5 h-3.5" />
              <span>About</span>
            </Link>
            
            {/* User Authentication */}
            {user ? (
              <div className="flex items-center space-x-3">
                {(user.role === 'admin' || user.role === 'author') && (
                  <Link 
                    href="/admin" 
                    className="flex items-center space-x-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>Admin</span>
                  </Link>
                )}
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-medium">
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
                  <span className="text-sm text-gray-700">{user.name}</span>
                </div>
                <button 
                  onClick={logout}
                  className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <button 
                onClick={loginWithGoogle}
                className="flex items-center space-x-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
            
            {/* Theme Toggle */}
            <button className="flex items-center p-1 text-gray-500 hover:text-gray-700 transition-colors">
              <Sun className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Theme Toggle and Auth */}
          <div className="sm:hidden flex items-center space-x-2">
            {user ? (
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-medium">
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
              </div>
            ) : (
              <button 
                onClick={loginWithGoogle}
                className="flex items-center p-1 text-gray-500 hover:text-gray-700 transition-colors"
              >
                <User className="w-3.5 h-3.5" />
              </button>
            )}
            <button className="flex items-center p-1 text-gray-500 hover:text-gray-700 transition-colors">
              <Sun className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="sm:hidden border-t border-gray-100 py-3">
            <div className="flex flex-col space-y-3">
              <Link 
                href="/blog" 
                className="flex items-center space-x-2 text-sm text-gray-500 hover:text-gray-700 transition-colors py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <BookOpen className="w-4 h-4" />
                <span>Blog</span>
              </Link>
              <Link 
                href="/authors" 
                className="flex items-center space-x-2 text-sm text-gray-500 hover:text-gray-700 transition-colors py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Users className="w-4 h-4" />
                <span>Authors</span>
              </Link>
              <Link 
                href="/about" 
                className="flex items-center space-x-2 text-sm text-gray-500 hover:text-gray-700 transition-colors py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Info className="w-4 h-4" />
                <span>About</span>
              </Link>
              
              {/* Mobile Auth */}
              {user ? (
                <div className="border-t border-gray-100 pt-3 mt-3">
                  <div className="flex items-center space-x-2 py-2 mb-2">
                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-medium">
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
                    <span className="text-sm text-gray-700">{user.name}</span>
                  </div>
                  {(user.role === 'admin' || user.role === 'author') && (
                    <Link 
                      href="/admin" 
                      className="flex items-center space-x-2 text-sm text-gray-500 hover:text-gray-700 transition-colors py-2"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Settings className="w-4 h-4" />
                      <span>Admin Panel</span>
                    </Link>
                  )}
                  <button 
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center space-x-2 text-sm text-gray-500 hover:text-gray-700 transition-colors py-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="border-t border-gray-100 pt-3 mt-3">
                  <button 
                    onClick={() => {
                      loginWithGoogle();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center space-x-2 text-sm text-gray-500 hover:text-gray-700 transition-colors py-2"
                  >
                    <User className="w-4 h-4" />
                    <span>Sign In with Google</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}