import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import {
  Eye,
  Share2,
  Download,
  Heart,
  RefreshCw,
  Globe,
  ExternalLink
} from 'lucide-react';
import { socialService } from '../services/socialService';

interface AnalyticsData {
  overview: {
    totalViews: number;
    totalShares: number;
    totalDownloads: number;
    totalEngagement: number;
    viewsGrowth: number;
    sharesGrowth: number;
    totalRevenue: number;
    revenueGrowth: number;
    activeUsers: number;
    userGrowth: number;
    conversionRate: number;
    averageSessionDuration: number;
  };
  timeData: Array<{
    date: string;
    views: number;
    shares: number;
    downloads: number;
    revenue: number;
    users: number;
    conversions: number;
  }>;
  platformData: Array<{
    platform: string;
    shares: number;
    engagement: number;
    revenue: number;
    color: string;
  }>;
  deviceData: Array<{
    device: string;
    users: number;
    percentage: number;
    sessions: number;
    bounceRate: number;
  }>;
  geographicData: Array<{
    country: string;
    users: number;
    sessions: number;
    revenue: number;
    conversionRate: number;
  }>;
  videoPerformance: Array<{
    id: number;
    title: string;
    views: number;
    shares: number;
    engagement: number;
    watchTime: number;
    completionRate: number;
    revenue: number;
  }>;
  userBehavior: {
    funnelData: Array<{
      stage: string;
      users: number;
      conversionRate: number;
    }>;
    heatmapData: Array<{
      page: string;
      clicks: number;
      timeSpent: number;
      exitRate: number;
    }>;
    cohortData: Array<{
      period: string;
      newUsers: number;
      returningUsers: number;
      retention: number;
    }>;
  };
  businessMetrics: {
    customerLifetimeValue: number;
    customerAcquisitionCost: number;
    monthlyRecurringRevenue: number;
    churnRate: number;
    netPromoterScore: number;
    averageOrderValue: number;
  };
  realTimeData: {
    activeUsers: number;
    pageViews: number;
    topPages: Array<{ page: string; users: number }>;
    trafficSources: Array<{ source: string; users: number; percentage: number }>;
  };
}

