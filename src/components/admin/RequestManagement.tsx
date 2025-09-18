import React, { useState, useEffect, useCallback } from 'react';
import {
  MessageSquare,
  Calendar,
  Filter,
  Search,
  MoreVertical,
  Eye,
  Check,
  X,
  Clock,
  AlertCircle,
  User,
  MapPin,
  Heart,
  Star,
  CheckCircle,
  XCircle,
  PlayCircle,
  FileText,
  ArrowUpDown
} from 'lucide-react';
import { VideoRequest } from '../../types';

interface RequestFilters {
  status: 'all' | 'pending' | 'approved' | 'rejected' | 'in-progress' | 'completed';
  priority: 'all' | 'low' | 'medium' | 'high' | 'urgent';
  category: 'all' | 'wedding' | 'engagement' | 'pre-wedding' | 'reception' | 'other';
  dateRange: 'all' | 'today' | 'week' | 'month' | 'year';
}

const RequestManagement = () => {
  const [requests, setRequests] = useState<VideoRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<VideoRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<RequestFilters>({
    status: 'all',
    priority: 'all',
    category: 'all',
    dateRange: 'all'
  });
  const [selectedRequests, setSelectedRequests] = useState<string[]>([]);
  const [favoriteRequests, setFavoriteRequests] = useState<string[]>([]);
  const [commentDialogOpen, setCommentDialogOpen] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [requestsPerPage] = useState(10);
  const [sortBy, setSortBy] = useState<'created_at' | 'event_date' | 'priority'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      // Mock data - replace with actual API call
      const mockRequests: VideoRequest[] = [
        {
          id: '1',
          user_id: 'user1',
          user_name: 'Priya & Arjun',
          user_email: 'priya.arjun@example.com',
          title: 'Traditional South Indian Wedding Video',
          description: 'We need a beautiful wedding video capturing our traditional South Indian ceremony. We want to include the bride getting ready, groom arrival, ceremony highlights, and reception moments.',
          category: 'wedding',
          event_date: '2024-03-15T00:00:00Z',
          venue: 'Grand Palace Hotel, Chennai',
          duration_preference: '5-8 minutes',
          style_preferences: ['cinematic', 'traditional', 'emotional'],
          special_requirements: 'Include Tamil songs and cultural elements',
          budget_range: '₹25,000 - ₹40,000',
          status: 'pending',
          priority: 'high',
          created_at: '2024-01-16T10:30:00Z',
          updated_at: '2024-01-16T10:30:00Z',
          admin_notes: '',
          estimated_completion: '2024-03-22T00:00:00Z'
        },
        {
          id: '2',
          user_id: 'user2',
          user_name: 'Sarah & Michael',
          user_email: 'sarah.michael@example.com',
          title: 'Beach Wedding Highlights',
          description: 'Romantic beach wedding with sunset ceremony. Looking for a dreamy, romantic video with soft music and beautiful sunset shots.',
          category: 'wedding',
          event_date: '2024-02-28T00:00:00Z',
          venue: 'Sunset Beach Resort, Goa',
          duration_preference: '3-5 minutes',
          style_preferences: ['romantic', 'cinematic', 'soft'],
          special_requirements: 'Focus on sunset shots and ocean views',
          budget_range: '₹20,000 - ₹35,000',
          status: 'approved',
          priority: 'medium',
          created_at: '2024-01-15T14:20:00Z',
          updated_at: '2024-01-16T09:15:00Z',
          admin_notes: 'Approved for cinematic treatment. Assigned to video team A.',
          estimated_completion: '2024-03-07T00:00:00Z'
        },
        {
          id: '3',
          user_id: 'user3',
          user_name: 'Anjali & Rohit',
          user_email: 'anjali.rohit@example.com',
          title: 'Pre-Wedding Shoot in Kashmir',
          description: 'Pre-wedding video shoot in beautiful Kashmir valley. Want to capture the scenic beauty and our love story.',
          category: 'pre-wedding',
          event_date: '2024-02-10T00:00:00Z',
          venue: 'Dal Lake, Srinagar, Kashmir',
          duration_preference: '4-6 minutes',
          style_preferences: ['scenic', 'romantic', 'storytelling'],
          special_requirements: 'Include Kashmir traditional music and scenic locations',
          budget_range: '₹30,000 - ₹50,000',
          status: 'in-progress',
          priority: 'medium',
          created_at: '2024-01-10T11:45:00Z',
          updated_at: '2024-01-14T16:30:00Z',
          admin_notes: 'Video editing in progress. 60% completed.',
          estimated_completion: '2024-02-20T00:00:00Z'
        },
        {
          id: '4',
          user_id: 'user4',
          user_name: 'David & Emma',
          user_email: 'david.emma@example.com',
          title: 'Christian Wedding Ceremony',
          description: 'Traditional Christian wedding in a beautiful church. Need video coverage of the complete ceremony and reception.',
          category: 'wedding',
          event_date: '2024-04-20T00:00:00Z',
          venue: 'St. Mary\'s Cathedral, Mumbai',
          duration_preference: '6-10 minutes',
          style_preferences: ['traditional', 'elegant', 'formal'],
          special_requirements: 'Include organ music and choir performances',
          budget_range: '₹35,000 - ₹55,000',
          status: 'pending',
          priority: 'low',
          created_at: '2024-01-12T09:15:00Z',
          updated_at: '2024-01-12T09:15:00Z',
          admin_notes: '',
          estimated_completion: '2024-04-30T00:00:00Z'
        },
        {
          id: '5',
          user_id: 'user5',
          user_name: 'Kavya & Siddharth',
          user_email: 'kavya.siddharth@example.com',
          title: 'Engagement Ceremony Highlights',
          description: 'Ring ceremony and engagement celebration. Want a fun, vibrant video with family moments and traditional rituals.',
          category: 'engagement',
          event_date: '2024-01-25T00:00:00Z',
          venue: 'Banquet Hall, Bangalore',
          duration_preference: '3-4 minutes',
          style_preferences: ['vibrant', 'joyful', 'traditional'],
          special_requirements: 'Include family interactions and ring ceremony close-ups',
          budget_range: '₹15,000 - ₹25,000',
          status: 'completed',
          priority: 'medium',
          created_at: '2024-01-05T13:20:00Z',
          updated_at: '2024-01-30T10:45:00Z',
          admin_notes: 'Completed and delivered to client. Received excellent feedback.',
          estimated_completion: '2024-02-05T00:00:00Z'
        },
        {
          id: '6',
          user_id: 'user6',
          user_name: 'Lisa & James',
          user_email: 'lisa.james@example.com',
          title: 'Destination Wedding in Rajasthan',
          description: 'Grand destination wedding in a Rajasthan palace. Need cinematic coverage of all events over 3 days.',
          category: 'wedding',
          event_date: '2024-03-10T00:00:00Z',
          venue: 'Palace Hotel, Udaipur, Rajasthan',
          duration_preference: '10-15 minutes',
          style_preferences: ['royal', 'cinematic', 'grand'],
          special_requirements: 'Multi-day coverage, drone shots, cultural performances',
          budget_range: '₹80,000 - ₹1,20,000',
          status: 'rejected',
          priority: 'high',
          created_at: '2024-01-08T16:40:00Z',
          updated_at: '2024-01-14T11:20:00Z',
          admin_notes: 'Rejected due to date conflicts. Recommended alternative vendors.',
          estimated_completion: null
        }
      ];
      setRequests(mockRequests);
    } catch (error) {
      console.error('Failed to load requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterAndSortRequests = useCallback(() => {
    let filtered = [...requests];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(request =>
        request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.venue.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(request => request.status === filters.status);
    }

    // Priority filter
    if (filters.priority !== 'all') {
      filtered = filtered.filter(request => request.priority === filters.priority);
    }

    // Category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter(request => request.category === filters.category);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any = a[sortBy];
      let bValue: any = b[sortBy];

      if (sortBy === 'priority') {
        const priorityOrder = { low: 1, medium: 2, high: 3, urgent: 4 };
        aValue = priorityOrder[a.priority as keyof typeof priorityOrder];
        bValue = priorityOrder[b.priority as keyof typeof priorityOrder];
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredRequests(filtered);
    setCurrentPage(1);
  }, [requests, searchTerm, filters, sortBy, sortOrder]);

  useEffect(() => {
    filterAndSortRequests();
  }, [filterAndSortRequests]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-amber-500" />;
      case 'approved':
        return <Check className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <X className="w-4 h-4 text-red-500" />;
      case 'in-progress':
        return <PlayCircle className="w-4 h-4 text-blue-500" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-100 text-amber-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low':
        return 'bg-gray-100 text-gray-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'urgent':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleRequestAction = async (requestId: string, action: string) => {
    try {
      const request = requests.find(r => r.id === requestId);
      if (!request) return;

      switch (action) {
        case 'approve':
          setRequests(requests.map(r => 
            r.id === requestId 
              ? { ...r, status: 'approved', updated_at: new Date().toISOString() }
              : r
          ));
          break;
        case 'reject':
          setRequests(requests.map(r => 
            r.id === requestId 
              ? { ...r, status: 'rejected', updated_at: new Date().toISOString() }
              : r
          ));
          break;
        case 'start':
          setRequests(requests.map(r => 
            r.id === requestId 
              ? { ...r, status: 'in-progress', updated_at: new Date().toISOString() }
              : r
          ));
          break;
        case 'complete':
          setRequests(requests.map(r => 
            r.id === requestId 
              ? { ...r, status: 'completed', updated_at: new Date().toISOString() }
              : r
          ));
          break;
        case 'view':
          console.log('View request details:', requestId);
          break;
      }
    } catch (error) {
      console.error('Failed to perform request action:', error);
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedRequests.length === 0) return;

    try {
      switch (action) {
        case 'approve':
          if (window.confirm(`Are you sure you want to approve ${selectedRequests.length} requests?`)) {
            setRequests(requests.map(r =>
              selectedRequests.includes(r.id)
                ? { ...r, status: 'approved', updated_at: new Date().toISOString() }
                : r
            ));
            setSelectedRequests([]);
          }
          break;
        case 'reject':
          if (window.confirm(`Are you sure you want to reject ${selectedRequests.length} requests?`)) {
            setRequests(requests.map(r =>
              selectedRequests.includes(r.id)
                ? { ...r, status: 'rejected', updated_at: new Date().toISOString() }
                : r
            ));
            setSelectedRequests([]);
          }
          break;
        case 'export':
          console.log('Export requests:', selectedRequests);
          break;
      }
    } catch (error) {
      console.error('Failed to perform bulk action:', error);
    }
  };

  const toggleRequestSelection = (requestId: string) => {
    setSelectedRequests(prev =>
      prev.includes(requestId)
        ? prev.filter(id => id !== requestId)
        : [...prev, requestId]
    );
  };

  const toggleFavoriteRequest = (requestId: string) => {
    setFavoriteRequests(prev =>
      prev.includes(requestId)
        ? prev.filter(id => id !== requestId)
        : [...prev, requestId]
    );
  };

  const handleCommentRequest = (requestId: string) => {
    setCommentDialogOpen(requestId);
  };

  const handleCloseRequest = async (requestId: string) => {
    if (window.confirm('Are you sure you want to close this request? This action cannot be undone.')) {
      try {
        setRequests(requests.map(r => 
          r.id === requestId 
            ? { ...r, status: 'rejected', updated_at: new Date().toISOString(), admin_notes: 'Request closed by admin' }
            : r
        ));
      } catch (error) {
        console.error('Failed to close request:', error);
      }
    }
  };

  const getCurrentPageRequests = () => {
    const indexOfLastRequest = currentPage * requestsPerPage;
    const indexOfFirstRequest = indexOfLastRequest - requestsPerPage;
    return filteredRequests.slice(indexOfFirstRequest, indexOfLastRequest);
  };

  const totalPages = Math.ceil(filteredRequests.length / requestsPerPage);
  const currentPageRequests = getCurrentPageRequests();

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Request Management</h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage video requests, approvals, and project workflow
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="btn-secondary flex items-center"
            >
              <ArrowUpDown className="w-4 h-4 mr-2" />
              Sort {sortOrder === 'asc' ? 'Desc' : 'Asc'}
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title, client name, venue, or description..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center ${showFilters ? 'bg-primary-50 border-primary-200' : ''}`}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
        </div>

        {/* Filter Options */}
        {showFilters && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none"
                  value={filters.status}
                  onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as any }))}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select
                  className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none"
                  value={filters.priority}
                  onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value as any }))}
                >
                  <option value="all">All Priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none"
                  value={filters.category}
                  onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value as any }))}
                >
                  <option value="all">All Categories</option>
                  <option value="wedding">Wedding</option>
                  <option value="engagement">Engagement</option>
                  <option value="pre-wedding">Pre-Wedding</option>
                  <option value="reception">Reception</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                <select
                  className="w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                >
                  <option value="created_at">Created Date</option>
                  <option value="event_date">Event Date</option>
                  <option value="priority">Priority</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Status Stats */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-6 gap-4">
          {[
            { status: 'pending', count: requests.filter(r => r.status === 'pending').length, color: 'amber' },
            { status: 'approved', count: requests.filter(r => r.status === 'approved').length, color: 'green' },
            { status: 'in-progress', count: requests.filter(r => r.status === 'in-progress').length, color: 'blue' },
            { status: 'completed', count: requests.filter(r => r.status === 'completed').length, color: 'emerald' },
            { status: 'rejected', count: requests.filter(r => r.status === 'rejected').length, color: 'red' },
            { status: 'total', count: requests.length, color: 'gray' }
          ].map((stat) => (
            <div key={stat.status} className={`bg-${stat.color}-50 rounded-lg p-3`}>
              <p className={`text-sm font-medium text-${stat.color}-900 capitalize`}>
                {stat.status === 'total' ? 'Total' : stat.status.replace('-', ' ')}
              </p>
              <p className={`text-lg font-semibold text-${stat.color}-700`}>{stat.count}</p>
            </div>
          ))}
        </div>

        {/* Bulk Actions */}
        {selectedRequests.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-800">
                {selectedRequests.length} request(s) selected
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleBulkAction('approve')}
                  className="text-sm text-green-600 hover:text-green-800 font-medium"
                >
                  Approve All
                </button>
                <button
                  onClick={() => handleBulkAction('reject')}
                  className="text-sm text-red-600 hover:text-red-800 font-medium"
                >
                  Reject All
                </button>
                <button
                  onClick={() => handleBulkAction('export')}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Export
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Requests List */}
      <div className="p-6">
        <div className="space-y-4">
          {currentPageRequests.map((request) => (
            <div
              key={request.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <input
                    type="checkbox"
                    className="mt-1 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    checked={selectedRequests.includes(request.id)}
                    onChange={() => toggleRequestSelection(request.id)}
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{request.title}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full flex items-center space-x-1 ${getStatusColor(request.status)}`}>
                        {getStatusIcon(request.status)}
                        <span>{request.status.replace('-', ' ')}</span>
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(request.priority)}`}>
                        {request.priority}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <User className="w-4 h-4 mr-2" />
                        {request.user_name}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="w-4 h-4 mr-2" />
                        {new Date(request.event_date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="w-4 h-4 mr-2" />
                        {request.venue}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Heart className="w-4 h-4 mr-2" />
                        {request.category}
                      </div>
                    </div>

                    <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                      {request.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <span>Duration: {request.duration_preference}</span>
                      <span>Budget: {request.budget_range}</span>
                      <div className="flex items-center space-x-1">
                        <span>Style:</span>
                        {request.style_preferences.slice(0, 2).map((style, index) => (
                          <span key={index} className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                            {style}
                          </span>
                        ))}
                        {request.style_preferences.length > 2 && (
                          <span className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                            +{request.style_preferences.length - 2}
                          </span>
                        )}
                      </div>
                    </div>

                    {request.admin_notes && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-start">
                          <FileText className="w-4 h-4 text-blue-600 mr-2 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-blue-900">Admin Notes:</p>
                            <p className="text-sm text-blue-700">{request.admin_notes}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  {/* Common actions for all requests */}
                  <button
                    onClick={() => toggleFavoriteRequest(request.id)}
                    className={`p-2 rounded-lg transition-colors duration-200 ${
                      favoriteRequests.includes(request.id)
                        ? 'bg-yellow-100 hover:bg-yellow-200'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                    title={favoriteRequests.includes(request.id) ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star className={`w-4 h-4 ${
                      favoriteRequests.includes(request.id) ? 'text-yellow-600 fill-current' : 'text-gray-600'
                    }`} />
                  </button>
                  <button
                    onClick={() => handleCommentRequest(request.id)}
                    className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 transition-colors duration-200"
                    title="Add comment"
                  >
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                  </button>
                  <button
                    onClick={() => handleCloseRequest(request.id)}
                    className="p-2 rounded-lg bg-red-100 hover:bg-red-200 transition-colors duration-200"
                    title="Close request"
                  >
                    <XCircle className="w-4 h-4 text-red-600" />
                  </button>

                  {/* Status-specific actions */}
                  {request.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleRequestAction(request.id, 'approve')}
                        className="p-2 rounded-lg bg-green-100 hover:bg-green-200 transition-colors duration-200"
                        title="Approve"
                      >
                        <Check className="w-4 h-4 text-green-600" />
                      </button>
                      <button
                        onClick={() => handleRequestAction(request.id, 'reject')}
                        className="p-2 rounded-lg bg-red-100 hover:bg-red-200 transition-colors duration-200"
                        title="Reject"
                      >
                        <X className="w-4 h-4 text-red-600" />
                      </button>
                    </>
                  )}
                  {request.status === 'approved' && (
                    <button
                      onClick={() => handleRequestAction(request.id, 'start')}
                      className="p-2 rounded-lg bg-blue-100 hover:bg-blue-200 transition-colors duration-200"
                      title="Start Work"
                    >
                      <PlayCircle className="w-4 h-4 text-blue-600" />
                    </button>
                  )}
                  {request.status === 'in-progress' && (
                    <button
                      onClick={() => handleRequestAction(request.id, 'complete')}
                      className="p-2 rounded-lg bg-green-100 hover:bg-green-200 transition-colors duration-200"
                      title="Mark Complete"
                    >
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    </button>
                  )}
                  <button
                    onClick={() => handleRequestAction(request.id, 'view')}
                    className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors duration-200"
                    title="View Details"
                  >
                    <Eye className="w-4 h-4 text-gray-600" />
                  </button>
                  <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                    <MoreVertical className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Showing {((currentPage - 1) * requestsPerPage) + 1} to {Math.min(currentPage * requestsPerPage, filteredRequests.length)} of {filteredRequests.length} requests
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {[...Array(Math.min(totalPages, 7))].map((_, i) => {
                let pageNum: number;
                if (totalPages <= 7) {
                  pageNum = i + 1;
                } else if (currentPage <= 4) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 3) {
                  pageNum = totalPages - 6 + i;
                } else {
                  pageNum = currentPage - 3 + i;
                }
                
                return (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-2 text-sm font-medium rounded-lg ${
                      currentPage === pageNum
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Comment Dialog Modal */}
      {commentDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Comment</h3>
            <textarea
              className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter your comment..."
            />
            <div className="flex justify-end space-x-3 mt-4">
              <button
                onClick={() => setCommentDialogOpen(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Here you would save the comment
                  setCommentDialogOpen(null);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors duration-200"
              >
                Add Comment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestManagement;
