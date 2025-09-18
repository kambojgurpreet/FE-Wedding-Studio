import React, { useEffect, useState } from 'react';
import {
  CheckCircle,
  Clock,
  RefreshCw,
  AlertCircle,
  Eye,
  Play,
  Download,
  Share2,
  Wifi,
  WifiOff,
  X,
  Maximize2
} from 'lucide-react';
import { useVideoStatus } from '../hooks/useVideoStatus';

interface VideoStatusTrackerProps {
  shootRequestId: number;
  onClose?: () => void;
  showMinimized?: boolean;
  className?: string;
}

export const VideoStatusTracker: React.FC<VideoStatusTrackerProps> = ({
  shootRequestId,
  onClose,
  showMinimized = false,
  className = ''
}) => {
  const { statuses, isConnected, connectionError, subscribeToRequest, unsubscribeFromRequest, reconnect } = useVideoStatus();
  const [isMinimized, setIsMinimized] = useState(showMinimized);
  const [showTimeline, setShowTimeline] = useState(false);
  
  const status = statuses[shootRequestId];

  useEffect(() => {
    // Subscribe to this request when component mounts
    subscribeToRequest(shootRequestId);
    
    return () => {
      // Unsubscribe when component unmounts
      unsubscribeFromRequest(shootRequestId);
    };
  }, [shootRequestId, subscribeToRequest, unsubscribeFromRequest]);

  const getStatusIcon = (statusName: string) => {
    switch (statusName) {
      case 'delivered':
      case 'final_ready':
        return <CheckCircle className="w-5 h-5 text-white" />;
      case 'processing':
      case 'script_review':
        return <RefreshCw className="w-5 h-5 text-white animate-spin" />;
      case 'preview_ready':
        return <Eye className="w-5 h-5 text-white" />;
      case 'error':
      case 'cancelled':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (statusName: string) => {
    switch (statusName) {
      case 'delivered':
      case 'final_ready':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'processing':
      case 'script_review':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'preview_ready':
        return 'bg-purple-50 border-purple-200 text-purple-800';
      case 'error':
      case 'cancelled':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'submitted':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getProgressBarColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-green-500';
    if (percentage >= 75) return 'bg-purple-500';
    if (percentage >= 50) return 'bg-blue-500';
    if (percentage >= 25) return 'bg-yellow-500';
    return 'bg-gray-400';
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return time.toLocaleDateString();
  };

  const timeline = [
    { step: 'Draft Created', status: 'draft', percentage: 0 },
    { step: 'Request Submitted', status: 'submitted', percentage: 10 },
    { step: 'Script Under Review', status: 'script_review', percentage: 25 },
    { step: 'Video Processing', status: 'processing', percentage: 50 },
    { step: 'Preview Generated', status: 'preview_ready', percentage: 75 },
    { step: 'Final Video Ready', status: 'final_ready', percentage: 90 },
    { step: 'Video Delivered', status: 'delivered', percentage: 100 }
  ];

  if (isMinimized) {
    return (
      <div className={`fixed bottom-4 right-4 bg-white rounded-lg shadow-lg border p-3 min-w-[280px] z-50 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {!isConnected && <WifiOff className="w-4 h-4 text-red-500" />}
            <span className="text-sm font-medium">Request #{shootRequestId}</span>
            {status && (
              <div className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${getStatusColor(status.status)}`}>
                {getStatusIcon(status.status)}
                {status.current_step}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsMinimized(false)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
        
        {status && (
          <div className="mt-2">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>{status.progress_percentage}% Complete</span>
              <span>{formatTimeAgo(status.last_updated)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${getProgressBarColor(status.progress_percentage)}`}
                style={{ width: `${Math.max(status.progress_percentage, 2)}%` }}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-lg border max-w-md w-full ${className}`}>
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">Video Status</h3>
            <span className="text-sm text-gray-600">#{shootRequestId}</span>
          </div>
          <div className="flex items-center gap-2">
            {isConnected ? (
              <div title="Connected">
                <Wifi className="w-4 h-4 text-green-500" />
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <div title="Disconnected">
                  <WifiOff className="w-4 h-4 text-red-500" />
                </div>
                <button
                  onClick={reconnect}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  Reconnect
                </button>
              </div>
            )}
            <button
              onClick={() => setIsMinimized(true)}
              className="p-1 hover:bg-gray-100 rounded"
              title="Minimize"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="p-1 hover:bg-gray-100 rounded"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
        
        {connectionError && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            {connectionError}
          </div>
        )}
      </div>

      {/* Status Content */}
      <div className="p-4">
        {!status ? (
          <div className="text-center py-8">
            <RefreshCw className="w-8 h-8 animate-spin text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600">Loading status...</p>
          </div>
        ) : (
          <>
            {/* Current Status */}
            <div className={`p-3 rounded-lg border mb-4 ${getStatusColor(status.status)}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getStatusIcon(status.status)}
                  <span className="font-medium">{status.current_step}</span>
                </div>
                <span className="text-sm">{formatTimeAgo(status.last_updated)}</span>
              </div>
              
              {/* Progress Bar */}
              <div className="mb-2">
                <div className="flex justify-between text-sm mb-1">
                  <span>Progress</span>
                  <span>{status.progress_percentage}%</span>
                </div>
                <div className="w-full bg-white/50 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${getProgressBarColor(status.progress_percentage)}`}
                    style={{ width: `${Math.max(status.progress_percentage, 2)}%` }}
                  />
                </div>
              </div>
              
              {/* Error Message */}
              {status.error_message && (
                <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded text-sm text-red-800">
                  <strong>Error:</strong> {status.error_message}
                </div>
              )}
            </div>

            {/* Timeline Toggle */}
            <button
              onClick={() => setShowTimeline(!showTimeline)}
              className="w-full text-left p-2 hover:bg-gray-50 rounded text-sm font-medium text-gray-700 border-b"
            >
              <div className="flex items-center justify-between">
                <span>View Processing Timeline</span>
                <span className={`transform transition-transform ${showTimeline ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </div>
            </button>

            {/* Timeline */}
            {showTimeline && (
              <div className="mt-4 space-y-3">
                {timeline.map((step, index) => {
                  const isCompleted = status.progress_percentage >= step.percentage;
                  const isCurrent = status.status === step.status;
                  
                  return (
                    <div key={step.status} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        isCompleted || isCurrent
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}>
                        {isCompleted ? '✓' : index + 1}
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${
                          isCurrent ? 'text-blue-600' : isCompleted ? 'text-gray-900' : 'text-gray-500'
                        }`}>
                          {step.step}
                        </p>
                      </div>
                      {isCurrent && (
                        <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Action Buttons */}
            {(status.status === 'preview_ready' || status.status === 'final_ready' || status.status === 'delivered') && (
              <div className="mt-4 pt-4 border-t space-y-2">
                <h4 className="text-sm font-medium text-gray-700">Actions</h4>
                <div className="flex gap-2">
                  <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors">
                    <Play className="w-4 h-4" />
                    Watch
                  </button>
                  {status.status !== 'preview_ready' && (
                    <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors">
                      <Download className="w-4 h-4" />
                      Download
                    </button>
                  )}
                  <button className="px-3 py-2 bg-gray-100 text-gray-700 text-sm rounded hover:bg-gray-200 transition-colors">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default VideoStatusTracker;