const AnalyticsDashboard: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'shares' | 'engagement' | 'revenue'>('views');
  const [selectedTab, setSelectedTab] = useState<'overview' | 'audience' | 'behavior' | 'business' | 'realtime'>('overview');
  const [showFilters, setShowFilters] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });
  const refreshInterval = useRef<NodeJS.Timeout | null>(null);

  const loadAnalyticsData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await socialService.getAnalytics(timeRange);
      // Add enhanced mock data for demonstration
      const enhancedData: AnalyticsData = {
        ...data,
        overview: {
          ...data.overview,
          totalRevenue: 125000,
          revenueGrowth: 18.5,
          activeUsers: 2847,
          userGrowth: 12.3,
          conversionRate: 4.2,
          averageSessionDuration: 285
        },
        // Ensure timeData has all required properties
        timeData: data.timeData?.map((item: any) => ({
          date: item.date,
          views: item.views || 0,
          shares: item.shares || 0,
          downloads: item.downloads || 0,
          revenue: item.revenue || Math.floor(Math.random() * 1000) + 100,
          users: item.users || Math.floor(Math.random() * 500) + 50,
          conversions: item.conversions || Math.floor(Math.random() * 20) + 5
        })) || [],
        platformData: data.platformData?.map((item: any) => ({
          ...item,
          revenue: item.revenue || Math.floor(Math.random() * 2000) + 500
        })) || [],
        deviceData: data.deviceData?.map((item: any) => ({
          ...item,
          sessions: Math.floor(Math.random() * 1000) + 100,
          bounceRate: Math.random() * 30 + 20
        })) || [],
        geographicData: data.geographicData?.map((item: any) => ({
          ...item,
          revenue: Math.floor(Math.random() * 5000) + 1000,
          conversionRate: Math.random() * 10 + 2
        })) || [],
        videoPerformance: [
          {
            id: 1,
            title: "Wedding Highlights - Sarah & Michael",
            views: 15420,
            shares: 342,
            engagement: 8.7,
            watchTime: 245,
            completionRate: 78.5,
            revenue: 2500
          },
          {
            id: 2,
            title: "Ceremony Full Video - Emma & James",
            views: 8930,
            shares: 189,
            engagement: 6.4,
            watchTime: 1240,
            completionRate: 65.2,
            revenue: 3200
          },
          {
            id: 3,
            title: "Reception Dancing - Lisa & David",
            views: 12100,
            shares: 276,
            engagement: 9.1,
            watchTime: 180,
            completionRate: 82.3,
            revenue: 1800
          }
        ],
        userBehavior: {
          funnelData: [
            { stage: 'Visitors', users: 10000, conversionRate: 100 },
            { stage: 'Sign Up', users: 3500, conversionRate: 35 },
            { stage: 'Trial Video', users: 2100, conversionRate: 21 },
            { stage: 'Purchase', users: 420, conversionRate: 4.2 }
          ],
          heatmapData: [
            { page: 'Landing Page', clicks: 2500, timeSpent: 45, exitRate: 25 },
            { page: 'Video Gallery', clicks: 1800, timeSpent: 120, exitRate: 15 },
            { page: 'Pricing', clicks: 950, timeSpent: 60, exitRate: 35 },
            { page: 'Dashboard', clicks: 3200, timeSpent: 180, exitRate: 10 }
          ],
          cohortData: [
            { period: 'Week 1', newUsers: 150, returningUsers: 0, retention: 100 },
            { period: 'Week 2', newUsers: 0, returningUsers: 120, retention: 80 },
            { period: 'Week 3', newUsers: 0, returningUsers: 90, retention: 60 },
            { period: 'Week 4', newUsers: 0, returningUsers: 75, retention: 50 }
          ]
        },
        businessMetrics: {
          customerLifetimeValue: 450,
          customerAcquisitionCost: 85,
          monthlyRecurringRevenue: 32000,
          churnRate: 5.2,
          netPromoterScore: 72,
          averageOrderValue: 28.50
        },
        realTimeData: {
          activeUsers: 127,
          pageViews: 1543,
          topPages: [
            { page: '/dashboard', users: 45 },
            { page: '/videos/create', users: 32 },
            { page: '/pricing', users: 28 },
            { page: '/', users: 22 }
          ],
          trafficSources: [
            { source: 'Direct', users: 58, percentage: 45.7 },
            { source: 'Google', users: 41, percentage: 32.3 },
            { source: 'Social Media', users: 21, percentage: 16.5 },
            { source: 'Referral', users: 7, percentage: 5.5 }
          ]
        }
      };
      setAnalyticsData(enhancedData);
    } catch (error) {
      console.error('Failed to load analytics:', error);
      // Mock data for development
      setAnalyticsData(getMockAnalyticsData());
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  const loadRealTimeData = useCallback(async () => {
    try {
      // TODO: Implement getRealTimeAnalytics in socialService
      // const realTimeData = await socialService.getRealTimeAnalytics();
      const realTimeData = {
        activeUsers: Math.floor(Math.random() * 100) + 20,
        pageViews: Math.floor(Math.random() * 200) + 100,
        topPages: [
          { page: '/videos', users: Math.floor(Math.random() * 50) + 30 },
          { page: '/dashboard', users: Math.floor(Math.random() * 30) + 20 },
          { page: '/', users: Math.floor(Math.random() * 20) + 10 }
        ],
        trafficSources: [
          { source: 'Direct', users: Math.floor(Math.random() * 30) + 20, percentage: 45.7 },
          { source: 'Google', users: Math.floor(Math.random() * 20) + 15, percentage: 32.3 },
          { source: 'Social Media', users: Math.floor(Math.random() * 15) + 10, percentage: 16.5 },
          { source: 'Referral', users: Math.floor(Math.random() * 10) + 5, percentage: 5.5 }
        ]
      };
      
      if (analyticsData) {
        setAnalyticsData({
          ...analyticsData,
          realTimeData
        });
      }
    } catch (error) {
      console.error('Failed to load real-time data:', error);
    }
  }, [analyticsData]);

  useEffect(() => {
    loadAnalyticsData();
    
    // Set up real-time updates for the real-time tab
    if (selectedTab === 'realtime') {
      refreshInterval.current = setInterval(() => {
        loadRealTimeData();
      }, 30000); // Update every 30 seconds
    }
    
    return () => {
      if (refreshInterval.current) {
        clearInterval(refreshInterval.current);
      }
    };
  }, [timeRange, selectedTab]); // Removed callback functions from dependencies

  const getMockAnalyticsData = (): AnalyticsData => ({
    overview: {
      totalViews: 15420,
      totalShares: 2847,
      totalDownloads: 1923,
      totalEngagement: 8.4,
      viewsGrowth: 15.2,
      sharesGrowth: 22.8,
      totalRevenue: 125000,
      revenueGrowth: 18.5,
      activeUsers: 2847,
      userGrowth: 12.3,
      conversionRate: 4.2,
      averageSessionDuration: 285
    },
    timeData: Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      views: Math.floor(Math.random() * 500) + 200,
      shares: Math.floor(Math.random() * 100) + 50,
      downloads: Math.floor(Math.random() * 80) + 30,
      revenue: Math.floor(Math.random() * 2000) + 1000,
      users: Math.floor(Math.random() * 150) + 75,
      conversions: Math.floor(Math.random() * 20) + 5
    })),
    platformData: [
      { platform: 'Instagram', shares: 1200, engagement: 8.5, revenue: 45000, color: '#E4405F' },
      { platform: 'YouTube', shares: 890, engagement: 12.3, revenue: 52000, color: '#FF0000' },
      { platform: 'WhatsApp', shares: 650, engagement: 5.2, revenue: 18000, color: '#25D366' },
      { platform: 'Facebook', shares: 107, engagement: 3.1, revenue: 10000, color: '#1877F2' }
    ],
    deviceData: [
      { device: 'Mobile', users: 1682, percentage: 59.1, sessions: 2456, bounceRate: 35.2 },
      { device: 'Desktop', users: 875, percentage: 30.7, sessions: 1203, bounceRate: 28.5 },
      { device: 'Tablet', users: 290, percentage: 10.2, sessions: 378, bounceRate: 42.1 }
    ],
    geographicData: [
      { country: 'India', users: 1250, sessions: 1834, revenue: 65000, conversionRate: 5.2 },
      { country: 'United States', users: 520, sessions: 756, revenue: 35000, conversionRate: 6.7 },
      { country: 'United Kingdom', users: 285, sessions: 401, revenue: 15000, conversionRate: 5.3 },
      { country: 'Canada', users: 192, sessions: 264, revenue: 10000, conversionRate: 5.2 }
    ],
    videoPerformance: [
      { 
        id: 1, 
        title: 'Romantic Beach Wedding',
        views: 2540,
        shares: 189,
        engagement: 12.4,
        watchTime: 85.2,
        completionRate: 78.5,
        revenue: 8500
      },
      { 
        id: 2, 
        title: 'Traditional Indian Ceremony',
        views: 1925,
        shares: 145,
        engagement: 9.8,
        watchTime: 92.1,
        completionRate: 82.3,
        revenue: 6200
      }
    ],
    userBehavior: {
      funnelData: [
        { stage: 'Visitors', users: 10000, conversionRate: 100 },
        { stage: 'Sign Up', users: 3500, conversionRate: 35 },
        { stage: 'Trial Video', users: 2100, conversionRate: 21 },
        { stage: 'Purchase', users: 420, conversionRate: 4.2 }
      ],
      heatmapData: [
        { page: 'Landing Page', clicks: 2500, timeSpent: 45, exitRate: 25 },
        { page: 'Video Gallery', clicks: 1800, timeSpent: 120, exitRate: 15 },
        { page: 'Pricing', clicks: 950, timeSpent: 60, exitRate: 35 },
        { page: 'Dashboard', clicks: 3200, timeSpent: 180, exitRate: 10 }
      ],
      cohortData: [
        { period: 'Week 1', newUsers: 150, returningUsers: 0, retention: 100 },
        { period: 'Week 2', newUsers: 0, returningUsers: 120, retention: 80 },
        { period: 'Week 3', newUsers: 0, returningUsers: 90, retention: 60 },
        { period: 'Week 4', newUsers: 0, returningUsers: 75, retention: 50 }
      ]
    },
    businessMetrics: {
      customerLifetimeValue: 450,
      customerAcquisitionCost: 85,
      monthlyRecurringRevenue: 32000,
      churnRate: 5.2,
      netPromoterScore: 72,
      averageOrderValue: 28.50
    },
    realTimeData: {
      activeUsers: 127,
      pageViews: 1543,
      topPages: [
        { page: '/dashboard', users: 45 },
        { page: '/videos/create', users: 32 },
        { page: '/pricing', users: 28 },
        { page: '/', users: 22 }
      ],
      trafficSources: [
        { source: 'Direct', users: 58, percentage: 45.7 },
        { source: 'Google', users: 41, percentage: 32.3 },
        { source: 'Social Media', users: 21, percentage: 16.5 },
        { source: 'Referral', users: 7, percentage: 5.5 }
      ]
    }
  });

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const formatPercentage = (num: number): string => {
    return `${num >= 0 ? '+' : ''}${num.toFixed(1)}%`;
  };

  const getGrowthColor = (growth: number): string => {
    return growth >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const renderOverviewTab = () => {
    if (!analyticsData) return null;
    
    return (
    <>
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Views</p>
              <p className="text-2xl font-bold text-gray-800">
                {formatNumber(analyticsData.overview.totalViews)}
              </p>
              <p className={`text-sm ${getGrowthColor(analyticsData.overview.viewsGrowth)}`}>
                {formatPercentage(analyticsData.overview.viewsGrowth)} from last period
              </p>
            </div>
            <div className="p-3 bg-gradient-to-r from-pink-100 to-rose-100 rounded-full">
              <Eye className="w-6 h-6 text-pink-600" />
            </div>
          </div>
        </div>

        <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Shares</p>
              <p className="text-2xl font-bold text-gray-800">
                {formatNumber(analyticsData.overview.totalShares)}
              </p>
              <p className={`text-sm ${getGrowthColor(analyticsData.overview.sharesGrowth)}`}>
                {formatPercentage(analyticsData.overview.sharesGrowth)} from last period
              </p>
            </div>
            <div className="p-3 bg-gradient-to-r from-rose-100 to-pink-100 rounded-full">
              <Share2 className="w-6 h-6 text-rose-600" />
            </div>
          </div>
        </div>

        <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Downloads</p>
              <p className="text-2xl font-bold text-gray-800">
                {formatNumber(analyticsData.overview.totalDownloads)}
              </p>
            </div>
            <div className="p-3 bg-gradient-to-r from-pink-100 to-rose-100 rounded-full">
              <Download className="w-6 h-6 text-pink-600" />
            </div>
          </div>
        </div>

        <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Engagement Rate</p>
              <p className="text-2xl font-bold text-gray-800">
                {analyticsData.overview.totalEngagement.toFixed(1)}%
              </p>
            </div>
            <div className="p-3 bg-gradient-to-r from-rose-100 to-pink-100 rounded-full">
              <Heart className="w-6 h-6 text-rose-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Time Series Chart */}
        <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">Performance Over Time</h2>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value as any)}
              className="px-3 py-1 border border-white/30 rounded-lg text-sm bg-white/60 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              <option value="views">Views</option>
              <option value="shares">Shares</option>
              <option value="engagement">Engagement</option>
              <option value="revenue">Revenue</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={analyticsData.timeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey={selectedMetric}
                stroke="#ec4899"
                fill="#f43f5e"
                fillOpacity={0.3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Distribution */}
        <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-6">Platform Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analyticsData.platformData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry: any) => {
                  const total = analyticsData.platformData.reduce((sum, item) => sum + item.shares, 0);
                  const percentage = total > 0 ? ((entry.shares / total) * 100).toFixed(1) : '0';
                  return `${entry.platform} ${percentage}%`;
                }}
                outerRadius={80}
                fill="#8884d8"
                dataKey="shares"
              >
                {analyticsData.platformData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
  };

  const renderAudienceTab = () => {
    if (!analyticsData) return null;
    
    return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Device Analytics */}
      <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-6">Device Usage</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={analyticsData.deviceData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="device" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="users" fill="#ec4899" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Geographic Data */}
      <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-6">Top Countries</h2>
        <div className="space-y-4">
          {analyticsData.geographicData.slice(0, 5).map((country, index) => (
            <div key={country.country} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-sm font-medium text-gray-600">#{index + 1}</span>
                <Globe className="w-4 h-4 text-gray-400" />
                <span className="font-medium text-gray-800">{country.country}</span>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-800">{formatNumber(country.users)}</p>
                <p className="text-sm text-gray-500">{country.sessions} sessions</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
  };

  const renderBehaviorTab = () => {
    if (!analyticsData) return null;
    
    return (
    <div className="grid grid-cols-1 gap-6 mb-8">
      {/* Video Performance Table */}
      <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-6">Top Performing Videos</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-white/40">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Video
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Views
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Shares
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Engagement
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg. Watch Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white/20 divide-y divide-gray-200">
              {analyticsData.videoPerformance.map((video) => (
                <tr key={video.id} className="hover:bg-white/40 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-800">{video.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{formatNumber(video.views)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{formatNumber(video.shares)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{video.engagement.toFixed(1)}%</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{Math.round(video.watchTime)}s</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-pink-500 hover:text-rose-500 transition-colors">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
  };

  const renderBusinessTab = () => {
    if (!analyticsData) return null;
    
    return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Customer Lifetime Value</h3>
        <p className="text-3xl font-bold text-pink-600">${analyticsData.businessMetrics.customerLifetimeValue}</p>
      </div>
      <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Customer Acquisition Cost</h3>
        <p className="text-3xl font-bold text-rose-600">${analyticsData.businessMetrics.customerAcquisitionCost}</p>
      </div>
      <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Monthly Recurring Revenue</h3>
        <p className="text-3xl font-bold text-pink-600">${formatNumber(analyticsData.businessMetrics.monthlyRecurringRevenue)}</p>
      </div>
      <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Churn Rate</h3>
        <p className="text-3xl font-bold text-red-600">{analyticsData.businessMetrics.churnRate}%</p>
      </div>
      <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Net Promoter Score</h3>
        <p className="text-3xl font-bold text-yellow-600">{analyticsData.businessMetrics.netPromoterScore}</p>
      </div>
      <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Average Order Value</h3>
        <p className="text-3xl font-bold text-rose-600">${analyticsData.businessMetrics.averageOrderValue}</p>
      </div>
    </div>
  );
  };

  const renderRealTimeTab = () => {
    if (!analyticsData) return null;
    
    return (
    <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-6">Real-time Activity</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center">
          <div className="text-3xl font-bold text-pink-500">
            {analyticsData.realTimeData.activeUsers}
          </div>
          <div className="text-sm text-gray-600">Active viewers</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-rose-500">
            {analyticsData.realTimeData.pageViews}
          </div>
          <div className="text-sm text-gray-600">Page views</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-pink-500">
            {analyticsData.realTimeData.topPages.length}
          </div>
          <div className="text-sm text-gray-600">Active pages</div>
        </div>
      </div>
      
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-md font-semibold text-gray-800 mb-4">Top Pages Right Now</h3>
          <div className="space-y-2">
            {analyticsData.realTimeData.topPages.map((page, index) => (
              <div key={page.page} className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{page.page}</span>
                <span className="text-sm font-medium text-gray-800">{page.users} users</span>
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <h3 className="text-md font-semibold text-gray-800 mb-4">Traffic Sources</h3>
          <div className="space-y-2">
            {analyticsData.realTimeData.trafficSources.map((source, index) => (
              <div key={source.source} className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{source.source}</span>
                <div className="text-right">
                  <span className="text-sm font-medium text-gray-800">{source.users} users</span>
                  <span className="text-xs text-gray-500 ml-2">({source.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
  };

  const renderTabContent = () => {
    switch (selectedTab) {
      case 'overview':
        return renderOverviewTab();
      case 'audience':
        return renderAudienceTab();
      case 'behavior':
        return renderBehaviorTab();
      case 'business':
        return renderBusinessTab();
      case 'realtime':
        return renderRealTimeTab();
      default:
        return renderOverviewTab();
    }
  };

  if (loading || !analyticsData) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
            <div className="p-6">
              <div className="animate-pulse">
                <div className="h-8 bg-gray-300 rounded w-64 mb-8"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-32 bg-gray-300 rounded-lg"></div>
                  ))}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-80 bg-gray-300 rounded-lg"></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="bg-white/60 backdrop-blur-sm border-b border-white/30">
            <div className="px-6 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">Analytics Dashboard</h1>
                  <p className="text-gray-600 mt-2">Track your wedding video performance and engagement</p>
                </div>
                
                <div className="flex items-center space-x-4">
                  {/* Time Range Selector */}
                  <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value as any)}
                    className="pl-4 pr-10 py-2 border border-white/30 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white/60 backdrop-blur-sm"
                  >
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 90 days</option>
                    <option value="1y">Last year</option>
                  </select>

                  {/* Custom Date Range Toggle */}
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`px-4 py-2 rounded-lg transition-all duration-300 hover:scale-105 shadow-sm ${
                      showFilters 
                        ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/25' 
                        : 'bg-white/60 text-gray-700 hover:bg-white/80 border border-white/30'
                    }`}
                  >
                    Custom Range
                  </button>
                  
                  {/* Refresh Button */}
                  <button
                    onClick={loadAnalyticsData}
                    className="p-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6 bg-pink-50/60 backdrop-blur-sm">
            {/* Custom Date Range Panel */}
            {showFilters && (
              <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30 p-6">
                <div className="flex items-center space-x-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={customDateRange.start}
                      onChange={(e) => setCustomDateRange(prev => ({ ...prev, start: e.target.value }))}
                      className="px-3 py-2 border border-white/30 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white/60"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <input
                      type="date"
                      value={customDateRange.end}
                      onChange={(e) => setCustomDateRange(prev => ({ ...prev, end: e.target.value }))}
                      className="px-3 py-2 border border-white/30 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white/60"
                    />
                  </div>
                  <div className="pt-6">
                    <button
                      onClick={() => {
                        if (customDateRange.start && customDateRange.end) {
                          loadAnalyticsData();
                          setShowFilters(false);
                        }
                      }}
                      disabled={!customDateRange.start || !customDateRange.end}
                      className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:scale-105 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-300 shadow-lg shadow-pink-500/25"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab Navigation */}
            <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow-sm border border-white/30">
              <div className="border-b border-white/30">
                <nav className="-mb-px flex space-x-8 px-6">
                  {[
                    { id: 'overview', label: 'Overview' },
                    { id: 'audience', label: 'Audience' },
                    { id: 'behavior', label: 'Behavior' },
                    { id: 'business', label: 'Business' },
                    { id: 'realtime', label: 'Real-time' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedTab(tab.id as any)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm transition-all duration-300 ${
                        selectedTab === tab.id
                          ? 'border-pink-500 text-pink-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>
            </div>

            {/* Tab Content */}
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsDashboard;
