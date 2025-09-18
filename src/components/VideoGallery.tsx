import React, { useState, useEffect } from 'react';
import {
  Play,
  Download,
  Eye,
  Trash2,
  Plus,
  Search,
  Calendar,
  Clock,
  RefreshCw,
  Video,
  Sparkles,
  AlertCircle,
  CheckCircle,
  Timer,
  FileVideo,
  ExternalLink,
  Activity
} from 'lucide-react';
import { VideoGenerationWizard } from './VideoGenerationWizard';
import { VideoStatusTracker } from './VideoStatusTracker';
import { shootRequestService, type ShootRequestResponse } from '../services';
import { useVideoStatus } from '../hooks/useVideoStatus';
import toast from 'react-hot-toast';

interface VideoGalleryProps {
  userId?: number;
}

export const VideoGallery: React.FC<VideoGalleryProps> = ({ userId }) => {
  const [shootRequests, setShootRequests] = useState<ShootRequestResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWizard, setShowWizard] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ShootRequestResponse | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [trackedRequests, setTrackedRequests] = useState<Set<number>>(new Set());
  
  // Get video status updates
  const { statuses, isConnected } = useVideoStatus();

  useEffect(() => {
    loadShootRequests();
  }, []);

  const loadShootRequests = async () => {
    try {
      setLoading(true);
      const response = await shootRequestService.getShootRequests();
      setShootRequests(response.requests);
    } catch (error: any) {
      console.error('Failed to load shoot requests:', error);
      toast.error('Failed to load your requests');
    } finally {
      setLoading(false);
    }
  };

  const handleVideoGenerated = () => {
    setShowWizard(false);
    loadShootRequests(); // Refresh the list
  };

  const deleteShootRequest = async (requestId: number) => {
    if (!window.confirm('Are you sure you want to cancel this shoot request?')) {
      return;
    }

    try {
      await shootRequestService.cancelShootRequest(requestId);
      setShootRequests(prev => prev.filter(request => request.id !== requestId));
      toast.success('Shoot request cancelled successfully');
    } catch (error: any) {
      console.error('Failed to cancel shoot request:', error);
      toast.error('Failed to cancel request');
    }
  };

  const submitForProcessing = async (requestId: number) => {
    try {
      await shootRequestService.submitShootRequest(requestId);
      await loadShootRequests(); // Refresh to get updated status
      toast.success('Request submitted for processing');
    } catch (error: any) {
      console.error('Failed to submit request:', error);
      toast.error('Failed to submit request');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
      case 'final_ready':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'processing':
      case 'script_review':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'preview_ready':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'submitted':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: // draft
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
      case 'final_ready':
        return <CheckCircle className="w-4 h-4" />;
      case 'processing':
      case 'script_review':
        return <RefreshCw className="w-4 h-4 animate-spin" />;
      case 'cancelled':
        return <AlertCircle className="w-4 h-4" />;
      case 'preview_ready':
        return <Eye className="w-4 h-4" />;
      case 'submitted':
        return <Timer className="w-4 h-4" />;
      default: // draft
        return <FileVideo className="w-4 h-4" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'draft': return 'Draft';
      case 'submitted': return 'Submitted';
      case 'script_review': return 'Under Review';
      case 'processing': return 'Processing';
      case 'preview_ready': return 'Preview Ready';
      case 'final_ready': return 'Final Ready';
      case 'delivered': return 'Delivered';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const getEstimatedProcessingTime = (status: string) => {
    switch (status) {
      case 'submitted': return '2-4 hours';
      case 'script_review': return '1-2 hours';
      case 'processing': return '3-6 hours';
      default: return null;
    }
  };

  const shareVideo = (videoUrl: string, title: string) => {
    if (navigator.share) {
      navigator.share({
        title: `Wedding Video: ${title}`,
        text: 'Check out my AI-generated wedding video!',
        url: videoUrl,
      }).catch(() => {
        // Fallback to copying to clipboard
        copyToClipboard(videoUrl);
      });
    } else {
      copyToClipboard(videoUrl);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success('Video link copied to clipboard!');
    }).catch(() => {
      toast.error('Failed to copy link');
    });
  };

  const toggleStatusTracker = (requestId: number) => {
    setTrackedRequests(prev => {
      const newSet = new Set(prev);
      if (newSet.has(requestId)) {
        newSet.delete(requestId);
      } else {
        newSet.add(requestId);
      }
      return newSet;
    });
  };

  const getStatusFromTracker = (requestId: number) => {
    return statuses[requestId];
  };

  const filteredRequests = shootRequests.filter(request => {
    const matchesStatus = filterStatus === 'all' || request.status === filterStatus;
    const searchText = `${request.title} ${request.event_details?.bride_name} ${request.event_details?.groom_name}`.toLowerCase();
    const matchesSearch = searchText.includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const RequestCard = ({ request }: { request: ShootRequestResponse }) => {
    const canSubmit = request.status === 'draft';
    const canDelete = request.status === 'draft' || request.status === 'cancelled';
    const hasPreview = request.preview_video_url;
    const hasFinalVideo = request.final_video_url;

    return (
      <div className="bg-white/60 backdrop-blur-sm rounded-lg border border-white/30 p-6 hover:shadow-lg hover:scale-105 transition-all duration-300 group">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {request.title}
            </h3>
            <p className="text-sm text-gray-600">
              {request.event_details?.event_date && (
                <>
                  <Calendar className="w-4 h-4 inline mr-1" />
                  {new Date(request.event_details.event_date).toLocaleDateString()}
                </>
              )}
            </p>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium border flex items-center gap-1 ${getStatusColor(request.status)}`}>
            {getStatusIcon(request.status)}
            {getStatusLabel(request.status)}
          </div>
        </div>

        {/* Processing Time Estimate */}
        {getEstimatedProcessingTime(request.status) && (
          <div className="mb-4 p-2 bg-blue-50/60 backdrop-blur-sm rounded-lg flex items-center gap-2 border border-blue-200/60">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-blue-700">
              Estimated time: {getEstimatedProcessingTime(request.status)}
            </span>
          </div>
        )}

        {/* Event Details */}
        {request.event_details && (
          <div className="bg-gray-50/60 backdrop-blur-sm rounded p-3 mb-4 border border-gray-200/60">
            <div className="grid grid-cols-2 gap-2 text-sm">
              {request.event_details.bride_name && request.event_details.groom_name && (
                <div>
                  <span className="text-gray-600">Couple:</span>
                  <span className="ml-1 font-medium">
                    {request.event_details.bride_name} & {request.event_details.groom_name}
                  </span>
                </div>
              )}
              {request.event_details.venue && (
                <div>
                  <span className="text-gray-600">Venue:</span>
                  <span className="ml-1 font-medium">{request.event_details.venue}</span>
                </div>
              )}
              {request.event_details.event_type && (
                <div>
                  <span className="text-gray-600">Type:</span>
                  <span className="ml-1 font-medium capitalize">{request.event_details.event_type}</span>
                </div>
              )}
              {request.event_details.style_preference && (
                <div>
                  <span className="text-gray-600">Style:</span>
                  <span className="ml-1 font-medium capitalize">{request.event_details.style_preference}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Assets */}
        {request.selected_assets && request.selected_assets.length > 0 && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">Selected Assets:</p>
            <div className="flex flex-wrap gap-2">
              {request.selected_assets.slice(0, 3).map((asset) => (
                <span key={asset.id} className="px-2 py-1 bg-blue-100/60 backdrop-blur-sm text-blue-800 text-xs rounded-full border border-blue-200/60">
                  {asset.name}
                </span>
              ))}
              {request.selected_assets.length > 3 && (
                <span className="px-2 py-1 bg-gray-100/60 backdrop-blur-sm text-gray-600 text-xs rounded-full border border-gray-200/60">
                  +{request.selected_assets.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Videos */}
        {(hasPreview || hasFinalVideo) && (
          <div className="border-t border-white/30 pt-4 mb-4">
            <p className="text-sm font-medium text-gray-900 mb-2">Generated Videos:</p>
            <div className="space-y-2">
              {hasPreview && (
                <div className="flex items-center justify-between p-2 bg-purple-50/60 backdrop-blur-sm rounded border border-purple-200/60">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-medium">Preview Video</span>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={request.preview_video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-purple-600 hover:text-purple-700 text-sm hover:bg-purple-100/60 px-2 py-1 rounded transition-all"
                    >
                      <Play className="w-4 h-4" />
                      Watch
                    </a>
                    <button
                      onClick={() => shareVideo(request.preview_video_url!, request.title)}
                      className="flex items-center gap-1 text-purple-600 hover:text-purple-700 text-sm hover:bg-purple-100/60 px-2 py-1 rounded transition-all"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Share
                    </button>
                  </div>
                </div>
              )}
              {hasFinalVideo && (
                <div className="flex items-center justify-between p-2 bg-green-50/60 backdrop-blur-sm rounded border border-green-200/60">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium">Final Video</span>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={request.final_video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-green-600 hover:text-green-700 text-sm hover:bg-green-100/60 px-2 py-1 rounded transition-all"
                    >
                      <Play className="w-4 h-4" />
                      Watch
                    </a>
                    <a
                      href={request.final_video_url}
                      download
                      className="flex items-center gap-1 text-green-600 hover:text-green-700 text-sm hover:bg-green-100/60 px-2 py-1 rounded transition-all"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </a>
                    <button
                      onClick={() => shareVideo(request.final_video_url!, request.title)}
                      className="flex items-center gap-1 text-green-600 hover:text-green-700 text-sm hover:bg-green-100/60 px-2 py-1 rounded transition-all"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Share
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between items-center pt-4 border-t border-white/30">
          <div className="flex items-center gap-2">
            <div className="text-xs text-gray-500">
              Created: {new Date(request.created_at).toLocaleDateString()}
            </div>
            {/* Real-time status indicator */}
            {isConnected && getStatusFromTracker(request.id) && (
              <div className="flex items-center gap-1 px-2 py-1 bg-green-50/60 backdrop-blur-sm rounded-full border border-green-200/60">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-700">Live</span>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedRequest(request)}
              className="px-3 py-1 bg-gray-100/60 backdrop-blur-sm text-gray-600 text-sm rounded hover:bg-gray-200/60 hover:scale-105 transition-all duration-300 border border-gray-200/60"
            >
              View Details
            </button>
            <button
              onClick={() => toggleStatusTracker(request.id)}
              className={`px-3 py-1 text-sm rounded transition-all duration-300 flex items-center gap-1 hover:scale-105 ${
                trackedRequests.has(request.id)
                  ? 'bg-blue-100/60 backdrop-blur-sm text-blue-600 hover:bg-blue-200/60 border border-blue-200/60'
                  : 'bg-gray-100/60 backdrop-blur-sm text-gray-600 hover:bg-gray-200/60 border border-gray-200/60'
              }`}
              title={trackedRequests.has(request.id) ? 'Hide Status Tracker' : 'Show Real-time Status'}
            >
              <Activity className="w-4 h-4" />
              {trackedRequests.has(request.id) ? 'Hide Tracker' : 'Track Status'}
            </button>
            {canSubmit && (
              <button
                onClick={() => submitForProcessing(request.id)}
                className="px-3 py-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm rounded hover:from-blue-600 hover:to-blue-700 hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg"
              >
                Submit for Processing
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => deleteShootRequest(request.id)}
                className="px-3 py-1 bg-red-100/60 backdrop-blur-sm text-red-600 text-sm rounded hover:bg-red-200/60 hover:scale-105 transition-all duration-300 border border-red-200/60"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Your Video Requests</h2>
          <p className="text-gray-600">Track your wedding video generation requests</p>
        </div>
        <button
          onClick={() => setShowWizard(true)}
          className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-2 rounded-lg hover:from-pink-600 hover:to-rose-600 transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
        >
          <Plus className="w-5 h-5" />
          New Video Request
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search requests..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-pink-500 focus:border-pink-500 bg-white"
            />
          </div>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-pink-500 focus:border-pink-500 bg-white appearance-none"
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="submitted">Submitted</option>
          <option value="script_review">Under Review</option>
          <option value="processing">Processing</option>
          <option value="preview_ready">Preview Ready</option>
          <option value="final_ready">Final Ready</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Requests Grid */}
      {filteredRequests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRequests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white/40 backdrop-blur-sm rounded-lg border border-white/30">
          <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            {shootRequests.length === 0 ? 'No video requests yet' : 'No requests match your filters'}
          </h3>
          <p className="text-gray-600 mb-6">
            {shootRequests.length === 0 
              ? 'Create your first video request to get started with AI video generation'
              : 'Try adjusting your search or filter criteria'
            }
          </p>
          {shootRequests.length === 0 && (
            <button
              onClick={() => setShowWizard(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30"
            >
              <Sparkles className="w-5 h-5" />
              Create Your First Video
            </button>
          )}
        </div>
      )}

      {/* Detailed View Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white/90 backdrop-blur-sm border border-white/20 rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {selectedRequest.title}
                  </h3>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(selectedRequest.status)}`}>
                    {getStatusIcon(selectedRequest.status)}
                    {getStatusLabel(selectedRequest.status)}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              {/* Processing Time */}
              {getEstimatedProcessingTime(selectedRequest.status) && (
                <div className="mb-6 p-3 bg-blue-50 rounded-lg flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">Processing Status</p>
                    <p className="text-sm text-blue-700">
                      Estimated completion time: {getEstimatedProcessingTime(selectedRequest.status)}
                    </p>
                  </div>
                </div>
              )}

              {/* Event Details */}
              {selectedRequest.event_details && (
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Event Details</h4>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    {selectedRequest.event_details.bride_name && selectedRequest.event_details.groom_name && (
                      <div>
                        <span className="text-gray-600 font-medium">Couple:</span>
                        <span className="ml-2">
                          {selectedRequest.event_details.bride_name} & {selectedRequest.event_details.groom_name}
                        </span>
                      </div>
                    )}
                    {selectedRequest.event_details.event_date && (
                      <div>
                        <span className="text-gray-600 font-medium">Event Date:</span>
                        <span className="ml-2">
                          {new Date(selectedRequest.event_details.event_date).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    {selectedRequest.event_details.venue && (
                      <div>
                        <span className="text-gray-600 font-medium">Venue:</span>
                        <span className="ml-2">{selectedRequest.event_details.venue}</span>
                      </div>
                    )}
                    {selectedRequest.event_details.event_type && (
                      <div>
                        <span className="text-gray-600 font-medium">Event Type:</span>
                        <span className="ml-2 capitalize">{selectedRequest.event_details.event_type}</span>
                      </div>
                    )}
                    {selectedRequest.event_details.style_preference && (
                      <div>
                        <span className="text-gray-600 font-medium">Style Preference:</span>
                        <span className="ml-2 capitalize">{selectedRequest.event_details.style_preference}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Selected Assets */}
              {selectedRequest.selected_assets && selectedRequest.selected_assets.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Selected Assets</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedRequest.selected_assets.map((asset) => (
                      <div key={asset.id} className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                        <span className="text-sm font-medium text-blue-900">{asset.name}</span>
                        <span className="text-xs text-blue-600 capitalize">{asset.type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Videos */}
              {(selectedRequest.preview_video_url || selectedRequest.final_video_url) && (
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Generated Videos</h4>
                  <div className="space-y-3">
                    {selectedRequest.preview_video_url && (
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Eye className="w-5 h-5 text-purple-600" />
                            <span className="font-medium text-purple-900">Preview Video</span>
                          </div>
                          <div className="flex gap-2">
                            <a
                              href={selectedRequest.preview_video_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1 bg-purple-600 text-white text-sm rounded hover:bg-purple-700"
                            >
                              Watch
                            </a>
                            <button
                              onClick={() => shareVideo(selectedRequest.preview_video_url!, selectedRequest.title)}
                              className="px-3 py-1 bg-purple-100 text-purple-600 text-sm rounded hover:bg-purple-200"
                            >
                              Share
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    {selectedRequest.final_video_url && (
                      <div className="p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Video className="w-5 h-5 text-green-600" />
                            <span className="font-medium text-green-900">Final Video</span>
                          </div>
                          <div className="flex gap-2">
                            <a
                              href={selectedRequest.final_video_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                            >
                              Watch
                            </a>
                            <a
                              href={selectedRequest.final_video_url}
                              download
                              className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                            >
                              Download
                            </a>
                            <button
                              onClick={() => shareVideo(selectedRequest.final_video_url!, selectedRequest.title)}
                              className="px-3 py-1 bg-green-100 text-green-600 text-sm rounded hover:bg-green-200"
                            >
                              Share
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Timeline</h4>
                <div className="text-sm text-gray-600">
                  <p>Created: {new Date(selectedRequest.created_at).toLocaleString()}</p>
                  {selectedRequest.updated_at !== selectedRequest.created_at && (
                    <p>Last Updated: {new Date(selectedRequest.updated_at).toLocaleString()}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Video Generation Wizard Modal */}
      {showWizard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <VideoGenerationWizard
              onComplete={handleVideoGenerated}
              onCancel={() => setShowWizard(false)}
            />
          </div>
        </div>
      )}

      {/* Real-time Status Trackers */}
      {Array.from(trackedRequests).map((requestId, index) => (
        <div
          key={requestId}
          className="fixed bottom-4 right-4 z-40"
          style={{
            transform: `translateY(-${index * 120}px)`
          }}
        >
          <VideoStatusTracker
            shootRequestId={requestId}
            onClose={() => toggleStatusTracker(requestId)}
            showMinimized={true}
          />
        </div>
      ))}
    </div>
  );
};
