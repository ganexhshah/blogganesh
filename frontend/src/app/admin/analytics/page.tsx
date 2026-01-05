'use client';

import { useState, useEffect } from 'react';
import { adminApi } from '@/lib/api';
import { 
  TrendingUp, 
  TrendingDown,
  Eye,
  Users,
  FileText,
  MessageSquare,
  Calendar,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';

interface AnalyticsData {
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
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalViews: 0,
    totalUsers: 0,
    totalPosts: 0,
    totalComments: 0,
    viewsGrowth: 0,
    usersGrowth: 0,
    postsGrowth: 0,
    commentsGrowth: 0,
    topPosts: [],
    monthlyViews: [],
    userActivity: []
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      // Try admin API first
      try {
        const response = await adminApi.getAnalytics(timeRange);
        if (response.success && response.data) {
          setAnalytics(response.data);
          return;
        }
      } catch (error) {
        console.log('Admin analytics API not available, using mock data');
      }
      
      // Fallback to mock data
      const mockData: AnalyticsData = {
        totalViews: 45678,
        totalUsers: 1234,
        totalPosts: 89,
        totalComments: 567,
        viewsGrowth: 12.5,
        usersGrowth: 8.3,
        postsGrowth: 15.7,
        commentsGrowth: 22.1,
        topPosts: [
          { title: 'Getting Started with React Hooks', views: 2345, slug: 'react-hooks-guide' },
          { title: 'Advanced TypeScript Tips', views: 1876, slug: 'typescript-tips' },
          { title: 'Building REST APIs with Node.js', views: 1654, slug: 'nodejs-rest-api' },
          { title: 'CSS Grid vs Flexbox', views: 1432, slug: 'css-grid-flexbox' },
          { title: 'JavaScript ES2024 Features', views: 1298, slug: 'javascript-es2024' }
        ],
        monthlyViews: [
          { month: 'Jan', views: 3200 },
          { month: 'Feb', views: 3800 },
          { month: 'Mar', views: 4200 },
          { month: 'Apr', views: 3900 },
          { month: 'May', views: 4500 },
          { month: 'Jun', views: 5100 }
        ],
        userActivity: [
          { date: '2025-01-01', users: 45 },
          { date: '2025-01-02', users: 52 },
          { date: '2025-01-03', users: 38 },
          { date: '2025-01-04', users: 61 },
          { date: '2025-01-05', users: 48 }
        ]
      };

      setAnalytics(mockData);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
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
      <div className={`flex h-11.5 w-11.5 items-center justify-center rounded-full bg-meta-2 dark:bg-meta-4`}>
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
            <TrendingUp className="w-4 h-4" />
          ) : (
            <TrendingDown className="w-4 h-4" />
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
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-title-md2 font-semibold text-black dark:text-white">
          Analytics Dashboard
        </h2>
        
        <select
          className="rounded-lg border border-stroke bg-transparent py-3 px-6 text-black outline-none focus:border-primary focus-visible:shadow-none dark:border-form-strokedark dark:bg-form-input dark:text-white dark:focus:border-primary"
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="1y">Last year</option>
        </select>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4 2xl:gap-7.5 mb-6">
        <StatCard
          title="Total Views"
          value={analytics.totalViews}
          growth={analytics.viewsGrowth}
          icon={Eye}
          color="text-primary"
        />
        <StatCard
          title="Total Users"
          value={analytics.totalUsers}
          growth={analytics.usersGrowth}
          icon={Users}
          color="text-secondary"
        />
        <StatCard
          title="Total Posts"
          value={analytics.totalPosts}
          growth={analytics.postsGrowth}
          icon={FileText}
          color="text-success"
        />
        <StatCard
          title="Total Comments"
          value={analytics.totalComments}
          growth={analytics.commentsGrowth}
          icon={MessageSquare}
          color="text-warning"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:gap-6 2xl:gap-7.5 xl:grid-cols-2 mb-6">
        {/* Monthly Views Chart */}
        <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:pb-1">
          <div className="mb-6 flex items-center justify-between">
            <h4 className="text-xl font-semibold text-black dark:text-white">
              Monthly Views
            </h4>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
            </div>
          </div>

          <div className="mb-2">
            <div className="grid grid-cols-6 gap-4">
              {analytics.monthlyViews.map((item, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div 
                    className="w-full bg-primary rounded-t-sm mb-2"
                    style={{ 
                      height: `${(item.views / Math.max(...analytics.monthlyViews.map(v => v.views))) * 100}px`,
                      minHeight: '20px'
                    }}
                  ></div>
                  <span className="text-xs text-gray-500">{item.month}</span>
                  <span className="text-xs font-medium text-black dark:text-white">
                    {item.views.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* User Activity */}
        <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:pb-1">
          <div className="mb-6 flex items-center justify-between">
            <h4 className="text-xl font-semibold text-black dark:text-white">
              Daily Active Users
            </h4>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-success" />
            </div>
          </div>

          <div className="space-y-4">
            {analytics.userActivity.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-black dark:text-white">
                    {new Date(item.date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div 
                    className="h-2 bg-success rounded-full"
                    style={{ 
                      width: `${(item.users / Math.max(...analytics.userActivity.map(u => u.users))) * 100}px`,
                      minWidth: '20px'
                    }}
                  ></div>
                  <span className="text-sm font-medium text-black dark:text-white">
                    {item.users}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Posts */}
      <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
        <div className="py-6 px-4 md:px-6 xl:px-7.5">
          <h4 className="text-xl font-semibold text-black dark:text-white">
            Top Performing Posts
          </h4>
        </div>

        <div className="grid grid-cols-3 border-t border-stroke py-4.5 px-4 dark:border-strokedark sm:grid-cols-4 md:px-6 2xl:px-7.5">
          <div className="col-span-2 flex items-center">
            <p className="font-medium">Post Title</p>
          </div>
          <div className="col-span-1 flex items-center">
            <p className="font-medium">Views</p>
          </div>
          <div className="hidden col-span-1 items-center sm:flex">
            <p className="font-medium">Performance</p>
          </div>
        </div>

        {analytics.topPosts.map((post, index) => (
          <div
            key={index}
            className="grid grid-cols-3 border-t border-stroke py-4.5 px-4 dark:border-strokedark sm:grid-cols-4 md:px-6 2xl:px-7.5"
          >
            <div className="col-span-2 flex items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white text-sm font-medium">
                  {index + 1}
                </div>
                <p className="text-sm text-black dark:text-white font-medium">
                  {post.title}
                </p>
              </div>
            </div>
            
            <div className="col-span-1 flex items-center">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-gray-500" />
                <p className="text-sm text-black dark:text-white">
                  {post.views.toLocaleString()}
                </p>
              </div>
            </div>
            
            <div className="hidden col-span-1 items-center sm:flex">
              <div 
                className="h-2 bg-primary rounded-full"
                style={{ 
                  width: `${(post.views / Math.max(...analytics.topPosts.map(p => p.views))) * 100}%`,
                  minWidth: '20px'
                }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}