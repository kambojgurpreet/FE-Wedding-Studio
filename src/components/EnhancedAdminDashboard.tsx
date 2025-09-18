import React, { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  DollarSign,
  TrendingUp,
  CreditCard,
  Crown,
  Video,
  BarChart3,
  Settings,
  RefreshCw,
  Plus,
  AlertCircle
} from 'lucide-react';
import { AdminCreditDashboard } from './admin/AdminCreditDashboard';
import { User, VideoRequest } from '../types';
import { AdminCreditStats, AdminUserCreditOverview } from '../types/credit';
import { creditService } from '../services/creditService';
import toast from 'react-hot-toast';

interface EnhancedDashboardStats {
  totalUsers: number;
  activeRequests: number;
  completedProjects: number;
  totalRevenue: number;
  totalCreditsIssued: number;
  activeSubscriptions: number;
  thisMonthGrowth: number;
  creditUsageRate: number;
}

interface EnhancedAdminDashboardProps {
  userRole: 'admin' | 'editor' | 'user';
}

export const EnhancedAdminDashboard: React.FC<EnhancedAdminDashboardProps> = ({ userRole }) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'credits' | 'users' | 'videos' | 'analytics' | 'settings'>('overview');
  const [stats, setStats] = useState<EnhancedDashboardStats>({
    totalUsers: 0,
    activeRequests: 0,
    completedProjects: 0,
    totalRevenue: 0,
    totalCreditsIssued: 0,
    activeSubscriptions: 0,
    thisMonthGrowth: 0,
    creditUsageRate: 0
  });
  const [creditStats, setCreditStats] = useState<AdminCreditStats | null>(null);
  const [recentUsers, setRecentUsers] = useState<AdminUserCreditOverview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load credit statistics
      const [creditStatsData, usersData] = await Promise.all([
        creditService.getAdminCreditStats(),
        creditService.getAdminUserCredits(1, 10)
      ]);

      setCreditStats(creditStatsData);
      setRecentUsers(usersData.users);

      // Combine with mock data for other stats
      setStats({
        totalUsers: usersData.total || 1247,
        activeRequests: 23, // Mock data
        completedProjects: 186, // Mock data
        totalRevenue: creditStatsData.total_revenue,
        totalCreditsIssued: creditStatsData.total_credits_sold,
        activeSubscriptions: creditStatsData.active_subscriptions,
        thisMonthGrowth: 12.5, // Mock data
        creditUsageRate: creditStatsData.credit_usage_rate * 100
      });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load dashboard data');
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadDashboardData();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  if (userRole !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-800 mb-2">Access Denied</h3>
            <p className="text-red-600">You don't have permission to access the admin dashboard.</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded-lg w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
            <div className="h-64 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Dashboard</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={handleRefresh}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If showing credit management section, render the dedicated component
  if (activeSection === 'credits') {
    return <AdminCreditDashboard onNavigate={(section) => {
      // Handle navigation from credit dashboard
      if (section === 'overview' || section === 'users' || section === 'videos' || section === 'analytics' || section === 'settings') {
        setActiveSection(section as any);
      } else {
        // For unknown sections, go back to overview
        setActiveSection('overview');
      }
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage your Wedding Studio AI platform</p>
          </div>
          
          <button
            onClick={handleRefresh}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-1">
          <div className="flex space-x-1 overflow-x-auto">
            {[
              { id: 'overview', name: 'Overview', icon: BarChart3 },
              { id: 'credits', name: 'Credits & Payments', icon: CreditCard },
              { id: 'users', name: 'Users', icon: Users },
              { id: 'videos', name: 'Videos', icon: Video },
              { id: 'analytics', name: 'Analytics', icon: TrendingUp },
              { id: 'settings', name: 'Settings', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSection(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                    activeSection === tab.id
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Overview Section */}
        {activeSection === 'overview' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total Users */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-green-600">
                    +{stats.thisMonthGrowth}%
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900">
                    {stats.totalUsers.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600">Total Users</div>
                </div>
              </div>

              {/* Total Revenue */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <DollarSign className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900">
                    {formatCurrency(stats.totalRevenue)}
                  </div>
                  <div className="text-sm text-gray-600">Total Revenue</div>
                </div>
              </div>

              {/* Credits Issued */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-amber-100 rounded-lg">
                    <CreditCard className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900">
                    {stats.totalCreditsIssued.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600">Credits Issued</div>
                </div>
              </div>

              {/* Active Subscriptions */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <Crown className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900">
                    {stats.activeSubscriptions}
                  </div>
                  <div className="text-sm text-gray-600">Active Subscriptions</div>
                </div>
              </div>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-orange-100 rounded-lg">
                    <Video className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-gray-900">{stats.activeRequests}</div>
                    <div className="text-sm text-gray-600">Active Requests</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-gray-900">{stats.completedProjects}</div>
                    <div className="text-sm text-gray-600">Completed Projects</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-red-100 rounded-lg">
                    <BarChart3 className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-gray-900">{stats.creditUsageRate.toFixed(1)}%</div>
                    <div className="text-sm text-gray-600">Credit Usage Rate</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent User Activity */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">Recent User Activity</h3>
                <button
                  onClick={() => setActiveSection('credits')}
                  className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
                >
                  View Credit Management
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-600">User</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Credits</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Subscription</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">Total Spent</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUsers.slice(0, 5).map((user) => (
                      <tr key={user.user_id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div>
                            <div className="font-medium text-gray-900">{user.user_name}</div>
                            <div className="text-sm text-gray-500">{user.user_email}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-gray-900">{user.available_credits}</div>
                          <div className="text-sm text-gray-500">of {user.total_credits}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            user.subscription_status === 'active' 
                              ? 'bg-green-100 text-green-800'
                              : user.subscription_status === 'expired'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {user.subscription_status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-gray-900">
                          {formatCurrency(user.total_spent)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => setActiveSection('credits')}
                            className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={() => setActiveSection('credits')}
                className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4 rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all flex items-center gap-3"
              >
                <CreditCard className="w-6 h-6" />
                <div className="text-left">
                  <div className="font-semibold">Manage Credits</div>
                  <div className="text-sm opacity-90">Packages & Payments</div>
                </div>
              </button>

              <button
                onClick={() => setActiveSection('users')}
                className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white p-4 rounded-xl hover:from-blue-600 hover:to-indigo-600 transition-all flex items-center gap-3"
              >
                <Users className="w-6 h-6" />
                <div className="text-left">
                  <div className="font-semibold">User Management</div>
                  <div className="text-sm opacity-90">View & Edit Users</div>
                </div>
              </button>

              <button
                onClick={() => setActiveSection('videos')}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-4 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all flex items-center gap-3"
              >
                <Video className="w-6 h-6" />
                <div className="text-left">
                  <div className="font-semibold">Video Requests</div>
                  <div className="text-sm opacity-90">Manage Projects</div>
                </div>
              </button>

              <button
                onClick={() => setActiveSection('analytics')}
                className="bg-gradient-to-r from-green-500 to-teal-500 text-white p-4 rounded-xl hover:from-green-600 hover:to-teal-600 transition-all flex items-center gap-3"
              >
                <TrendingUp className="w-6 h-6" />
                <div className="text-left">
                  <div className="font-semibold">Analytics</div>
                  <div className="text-sm opacity-90">View Reports</div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Other sections would be rendered here */}
        {activeSection === 'users' && (
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">User Management</h3>
            <p className="text-gray-600">User management interface coming soon...</p>
          </div>
        )}

        {activeSection === 'videos' && (
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">Video Request Management</h3>
            <p className="text-gray-600">Video request management interface coming soon...</p>
          </div>
        )}

        {activeSection === 'analytics' && (
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">Analytics Dashboard</h3>
            <p className="text-gray-600">Advanced analytics dashboard coming soon...</p>
          </div>
        )}

        {activeSection === 'settings' && (
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
            <h3 className="text-xl font-semibold mb-4">System Settings</h3>
            <p className="text-gray-600">System settings interface coming soon...</p>
          </div>
        )}
      </div>
    </div>
  );
};
