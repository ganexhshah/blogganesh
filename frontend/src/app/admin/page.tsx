'use client';

import { useState, useEffect } from 'react';
import { 
  FileText, 
  Users, 
  MessageSquare, 
  Eye,
  TrendingUp,
  Calendar,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { blogApi, userApi, commentApi, adminApi } from '@/lib/api';

interface DashboardStats {
  totalBlogs: number;
  totalUsers: number;
  totalComments: number;
  totalViews: number;
  blogGrowth: number;
  userGrowth: number;
  commentGrowth: number;
  viewGrowth: number;
}

interface RecentBlog {
  _id: string;
  title: string;
  status: string;
  views: number;
  createdAt: string;
  author: {
    name: string;
  };
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalBlogs: 0,
    totalUsers: 0,
    totalComments: 0,
    totalViews: 0,
    blogGrowth: 0,
    userGrowth: 0,
    commentGrowth: 0,
    viewGrowth: 0,
  });
  const [recentBlogs, setRecentBlogs] = useState<RecentBlog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Try to fetch from admin API first, fallback to individual APIs
      try {
        const dashboardResponse = await adminApi.getDashboardStats();
        if (dashboardResponse.success && dashboardResponse.data) {
          setStats({
            totalBlogs: dashboardResponse.data.totalBlogs,
            totalUsers: dashboardResponse.data.totalUsers,
            totalComments: dashboardResponse.data.totalComments,
            totalViews: dashboardResponse.data.totalViews,
            blogGrowth: 12.5, // Mock growth data
            userGrowth: 8.2,
            commentGrowth: 15.3,
            viewGrowth: 22.1,
          });
          setRecentBlogs(dashboardResponse.data.recentBlogs || []);
          return;
        }
      } catch (error) {
        console.log('Admin API not available, using fallback');
      }

      // Fallback to individual API calls
      const [blogsResponse, usersResponse] = await Promise.all([
        blogApi.getBlogs({ limit: 5 }),
        userApi.getAuthors({ limit: 100 })
      ]);

      const blogs = blogsResponse.data || [];
      const users = usersResponse.data || [];

      // Calculate stats (mock growth data for now)
      setStats({
        totalBlogs: blogs.length,
        totalUsers: users.length,
        totalComments: blogs.reduce((acc, blog) => acc + (blog.likesCount || 0), 0),
        totalViews: blogs.reduce((acc, blog) => acc + (blog.views || 0), 0),
        blogGrowth: 12.5,
        userGrowth: 8.2,
        commentGrowth: 15.3,
        viewGrowth: 22.1,
      });

      setRecentBlogs(blogs.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ 
    title, 
    value, 
    growth, 
    icon: Icon, 
    color 
  }: { 
    title: string; 
    value: number; 
    growth: number; 
    icon: any; 
    color: string; 
  }) => (
    <div className="rounded-sm border border-stroke bg-white px-7.5 py-6 shadow-default dark:border-strokedark dark:bg-boxdark">
      <div className="flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4">
        <Icon className={`w-6 h-6 ${color}`} />
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <h4 className="text-title-md font-bold text-black dark:text-white">
            {value.toLocaleString()}
          </h4>
          <span className="text-sm font-medium">{title}</span>
        </div>

        <span className={`flex items-center gap-1 text-sm font-medium ${
          growth >= 0 ? 'text-meta-3' : 'text-meta-1'
        }`}>
          {growth >= 0 ? (
            <ArrowUpRight className="w-4 h-4" />
          ) : (
            <ArrowDownRight className="w-4 h-4" />
          )}
          {Math.abs(growth)}%
        </span>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-title-md2 font-semibold text-black dark:text-white">
          Dashboard
        </h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4 2xl:gap-7.5 mb-6">
        <StatCard
          title="Total Posts"
          value={stats.totalBlogs}
          growth={stats.blogGrowth}
          icon={FileText}
          color="text-primary"
        />
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          growth={stats.userGrowth}
          icon={Users}
          color="text-secondary"
        />
        <StatCard
          title="Total Comments"
          value={stats.totalComments}
          growth={stats.commentGrowth}
          icon={MessageSquare}
          color="text-success"
        />
        <StatCard
          title="Total Views"
          value={stats.totalViews}
          growth={stats.viewGrowth}
          icon={Eye}
          color="text-warning"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:gap-6 2xl:gap-7.5 xl:grid-cols-2">
        {/* Recent Posts */}
        <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:pb-1">
          <div className="mb-6 flex items-center justify-between">
            <h4 className="text-xl font-semibold text-black dark:text-white">
              Recent Posts
            </h4>
            <button className="text-primary hover:underline">View All</button>
          </div>

          <div className="flex flex-col">
            <div className="grid grid-cols-3 rounded-sm bg-gray-2 dark:bg-meta-4 sm:grid-cols-4">
              <div className="p-2.5 xl:p-5">
                <h5 className="text-sm font-medium uppercase xsm:text-base">
                  Title
                </h5>
              </div>
              <div className="p-2.5 text-center xl:p-5">
                <h5 className="text-sm font-medium uppercase xsm:text-base">
                  Status
                </h5>
              </div>
              <div className="p-2.5 text-center xl:p-5">
                <h5 className="text-sm font-medium uppercase xsm:text-base">
                  Views
                </h5>
              </div>
              <div className="hidden p-2.5 text-center sm:block xl:p-5">
                <h5 className="text-sm font-medium uppercase xsm:text-base">
                  Date
                </h5>
              </div>
            </div>

            {recentBlogs.map((blog, key) => (
              <div
                className={`grid grid-cols-3 sm:grid-cols-4 ${
                  key === recentBlogs.length - 1
                    ? ""
                    : "border-b border-stroke dark:border-strokedark"
                }`}
                key={blog._id}
              >
                <div className="flex items-center gap-3 p-2.5 xl:p-5">
                  <p className="text-black dark:text-white sm:block">
                    {blog.title.length > 30 ? `${blog.title.substring(0, 30)}...` : blog.title}
                  </p>
                </div>

                <div className="flex items-center justify-center p-2.5 xl:p-5">
                  <span className={`inline-flex rounded-full bg-opacity-10 py-1 px-3 text-sm font-medium ${
                    blog.status === 'published' 
                      ? 'bg-success text-success' 
                      : blog.status === 'draft'
                      ? 'bg-warning text-warning'
                      : 'bg-danger text-danger'
                  }`}>
                    {blog.status}
                  </span>
                </div>

                <div className="flex items-center justify-center p-2.5 xl:p-5">
                  <p className="text-black dark:text-white">{blog.views}</p>
                </div>

                <div className="hidden items-center justify-center p-2.5 sm:flex xl:p-5">
                  <p className="text-black dark:text-white">
                    {new Date(blog.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-sm border border-stroke bg-white p-6 shadow-default dark:border-strokedark dark:bg-boxdark">
          <h4 className="mb-6 text-xl font-semibold text-black dark:text-white">
            Quick Actions
          </h4>

          <div className="grid grid-cols-1 gap-4">
            <button className="flex items-center gap-3 rounded-lg border border-stroke p-4 hover:bg-gray-2 dark:border-strokedark dark:hover:bg-meta-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <h5 className="font-medium text-black dark:text-white">Create New Post</h5>
                <p className="text-sm text-gray-500">Write a new blog post</p>
              </div>
            </button>

            <button className="flex items-center gap-3 rounded-lg border border-stroke p-4 hover:bg-gray-2 dark:border-strokedark dark:hover:bg-meta-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <h5 className="font-medium text-black dark:text-white">Manage Users</h5>
                <p className="text-sm text-gray-500">View and manage users</p>
              </div>
            </button>

            <button className="flex items-center gap-3 rounded-lg border border-stroke p-4 hover:bg-gray-2 dark:border-strokedark dark:hover:bg-meta-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <h5 className="font-medium text-black dark:text-white">View Analytics</h5>
                <p className="text-sm text-gray-500">Check performance metrics</p>
              </div>
            </button>

            <button className="flex items-center gap-3 rounded-lg border border-stroke p-4 hover:bg-gray-2 dark:border-strokedark dark:hover:bg-meta-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-warning">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <h5 className="font-medium text-black dark:text-white">Moderate Comments</h5>
                <p className="text-sm text-gray-500">Review pending comments</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}