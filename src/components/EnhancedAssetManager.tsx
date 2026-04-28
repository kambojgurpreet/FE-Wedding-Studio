import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getFullImageUrl } from '../utils/imageUtils';
import { 
  Upload, 
  Image, 
  Video, 
  Trash2, 
  Download, 
  Eye, 
  Search,
  Grid,
  List,
  FileText,
  Cloud,
  Play,
  RotateCcw,
  CheckCircle,
  X,
  AlertCircle,
  FileVideo,
  MoreHorizontal,
  Share2,
  Film,
  Clock,
  HardDrive,
  Wifi,
  WifiOff,
  CloudUpload,
  RefreshCw,
  Zap,
  Folder,
  Pause,
  Wand2
} from 'lucide-react';
import { FileUpload } from './FileUpload';
import { toast } from 'react-hot-toast';
import { videoService, type Video as VideoType } from '../services';
import { authService } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';
import VideoPlayerModal from './VideoPlayerModal';
import { VideoStatusTracker } from './VideoStatusTracker';
import { useVideoStatus } from '../hooks/useVideoStatus';
import CharacterGenerationTab from './CharacterGenerationTab';

interface Asset {
  id: number;
  filename: string;
  title: string;
  description?: string;
  asset_type: string;
  file_url: string;
  file_size: number;
  content_type: string;
  created_at: string;
  upload_status: string;
}

interface AssetManagerProps {
  userId?: number;
}

// Video upload interfaces
interface VideoFile {
  id: string;
  name: string;
  size: number;
  file: File;
  status: 'pending' | 'uploading' | 'processing' | 'completed' | 'failed' | 'cancelled';
  uploadProgress: number;
  metadata: {
    width?: number;
    height?: number;
    duration?: number;
    format: string;
  };
  thumbnail?: string;
  error?: string;
  uploadedAt?: Date;
  url?: string;
  processingSteps?: Array<{
    step: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    progress: number;
  }>;
}

interface UploadSettings {
  quality: 'auto' | 'high' | 'medium' | 'low';
  enableCompression: boolean;
  generateThumbnails: boolean;
  maxFileSize: number;
  allowedFormats: string[];
  enableChunkedUpload: boolean;
  autoRetry: boolean;
  maxRetries: number;
}

interface VideoData {
  id: string;
  file: File;
  status: 'queued' | 'uploading' | 'processing' | 'completed' | 'error' | 'paused' | 'cancelled' | 'pending' | 'failed';
  progress?: number;
  error?: string;
  thumbnail?: string;
  duration?: number;
  resolution?: string;
  estimatedTimeRemaining?: string;
  size: number;
  uploadProgress: number;
}

interface LibraryVideo {
  id: string;
  title: string;
  filename: string;
  size: number;
  duration?: number;
  resolution?: string;
  thumbnail?: string | null;
  url: string;
  createdAt: string;
  status: 'completed' | 'processing' | 'failed';
}

