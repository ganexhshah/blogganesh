'use client'

import { useState } from 'react'
import { X, Check } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface BlogFilterProps {
  onClose: () => void;
  onApply?: (filters: {
    category: string;
    sort: 'latest' | 'oldest' | 'popular' | 'trending';
    tags: string;
  }) => void;
  currentFilters?: {
    category: string;
    sort: 'latest' | 'oldest' | 'popular' | 'trending';
    tags: string;
  };
}

export default function BlogFilter({ onClose, onApply, currentFilters }: BlogFilterProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    currentFilters?.category ? [currentFilters.category] : []
  )
  const [selectedTags, setSelectedTags] = useState<string[]>(
    currentFilters?.tags ? currentFilters.tags.split(',').filter(Boolean) : []
  )
  const [sortBy, setSortBy] = useState(currentFilters?.sort || 'latest')

  const categories = [
    'All Categories',
    'Business',
    'Technology', 
    'Trends',
    'News',
    'Tutorial',
    'Review',
    'Opinion'
  ]

  const tags = [
    'React',
    'Next.js',
    'JavaScript',
    'TypeScript',
    'Node.js',
    'MongoDB',
    'UI/UX',
    'Remote Work',
    'Productivity',
    'AI/ML',
    'Frontend',
    'Backend',
    'Design',
    'Business',
    'Technology',
    'Innovation'
  ]

  const sortOptions = [
    { value: 'latest', label: 'Latest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'trending', label: 'Most Viewed' }
  ]

  const toggleCategory = (category: string) => {
    if (category === 'All Categories') {
      setSelectedCategories([])
      return
    }
    
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [category] // Only allow one category
    )
  }

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  const clearAllFilters = () => {
    setSelectedCategories([])
    setSelectedTags([])
    setSortBy('latest')
  }

  const handleApply = () => {
    if (onApply) {
      onApply({
        category: selectedCategories[0] || '',
        sort: sortBy as 'latest' | 'oldest' | 'popular' | 'trending',
        tags: selectedTags.join(',')
      });
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-t-lg sm:rounded-lg shadow-xl w-full sm:max-w-2xl sm:w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">Filter Posts</h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Filter Content */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Sort By */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Sort By</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setSortBy(option.value as 'latest' | 'oldest' | 'popular' | 'trending')}
                  className={`p-3 text-sm rounded-lg border transition-colors text-left ${
                    sortBy === option.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{option.label}</span>
                    {sortBy === option.value && (
                      <Check className="w-4 h-4 text-blue-600" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Categories</h3>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => toggleCategory(category)}
                  className={`px-3 py-2 text-xs sm:text-sm rounded-full border transition-colors ${
                    category === 'All Categories' && selectedCategories.length === 0
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : selectedCategories.includes(category)
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-2 text-xs sm:text-sm rounded-full border transition-colors ${
                    selectedTags.includes(tag)
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Active Filters */}
          {(selectedCategories.length > 0 || selectedTags.length > 0) && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-900">Active Filters</h3>
                <button
                  onClick={clearAllFilters}
                  className="text-sm text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Clear All
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedCategories.map((category) => (
                  <Badge
                    key={category}
                    variant="secondary"
                    className="bg-blue-100 text-blue-800 hover:bg-blue-200 cursor-pointer"
                    onClick={() => toggleCategory(category)}
                  >
                    {category}
                    <X className="w-3 h-3 ml-1" />
                  </Badge>
                ))}
                {selectedTags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="bg-green-100 text-green-800 hover:bg-green-200 cursor-pointer"
                    onClick={() => toggleTag(tag)}
                  >
                    {tag}
                    <X className="w-3 h-3 ml-1" />
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-4 sm:p-6 border-t border-gray-200 bg-gray-50 gap-3 sm:gap-0">
          <div className="text-sm text-gray-600 text-center sm:text-left">
            {selectedCategories.length + selectedTags.length} filters applied
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={clearAllFilters}
              className="flex-1 sm:flex-none px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              Reset
            </button>
            <button
              onClick={handleApply}
              className="flex-1 sm:flex-none px-6 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}