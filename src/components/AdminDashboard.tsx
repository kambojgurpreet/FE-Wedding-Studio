import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Edit,
  Trash2,
  Download,
  Filter,
  Search
} from 'lucide-react';

interface DashboardStats {
  totalUsers: number;
  activeRequests: number;
  completedProjects: number;
  totalRevenue: number;
  pendingApprovals: number;
  thisMonthGrowth: number;
}

interface ShootRequest {
  id: string;
  coupleName: string;
  eventDate: string;
  eventType: string;
  status: 'pending' | 'approved' | 'in-progress' | 'completed' | 'cancelled';
  venue: string;
  city: string;
  amount: number;
  createdAt: string;
  assignedEditor?: string;
}

interface AdminDashboardProps {
  userRole: 'admin' | 'editor' | 'user';
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ userRole }) => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeRequests: 0,
    completedProjects: 0,
    totalRevenue: 0,
    pendingApprovals: 0,
    thisMonthGrowth: 0
  });

  const [requests, setRequests] = useState<ShootRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<ShootRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedRequest, setSelectedRequest] = useState<ShootRequest | null>(null);

  // Mock data - in real app, this would come from API
  useEffect(() => {
    // Mock stats
    setStats({
      totalUsers: 1247,
      activeRequests: 23,
      completedProjects: 186,
      totalRevenue: 2450000,
      pendingApprovals: 8,
      thisMonthGrowth: 12.5
    });

    // Mock requests
    const mockRequests: ShootRequest[] = [
      {
        id: '1',
        coupleName: 'Priya & Raj Kumar',
        eventDate: '2025-08-15',
        eventType: 'wedding',
        status: 'pending',
        venue: 'Grand Palace Resort',
        city: 'Mumbai',
        amount: 150000,
        createdAt: '2025-07-25',
        assignedEditor: undefined
      },
      {
        id: '2',
        coupleName: 'Anita & Vikram Singh',
        eventDate: '2025-09-02',
        eventType: 'pre-wedding',
        status: 'approved',
        venue: 'Sunset Beach',
        city: 'Goa',
        amount: 75000,
        createdAt: '2025-07-20',
        assignedEditor: 'John Doe'
      },
      {
        id: '3',
        coupleName: 'Roshni & Dev Patel',
        eventDate: '2025-07-28',
        eventType: 'wedding',
        status: 'in-progress',
        venue: 'Heritage Gardens',
        city: 'Delhi',
        amount: 200000,
        createdAt: '2025-07-10',
        assignedEditor: 'Sarah Johnson'
      },
      {
        id: '4',
        coupleName: 'Meera & Arjun Sharma',
        eventDate: '2025-06-20',
        eventType: 'reception',
        status: 'completed',
        venue: 'Royal Banquet Hall',
        city: 'Bangalore',
        amount: 120000,
        createdAt: '2025-06-01',
        assignedEditor: 'Mike Chen'
      }
    ];

    setRequests(mockRequests);
    setFilteredRequests(mockRequests);
  }, []);

  // Filter and search functionality
  useEffect(() => {
    let filtered = requests;

    if (searchTerm) {
      filtered = filtered.filter(request =>
        request.coupleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.city.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(request => request.status === statusFilter);
    }

    setFilteredRequests(filtered);
  }, [requests, searchTerm, statusFilter]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-blue-100 text-blue-800';
      case 'in-progress': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'in-progress': return <AlertCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const StatCard = ({ title, value, icon: Icon, change, color }: {
    title: string;
    value: string | number;
    icon: React.ElementType;
    change?: number;
    color: string;
  }) => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change !== undefined && (
            <p className={`text-sm ${change >= 0 ? 'text-green-600' : 'text-red-600'} flex items-center mt-1`}>
              <TrendingUp className="w-4 h-4 mr-1" />
              {change >= 0 ? '+' : ''}{change}% this month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );

  if (userRole !== 'admin' && userRole !== 'editor') {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-pink-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
        <p className="text-gray-600">You don't have permission to access the admin dashboard.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          {userRole === 'admin' ? 'Admin Dashboard' : 'Editor Dashboard'}
        </h1>
        <p className="text-gray-600 mt-2">
          Overview of your wedding video platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers.toLocaleString()}
          icon={Users}
          change={stats.thisMonthGrowth}
          color="bg-gradient-to-r from-pink-500 to-rose-500"
        />
        <StatCard
          title="Active Requests"
          value={stats.activeRequests}
          icon={Calendar}
          color="bg-gradient-to-r from-pink-500 to-rose-500"
        />
        <StatCard
          title="Completed Projects"
          value={stats.completedProjects}
          icon={CheckCircle}
          color="bg-gradient-to-r from-pink-500 to-rose-500"
        />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={DollarSign}
          change={15.3}
          color="bg-gradient-to-r from-pink-500 to-rose-500"
        />
      </div>

      {/* Quick Actions */}
      {userRole === 'admin' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Users className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium">Manage Users</span>
            </button>
            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium">Schedule Review</span>
            </button>
            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium">Payment Reports</span>
            </button>
            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <Download className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium">Export Data</span>
            </button>
          </div>
        </div>
      )}

      {/* Requests Management */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <h2 className="text-xl font-semibold text-gray-900">Shoot Requests</h2>
            
            <div className="flex space-x-4">
              {/* Search */}
              <div className="relative">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search requests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
              </div>
              
              {/* Filter */}
              <div className="relative">
                <Filter className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent appearance-none"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Requests Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Couple
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRequests.map((request) => (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {request.coupleName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {request.venue}, {request.city}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900 capitalize">
                        {request.eventType}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatDate(request.eventDate)}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                      {getStatusIcon(request.status)}
                      <span className="ml-1 capitalize">{request.status.replace('-', ' ')}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(request.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setSelectedRequest(request)}
                        className="text-blue-600 hover:text-blue-900"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {userRole === 'admin' && (
                        <>
                          <button
                            className="text-green-600 hover:text-green-900"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRequests.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No requests found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria.</p>
          </div>
        )}
      </div>

      {/* Request Detail Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Request Details
                </h2>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Couple</label>
                  <p className="text-lg font-medium text-gray-900">{selectedRequest.coupleName}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Event Type</label>
                  <p className="text-lg font-medium text-gray-900 capitalize">{selectedRequest.eventType}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Venue</label>
                  <p className="text-lg font-medium text-gray-900">{selectedRequest.venue}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">City</label>
                  <p className="text-lg font-medium text-gray-900">{selectedRequest.city}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Event Date</label>
                  <p className="text-lg font-medium text-gray-900">{formatDate(selectedRequest.eventDate)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Amount</label>
                  <p className="text-lg font-medium text-gray-900">{formatCurrency(selectedRequest.amount)}</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500">Status</label>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedRequest.status)} mt-1`}>
                  {getStatusIcon(selectedRequest.status)}
                  <span className="ml-1 capitalize">{selectedRequest.status.replace('-', ' ')}</span>
                </span>
              </div>

              {selectedRequest.assignedEditor && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Assigned Editor</label>
                  <p className="text-lg font-medium text-gray-900">{selectedRequest.assignedEditor}</p>
                </div>
              )}

              {userRole === 'admin' && (
                <div className="flex space-x-4 pt-4">
                  <button className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors">
                    Approve Request
                  </button>
                  <button className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors">
                    Reject Request
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
