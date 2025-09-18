import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Download,
  RefreshCw,
  PieChart,
  LineChart,
  Activity
} from 'lucide-react';

interface AnalyticsData {
  overview: {
    totalUsers: number;
    totalRevenue: number;
    totalProjects: number;
    conversionRate: number;
    userGrowth: number;
    revenueGrowth: number;
    projectGrowth: number;
    conversionGrowth: number;
  };
  userStats: {
    newUsers: number;
    activeUsers: number;
    premiumUsers: number;
    churnRate: number;
  };
  projectStats: {
    completed: number;
    inProgress: number;
    pending: number;
    cancelled: number;
  };
  revenueByMonth: Array<{
    month: string;
    revenue: number;
    projects: number;
  }>;
  topCategories: Array<{
    category: string;
    count: number;
    revenue: number;
  }>;
  userTierDistribution: Array<{
    tier: string;
    count: number;
    percentage: number;
  }>;
}

const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalyticsData();
  }, [dateRange]);

  const loadAnalyticsData = async () => {
    try {
      setIsLoading(true);
      // Mock data - replace with actual API call
      const mockData: AnalyticsData = {
        overview: {
          totalUsers: 1247,
          totalRevenue: 2850000,
          totalProjects: 186,
          conversionRate: 24.5,
          userGrowth: 12.3,
          revenueGrowth: 18.7,
          projectGrowth: 15.2,
          conversionGrowth: 2.8
        },
        userStats: {
          newUsers: 45,
          activeUsers: 892,
          premiumUsers: 356,
          churnRate: 3.2
        },
        projectStats: {
          completed: 142,
          inProgress: 28,
          pending: 16,
          cancelled: 8
        },
        revenueByMonth: [
          { month: 'Jan', revenue: 180000, projects: 12 },
          { month: 'Feb', revenue: 220000, projects: 15 },
          { month: 'Mar', revenue: 280000, projects: 18 },
          { month: 'Apr', revenue: 320000, projects: 22 },
          { month: 'May', revenue: 290000, projects: 19 },
          { month: 'Jun', revenue: 350000, projects: 25 },
          { month: 'Jul', revenue: 380000, projects: 28 },
          { month: 'Aug', revenue: 420000, projects: 32 },
          { month: 'Sep', revenue: 390000, projects: 29 },
          { month: 'Oct', revenue: 450000, projects: 35 },
          { month: 'Nov', revenue: 480000, projects: 38 },
          { month: 'Dec', revenue: 520000, projects: 42 }
        ],
        topCategories: [
          { category: 'Wedding', count: 89, revenue: 1580000 },
          { category: 'Pre-Wedding', count: 45, revenue: 720000 },
          { category: 'Engagement', count: 32, revenue: 380000 },
          { category: 'Reception', count: 20, revenue: 170000 }
        ],
        userTierDistribution: [
          { tier: 'Free', count: 625, percentage: 50.1 },
          { tier: 'Plus', count: 466, percentage: 37.4 },
          { tier: 'Premium', count: 156, percentage: 12.5 }
        ]
      };
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      setAnalyticsData(mockData);
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadAnalyticsData();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const exportReport = () => {
    // Mock export functionality
    console.log('Exporting analytics report...');
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="text-center py-12">
          <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Analytics Data</h3>
          <p className="text-gray-500">Unable to load analytics data. Please try again.</p>
          <button
            onClick={loadAnalyticsData}
            className="mt-4 btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Analytics Dashboard</h2>
            <p className="text-sm text-gray-500 mt-1">
              Comprehensive insights into user engagement, revenue, and project performance
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              className="pl-3 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">Last Year</option>
            </select>
            <button
              onClick={refreshData}
              disabled={refreshing}
              className="btn-secondary flex items-center"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={exportReport}
              className="btn-primary flex items-center"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </button>
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.overview.totalUsers.toLocaleString()}</p>
              <p className={`text-sm ${analyticsData.overview.userGrowth >= 0 ? 'text-green-600' : 'text-red-600'} flex items-center mt-1`}>
                <TrendingUp className="w-4 h-4 mr-1" />
                {formatPercentage(analyticsData.overview.userGrowth)}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(analyticsData.overview.totalRevenue)}</p>
              <p className={`text-sm ${analyticsData.overview.revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'} flex items-center mt-1`}>
                <TrendingUp className="w-4 h-4 mr-1" />
                {formatPercentage(analyticsData.overview.revenueGrowth)}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Projects</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.overview.totalProjects}</p>
              <p className={`text-sm ${analyticsData.overview.projectGrowth >= 0 ? 'text-green-600' : 'text-red-600'} flex items-center mt-1`}>
                <TrendingUp className="w-4 h-4 mr-1" />
                {formatPercentage(analyticsData.overview.projectGrowth)}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.overview.conversionRate}%</p>
              <p className={`text-sm ${analyticsData.overview.conversionGrowth >= 0 ? 'text-green-600' : 'text-red-600'} flex items-center mt-1`}>
                <TrendingUp className="w-4 h-4 mr-1" />
                {formatPercentage(analyticsData.overview.conversionGrowth)}
              </p>
            </div>
            <div className="p-3 bg-amber-100 rounded-lg">
              <Activity className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Revenue Trends</h3>
            <LineChart className="w-5 h-5 text-gray-500" />
          </div>
          <div className="h-64 flex items-end justify-between space-x-2">
            {analyticsData.revenueByMonth.slice(-6).map((data, index) => {
              const maxRevenue = Math.max(...analyticsData.revenueByMonth.map(d => d.revenue));
              const height = (data.revenue / maxRevenue) * 100;
              return (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div
                    className="w-full bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-lg flex items-end justify-center text-white text-xs font-medium pb-2"
                    style={{ height: `${height}%`, minHeight: '20px' }}
                  >
                    {formatCurrency(data.revenue / 1000)}k
                  </div>
                  <p className="text-xs text-gray-600 mt-2">{data.month}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Project Status Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Project Status</h3>
            <PieChart className="w-5 h-5 text-gray-500" />
          </div>
          <div className="space-y-4">
            {Object.entries(analyticsData.projectStats).map(([status, count]) => {
              const total = Object.values(analyticsData.projectStats).reduce((sum, val) => sum + val, 0);
              const percentage = (count / total) * 100;
              const colors = {
                completed: 'bg-green-500',
                inProgress: 'bg-blue-500',
                pending: 'bg-amber-500',
                cancelled: 'bg-red-500'
              };
              return (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${colors[status as keyof typeof colors]}`}></div>
                    <span className="text-sm text-gray-700 capitalize">{status.replace(/([A-Z])/g, ' $1')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-900">{count}</span>
                    <span className="text-xs text-gray-500">({percentage.toFixed(1)}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* User Tier Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">User Tier Distribution</h3>
            <Users className="w-5 h-5 text-gray-500" />
          </div>
          <div className="space-y-4">
            {analyticsData.userTierDistribution.map((tier, index) => {
              const colors = ['bg-gray-500', 'bg-blue-500', 'bg-purple-500'];
              return (
                <div key={tier.tier} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">{tier.tier}</span>
                    <span className="text-sm text-gray-500">{tier.count} users ({tier.percentage}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${colors[index]}`}
                      style={{ width: `${tier.percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Categories */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Top Categories</h3>
            <BarChart3 className="w-5 h-5 text-gray-500" />
          </div>
          <div className="space-y-4">
            {analyticsData.topCategories.map((category, index) => {
              const maxRevenue = Math.max(...analyticsData.topCategories.map(c => c.revenue));
              const widthPercentage = (category.revenue / maxRevenue) * 100;
              return (
                <div key={category.category}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{category.category}</span>
                    <span className="text-sm text-gray-500">{formatCurrency(category.revenue)}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 bg-primary-500 rounded-full"
                        style={{ width: `${widthPercentage}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500">{category.count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* User Engagement Stats */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">User Engagement</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-3">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{analyticsData.userStats.newUsers}</p>
            <p className="text-sm text-gray-600">New Users</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-3">
              <Activity className="w-6 h-6 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{analyticsData.userStats.activeUsers}</p>
            <p className="text-sm text-gray-600">Active Users</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mb-3">
              <DollarSign className="w-6 h-6 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{analyticsData.userStats.premiumUsers}</p>
            <p className="text-sm text-gray-600">Premium Users</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-red-100 rounded-lg mb-3">
              <TrendingUp className="w-6 h-6 text-red-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{analyticsData.userStats.churnRate}%</p>
            <p className="text-sm text-gray-600">Churn Rate</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
