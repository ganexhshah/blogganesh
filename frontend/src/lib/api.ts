const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  pagination?: {
    current: number;
    pages: number;
    total: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Blog types
export interface Blog {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: {
    _id: string;
    name: string;
    avatar: string;
    bio?: string;
  };
  featuredImage?: {
    url: string;
    alt: string;
  };
  categories: string[];
  tags: string[];
  status: 'draft' | 'published' | 'archived';
  publishedAt: string;
  readTime: number;
  views: number;
  likesCount: number;
  bookmarksCount: number;
  createdAt: string;
  updatedAt: string;
}

// User types
export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  role: 'user' | 'author' | 'admin';
  socialLinks?: {
    website?: string;
    twitter?: string;
    linkedin?: string;
    github?: string;
  };
  stats: {
    postsCount: number;
    commentsCount: number;
    likesReceived: number;
  };
  createdAt: string;
}

// Comment types
export interface Comment {
  _id: string;
  content: string;
  author: {
    _id: string;
    name: string;
    avatar: string;
  };
  blog: string;
  parentComment?: string;
  likes: Array<{ user: string; createdAt: string }>;
  likesCount: number;
  replies?: Comment[];
  repliesCount: number;
  isEdited: boolean;
  editedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Generic API request function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  // Add auth token if available
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
}

// Blog API functions
export const blogApi = {
  // Get all blogs (public)
  getBlogs: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    tags?: string;
    sort?: 'latest' | 'oldest' | 'popular' | 'trending';
  }): Promise<ApiResponse<Blog[]>> => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) searchParams.append(key, value.toString());
      });
    }
    
    const query = searchParams.toString();
    return apiRequest<Blog[]>(`/blogs${query ? `?${query}` : ''}`);
  },

  // Get all blogs for admin (includes drafts, etc.)
  getAllBlogs: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
    tags?: string;
    status?: string;
    sort?: 'latest' | 'oldest' | 'popular' | 'trending';
  }): Promise<ApiResponse<Blog[]>> => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) searchParams.append(key, value.toString());
      });
    }
    
    const query = searchParams.toString();
    return apiRequest<Blog[]>(`/admin/blogs${query ? `?${query}` : ''}`);
  },

  // Create blog
  createBlog: async (blogData: {
    title: string;
    slug?: string;
    excerpt: string;
    content: string;
    categories: string[];
    tags: string[];
    status: 'draft' | 'published' | 'archived';
    featuredImage?: File;
    featuredImageUrl?: string;
    featuredImagePublicId?: string;
  }): Promise<ApiResponse<Blog>> => {
    const formData = new FormData();
    
    Object.entries(blogData).forEach(([key, value]) => {
      if (key === 'featuredImage' && value instanceof File) {
        formData.append(key, value);
      } else if (Array.isArray(value)) {
        formData.append(key, JSON.stringify(value));
      } else if (value !== undefined) {
        formData.append(key, value.toString());
      }
    });

    return apiRequest<Blog>('/blogs', {
      method: 'POST',
      body: formData,
      headers: {}, // Remove Content-Type to let browser set it for FormData
    });
  },

  // Update blog
  updateBlog: async (blogId: string, blogData: Partial<Blog>): Promise<ApiResponse<Blog>> => {
    return apiRequest<Blog>(`/blogs/${blogId}`, {
      method: 'PUT',
      body: JSON.stringify(blogData),
    });
  },

  // Delete blog
  deleteBlog: async (blogId: string): Promise<ApiResponse<void>> => {
    return apiRequest<void>(`/blogs/${blogId}`, {
      method: 'DELETE',
    });
  },

  // Get single blog by slug
  getBlog: async (slug: string): Promise<ApiResponse<Blog>> => {
    return apiRequest<Blog>(`/blogs/${slug}`);
  },

  // Get single blog by ID (for editing)
  getBlogById: async (blogId: string): Promise<ApiResponse<Blog>> => {
    return apiRequest<Blog>(`/admin/blogs/${blogId}`);
  },

  // Get featured blogs
  getFeatured: async (limit?: number): Promise<ApiResponse<Blog[]>> => {
    return apiRequest<Blog[]>(`/blogs/featured${limit ? `?limit=${limit}` : ''}`);
  },

  // Get trending blogs
  getTrending: async (limit?: number): Promise<ApiResponse<Blog[]>> => {
    return apiRequest<Blog[]>(`/blogs/trending${limit ? `?limit=${limit}` : ''}`);
  },

  // Like/unlike blog
  toggleLike: async (blogId: string): Promise<ApiResponse<{ likesCount: number }>> => {
    return apiRequest<{ likesCount: number }>(`/blogs/${blogId}/like`, {
      method: 'POST',
    });
  },

  // Bookmark/unbookmark blog
  toggleBookmark: async (blogId: string): Promise<ApiResponse<{ bookmarksCount: number }>> => {
    return apiRequest<{ bookmarksCount: number }>(`/blogs/${blogId}/bookmark`, {
      method: 'POST',
    });
  },

  // Increment blog views
  incrementViews: async (slug: string): Promise<ApiResponse<{ views: number }>> => {
    return apiRequest<{ views: number }>(`/blogs/${slug}/view`, {
      method: 'POST',
    });
  },
};

