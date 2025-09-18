import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import {
  Users,
  VideoIcon,
  Images,
  BarChart3,
  Settings,
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  UserCheck
} from 'lucide-react';

// Component imports
import UserManagement from '../../components/admin/UserManagement';
import AssetManagement from '../../components/admin/AssetManagement';
import RequestManagement from '../../components/admin/RequestManagement';
import Analytics from '../../components/admin/Analytics';
import AdminSettings from '../../components/admin/Settings';

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalVideoRequests: number;
  completedVideos: number;
  pendingRequests: number;
  totalAssets: number;
  revenue: number;
  revenueGrowth: number;
}

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalVideoRequests: 0,
    completedVideos: 0,
    pendingRequests: 0,
    totalAssets: 0,
    revenue: 0,
    revenueGrowth: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboardStats = async () => {
    try {
      // Mock data for now - replace with actual API calls
      setStats({
        totalUsers: 1247,
        activeUsers: 892,
        totalVideoRequests: 3456,
        completedVideos: 3201,
        pendingRequests: 255,
        totalAssets: 1842,
        revenue: 89420,
        revenueGrowth: 12.5
      });
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardStats();
  }, []);

  // Redirect if not admin
  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'requests', label: 'Video Requests', icon: VideoIcon },
    { id: 'assets', label: 'Asset Management', icon: Images },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab stats={stats} isLoading={isLoading} />;
      case 'users':
        return <UserManagement />;
      case 'requests':
        return <RequestManagement />;
      case 'assets':
        return <AssetManagement />;
      case 'analytics':
        return <Analytics />;
      case 'settings':
        return <AdminSettings />;
      default:
        return <OverviewTab stats={stats} isLoading={isLoading} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 min-h-[calc(100vh-3rem)]">
          {/* Header */}
          <div className="bg-white/60 backdrop-blur-sm border-b border-white/20 rounded-t-xl sticky top-0 z-10">
            <div className="px-6 py-4">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                  <p className="text-sm text-gray-500">Welcome back, {user?.full_name || 'Admin'}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <Clock className="w-4 h-4 mr-1" />
                    Last updated: {new Date().toLocaleTimeString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Sidebar Navigation */}
              <div className="lg:w-64 flex-shrink-0">
                <nav className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-4">
                  <div className="space-y-2">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`w-full flex items-center px-4 py-3 text-left rounded-xl transition-all duration-300 hover:scale-105 ${
                            activeTab === tab.id
                              ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/25'
                              : 'text-gray-600 hover:bg-white/60 hover:text-gray-900 backdrop-blur-sm'
                          }`}
                        >
                          <Icon className="w-5 h-5 mr-3" />
                          <span className="font-medium">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </nav>
              </div>

              {/* Main Content */}
              <div className="flex-1">
                {renderTabContent()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Overview Tab Component
interface OverviewTabProps {
  stats: DashboardStats;
  isLoading: boolean;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ stats, isLoading }) => {
  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers.toLocaleString(),
      icon: Users,
      color: 'blue',
      change: '+12%',
      changeType: 'positive'
    },
    {
      title: 'Active Users',
      value: stats.activeUsers.toLocaleString(),
      icon: UserCheck,
      color: 'green',
      change: '+8%',
      changeType: 'positive'
    },
    {
      title: 'Video Requests',
      value: stats.totalVideoRequests.toLocaleString(),
      icon: VideoIcon,
      color: 'purple',
      change: '+23%',
      changeType: 'positive'
    },
    {
      title: 'Completed Videos',
      value: stats.completedVideos.toLocaleString(),
      icon: CheckCircle,
      color: 'emerald',
      change: '+18%',
      changeType: 'positive'
    },
    {
      title: 'Pending Requests',
      value: stats.pendingRequests.toLocaleString(),
      icon: Clock,
      color: 'amber',
      change: '-5%',
      changeType: 'negative'
    },
    {
      title: 'Total Assets',
      value: stats.totalAssets.toLocaleString(),
      icon: Images,
      color: 'indigo',
      change: '+15%',
      changeType: 'positive'
    },
    {
      title: 'Revenue',
      value: `$${stats.revenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'green',
      change: `+${stats.revenueGrowth}%`,
      changeType: 'positive'
    },
    {
      title: 'Failed Requests',
      value: '45',
      icon: XCircle,
      color: 'red',
      change: '-12%',
      changeType: 'negative'
    }
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-12"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-6 hover:scale-105 transition-all duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 font-medium">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <div className="flex items-center mt-2">
                    <span className={`text-sm font-medium ${
                      stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {stat.change}
                    </span>
                    <span className="text-sm text-gray-500 ml-1">vs last month</span>
                  </div>
                </div>
                <div className={`p-3 rounded-full bg-${stat.color}-100`}>
                  <Icon className={`w-6 h-6 text-${stat.color}-600`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Video Requests</h3>
          <div className="space-y-3">
            {[
              { user: 'Sarah Johnson', status: 'Completed', time: '2 hours ago', type: 'Wedding' },
              { user: 'Mike Chen', status: 'Processing', time: '4 hours ago', type: 'Engagement' },
              { user: 'Emily Davis', status: 'Pending', time: '6 hours ago', type: 'Anniversary' },
              { user: 'John Smith', status: 'Failed', time: '8 hours ago', type: 'Wedding' }
            ].map((request, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-white/40 backdrop-blur-sm border border-white/20 rounded-xl hover:scale-105 transition-all duration-300">
                <div>
                  <p className="font-medium text-gray-900">{request.user}</p>
                  <p className="text-sm text-gray-500">{request.type} • {request.time}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  request.status === 'Completed' ? 'bg-green-100 text-green-800' :
                  request.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                  request.status === 'Pending' ? 'bg-blue-100 text-blue-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {request.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
          <div className="space-y-4">
            {[
              { metric: 'API Response Time', value: '142ms', status: 'good' },
              { metric: 'Video Processing Queue', value: '23 jobs', status: 'warning' },
              { metric: 'Storage Usage', value: '68%', status: 'good' },
              { metric: 'Error Rate', value: '0.2%', status: 'good' }
            ].map((health, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-gray-600">{health.metric}</span>
                <div className="flex items-center">
                  <span className="text-gray-900 font-medium mr-2">{health.value}</span>
                  <div className={`w-3 h-3 rounded-full ${
                    health.status === 'good' ? 'bg-green-400' :
                    health.status === 'warning' ? 'bg-yellow-400' :
                    'bg-red-400'
                  }`}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
