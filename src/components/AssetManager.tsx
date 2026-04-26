import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  Zap
} from 'lucide-react';
import { FileUpload } from './FileUpload';
import { toast } from 'react-hot-toast';
import { getFullImageUrl } from '../utils/imageUtils';
import { videoService, type Video as VideoType } from '../services';
import { authService } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';
import VideoPlayerModal from './VideoPlayerModal';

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

export const AssetManager: React.FC<AssetManagerProps> = ({ userId }) => {
  const { logout } = useAuth();
  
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
  const [videos, setVideos] = useState<VideoFile[]>([]);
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
  const [selectedTab, setSelectedTab] = useState<'assets' | 'upload' | 'processing' | 'library'>('assets');
  const [showSettings, setShowSettings] = useState(false);
  const [globalProgress, setGlobalProgress] = useState({ uploaded: 0, total: 0 });
  const [libraryVideos, setLibraryVideos] = useState<VideoType[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadQueueRef = useRef<VideoFile[]>([]);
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

  // Video upload utility functions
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

  const createVideoFile = useCallback(async (file: File): Promise<VideoFile> => {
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
      name: file.name,
      size: file.size,
      thumbnail,
      uploadProgress: 0,
      status: 'pending',
      metadata,
      processingSteps: [
        { step: 'Upload', status: 'pending', progress: 0 },
        { step: 'Validation', status: 'pending', progress: 0 },
        { step: 'Processing', status: 'pending', progress: 0 },
        { step: 'Optimization', status: 'pending', progress: 0 }
      ]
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

  // Effects for video upload functionality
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
      setLibraryVideos(response.videos);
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

  const handleUploadComplete = (uploadedAssets: any[]) => {
    setShowUpload(false);
    loadAssets(); // Refresh the list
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
            setSelectedAssets(prev => {
              const newSet = new Set(prev);
              newSet.delete(assetId);
              return newSet;
            });
          }
        } catch (error) {
          console.error('Failed to delete asset:', error);
        }
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
      }
    });
  };

  const toggleAssetSelection = (assetId: number) => {
    setSelectedAssets(prev => {
      const newSet = new Set(prev);
      if (newSet.has(assetId)) {
        newSet.delete(assetId);
      } else {
        newSet.add(assetId);
      }
      return newSet;
    });
  };

  const deleteSelectedAssets = async () => {
    if (selectedAssets.size === 0) return;
    
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Multiple Assets',
      message: `Are you sure you want to delete ${selectedAssets.size} selected assets? This action cannot be undone.`,
      onConfirm: async () => {
        const promises = Array.from(selectedAssets).map(async (id) => {
          try {
            const token = localStorage.getItem('wedding_studio_token');
            const response = await fetch(`${API_BASE_URL}/assets/${id}`, {
              method: 'DELETE',
              headers: {
                'Authorization': `Bearer ${token}`
              }
            });

            if (response.ok) {
              return id;
            }
          } catch (error) {
            console.error(`Failed to delete asset ${id}:`, error);
          }
          return null;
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
            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-white/60 rounded-lg transition-all duration-300"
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
          <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
            <div className="p-6">
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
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

          {/* Content */}
          <div className="p-6 bg-pink-50/60 backdrop-blur-sm">
            <div className="space-y-6">
              {/* Filters and Search */}
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Search assets..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-pink-500 focus:border-pink-500 bg-white"
                    />
                  </div>
                </div>

                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-pink-500 focus:border-pink-500 bg-white"
                >
                  <option value="all">All Types</option>
                  <option value="photo">Photos</option>
                  <option value="video">Videos</option>
                </select>

                <div className="flex border border-gray-300 rounded-lg overflow-hidden bg-white">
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
                  
                  <button
                    onClick={deleteSelectedAssets}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2 shadow-sm hover:shadow-md"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Selected</span>
                  </button>
                </div>
              )}

              {/* Assets Grid/List */}
              {filteredAssets.length === 0 ? (
                <div className="text-center py-12 bg-white/40 backdrop-blur-sm rounded-lg border border-white/30">
                  <Cloud className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-800 mb-2">No assets found</h3>
                  <p className="text-gray-600 mb-4">
                    {assets.length === 0 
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
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {confirmDialog.title}
            </h3>
            <p className="text-gray-600 mb-6">
              {confirmDialog.message}
            </p>
            <div className="flex space-x-3 justify-end">
              <button
                onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