// User API functions
export const userApi = {
  // Get all authors
  getAuthors: async (params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<User[]>> => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) searchParams.append(key, value.toString());
      });
    }
    
    const query = searchParams.toString();
    return apiRequest<User[]>(`/users/role/authors${query ? `?${query}` : ''}`);
  },

  // Get all users (admin only)
  getAllUsers: async (params?: {
    page?: number;
    limit?: number;
    role?: string;
    search?: string;
  }): Promise<ApiResponse<User[]>> => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) searchParams.append(key, value.toString());
      });
    }
    
    const query = searchParams.toString();
    return apiRequest<User[]>(`/admin/users${query ? `?${query}` : ''}`);
  },

  // Update user role (admin only)
  updateUserRole: async (userId: string, role: string): Promise<ApiResponse<User>> => {
    return apiRequest<User>(`/admin/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  },

  // Delete user (admin only)
  deleteUser: async (userId: string): Promise<ApiResponse<void>> => {
    return apiRequest<void>(`/admin/users/${userId}`, {
      method: 'DELETE',
    });
  },

  // Get single user
  getUser: async (userId: string): Promise<ApiResponse<User>> => {
    return apiRequest<User>(`/users/${userId}`);
  },

  // Get user's blogs
  getUserBlogs: async (userId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Blog[]>> => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) searchParams.append(key, value.toString());
      });
    }
    
    const query = searchParams.toString();
    return apiRequest<Blog[]>(`/users/${userId}/blogs${query ? `?${query}` : ''}`);
  },

  // Get user statistics
  getUserStats: async (userId: string): Promise<ApiResponse<{
    postsCount: number;
    commentsCount: number;
    totalViews: number;
    totalLikes: number;
    joinedDate: string;
    lastActive: string;
  }>> => {
    return apiRequest(`/users/${userId}/stats`);
  },
};

// Comment API functions
export const commentApi = {
  // Get comments for a blog
  getComments: async (blogId: string, params?: {
    page?: number;
    limit?: number;
    sort?: 'latest' | 'oldest' | 'popular';
  }): Promise<ApiResponse<Comment[]>> => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) searchParams.append(key, value.toString());
      });
    }
    
    const query = searchParams.toString();
    return apiRequest<Comment[]>(`/comments/blog/${blogId}${query ? `?${query}` : ''}`);
  },

  // Get all comments (admin only)
  getAllComments: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<ApiResponse<Comment[]>> => {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) searchParams.append(key, value.toString());
      });
    }
    
    const query = searchParams.toString();
    return apiRequest<Comment[]>(`/admin/comments${query ? `?${query}` : ''}`);
  },

  // Approve comment (admin only)
  approveComment: async (commentId: string): Promise<ApiResponse<Comment>> => {
    return apiRequest<Comment>(`/admin/comments/${commentId}/approve`, {
      method: 'PUT',
    });
  },

  // Reject comment (admin only)
  rejectComment: async (commentId: string): Promise<ApiResponse<Comment>> => {
    return apiRequest<Comment>(`/admin/comments/${commentId}/reject`, {
      method: 'PUT',
    });
  },

  // Create comment
  createComment: async (data: {
    content: string;
    blog: string;
    parentComment?: string;
  }): Promise<ApiResponse<Comment>> => {
    return apiRequest<Comment>('/comments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Update comment
  updateComment: async (commentId: string, content: string): Promise<ApiResponse<Comment>> => {
    return apiRequest<Comment>(`/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  },

  // Delete comment
  deleteComment: async (commentId: string): Promise<ApiResponse<void>> => {
    return apiRequest<void>(`/comments/${commentId}`, {
      method: 'DELETE',
    });
  },

  // Like/unlike comment
  toggleLike: async (commentId: string): Promise<ApiResponse<{ likesCount: number }>> => {
    return apiRequest<{ likesCount: number }>(`/comments/${commentId}/like`, {
      method: 'POST',
    });
  },
};

// Auth API functions
export const authApi = {
  // Register
  register: async (data: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiResponse<{ token: string; user: User }>> => {
    return apiRequest<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Login
  login: async (data: {
    email: string;
    password: string;
  }): Promise<ApiResponse<{ token: string; user: User }>> => {
    return apiRequest<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Get current user
  getCurrentUser: async (): Promise<ApiResponse<{ user: User }>> => {
    return apiRequest<{ user: User }>('/auth/me');
  },

  // Update profile
  updateProfile: async (data: Partial<User>): Promise<ApiResponse<{ user: User }>> => {
    return apiRequest<{ user: User }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // Logout
  logout: async (): Promise<ApiResponse<void>> => {
    return apiRequest<void>('/auth/logout', {
      method: 'POST',
    });
  },
};

// Admin API functions
export const adminApi = {
  // Get dashboard stats
  getDashboardStats: async (): Promise<ApiResponse<{
    totalBlogs: number;
    totalUsers: number;
    totalComments: number;
    totalViews: number;
    recentBlogs: Blog[];
    recentUsers: User[];
    recentComments: Comment[];
  }>> => {
    return apiRequest('/admin/dashboard/stats');
  },

  // Get analytics data
  getAnalytics: async (timeRange?: string): Promise<ApiResponse<{
    totalViews: number;
    totalUsers: number;
    totalPosts: number;
    totalComments: number;
    viewsGrowth: number;
    usersGrowth: number;
    postsGrowth: number;
    commentsGrowth: number;
    topPosts: Array<{
      title: string;
      views: number;
      slug: string;
    }>;
    monthlyViews: Array<{
      month: string;
      views: number;
    }>;
    userActivity: Array<{
      date: string;
      users: number;
    }>;
  }>> => {
    return apiRequest(`/admin/analytics${timeRange ? `?timeRange=${timeRange}` : ''}`);
  },

  // Update site settings
  updateSettings: async (settings: Record<string, any>): Promise<ApiResponse<void>> => {
    return apiRequest('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  },

  // Get site settings
  getSettings: async (): Promise<ApiResponse<Record<string, any>>> => {
    return apiRequest('/admin/settings');
  },
};

export default {
  blogApi,
  userApi,
  commentApi,
  authApi,
  adminApi,
};