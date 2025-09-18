import React, { useState, useEffect } from 'react';
import {
  Users,
  CreditCard,
  DollarSign,
  TrendingUp,
  Plus,
  Minus,
  Search,
  Filter,
  Edit,
  Download,
  RefreshCw,
  BarChart3,
  PieChart,
  Calendar,
  AlertCircle,
  X
} from 'lucide-react';
import {
  AdminCreditStats,
  AdminUserCreditOverview,
  CreditAdjustmentRequest,
  CreditPackageDefinition,
  SubscriptionPlan,
  PaymentIntent
} from '../../types/credit';
import { creditService } from '../../services/creditService';
import { LineChart, Line, BarChart, Bar, PieChart as RechartsPieChart, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Pie } from 'recharts';
import toast from 'react-hot-toast';

interface AdminCreditDashboardProps {
  onNavigate?: (section: string) => void;
}

export const AdminCreditDashboard: React.FC<AdminCreditDashboardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<AdminCreditStats | null>(null);
  const [users, setUsers] = useState<AdminUserCreditOverview[]>([]);
  const [packages, setPackages] = useState<CreditPackageDefinition[]>([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [payments, setPayments] = useState<PaymentIntent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Active tab
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'packages' | 'subscriptions' | 'payments'>('overview');
  
  // Filters and search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPayments, setTotalPayments] = useState(0);
  const pageSize = 20;

  // Modal states
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, [activeTab, page, statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (activeTab === 'overview') {
        const [statsData, usersData] = await Promise.all([
          creditService.getAdminCreditStats(),
          creditService.getAdminUserCredits(1, 10)
        ]);
        setStats(statsData);
        setUsers(usersData.users);
      } else if (activeTab === 'users') {
        const usersData = await creditService.getAdminUserCredits(page, pageSize, searchTerm);
        setUsers(usersData.users);
        setTotalUsers(usersData.total);
      } else if (activeTab === 'packages') {
        const packagesData = await creditService.getCreditPackages();
        setPackages(packagesData);
      } else if (activeTab === 'subscriptions') {
        const plansData = await creditService.getSubscriptionPlans();
        setSubscriptionPlans(plansData);
      } else if (activeTab === 'payments') {
        const paymentsData = await creditService.adminGetAllPayments(page, pageSize, statusFilter === 'all' ? undefined : statusFilter);
        setPayments(paymentsData.payments);
        setTotalPayments(paymentsData.total);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setPage(1);
    loadData();
  };

  const handleUserSearch = () => {
    setPage(1);
    loadData();
  };

  const handleCreditAdjustment = async (adjustment: CreditAdjustmentRequest) => {
    try {
      await creditService.adminAddCredits(adjustment);
      toast.success('Credit adjustment completed successfully');
      setShowAdjustmentModal(false);
      setSelectedUserId(null);
      loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to adjust credits');
    }
  };

  const handleRefundPayment = async (paymentId: number, amount?: number) => {
    try {
      await creditService.adminRefundPayment(paymentId, amount, 'Admin refund');
      toast.success('Payment refunded successfully');
      loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to refund payment');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading && activeTab === 'overview') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded-lg w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-80 bg-gray-200 rounded-xl"></div>
              <div className="h-80 bg-gray-200 rounded-xl"></div>
            </div>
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Credit Management</h1>
            <p className="text-gray-600 mt-1">Manage credits, payments, and subscriptions</p>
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
          <div className="flex space-x-1">
            {[
              { id: 'overview', name: 'Overview', icon: BarChart3 },
              { id: 'users', name: 'Users', icon: Users },
              { id: 'packages', name: 'Packages', icon: CreditCard },
              { id: 'subscriptions', name: 'Subscriptions', icon: Calendar },
              { id: 'payments', name: 'Payments', icon: DollarSign }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setPage(1);
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
                    activeTab === tab.id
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

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <CreditCard className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900">
                    {stats.total_credits_sold.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600">Total Credits Sold</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <DollarSign className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900">
                    {formatCurrency(stats.total_revenue)}
                  </div>
                  <div className="text-sm text-gray-600">Total Revenue</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900">
                    {stats.active_subscriptions}
                  </div>
                  <div className="text-sm text-gray-600">Active Subscriptions</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-orange-100 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-2xl font-bold text-gray-900">
                    {(stats.credit_usage_rate * 100).toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">Credit Usage Rate</div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Trends */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold mb-4">Monthly Trends</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={stats.monthly_trends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="credits_sold" stroke="#8884d8" name="Credits Sold" />
                    <Line type="monotone" dataKey="revenue" stroke="#82ca9d" name="Revenue" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Top Packages */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-lg font-semibold mb-4">Top Packages</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={stats.top_packages}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="sales_count"
                    >
                      {stats.top_packages.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Users */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Recent User Activity</h3>
                <button
                  onClick={() => setActiveTab('users')}
                  className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
                >
                  View All Users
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
                    {users.slice(0, 5).map((user) => (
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
                            onClick={() => {
                              setSelectedUserId(user.user_id);
                              setShowAdjustmentModal(true);
                            }}
                            className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
                          >
                            Adjust Credits
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search users by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleUserSearch()}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleUserSearch}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Search
                </button>
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left py-4 px-6 font-medium text-gray-600">User</th>
                      <th className="text-left py-4 px-6 font-medium text-gray-600">Credits</th>
                      <th className="text-left py-4 px-6 font-medium text-gray-600">Subscription</th>
                      <th className="text-left py-4 px-6 font-medium text-gray-600">Total Spent</th>
                      <th className="text-left py-4 px-6 font-medium text-gray-600">Last Purchase</th>
                      <th className="text-right py-4 px-6 font-medium text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.user_id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-6">
                          <div>
                            <div className="font-medium text-gray-900">{user.user_name}</div>
                            <div className="text-sm text-gray-500">{user.user_email}</div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div>
                            <div className="font-medium text-gray-900">{user.available_credits}</div>
                            <div className="text-sm text-gray-500">of {user.total_credits} total</div>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              user.subscription_status === 'active' 
                                ? 'bg-green-100 text-green-800'
                                : user.subscription_status === 'expired'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {user.subscription_status}
                            </span>
                            {user.current_plan && (
                              <div className="text-sm text-gray-500 mt-1">{user.current_plan}</div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6 font-medium text-gray-900">
                          {formatCurrency(user.total_spent)}
                        </td>
                        <td className="py-4 px-6 text-sm text-gray-500">
                          {user.last_purchase ? new Date(user.last_purchase).toLocaleDateString() : 'Never'}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setSelectedUserId(user.user_id);
                                setShowAdjustmentModal(true);
                              }}
                              className="text-indigo-600 hover:text-indigo-700 font-medium text-sm"
                            >
                              Adjust Credits
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalUsers > pageSize && (
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, totalUsers)} of {totalUsers} users
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                      >
                        Previous
                      </button>
                      <button
                        onClick={() => setPage(p => p + 1)}
                        disabled={page * pageSize >= totalUsers}
                        className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Credit Adjustment Modal */}
        {showAdjustmentModal && selectedUserId && (
          <CreditAdjustmentModal
            userId={selectedUserId}
            onClose={() => {
              setShowAdjustmentModal(false);
              setSelectedUserId(null);
            }}
            onAdjust={handleCreditAdjustment}
          />
        )}
      </div>
    </div>
  );
};

// Credit Adjustment Modal Component
interface CreditAdjustmentModalProps {
  userId: number;
  onClose: () => void;
  onAdjust: (adjustment: CreditAdjustmentRequest) => void;
}

const CreditAdjustmentModal: React.FC<CreditAdjustmentModalProps> = ({ userId, onClose, onAdjust }) => {
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'deduct'>('add');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || !reason) {
      toast.error('Please fill in all fields');
      return;
    }

    const adjustmentAmount = parseInt(amount);
    if (isNaN(adjustmentAmount) || adjustmentAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    onAdjust({
      user_id: userId,
      amount: adjustmentAmount,
      reason,
      adjustment_type: adjustmentType
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Adjust User Credits</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Adjustment Type
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="add"
                  checked={adjustmentType === 'add'}
                  onChange={(e) => setAdjustmentType(e.target.value as 'add' | 'deduct')}
                  className="mr-2"
                />
                <Plus className="w-4 h-4 text-green-600 mr-1" />
                Add Credits
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="deduct"
                  checked={adjustmentType === 'deduct'}
                  onChange={(e) => setAdjustmentType(e.target.value as 'add' | 'deduct')}
                  className="mr-2"
                />
                <Minus className="w-4 h-4 text-red-600 mr-1" />
                Deduct Credits
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter credit amount"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              min="1"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for adjustment"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors ${
                adjustmentType === 'add'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {adjustmentType === 'add' ? 'Add Credits' : 'Deduct Credits'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