export const EnhancedAssetManager: React.FC<AssetManagerProps> = ({ userId }) => {
  const { logout } = useAuth();
  
  // WebSocket status for real-time updates
  const { statuses, isConnected, connectionError, subscribeToRequest, unsubscribeFromRequest, reconnect } = useVideoStatus();
  
  // Existing asset state
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssets, setSelectedAssets] = useState<Set<number>>(new Set());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  
  // Video upload state
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [uploadSettings, setUploadSettings] = useState<UploadSettings>({
    quality: 'auto',
    enableCompression: true,
    generateThumbnails: true,
    maxFileSize: 500, // 500MB
    allowedFormats: ['mp4', 'mov', 'avi', 'mkv', 'wmv', 'flv', 'webm'],
    enableChunkedUpload: true,
    autoRetry: true,
    maxRetries: 3
  });
  const [selectedTab, setSelectedTab] = useState<'character' | 'assets' | 'upload' | 'processing' | 'library'>('character');
  const [showSettings, setShowSettings] = useState(false);
  const [globalProgress, setGlobalProgress] = useState({ uploaded: 0, total: 0 });
  const [libraryVideos, setLibraryVideos] = useState<LibraryVideo[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadQueueRef = useRef<VideoData[]>([]);
  const startUploadRef = useRef<((video: VideoFile) => Promise<void>) | null>(null);
  
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

  // Utility functions
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-GB');
  };

  // Video upload effects
  useEffect(() => {
    const uploadingVideos = videos.filter(v => v.status === 'uploading' || v.status === 'processing');
    const totalSize = uploadingVideos.reduce((sum, v) => sum + v.size, 0);
    const uploadedSize = uploadingVideos.reduce((sum, v) => sum + (v.size * v.uploadProgress / 100), 0);
    setGlobalProgress({ uploaded: uploadedSize, total: totalSize });
  }, [videos]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadLibraryVideos = useCallback(async () => {
    try {
      setLoadingLibrary(true);
      const response = await videoService.getVideoLibrary(0, 50);
      // Transform API response to match LibraryVideo interface
      const transformedVideos: LibraryVideo[] = response.videos.map((video: any) => ({
        id: video.id.toString(),
        title: video.title,
        filename: video.filename || video.title,
        size: video.file_size || 0,
        duration: video.duration,
        resolution: video.resolution,
        thumbnail: video.thumbnail_url,
        url: getFullImageUrl(video.video_url) || '',
        createdAt: video.created_at,
        status: video.status === 'ready' ? 'completed' : video.status
      }));
      
      setLibraryVideos(transformedVideos);
    } catch (error: any) {
      console.error('Failed to load library videos:', error);
      toast.error('Failed to load your video library');
    } finally {
      setLoadingLibrary(false);
    }
  }, []);

  useEffect(() => {
    loadLibraryVideos();
  }, [loadLibraryVideos]);

  useEffect(() => {
    if (selectedTab === 'library') {
      loadLibraryVideos();
    }
  }, [selectedTab, loadLibraryVideos]);

  // Asset loading
  const loadAssets = useCallback(async () => {
    try {
      const token = localStorage.getItem('wedding_studio_token');
      const url = new URL(`${API_BASE_URL}/assets/my-assets`);
      
      if (filterType !== 'all') {
        url.searchParams.append('asset_type', filterType);
      }

      const response = await fetch(url.toString(), {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAssets(data);
      }
    } catch (error) {
      console.error('Failed to load assets:', error);
    } finally {
      setLoading(false);
    }
  }, [filterType, API_BASE_URL]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  // Asset management functions
  const handleUploadComplete = (uploadedAssets: any[]) => {
    setShowUpload(false);
    loadAssets();
  };

  const deleteAsset = async (assetId: number) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Asset',
      message: 'Are you sure you want to delete this asset? This action cannot be undone.',
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('wedding_studio_token');
          const response = await fetch(`${API_BASE_URL}/assets/${assetId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (response.ok) {
            setAssets(prev => prev.filter(asset => asset.id !== assetId));
            toast.success('Asset deleted successfully');
          } else {
            throw new Error('Failed to delete asset');
          }
        } catch (error) {
          console.error('Error deleting asset:', error);
          toast.error('Failed to delete asset');
        } finally {
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  // Video upload validation and file handling
  const validateFile = useCallback((file: File): { valid: boolean; error?: string } => {
    // Check file type
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!fileExtension || !uploadSettings.allowedFormats.includes(fileExtension)) {
      return {
        valid: false,
        error: `Unsupported format. Allowed: ${uploadSettings.allowedFormats.join(', ')}`
      };
    }

    // Check file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > uploadSettings.maxFileSize) {
      return {
        valid: false,
        error: `File size exceeds ${uploadSettings.maxFileSize}MB limit`
      };
    }

    return { valid: true };
  }, [uploadSettings.allowedFormats, uploadSettings.maxFileSize]);

  const extractVideoMetadata = (file: File): Promise<VideoFile['metadata']> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      const url = URL.createObjectURL(file);
      
      video.onloadedmetadata = () => {
        const metadata = {
          width: video.videoWidth,
          height: video.videoHeight,
          duration: video.duration,
          format: file.name.split('.').pop()?.toLowerCase() || 'unknown'
        };
        
        URL.revokeObjectURL(url);
        resolve(metadata);
      };
      
      video.onerror = () => {
        URL.revokeObjectURL(url);
        resolve({
          format: file.name.split('.').pop()?.toLowerCase() || 'unknown'
        });
      };
      
      video.src = url;
    });
  };

  const generateThumbnail = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const url = URL.createObjectURL(file);
      
      video.onloadeddata = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        video.currentTime = 1; // Seek to 1 second
      };
      
      video.onseeked = () => {
        if (ctx) {
          ctx.drawImage(video, 0, 0);
          const thumbnail = canvas.toDataURL('image/jpeg', 0.8);
          URL.revokeObjectURL(url);
          resolve(thumbnail);
        }
      };
      
      video.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to generate thumbnail'));
      };
      
      video.src = url;
    });
  };

  const createVideoFile = useCallback(async (file: File): Promise<VideoData> => {
    const metadata = await extractVideoMetadata(file);
    let thumbnail: string | undefined;
    
    if (uploadSettings.generateThumbnails) {
      try {
        thumbnail = await generateThumbnail(file);
      } catch (error) {
        console.warn('Failed to generate thumbnail:', error);
      }
    }

    return {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      file,
      size: file.size,
      thumbnail,
      uploadProgress: 0,
      status: 'pending',
      progress: 0,
      duration: metadata.duration,
      resolution: metadata.width && metadata.height ? `${metadata.width}x${metadata.height}` : undefined
    };
  }, [uploadSettings.generateThumbnails]);

  // Token management utility
  const checkAndRefreshToken = useCallback(async (): Promise<string | null> => {
    const token = localStorage.getItem('wedding_studio_token');
    if (!token) {
      toast.error('Authentication required. Please log in.');
      logout();
      return null;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      const timeToExpiry = payload.exp - currentTime;

      if (timeToExpiry < 300) {
        try {
          const response = await authService.refreshToken();
          const newToken = response.access_token;
          
          localStorage.setItem('wedding_studio_token', newToken);
          authService.setToken(newToken);
          
          return newToken;
        } catch (error) {
          console.error('Failed to refresh token:', error);
          toast.error('Session expired. Please log in again.');
          logout();
          return null;
        }
      }

      return token;
    } catch (error) {
      console.error('Invalid token format:', error);
      toast.error('Invalid session. Please log in again.');
      logout();
      return null;
    }
  }, [logout]);

  // Video upload handlers
  const handleFileSelect = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const validFiles: File[] = [];
    
    for (const file of fileArray) {
      const validation = validateFile(file);
      if (validation.valid) {
        validFiles.push(file);
      } else {
        toast.error(`${file.name}: ${validation.error}`);
      }
    }

    if (validFiles.length === 0) return;

    const videoFiles = await Promise.all(
      validFiles.map(file => createVideoFile(file))
    );

    setVideos(prev => [...prev, ...videoFiles]);
    
    // Start uploads immediately if online
    if (isOnline) {
      videoFiles.forEach(video => {
        setTimeout(() => {
          // Start upload here - simplified version
          toast.success(`Started uploading ${video.file.name}`);
        }, 0);
      });
    } else {
      uploadQueueRef.current.push(...videoFiles);
      toast.error('No internet connection. Videos will upload when connection is restored.');
    }

    toast.success(`Added ${validFiles.length} video${validFiles.length > 1 ? 's' : ''} to upload queue`);
  }, [isOnline, createVideoFile, validateFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('video/')
    );
    
    if (files.length > 0) {
      handleFileSelect(files);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  }, []);

  const removeVideo = (videoId: string) => {
    setVideos(prev => prev.filter(v => v.id !== videoId));
    uploadQueueRef.current = uploadQueueRef.current.filter(v => v.id !== videoId);
  };

  const cancelUpload = (videoId: string) => {
    setVideos(prev => prev.map(v => 
      v.id === videoId 
        ? { ...v, status: 'cancelled' as const }
        : v
    ));
    
    // Remove from queue if pending
    uploadQueueRef.current = uploadQueueRef.current.filter(v => v.id !== videoId);
    
    toast.success('Upload cancelled');
  };

  const retryUpload = (videoId: string) => {
    const video = videos.find(v => v.id === videoId);
    if (video && (video.status === 'failed' || video.status === 'cancelled')) {
      setVideos(prev => prev.map(v => 
        v.id === videoId 
          ? { ...v, status: 'pending', uploadProgress: 0, error: undefined }
          : v
      ));
      
      if (isOnline) {
        toast.success('Retrying upload...');
      } else {
        uploadQueueRef.current.push(video);
      }
    }
  };

  // Video Card Components
  const VideoUploadCard: React.FC<{ video: VideoData; onCancel: () => void; onRetry: () => void; onRemove: () => void }> = ({ 
    video, onCancel, onRetry, onRemove 
  }) => {
    const getStatusIcon = () => {
      switch (video.status) {
        case 'uploading': return <Upload className="w-5 h-5 text-blue-500" />;
        case 'processing': return <Zap className="w-5 h-5 text-yellow-500 animate-pulse" />;
        case 'completed': return <CheckCircle className="w-5 h-5 text-green-500" />;
        case 'error': return <AlertCircle className="w-5 h-5 text-red-500" />;
        case 'paused': return <Pause className="w-5 h-5 text-gray-500" />;
        default: return <Clock className="w-5 h-5 text-gray-500" />;
      }
    };

    const getStatusColor = () => {
      switch (video.status) {
        case 'uploading': return 'text-blue-600';
        case 'processing': return 'text-yellow-600';
        case 'completed': return 'text-green-600';
        case 'error': return 'text-red-600';
        case 'paused': return 'text-gray-600';
        default: return 'text-gray-600';
      }
    };

    return (
      <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-white/30 shadow-sm">
        <div className="flex items-start gap-4">
          {video.thumbnail ? (
            <img src={video.thumbnail} alt={video.file.name} className="w-16 h-16 object-cover rounded-lg" />
          ) : (
            <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
              <Film className="w-8 h-8 text-gray-400" />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900 truncate">{video.file.name}</h4>
              <div className="flex items-center gap-2">
                {getStatusIcon()}
                <span className={`text-sm font-medium ${getStatusColor()}`}>
                  {video.status.charAt(0).toUpperCase() + video.status.slice(1)}
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
              <span>{formatFileSize(video.file.size)}</span>
              {video.duration && <span>{video.duration}s</span>}
              {video.resolution && <span>{video.resolution}</span>}
            </div>

            {/* Progress Bar */}
            {(video.status === 'uploading' || video.status === 'processing') && (
              <div className="mb-3">
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>{video.status === 'uploading' ? 'Uploading' : 'Processing'}...</span>
                  <span>{Math.round(video.progress || 0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      video.status === 'uploading' ? 'bg-blue-500' : 'bg-yellow-500'
                    }`}
                    style={{ width: `${video.progress || 0}%` }}
                  />
                </div>
                {video.estimatedTimeRemaining && (
                  <div className="text-xs text-gray-500 mt-1">
                    {video.estimatedTimeRemaining} remaining
                  </div>
                )}
              </div>
            )}

            {/* Error Message */}
            {video.status === 'error' && video.error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
                <p className="text-sm text-red-800">{video.error}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              {video.status === 'uploading' && (
                <button
                  onClick={onCancel}
                  className="flex items-center gap-1 px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded transition-colors"
                >
                  <X className="w-3 h-3" />
                  Cancel
                </button>
              )}
              {video.status === 'error' && (
                <button
                  onClick={onRetry}
                  className="flex items-center gap-1 px-3 py-1 text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 rounded transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Retry
                </button>
              )}
              <button
                onClick={onRemove}
                className="flex items-center gap-1 px-3 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-700 rounded transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                Remove
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ProcessingVideoCard: React.FC<{ video: VideoData }> = ({ video }) => {
    const getProcessingStage = () => {
      if (video.progress! < 25) return 'Validation';
      if (video.progress! < 50) return 'Encoding';
      if (video.progress! < 75) return 'Thumbnail Generation';
      return 'Optimization';
    };

    return (
      <div className="bg-white/60 backdrop-blur-sm rounded-lg p-6 border border-white/30 shadow-sm">
        <div className="flex items-center gap-4 mb-4">
          {video.thumbnail ? (
            <img src={video.thumbnail} alt={video.file.name} className="w-20 h-20 object-cover rounded-lg" />
          ) : (
            <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
              <Film className="w-10 h-10 text-gray-400" />
            </div>
          )}
          
          <div className="flex-1">
            <h3 className="font-medium text-gray-900 mb-1">{video.file.name}</h3>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>{formatFileSize(video.file.size)}</span>
              {video.duration && <span>{video.duration}s</span>}
              {video.resolution && <span>{video.resolution}</span>}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              {video.status === 'uploading' ? 'Uploading' : getProcessingStage()}
            </span>
            <span className="text-sm text-gray-600">{Math.round(video.progress || 0)}%</span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all duration-300"
              style={{ width: `${video.progress || 0}%` }}
            />
          </div>
          
          {video.estimatedTimeRemaining && (
            <div className="text-xs text-gray-500">
              Estimated time remaining: {video.estimatedTimeRemaining}
            </div>
          )}
        </div>
      </div>
    );
  };

  const LibraryVideoCard: React.FC<{ 
    video: LibraryVideo; 
    onDelete: (id: string) => void; 
    onView: (video: LibraryVideo) => void;
  }> = ({ video, onDelete, onView }) => {
    return (
      <div className="bg-white/60 backdrop-blur-sm rounded-lg overflow-hidden border border-white/30 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
        <div className="relative group cursor-pointer" onClick={() => onView(video)}>
          {video.thumbnail ? (
            <img 
              src={video.thumbnail} 
              alt={video.title} 
              className="w-full h-48 object-cover"
            />
          ) : (
            <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
              <Film className="w-16 h-16 text-gray-400" />
            </div>
          )}
          
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
            <Play className="w-12 h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
          
          {video.duration && (
            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
              {video.duration}s
            </div>
          )}
        </div>
        
        <div className="p-4">
          <h3 className="font-medium text-gray-900 mb-2 truncate">{video.title}</h3>
          
          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
            <span>{formatFileSize(video.size)}</span>
            {video.resolution && <span>{video.resolution}</span>}
          </div>
          
          <div className="text-xs text-gray-500 mb-3">
            Uploaded: {new Date(video.createdAt).toLocaleDateString()}
          </div>
          
          <div className="flex justify-between items-center">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onView(video);
              }}
              className="flex items-center gap-1 px-3 py-1 text-xs bg-pink-100 hover:bg-pink-200 text-pink-700 rounded transition-colors"
            >
              <Eye className="w-3 h-3" />
              View
            </button>
            
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(video.id);
              }}
              className="flex items-center gap-1 px-3 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-700 rounded transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              Delete
            </button>
          </div>
        </div>
      </div>
    );
  };

  const deleteLibraryVideo = useCallback(async (videoId: string) => {
    if (!window.confirm('Are you sure you want to delete this video?')) {
      return;
    }

    try {
      await videoService.deleteVideo(parseInt(videoId));
      setLibraryVideos(prev => prev.filter(video => video.id !== videoId));
      toast.success('Video deleted successfully');
    } catch (error: any) {
      console.error('Failed to delete video:', error);
      toast.error('Failed to delete video');
    }
  }, []);

  const handleVideoView = useCallback((video: LibraryVideo) => {
    // Transform video data to match VideoPlayerModal interface
    const videoPlayerData = {
      title: video.title,
      thumbnail: video.thumbnail || '',
      duration: video.duration ? `${Math.floor(video.duration / 60)}:${(video.duration % 60).toString().padStart(2, '0')}` : 'Unknown',
      style: 'Uploaded Video',
      likes: 0,
      videoUrl: video.url,
      description: '',
      tags: []
    };
    
    setSelectedVideo(videoPlayerData);
    setShowVideoPlayer(true);
  }, []);

  const toggleAssetSelection = (assetId: number) => {
    setSelectedAssets(prev => {
      const newSelection = new Set(prev);
      if (newSelection.has(assetId)) {
        newSelection.delete(assetId);
      } else {
        newSelection.add(assetId);
      }
      return newSelection;
    });
  };

  const deleteSelectedAssets = () => {
    if (selectedAssets.size === 0) return;

    setConfirmDialog({
      isOpen: true,
      title: 'Delete Selected Assets',
      message: `Are you sure you want to delete ${selectedAssets.size} selected asset(s)? This action cannot be undone.`,
      onConfirm: async () => {
        const promises = Array.from(selectedAssets).map(async (assetId) => {
          try {
            const token = localStorage.getItem('wedding_studio_token');
            const response = await fetch(`${API_BASE_URL}/assets/${assetId}`, {
              method: 'DELETE',
              headers: {
                'Authorization': `Bearer ${token}`
              }
            });
            return response.ok ? assetId : null;
          } catch (error) {
            console.error(`Failed to delete asset ${assetId}:`, error);
            return null;
          }
        });

        const deletedIds = (await Promise.all(promises)).filter(id => id !== null) as number[];
        
        setAssets(prev => prev.filter(asset => !deletedIds.includes(asset.id)));
        setSelectedAssets(new Set());
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getAssetIcon = (asset: Asset) => {
    if (asset.content_type.startsWith('image/')) return Image;
    if (asset.content_type.startsWith('video/')) return Video;
    return FileText;
  };

  // Render asset cards/list items
  const AssetCard = ({ asset }: { asset: Asset }) => {
    const AssetIcon = getAssetIcon(asset);
    const isSelected = selectedAssets.has(asset.id);

    return (
      <div
        className={`relative bg-white/60 backdrop-blur-sm border border-white/30 rounded-lg overflow-hidden transition-all hover:shadow-lg hover:scale-105 duration-300 group ${
          isSelected ? 'ring-2 ring-pink-500 bg-pink-50/60' : ''
        }`}
      >
        {/* Selection Checkbox */}
        <div className="absolute top-2 left-2 z-10">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => toggleAssetSelection(asset.id)}
            className="w-5 h-5 text-pink-600 rounded focus:ring-pink-500"
          />
        </div>

        {/* Asset Preview */}
        <div className="aspect-video bg-gray-100 flex items-center justify-center">
          {asset.content_type.startsWith('image/') ? (
            <img
              src={getFullImageUrl(asset.file_url) || asset.file_url}
              alt={asset.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : asset.content_type.startsWith('video/') ? (
            <video
              src={getFullImageUrl(asset.file_url) || asset.file_url}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : (
            <AssetIcon className="w-12 h-12 text-gray-400" />
          )}
          
          {/* Fallback icon if image fails to load */}
          <AssetIcon className="w-12 h-12 text-gray-400 hidden" />
        </div>

        {/* Asset Info */}
        <div className="p-4">
          <h3 className="font-medium text-gray-900 truncate" title={asset.title}>
            {asset.title}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {formatFileSize(asset.file_size)} • {formatDate(asset.created_at)}
          </p>
          
          {asset.description && (
            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
              {asset.description}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setSelectedAsset(asset)}
            className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-md hover:bg-white hover:scale-110 transition-all duration-300"
            title="View"
          >
            <Eye className="w-4 h-4 text-gray-600" />
          </button>
          
          <button
            onClick={() => window.open(getFullImageUrl(asset.file_url) || asset.file_url, '_blank')}
            className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-md hover:bg-white hover:scale-110 transition-all duration-300"
            title="Download"
          >
            <Download className="w-4 h-4 text-gray-600" />
          </button>
          
          <button
            onClick={() => deleteAsset(asset.id)}
            className="p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-md hover:bg-red-50 hover:scale-110 transition-all duration-300"
            title="Delete"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>
      </div>
    );
  };

  const AssetListItem = ({ asset }: { asset: Asset }) => {
    const AssetIcon = getAssetIcon(asset);
    const isSelected = selectedAssets.has(asset.id);

    return (
      <div
        className={`flex items-center space-x-4 p-4 border-b border-white/30 hover:bg-white/60 transition-all duration-300 ${
          isSelected ? 'bg-pink-50/60 backdrop-blur-sm' : ''
        }`}
      >
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => toggleAssetSelection(asset.id)}
          className="w-5 h-5 text-pink-600 rounded focus:ring-pink-500"
        />

        <div className="flex-shrink-0">
          {asset.content_type.startsWith('image/') ? (
            <img
              src={getFullImageUrl(asset.file_url) || asset.file_url}
              alt={asset.title}
              className="w-12 h-12 object-cover rounded"
            />
          ) : (
            <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
              <AssetIcon className="w-6 h-6 text-gray-500" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate">{asset.title}</h3>
          <p className="text-sm text-gray-500">
            {asset.content_type} • {formatFileSize(asset.file_size)}
          </p>
        </div>

        <div className="text-sm text-gray-500">
          {formatDate(asset.created_at)}
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => setSelectedAsset(asset)}
            className="p-2 text-gray-600 hover:text-pink-600 hover:bg-white/60 rounded-lg transition-all duration-300"
            title="View"
          >
            <Eye className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => window.open(getFullImageUrl(asset.file_url) || asset.file_url, '_blank')}
            className="p-2 text-gray-600 hover:text-pink-600 hover:bg-white/60 rounded-lg transition-all duration-300"
            title="Download"
          >
            <Download className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => deleteAsset(asset.id)}
            className="p-2 text-gray-600 hover:text-red-600 hover:bg-white/60 rounded-lg transition-all duration-300"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20">
            <div className="flex justify-center items-center py-16">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading your assets...</p>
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
                <div className="flex items-center">
                  <Cloud className="w-8 h-8 text-pink-500 mr-3" />
                  <h1 className="text-2xl font-bold text-gray-800">Asset Manager</h1>
                </div>
                
                <div className="flex items-center space-x-4">
                  {/* WebSocket Status Indicator */}
                  <div className="flex items-center space-x-2 text-sm">
                    {isConnected ? (
                      <div className="flex items-center text-green-600">
                        <Wifi className="w-4 h-4 mr-1" />
                        <span>Live Updates</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-red-500">
                        <WifiOff className="w-4 h-4 mr-1" />
                        <span>Offline</span>
                        {connectionError && (
                          <button
                            onClick={reconnect}
                            className="ml-2 text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                            title={connectionError}
                          >
                            Retry
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Image className="w-4 h-4" />
                    <span>{assets.length} assets</span>
                  </div>
                  
                  <button
                    onClick={() => setShowUpload(true)}
                    className="flex items-center px-3 py-2 border border-white/30 rounded-lg text-sm hover:bg-white/60 hover:scale-105 transition-all duration-300 shadow-sm"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Assets
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="bg-white/50 backdrop-blur-sm border-b border-white/30">
            <div className="px-6">
              <nav className="flex space-x-8">
                {[
                  { id: 'character', label: 'Character Generation', icon: <Wand2 className="w-4 h-4" /> },
                  { id: 'assets', label: 'All Assets', icon: <Folder className="w-4 h-4" /> },
                  // { id: 'upload', label: 'Video Upload', icon: <Upload className="w-4 h-4" /> },
                  // { id: 'processing', label: 'Processing', icon: <RefreshCw className="w-4 h-4" /> },
                  // { id: 'library', label: 'Video Library', icon: <Film className="w-4 h-4" /> },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedTab(tab.id as any)}
                    className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-all duration-300 ${
                      selectedTab === tab.id
                        ? 'border-pink-500 text-pink-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {tab.icon}
                    <span className="ml-2">{tab.label}</span>
                    {tab.id === 'processing' && (
                      <span className="ml-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs px-2 py-1 rounded-full shadow-lg shadow-pink-500/25">
                        {videos.filter(v => v.status === 'processing' || v.status === 'uploading').length}
                      </span>
                    )}
                    {tab.id === 'library' && (
                      <span className="ml-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs px-2 py-1 rounded-full shadow-lg shadow-pink-500/25">
                        {libraryVideos.length}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 bg-pink-50/60 backdrop-blur-sm">
            {selectedTab === 'character' && (
              <CharacterGenerationTab />
            )}

            {selectedTab === 'assets' && (
              <div className="space-y-6">
                {/* Filters and Search */}
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search assets..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white/60 backdrop-blur-sm border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="px-3 py-2 bg-white/60 backdrop-blur-sm border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    >
                      <option value="all">All Types</option>
                      <option value="image">Images</option>
                      <option value="video">Videos</option>
                      <option value="audio">Audio</option>
                    </select>

                    <div className="flex bg-white/60 backdrop-blur-sm border border-white/30 rounded-lg overflow-hidden">
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-pink-600 text-white' : 'bg-white text-gray-600 hover:bg-pink-50'}`}
                      >
                        <Grid className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-pink-600 text-white' : 'bg-white text-gray-600 hover:bg-pink-50'}`}
                      >
                        <List className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Bulk Actions */}
                  {selectedAssets.size > 0 && (
                    <div className="bg-pink-50/60 backdrop-blur-sm border border-pink-200/60 rounded-lg p-4 flex items-center justify-between">
                      <span className="text-pink-800 font-medium">
                        {selectedAssets.size} asset{selectedAssets.size > 1 ? 's' : ''} selected
                      </span>
                      <div className="flex space-x-2">
                        <button
                          onClick={deleteSelectedAssets}
                          className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors text-sm"
                        >
                          Delete Selected
                        </button>
                        <button
                          onClick={() => setSelectedAssets(new Set())}
                          className="bg-gray-500 text-white px-3 py-1 rounded-lg hover:bg-gray-600 transition-colors text-sm"
                        >
                          Clear Selection
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Assets Display */}
                {filteredAssets.length === 0 ? (
                  <div className="text-center py-12 bg-white/40 backdrop-blur-sm rounded-lg border border-white/30">
                    <Cloud className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-800 mb-2">No assets found</h3>
                    <p className="text-gray-600 mb-4">
                      {filteredAssets.length === 0 
                        ? "Upload your first photos and videos to get started" 
                        : "Try adjusting your search or filter criteria"
                      }
                    </p>
                    <button
                      onClick={() => setShowUpload(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30"
                    >
                      <Upload className="w-4 h-4" />
                      Upload Your First Asset
                    </button>
                  </div>
                ) : (
                  <div className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                      : 'bg-white/60 backdrop-blur-sm border border-white/30 rounded-lg overflow-hidden'
                  }>
                    {filteredAssets.map((asset) => (
                      viewMode === 'grid' 
                        ? <AssetCard key={asset.id} asset={asset} />
                        : <AssetListItem key={asset.id} asset={asset} />
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {selectedTab === 'upload' && (
              <div className="space-y-6">
                {/* Upload Zone */}
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
                    dragActive 
                      ? 'border-pink-500 bg-pink-50/60 backdrop-blur-sm' 
                      : 'border-white/30 hover:border-pink-300 bg-white/40 backdrop-blur-sm'
                  }`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                >
                  <CloudUpload className={`w-16 h-16 mx-auto mb-4 transition-colors ${dragActive ? 'text-pink-500' : 'text-gray-400'}`} />
                  <h3 className="text-lg font-medium text-gray-800 mb-2">
                    Drop your videos here, or click to browse
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Supports: {uploadSettings.allowedFormats.join(', ')} • Max size: {uploadSettings.maxFileSize}MB
                  </p>
                  
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-3 rounded-lg hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30"
                  >
                    Select Videos
                  </button>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => e.target.files && handleFileSelect(e.target.files)}
                  />
                </div>

                {/* Connection Status */}
                <div className={`flex items-center justify-center p-4 rounded-lg backdrop-blur-sm border ${
                  isOnline 
                    ? 'bg-green-50/60 text-green-700 border-green-200/60' 
                    : 'bg-red-50/60 text-red-700 border-red-200/60'
                }`}>
                  {isOnline ? <Wifi className="w-5 h-5 mr-2" /> : <WifiOff className="w-5 h-5 mr-2" />}
                  <span className="font-medium">
                    {isOnline ? 'Connected - Ready to upload' : 'Offline - Videos will queue for upload'}
                  </span>
                </div>

                {/* Upload Queue */}
                {videos.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-800">Upload Queue</h3>
                      <button
                        onClick={() => setShowSettings(true)}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Global Progress Bar */}
                    {globalProgress.total > 0 && (
                      <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-white/30">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">
                            Overall Progress
                          </span>
                          <span className="text-sm text-gray-600">
                            {formatFileSize(globalProgress.uploaded)} / {formatFileSize(globalProgress.total)}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-pink-500 to-rose-500 h-2 rounded-full transition-all duration-300"
                            style={{ 
                              width: `${globalProgress.total > 0 ? (globalProgress.uploaded / globalProgress.total) * 100 : 0}%` 
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {videos.map(video => (
                      <VideoUploadCard
                        key={video.id}
                        video={video}
                        onCancel={() => cancelUpload(video.id)}
                        onRetry={() => retryUpload(video.id)}
                        onRemove={() => removeVideo(video.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedTab === 'processing' && (
              <div className="space-y-6">
                {videos.filter(v => v.status === 'processing' || v.status === 'uploading').length === 0 ? (
                  <div className="text-center py-12 bg-white/40 backdrop-blur-sm rounded-lg border border-white/30">
                    <Zap className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-800 mb-2">No videos processing</h3>
                    <p className="text-gray-600">Videos currently being processed will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="text-sm text-gray-600 mb-4 bg-white/40 backdrop-blur-sm rounded-lg p-4 border border-white/30">
                      <p className="font-medium text-gray-800 mb-2"><strong>Processing phases:</strong></p>
                      <ul className="list-disc list-inside mt-2 space-y-1">
                        <li><strong>Validation:</strong> Checking file integrity and format compatibility</li>
                        <li><strong>Encoding:</strong> Converting video to optimized formats</li>
                        <li><strong>Thumbnail generation:</strong> Creating preview thumbnails</li>
                        <li><strong>Optimization:</strong> Final compression and quality optimization</li>
                      </ul>
                    </div>
                    {videos.filter(v => v.status === 'processing' || v.status === 'uploading').map(video => (
                      <ProcessingVideoCard key={video.id} video={video} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedTab === 'library' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-gray-800">Video Library</h2>
                  <button
                    onClick={loadLibraryVideos}
                    disabled={loadingLibrary}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 border border-white/30 rounded-lg hover:bg-white/60 hover:scale-105 transition-all duration-300 shadow-sm"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingLibrary ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                {loadingLibrary ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
                  </div>
                ) : libraryVideos.length === 0 ? (
                  <div className="text-center py-12 bg-white/40 backdrop-blur-sm rounded-lg border border-white/30">
                    <Film className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-800 mb-2">No videos in library</h3>
                    <p className="text-gray-600 mb-4">Completed uploads will appear here</p>
                    <button
                      onClick={() => setSelectedTab('upload')}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30"
                    >
                      <Upload className="w-4 h-4" />
                      Upload Your First Video
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {libraryVideos.map(video => (
                      <LibraryVideoCard key={video.id} video={video} onDelete={deleteLibraryVideo} onView={handleVideoView} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Upload Assets</h3>
              <button
                onClick={() => setShowUpload(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            
            <FileUpload
              onUploadComplete={handleUploadComplete}
              maxFiles={20}
              maxFileSize={500}
              allowMultiple={true}
            />
          </div>
        </div>
      )}

      {/* Asset Preview Modal */}
      {selectedAsset && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-medium">{selectedAsset.title}</h3>
              <button
                onClick={() => setSelectedAsset(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            
            <div className="p-4">
              {selectedAsset.content_type.startsWith('image/') ? (
                <img
                  src={getFullImageUrl(selectedAsset.file_url) || selectedAsset.file_url}
                  alt={selectedAsset.title}
                  className="max-w-full max-h-[60vh] object-contain mx-auto"
                />
              ) : selectedAsset.content_type.startsWith('video/') ? (
                <video
                  src={getFullImageUrl(selectedAsset.file_url) || selectedAsset.file_url}
                  controls
                  className="max-w-full max-h-[60vh] mx-auto"
                />
              ) : (
                <div className="text-center py-8">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Preview not available for this file type</p>
                </div>
              )}
              
              <div className="mt-4 space-y-2">
                <p><strong>Size:</strong> {formatFileSize(selectedAsset.file_size)}</p>
                <p><strong>Type:</strong> {selectedAsset.content_type}</p>
                <p><strong>Uploaded:</strong> {formatDate(selectedAsset.created_at)}</p>
                {selectedAsset.description && (
                  <p><strong>Description:</strong> {selectedAsset.description}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">{confirmDialog.title}</h3>
            <p className="text-gray-600 mb-6">{confirmDialog.message}</p>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {showVideoPlayer && selectedVideo && (
        <VideoPlayerModal
          isOpen={showVideoPlayer}
          onClose={() => setShowVideoPlayer(false)}
          video={selectedVideo}
        />
      )}
    </div>
  );
};

export default EnhancedAssetManager;
