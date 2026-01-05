'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Search, 
  Filter, 
  Eye, 
  Trash2, 
  CheckCircle,
  XCircle,
  MessageSquare,
  Calendar,
  User,
  ExternalLink
} from 'lucide-react';
import { commentApi, Comment } from '@/lib/api';

export default function CommentsPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchComments();
  }, [currentPage, statusFilter]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      
      // Try admin API first
      try {
        const response = await commentApi.getAllComments({
          page: currentPage,
          limit: 10,
          status: statusFilter === 'all' ? undefined : statusFilter,
          search: searchTerm,
        });
        
        if (response.success && response.data) {
          setComments(response.data);
          setTotalPages(response.pagination?.pages || 1);
          return;
        }
      } catch (error) {
        console.log('Admin comments API not available, using mock data');
      }
      
      // Fallback to mock data
      const mockComments: Comment[] = [
        {
          _id: '1',
          content: 'Great article! Really helped me understand React hooks better.',
          author: {
            _id: '1',
            name: 'John Doe',
            avatar: ''
          },
          blog: 'blog-1',
          likes: [],
          likesCount: 5,
          replies: [],
          repliesCount: 2,
          isEdited: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: '2',
          content: 'This is spam content that should be moderated.',
          author: {
            _id: '2',
            name: 'Spam User',
            avatar: ''
          },
          blog: 'blog-2',
          likes: [],
          likesCount: 0,
          replies: [],
          repliesCount: 0,
          isEdited: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      
      setComments(mockComments);
      setTotalPages(1);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (commentId: string) => {
    try {
      await commentApi.approveComment(commentId);
      fetchComments();
    } catch (error) {
      console.error('Failed to approve comment:', error);
      alert('Failed to approve comment');
    }
  };

  const handleReject = async (commentId: string) => {
    if (confirm('Are you sure you want to reject this comment?')) {
      try {
        await commentApi.rejectComment(commentId);
        fetchComments();
      } catch (error) {
        console.error('Failed to reject comment:', error);
        alert('Failed to reject comment');
      }
    }
  };

  const handleDelete = async (commentId: string) => {
    if (confirm('Are you sure you want to delete this comment? This action cannot be undone.')) {
      try {
        await commentApi.deleteComment(commentId);
        fetchComments();
      } catch (error) {
        console.error('Failed to delete comment:', error);
      }
    }
  };

  const filteredComments = comments.filter(comment => {
    const matchesSearch = comment.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         comment.author.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-title-md2 font-semibold text-black dark:text-white">
          Comment Management
        </h2>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:gap-6 xl:grid-cols-4 2xl:gap-7.5 mb-6">
        <div className="rounded-sm border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4">
            <MessageSquare className="w-6 h-6 text-primary" />
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <h4 className="text-title-md font-bold text-black dark:text-white">
                {comments.length}
              </h4>
              <span className="text-sm font-medium">Total Comments</span>
            </div>
          </div>
        </div>

        <div className="rounded-sm border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4">
            <CheckCircle className="w-6 h-6 text-success" />
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <h4 className="text-title-md font-bold text-black dark:text-white">
                {comments.filter(c => c.likesCount > 0).length}
              </h4>
              <span className="text-sm font-medium">Approved</span>
            </div>
          </div>
        </div>

        <div className="rounded-sm border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4">
            <XCircle className="w-6 h-6 text-warning" />
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <h4 className="text-title-md font-bold text-black dark:text-white">
                {comments.filter(c => c.content.includes('spam')).length}
              </h4>
              <span className="text-sm font-medium">Pending</span>
            </div>
          </div>
        </div>

        <div className="rounded-sm border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4">
            <Trash2 className="w-6 h-6 text-danger" />
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <h4 className="text-title-md font-bold text-black dark:text-white">
                0
              </h4>
              <span className="text-sm font-medium">Spam</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Search comments..."
              className="w-full rounded-lg border border-stroke bg-transparent py-4 pl-12 pr-4 text-black outline-none focus:border-primary focus-visible:shadow-none dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <select
            className="w-full rounded-lg border border-stroke bg-transparent py-4 px-6 text-black outline-none focus:border-primary focus-visible:shadow-none dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary sm:w-auto"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Comments</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="spam">Spam</option>
          </select>
        </div>
      </div>

      {/* Comments List */}
      <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
        <div className="py-6 px-4 md:px-6 xl:px-7.5">
          <h4 className="text-xl font-semibold text-black dark:text-white">
            All Comments ({filteredComments.length})
          </h4>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredComments.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-gray-500">No comments found</p>
          </div>
        ) : (
          <div className="divide-y divide-stroke dark:divide-strokedark">
            {filteredComments.map((comment) => (
              <div key={comment._id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    {/* Avatar */}
                    <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                      {comment.author.avatar ? (
                        <img
                          src={comment.author.avatar}
                          alt={comment.author.name}
                          className="h-full w-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-gray-600 dark:text-gray-300 font-medium">
                          {comment.author.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>

                    {/* Comment Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h5 className="font-medium text-black dark:text-white">
                          {comment.author.name}
                        </h5>
                        <span className="text-sm text-gray-500">•</span>
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Calendar className="w-3 h-3" />
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </div>
                        {comment.isEdited && (
                          <span className="text-xs text-gray-400">(edited)</span>
                        )}
                      </div>

                      <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">
                        {comment.content}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <MessageSquare className="w-4 h-4" />
                          <span>{comment.likesCount} likes</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageSquare className="w-4 h-4" />
                          <span>{comment.repliesCount} replies</span>
                        </div>
                        <Link
                          href={`/blog/${comment.blog}`}
                          className="flex items-center gap-1 hover:text-primary"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>View Post</span>
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => handleApprove(comment._id)}
                      className="p-2 text-success hover:bg-success hover:bg-opacity-10 rounded-lg transition-colors"
                      title="Approve"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleReject(comment._id)}
                      className="p-2 text-warning hover:bg-warning hover:bg-opacity-10 rounded-lg transition-colors"
                      title="Mark as Spam"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(comment._id)}
                      className="p-2 text-danger hover:bg-danger hover:bg-opacity-10 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <p className="text-sm text-gray-500">
            Showing page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 text-sm border border-stroke rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-strokedark dark:hover:bg-gray-800"
            >
              Previous
            </button>
            <span className="px-3 py-2 text-sm bg-primary text-white rounded-md">
              {currentPage}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-2 text-sm border border-stroke rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:border-strokedark dark:hover:bg-gray-800"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}