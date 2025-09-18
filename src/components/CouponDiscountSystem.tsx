import React, { useState, useEffect, useCallback } from 'react';
import {
  Gift,
  Percent,
  Calendar,
  Users,
  Target,
  Tag,
  Copy,
  CheckCircle,
  X,
  Plus,
  Edit,
  Trash2,
  Clock,
  DollarSign,
  TrendingUp,
  AlertCircle,
  Settings,
  Download,
  Filter,
  Search,
  BarChart3
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Coupon {
  id: string;
  code: string;
  name: string;
  description: string;
  type: 'percentage' | 'fixed' | 'bogo' | 'free_shipping';
  value: number;
  minimumAmount?: number;
  maximumDiscount?: number;
  usageLimit: number;
  usageCount: number;
  userLimit: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  applicableProducts: string[];
  applicableUserTiers: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface CouponUsage {
  id: string;
  couponId: string;
  userId: string;
  userName: string;
  userEmail: string;
  orderId: string;
  discountAmount: number;
  orderAmount: number;
  usedAt: Date;
}

interface CouponStats {
  totalCoupons: number;
  activeCoupons: number;
  totalUsage: number;
  totalDiscount: number;
  conversionRate: number;
  topPerformingCoupons: Array<{
    id: string;
    code: string;
    usage: number;
    revenue: number;
    conversionRate: number;
  }>;
}

const CouponDiscountSystem: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [couponUsage, setCouponUsage] = useState<CouponUsage[]>([]);
  const [stats, setStats] = useState<CouponStats | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'expired'>('all');
  const [selectedTab, setSelectedTab] = useState<'coupons' | 'usage' | 'analytics'>('coupons');
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // In a real app, these would be API calls
      const mockCoupons = getMockCoupons();
      const mockUsage = getMockUsage();
      const mockStats = getMockStats();
      
      setCoupons(mockCoupons);
      setCouponUsage(mockUsage);
      setStats(mockStats);
    } catch (error) {
      console.error('Failed to load coupon data:', error);
      toast.error('Failed to load coupon data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getMockCoupons = (): Coupon[] => [
    {
      id: '1',
      code: 'WEDDING20',
      name: 'Wedding Special',
      description: '20% off on all wedding video packages',
      type: 'percentage',
      value: 20,
      minimumAmount: 1000,
      maximumDiscount: 5000,
      usageLimit: 100,
      usageCount: 45,
      userLimit: 1,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      isActive: true,
      applicableProducts: ['wedding_videos'],
      applicableUserTiers: ['free', 'plus', 'premium'],
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01')
    },
    {
      id: '2',
      code: 'FIRSTTIME',
      name: 'First Time User',
      description: 'Flat ₹500 off for new users',
      type: 'fixed',
      value: 500,
      minimumAmount: 1500,
      usageLimit: 1000,
      usageCount: 234,
      userLimit: 1,
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      isActive: true,
      applicableProducts: ['all'],
      applicableUserTiers: ['free'],
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01')
    },
    {
      id: '3',
      code: 'VALENTINE50',
      name: 'Valentine Special',
      description: '50% off on romantic video styles',
      type: 'percentage',
      value: 50,
      minimumAmount: 2000,
      maximumDiscount: 3000,
      usageLimit: 50,
      usageCount: 50,
      userLimit: 1,
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-02-14'),
      isActive: false,
      applicableProducts: ['romantic_videos'],
      applicableUserTiers: ['plus', 'premium'],
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-02-15')
    }
  ];

  const getMockUsage = (): CouponUsage[] => [
    {
      id: '1',
      couponId: '1',
      userId: 'user1',
      userName: 'Priya Sharma',
      userEmail: 'priya@example.com',
      orderId: 'order123',
      discountAmount: 400,
      orderAmount: 2000,
      usedAt: new Date('2024-01-15')
    },
    {
      id: '2',
      couponId: '2',
      userId: 'user2',
      userName: 'Rahul Kumar',
      userEmail: 'rahul@example.com',
      orderId: 'order124',
      discountAmount: 500,
      orderAmount: 1500,
      usedAt: new Date('2024-01-16')
    }
  ];

  const getMockStats = (): CouponStats => ({
    totalCoupons: 15,
    activeCoupons: 8,
    totalUsage: 1234,
    totalDiscount: 125000,
    conversionRate: 12.5,
    topPerformingCoupons: [
      { id: '1', code: 'WEDDING20', usage: 45, revenue: 85000, conversionRate: 15.2 },
      { id: '2', code: 'FIRSTTIME', usage: 234, revenue: 45000, conversionRate: 8.7 },
      { id: '3', code: 'VALENTINE50', usage: 50, revenue: 25000, conversionRate: 22.1 }
    ]
  });

  const handleCreateCoupon = async (couponData: Partial<Coupon>) => {
    try {
      const newCoupon: Coupon = {
        id: Date.now().toString(),
        code: couponData.code || '',
        name: couponData.name || '',
        description: couponData.description || '',
        type: couponData.type || 'percentage',
        value: couponData.value || 0,
        minimumAmount: couponData.minimumAmount,
        maximumDiscount: couponData.maximumDiscount,
        usageLimit: couponData.usageLimit || 1,
        usageCount: 0,
        userLimit: couponData.userLimit || 1,
        startDate: couponData.startDate || new Date(),
        endDate: couponData.endDate || new Date(),
        isActive: couponData.isActive ?? true,
        applicableProducts: couponData.applicableProducts || [],
        applicableUserTiers: couponData.applicableUserTiers || [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      setCoupons(prev => [newCoupon, ...prev]);
      setShowCreateModal(false);
      toast.success('Coupon created successfully!');
    } catch (error) {
      console.error('Failed to create coupon:', error);
      toast.error('Failed to create coupon');
    }
  };

  const handleUpdateCoupon = async (couponId: string, updates: Partial<Coupon>) => {
    try {
      setCoupons(prev => prev.map(coupon => 
        coupon.id === couponId 
          ? { ...coupon, ...updates, updatedAt: new Date() }
          : coupon
      ));
      setShowEditModal(false);
      setSelectedCoupon(null);
      toast.success('Coupon updated successfully!');
    } catch (error) {
      console.error('Failed to update coupon:', error);
      toast.error('Failed to update coupon');
    }
  };

  const handleDeleteCoupon = async (couponId: string) => {
    setDeleteTargetId(couponId);
    setShowDeleteModal(true);
  };

  const confirmDeleteCoupon = async () => {
    if (!deleteTargetId) return;
    
    try {
      setCoupons(prev => prev.filter(coupon => coupon.id !== deleteTargetId));
      toast.success('Coupon deleted successfully!');
      setShowDeleteModal(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Failed to delete coupon:', error);
      toast.error('Failed to delete coupon');
    }
  };

  const toggleCouponStatus = async (couponId: string) => {
    try {
      setCoupons(prev => prev.map(coupon => 
        coupon.id === couponId 
          ? { ...coupon, isActive: !coupon.isActive, updatedAt: new Date() }
          : coupon
      ));
      toast.success('Coupon status updated!');
    } catch (error) {
      console.error('Failed to update coupon status:', error);
      toast.error('Failed to update coupon status');
    }
  };

  const copyCouponCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('Coupon code copied to clipboard!');
  };

  const getStatusColor = (coupon: Coupon) => {
    if (!coupon.isActive) return 'bg-gray-100 text-gray-800';
    if (new Date() > coupon.endDate) return 'bg-rose-100 text-rose-800';
    if (coupon.usageCount >= coupon.usageLimit) return 'bg-yellow-100 text-yellow-800';
    return 'bg-pink-100 text-pink-800';
  };

  const getStatusText = (coupon: Coupon) => {
    if (!coupon.isActive) return 'Inactive';
    if (new Date() > coupon.endDate) return 'Expired';
    if (coupon.usageCount >= coupon.usageLimit) return 'Used Up';
    return 'Active';
  };

  const isExpiringSoon = (endDate: Date) => {
    const now = new Date();
    const daysUntilExpiry = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7 && daysUntilExpiry > 0;
  };

  const filteredCoupons = coupons.filter(coupon => {
    const matchesSearch = coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         coupon.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = (() => {
      switch (filterStatus) {
        case 'active':
          return coupon.isActive && new Date() <= coupon.endDate && coupon.usageCount < coupon.usageLimit;
        case 'inactive':
          return !coupon.isActive;
        case 'expired':
          return new Date() > coupon.endDate;
        default:
          return true;
      }
    })();

    return matchesSearch && matchesFilter;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const renderCouponsTab = () => (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search coupons..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            />
          </div>
          
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent appearance-none bg-white"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>
        
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-2 rounded-lg hover:from-pink-600 hover:to-rose-600 flex items-center shadow-md hover:shadow-lg transition-all"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Coupon
        </button>
      </div>

      {/* Coupons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCoupons.map(coupon => (
          <div key={coupon.id} className="bg-white rounded-lg shadow-lg border border-gray-200 p-6 transform hover:-translate-y-1 transition-transform duration-300">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-pink-100 rounded-full">
                  <Gift className="w-5 h-5 text-pink-600" />
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(coupon)}`}>
                  {getStatusText(coupon)}
                </span>
              </div>
              
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => copyCouponCode(coupon.code)}
                  className="p-1 text-gray-400 hover:text-pink-600"
                  title="Copy code"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setSelectedCoupon(coupon);
                    setShowEditModal(true);
                  }}
                  className="p-1 text-gray-400 hover:text-pink-600"
                  title="Edit"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteCoupon(coupon.id)}
                  className="p-1 text-gray-400 hover:text-rose-600"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="mb-4">
              <h3 className="font-semibold text-gray-800 text-lg mb-1">{coupon.name}</h3>
              <p className="text-sm text-gray-500 mb-3 h-10">{coupon.description}</p>
              <div className="bg-rose-50 rounded-lg p-3 text-center border border-rose-200">
                <span className="font-mono text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500">{coupon.code}</span>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2 text-gray-600">
                  {coupon.type === 'percentage' ? (
                    <Percent className="w-4 h-4 text-pink-500" />
                  ) : (
                    <DollarSign className="w-4 h-4 text-pink-500" />
                  )}
                  <span>Discount</span>
                </div>
                <span className="font-semibold text-gray-800">
                  {coupon.type === 'percentage' ? `${coupon.value}%` : formatCurrency(coupon.value)}
                </span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Users className="w-4 h-4 text-pink-500" />
                  <span>Usage</span>
                </div>
                <span className="font-semibold text-gray-800">
                  {coupon.usageCount}/{coupon.usageLimit}
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-gradient-to-r from-pink-500 to-rose-500 h-2.5 rounded-full"
                  style={{ width: `${Math.min((coupon.usageCount / coupon.usageLimit) * 100, 100)}%` }}
                />
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Calendar className="w-4 h-4 text-pink-500" />
                  <span>Valid Until</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="font-semibold text-gray-800">
                    {coupon.endDate.toLocaleDateString()}
                  </span>
                  {isExpiringSoon(coupon.endDate) && (
                    <div className="relative group">
                      <Clock className="w-4 h-4 text-yellow-500" />
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 hidden group-hover:block bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                        Expiring soon
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <button
                onClick={() => toggleCouponStatus(coupon.id)}
                className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                  coupon.isActive
                    ? 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                    : 'bg-pink-100 text-pink-700 hover:bg-pink-200'
                }`}
              >
                {coupon.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {filteredCoupons.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Gift className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">No coupons found</h3>
          <p className="text-gray-500 text-sm">
            {searchTerm || filterStatus !== 'all' 
              ? 'Try adjusting your search or filter criteria'
              : 'Create your first coupon to get started'
            }
          </p>
        </div>
      )}
    </div>
  );

  const renderUsageTab = () => (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800">Coupon Usage History</h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Coupon Code
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Order Amount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Discount
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Used At
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {couponUsage.map(usage => {
              const coupon = coupons.find(c => c.id === usage.couponId);
              return (
                <tr key={usage.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-mono text-sm font-medium text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500">
                      {coupon?.code}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{usage.userName}</div>
                      <div className="text-sm text-gray-500">{usage.userEmail}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                    {formatCurrency(usage.orderAmount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-rose-600 font-medium">
                    -{formatCurrency(usage.discountAmount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {usage.usedAt.toLocaleDateString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {couponUsage.length === 0 && (
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">No usage data</h3>
          <p className="text-gray-500 text-sm">Coupon usage will appear here when users start redeeming them</p>
        </div>
      )}
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-pink-100">
                <Tag className="w-6 h-6 text-pink-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Total Coupons</h3>
                <p className="text-2xl font-bold text-gray-900">{stats.totalCoupons}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-pink-100">
                <CheckCircle className="w-6 h-6 text-pink-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Active Coupons</h3>
                <p className="text-2xl font-bold text-gray-900">{stats.activeCoupons}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-pink-100">
                <TrendingUp className="w-6 h-6 text-pink-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Total Usage</h3>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsage}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-rose-100">
                <DollarSign className="w-6 h-6 text-rose-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Total Discount</h3>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalDiscount)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Performing Coupons */}
      {stats && (
        <div className="bg-white rounded-lg shadow-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">Top Performing Coupons</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Coupon Code
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Usage Count
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Revenue Impact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Conversion Rate
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stats.topPerformingCoupons.map(coupon => (
                  <tr key={coupon.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-mono text-sm font-medium text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500">
                        {coupon.code}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                      {coupon.usage}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                      {formatCurrency(coupon.revenue)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                      {coupon.conversionRate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
            <div className="p-6">
              <div className="text-center">
                <Gift className="w-8 h-8 text-pink-400 animate-pulse mx-auto mb-4" />
                <p className="text-rose-500">Loading coupons...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Content Container */}
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="bg-white/60 backdrop-blur-sm border-b border-white/30">
            <div className="px-6 py-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="p-2 bg-gradient-to-r from-pink-500 to-rose-500 rounded-lg mr-3 shadow-md">
                    <Gift className="w-8 h-8 text-white" />
                  </div>
                  <h1 className="text-2xl font-bold text-gray-800">Coupon & Discount System</h1>
                </div>
                
                <div className="flex items-center space-x-4">
                  <button className="flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-colors">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </button>
                  
                  <button className="flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 hover:border-gray-400 transition-colors">
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="bg-white/50 backdrop-blur-sm border-b border-white/20">
            <div className="px-6">
              <nav className="flex space-x-8">
                {[
                  { id: 'coupons', label: 'Coupons', icon: <Tag className="w-4 h-4" /> },
                  { id: 'usage', label: 'Usage History', icon: <BarChart3 className="w-4 h-4" /> },
                  { id: 'analytics', label: 'Analytics', icon: <TrendingUp className="w-4 h-4" /> },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedTab(tab.id as any)}
                    className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-all ${
                      selectedTab === tab.id
                        ? 'border-pink-500 text-pink-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab.icon}
                    <span className="ml-2">{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 bg-pink-50/60 backdrop-blur-sm">
            {selectedTab === 'coupons' && renderCouponsTab()}
            {selectedTab === 'usage' && renderUsageTab()}
            {selectedTab === 'analytics' && renderAnalyticsTab()}
          </div>
        </div>
      </div>

      {/* Create/Edit Modals */}
      {(showCreateModal || showEditModal) && (
        <CouponModal
          isOpen={showCreateModal || showEditModal}
          onClose={() => {
            setShowCreateModal(false);
            setShowEditModal(false);
            setSelectedCoupon(null);
          }}
          onSave={showEditModal ? 
            (data) => handleUpdateCoupon(selectedCoupon!.id, data) :
            handleCreateCoupon
          }
          coupon={selectedCoupon}
          title={showEditModal ? 'Edit Coupon' : 'Create New Coupon'}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex items-start mb-4">
              <div className="p-2 bg-rose-100 rounded-full mr-3">
                <AlertCircle className="w-6 h-6 text-rose-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mt-1">Delete Coupon</h3>
            </div>
            <p className="text-gray-600 mb-6 ml-11">
              Are you sure you want to delete this coupon? This action is permanent and cannot be undone.
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteTargetId(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteCoupon}
                className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 shadow-sm hover:shadow-md transition-all"
              >
                Delete Coupon
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Coupon Modal Component
interface CouponModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Coupon>) => void;
  coupon?: Coupon | null;
  title: string;
}

const CouponModal: React.FC<CouponModalProps> = ({ isOpen, onClose, onSave, coupon, title }) => {
  const [formData, setFormData] = useState<Partial<Coupon>>({
    code: '',
    name: '',
    description: '',
    type: 'percentage',
    value: 0,
    minimumAmount: undefined,
    maximumDiscount: undefined,
    usageLimit: 1,
    userLimit: 1,
    startDate: new Date(),
    endDate: new Date(),
    isActive: true,
    applicableProducts: [],
    applicableUserTiers: ['free', 'plus', 'premium']
  });

  useEffect(() => {
    if (coupon) {
      setFormData(coupon);
    }
  }, [coupon]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Coupon Code *
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder="e.g., WEDDING20"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Coupon Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder="e.g., Wedding Special"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              rows={3}
              placeholder="Describe what this coupon offers..."
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Discount Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-white"
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
                <option value="bogo">Buy One Get One</option>
                <option value="free_shipping">Free Shipping</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Discount Value *
              </label>
              <input
                type="number"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder={formData.type === 'percentage' ? '20' : '500'}
                min="0"
                required
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date *
              </label>
              <input
                type="date"
                value={formData.startDate?.toISOString().split('T')[0]}
                onChange={(e) => setFormData({ ...formData, startDate: new Date(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date *
              </label>
              <input
                type="date"
                value={formData.endDate?.toISOString().split('T')[0]}
                onChange={(e) => setFormData({ ...formData, endDate: new Date(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                required
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Usage Limit
              </label>
              <input
                type="number"
                value={formData.usageLimit}
                onChange={(e) => setFormData({ ...formData, usageLimit: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                min="1"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <div className="flex items-center space-x-2">
                  <Target className="w-4 h-4 text-pink-600" />
                  <span>User Limit</span>
                </div>
              </label>
              <input
                type="number"
                value={formData.userLimit}
                onChange={(e) => setFormData({ ...formData, userLimit: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                min="1"
                placeholder="Max uses per user"
              />
            </div>
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500"
            />
            <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
              Activate this coupon immediately
            </label>
          </div>
          
          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:from-pink-600 hover:to-rose-600 shadow-sm hover:shadow-md transition-all"
            >
              {coupon ? 'Update' : 'Create'} Coupon
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CouponDiscountSystem;
