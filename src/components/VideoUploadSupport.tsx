import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Upload,
  Video,
  Play,
  RotateCcw,
  Trash2,
  CheckCircle,
  X,
  AlertCircle,
  FileVideo,
  MoreHorizontal,
  Download,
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
import { toast } from 'react-hot-toast';
import { videoService, type Video as VideoType } from '../services';
import { authService } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';
import VideoPlayerModal from './VideoPlayerModal';

interface VideoFile {
  id: string;
  file: File;
  name: string;
  size: number;
  duration?: number;
  thumbnail?: string;
  uploadProgress: number;
  status: 'pending' | 'uploading' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'paused';
  uploadedAt?: Date;
  url?: string;
  metadata: {
    width?: number;
    height?: number;
    fps?: number;
    bitrate?: number;
    codec?: string;
    format: string;
  };
  processingSteps?: {
    step: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    progress: number;
  }[];
  error?: string;
}

interface UploadSettings {
  quality: 'auto' | 'high' | 'medium' | 'low';
  enableCompression: boolean;
  generateThumbnails: boolean;
  maxFileSize: number; // in MB
  allowedFormats: string[];
  enableChunkedUpload: boolean;
  autoRetry: boolean;
  maxRetries: number;
}

const VideoUploadSupport: React.FC = () => {
  const { logout } = useAuth();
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
  const [selectedTab, setSelectedTab] = useState<'upload' | 'processing' | 'library'>('upload');
  const [showSettings, setShowSettings] = useState(false);
  const [globalProgress, setGlobalProgress] = useState({ uploaded: 0, total: 0 });
  const [libraryVideos, setLibraryVideos] = useState<VideoType[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadQueueRef = useRef<VideoFile[]>([]);
  const startUploadRef = useRef<((video: VideoFile) => Promise<void>) | null>(null);

  // Update global progress when videos change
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

  // Load library videos on component mount and when library tab is selected
  useEffect(() => {
    loadLibraryVideos();
  }, [loadLibraryVideos]);

  useEffect(() => {
    if (selectedTab === 'library') {
      loadLibraryVideos();
    }
  }, [selectedTab, loadLibraryVideos]);

  const deleteLibraryVideo = useCallback(async (videoId: number) => {
    if (!window.confirm('Are you sure you want to delete this video?')) {
      return;
    }

    try {
      await videoService.deleteVideo(videoId);
      setLibraryVideos(prev => prev.filter(video => video.id !== videoId));
      toast.success('Video deleted successfully');
    } catch (error: any) {
      console.error('Failed to delete video:', error);
      toast.error('Failed to delete video');
    }
  }, []);

  const handleVideoView = useCallback((video: VideoType) => {
    // Transform video data to match VideoPlayerModal interface
    const videoPlayerData = {
      title: video.title,
      thumbnail: video.thumbnail_url || '', // Use empty string if no thumbnail
      duration: video.duration ? `${Math.floor(video.duration / 60)}:${(video.duration % 60).toString().padStart(2, '0')}` : 'Unknown',
      style: 'Uploaded Video', // Default style for uploaded videos
      likes: 0, // Uploaded videos don't have likes
      videoUrl: `http://localhost:8000${video.video_url}`, // Full URL for the video
      description: video.description || '',
      tags: [] // No tags for uploaded videos
    };
    
    setSelectedVideo(videoPlayerData);
    setShowVideoPlayer(true);
  }, []);

  const closeVideoPlayer = useCallback(() => {
    setShowVideoPlayer(false);
    setSelectedVideo(null);
  }, []);

  // Helper functions
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
          fps: 30, // Default, would need more complex detection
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

    // Decode token to check expiration
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      const timeToExpiry = payload.exp - currentTime;

      // If token expires in less than 5 minutes, refresh it
      if (timeToExpiry < 300) {
        try {
          const response = await authService.refreshToken();
          const newToken = response.access_token;
          
          // Update localStorage and authService
          localStorage.setItem('wedding_studio_token', newToken);
          authService.setToken(newToken);
          
          console.log('Token refreshed successfully during upload');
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

  const realUpload = useCallback(async (video: VideoFile): Promise<void> => {
    const chunkSize = uploadSettings.enableChunkedUpload ? 1024 * 1024 : video.file.size; // 1MB chunks
    const backendUrl = 'http://localhost:8000';
    
    // Check and refresh token if needed
    const token = await checkAndRefreshToken();
    if (!token) {
      throw new Error('Authentication failed');
    }
    
    try {
      // Step 1: Start upload session
      const params = new URLSearchParams({
        filename: video.file.name,
        file_size: video.file.size.toString(),
        chunk_size: chunkSize.toString()
      });
      
      const startResponse = await fetch(`${backendUrl}/videos/upload/start?${params}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (startResponse.status === 401) {
        // Token expired - try to refresh
        const refreshedToken = await checkAndRefreshToken();
        if (!refreshedToken) {
          throw new Error('Authentication failed at upload start');
        }
        
        // Retry with refreshed token - recursive call with updated token
        return await realUpload(video);
      } else if (startResponse.status === 429) {
        // Rate limited on start - wait and retry
        const resetTime = startResponse.headers.get('x-ratelimit-reset');
        const waitTime = resetTime ? (parseInt(resetTime) * 1000 - Date.now()) : 10000;
        console.log(`Upload start rate limited. Waiting ${Math.max(waitTime, 10000)}ms before retry...`);
        
        // Show user feedback
        setVideos(prev => prev.map(v => 
          v.id === video.id 
            ? { 
                ...v, 
                status: 'paused',
                error: 'Rate limited - waiting to retry...'
              }
            : v
        ));
        
        await new Promise(resolve => setTimeout(resolve, Math.max(waitTime, 10000)));
        
        // Clear error and retry
        setVideos(prev => prev.map(v => 
          v.id === video.id 
            ? { 
                ...v, 
                status: 'uploading',
                error: undefined
              }
            : v
        ));
        
        // Recursive retry
        return await realUpload(video);
      }
      
      if (!startResponse.ok) {
        const errorData = await startResponse.json();
        throw new Error(errorData.detail || 'Failed to start upload session');
      }
      
      const { upload_session_id, total_chunks } = await startResponse.json();
      
      // Step 2: Upload chunks
      for (let chunkIndex = 0; chunkIndex < total_chunks; chunkIndex++) {
        const start = chunkIndex * chunkSize;
        const end = Math.min(start + chunkSize, video.file.size);
        const chunk = video.file.slice(start, end);
        
        const formData = new FormData();
        formData.append('file', chunk);
        
        const chunkResponse = await fetch(`${backendUrl}/videos/upload/chunk/${upload_session_id}/${chunkIndex}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });
        
        if (chunkResponse.status === 401) {
          // Token expired during chunk upload - try to refresh
          const refreshedToken = await checkAndRefreshToken();
          if (!refreshedToken) {
            throw new Error('Authentication failed during upload');
          }
          
          // Retry the same chunk with new token
          const retryFormData = new FormData();
          retryFormData.append('file', chunk);
          
          const retryResponse = await fetch(`${backendUrl}/videos/upload/chunk/${upload_session_id}/${chunkIndex}`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${refreshedToken}`
            },
            body: retryFormData
          });
          
          if (!retryResponse.ok) {
            throw new Error(`Failed to upload chunk ${chunkIndex} after token refresh: ${retryResponse.status}`);
          }
        } else if (chunkResponse.status === 429) {
          // Rate limited - wait longer and retry
          const resetTime = chunkResponse.headers.get('x-ratelimit-reset');
          const waitTime = resetTime ? (parseInt(resetTime) * 1000 - Date.now()) : 5000;
          console.log(`Rate limited. Waiting ${Math.max(waitTime, 5000)}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, Math.max(waitTime, 5000)));
          
          // Retry the same chunk
          chunkIndex--;
          continue;
        }
        
        if (!chunkResponse.ok) {
          throw new Error(`Failed to upload chunk ${chunkIndex}: ${chunkResponse.status}`);
        }
        
        // Update progress
        const progress = ((chunkIndex + 1) / total_chunks) * 100;
        setVideos(prev => prev.map(v => 
          v.id === video.id 
            ? { 
                ...v, 
                uploadProgress: progress,
                processingSteps: v.processingSteps?.map((step, idx) => 
                  idx === 0 ? { ...step, status: 'processing', progress } : step
                )
              }
            : v
        ));
        
        // Delay to respect rate limits (increase from 50ms to 500ms)
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      // Step 3: Complete upload
      const completeParams = new URLSearchParams({
        title: video.name || 'Untitled Video',
        description: `Uploaded video: ${video.name}`
      });
      
      const completeResponse = await fetch(`${backendUrl}/videos/upload/complete/${upload_session_id}?${completeParams}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (completeResponse.status === 401) {
        // Token expired during complete - try to refresh and retry
        const refreshedToken = await checkAndRefreshToken();
        if (!refreshedToken) {
          throw new Error('Authentication failed during upload completion');
        }
        
        const retryCompleteResponse = await fetch(`${backendUrl}/videos/upload/complete/${upload_session_id}?${completeParams}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${refreshedToken}`
          }
        });
        
        if (!retryCompleteResponse.ok) {
          const errorData = await retryCompleteResponse.json();
          throw new Error(errorData.detail || 'Failed to complete upload after token refresh');
        }
        
        const retryData = await retryCompleteResponse.json();
        const { video_id } = retryData;
        
        // Start processing monitoring with the retry result
        await monitorProcessing(video, video_id);
        return;
      } else if (completeResponse.status === 429) {
        // Rate limited on complete - wait and retry
        const resetTime = completeResponse.headers.get('x-ratelimit-reset');
        const waitTime = resetTime ? (parseInt(resetTime) * 1000 - Date.now()) : 5000;
        console.log(`Upload complete rate limited. Waiting ${Math.max(waitTime, 5000)}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, Math.max(waitTime, 5000)));
        
        // Retry complete
        return await fetch(`${backendUrl}/videos/upload/complete/${upload_session_id}?${completeParams}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }).then(async (retryResponse) => {
          if (!retryResponse.ok) {
            const errorData = await retryResponse.json();
            throw new Error(errorData.detail || 'Failed to complete upload after retry');
          }
          return retryResponse.json();
        });
      }
      
      if (!completeResponse.ok) {
        const errorData = await completeResponse.json();
        throw new Error(errorData.detail || 'Failed to complete upload');
      }
      
      const { video_id } = await completeResponse.json();
      
      // Start processing monitoring
      await monitorProcessing(video, video_id);
      
    } catch (error) {
      console.error('Upload failed:', error);
      throw error;
    }
  }, [uploadSettings.enableChunkedUpload, checkAndRefreshToken]);

  const monitorProcessing = useCallback(async (video: VideoFile, videoId: string): Promise<void> => {
    const maxAttempts = 120; // 10 minutes with 5-second intervals
    const backendUrl = 'http://localhost:8000';
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      try {
        // Check and refresh token if needed
        const token = await checkAndRefreshToken();
        if (!token) {
          // If token refresh fails, mark as completed with auth error
          setVideos(prev => prev.map(v => 
            v.id === video.id 
              ? { 
                  ...v, 
                  status: 'completed',
                  uploadedAt: new Date(),
                  error: 'Authentication expired - video uploaded successfully but status unknown'
                }
              : v
          ));
          
          toast.success(`${video.name} uploaded successfully! (Authentication expired during status check)`);
          
          // Refresh library if user is on library tab
          if (selectedTab === 'library') {
            loadLibraryVideos();
          }
          
          break;
        }
        
        const response = await fetch(`${backendUrl}/videos/processing/status/${videoId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.status === 401) {
          // Token expired or invalid - mark as completed with warning
          setVideos(prev => prev.map(v => 
            v.id === video.id 
              ? { 
                  ...v, 
                  status: 'completed',
                  uploadedAt: new Date(),
                  error: 'Authentication expired - video uploaded successfully but status unknown'
                }
              : v
          ));
          
          toast.success(`${video.name} uploaded successfully! (Authentication expired during status check)`);
          
          // Refresh library if user is on library tab
          if (selectedTab === 'library') {
            loadLibraryVideos();
          }
          
          break;
        }
        
        if (!response.ok) {
          throw new Error('Failed to get processing status');
        }
        
        const statusData = await response.json();
        const { overall_status, overall_progress, stages } = statusData;
        
        // Update video status based on processing stages
        setVideos(prev => prev.map(v => 
          v.id === video.id 
            ? {
                ...v,
                status: overall_status === 'completed' ? 'completed' : 'processing',
                // Don't regress upload progress - keep it at 100% during processing
                uploadProgress: 100,
                processingSteps: stages?.map((stage: any, idx: number) => ({
                  step: stage.name.charAt(0).toUpperCase() + stage.name.slice(1),
                  status: stage.status === 'completed' ? 'completed' : 
                          stage.status === 'in_progress' ? 'processing' : 'pending',
                  progress: stage.progress
                })) || v.processingSteps
              }
            : v
        ));
        
        if (overall_status === 'completed') {
          // Mark video as completed
          setVideos(prev => prev.map(v => 
            v.id === video.id 
              ? { 
                  ...v, 
                  status: 'completed',
                  uploadedAt: new Date(),
                  url: `http://localhost:8000/api/v1/videos/download/${videoId}` // Assuming a download endpoint
                }
              : v
          ));
          
          toast.success(`${video.name} processed successfully!`);
          
          // Refresh library if user is on library tab
          if (selectedTab === 'library') {
            loadLibraryVideos();
          }
          
          break;
        }
        
        if (overall_status === 'failed') {
          setVideos(prev => prev.map(v => 
            v.id === video.id 
              ? { ...v, status: 'failed', error: 'Processing failed' }
              : v
          ));
          
          toast.error(`Processing failed for ${video.name}`);
          break;
        }
        
        attempts++;
        await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
        
      } catch (error) {
        console.error('Failed to get processing status:', error);
        attempts++;
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
    
    if (attempts >= maxAttempts) {
      setVideos(prev => prev.map(v => 
        v.id === video.id 
          ? { ...v, status: 'failed', error: 'Processing timeout' }
          : v
      ));
      toast.error(`Processing timeout for ${video.name}`);
    }
  }, [selectedTab, loadLibraryVideos, checkAndRefreshToken]);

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
    
    // Start uploads immediately if online (use ref to avoid circular dependency)
    if (isOnline) {
      videoFiles.forEach(video => {
        // We'll start the upload in the next effect cycle
        setTimeout(() => {
          const currentStartUpload = startUploadRef.current;
          if (currentStartUpload) {
            currentStartUpload(video);
          }
        }, 0);
      });
    } else {
      uploadQueueRef.current.push(...videoFiles);
      toast.error('No internet connection. Videos will upload when connection is restored.');
    }

    toast.success(`Added ${validFiles.length} video${validFiles.length > 1 ? 's' : ''} to upload queue`);
  }, [isOnline, createVideoFile, validateFile]);

  const startUpload = useCallback(async (video: VideoFile) => {
    if (!isOnline) {
      toast.error('No internet connection');
      return;
    }

    setVideos(prev => prev.map(v => 
      v.id === video.id 
        ? { ...v, status: 'uploading' }
        : v
    ));

    try {
      await realUpload(video);
    } catch (error) {
      console.error('Upload failed:', error);
      setVideos(prev => prev.map(v => 
        v.id === video.id 
          ? { ...v, status: 'failed', error: 'Upload failed' }
          : v
      ));
      
      if (uploadSettings.autoRetry) {
        // Implement retry logic
        toast.error(`Upload failed for ${video.name}. Retrying...`);
      }
    }
  }, [isOnline, uploadSettings.autoRetry, realUpload]);

  // Update the ref whenever startUpload changes
  useEffect(() => {
    startUploadRef.current = startUpload;
  }, [startUpload]);

  useEffect(() => {
    // Process upload queue when online
    if (isOnline && uploadQueueRef.current.length > 0) {
      const pendingUploads = uploadQueueRef.current.filter(v => v.status === 'pending');
      pendingUploads.forEach(video => startUpload(video));
      uploadQueueRef.current = [];
    }
  }, [isOnline, startUpload]);

  const cancelUpload = (videoId: string) => {
    setVideos(prev => prev.map(v => 
      v.id === videoId && (v.status === 'uploading' || v.status === 'pending')
        ? { ...v, status: 'cancelled' }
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
        startUpload(video);
      } else {
        uploadQueueRef.current.push(video);
      }
    }
  };

  const removeVideo = (videoId: string) => {
    setVideos(prev => prev.filter(v => v.id !== videoId));
    uploadQueueRef.current = uploadQueueRef.current.filter(v => v.id !== videoId);
  };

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

  const renderUploadArea = () => (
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
  );

  const renderProcessingTab = () => {
    const processingVideos = videos.filter(v => v.status === 'processing' || v.status === 'uploading');
    
    return (
      <div className="space-y-6">
        {processingVideos.length === 0 ? (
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
                <li><strong>Thumbnail_generation:</strong> Creating preview thumbnails</li>
                <li><strong>Optimization:</strong> Final compression and quality optimization</li>
              </ul>
            </div>
            {processingVideos.map(video => (
              <ProcessingVideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderLibraryTab = () => {
    return (
      <div className="space-y-6">
        {/* Header with refresh button */}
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
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="bg-white/60 backdrop-blur-sm border-b border-white/30">
            <div className="px-6 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Video className="w-8 h-8 text-pink-500 mr-3" />
                  <h1 className="text-2xl font-bold text-gray-800">Video Upload & Management</h1>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <HardDrive className="w-4 h-4" />
                    <span>{libraryVideos.length} videos</span>
                  </div>
                  
                  <button
                    onClick={() => setShowSettings(true)}
                    className="flex items-center px-3 py-2 border border-white/30 rounded-lg text-sm hover:bg-white/60 hover:scale-105 transition-all duration-300 shadow-sm"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Settings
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
                  { id: 'upload', label: 'Upload', icon: <Upload className="w-4 h-4" /> },
                  { id: 'processing', label: 'Processing', icon: <RefreshCw className="w-4 h-4" /> },
                  { id: 'library', label: 'Library', icon: <Film className="w-4 h-4" /> },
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
            {selectedTab === 'upload' && renderUploadArea()}
            {selectedTab === 'processing' && renderProcessingTab()}
            {selectedTab === 'library' && renderLibraryTab()}
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <UploadSettingsModal
          settings={uploadSettings}
          onSave={setUploadSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Video Player Modal */}
      {showVideoPlayer && selectedVideo && (
        <VideoPlayerModal
          isOpen={showVideoPlayer}
          video={selectedVideo}
          onClose={closeVideoPlayer}
        />
      )}
    </div>
  );
};

// Video Upload Card Component
interface VideoUploadCardProps {
  video: VideoFile;
  onCancel: () => void;
  onRetry: () => void;
  onRemove: () => void;
}

const VideoUploadCard: React.FC<VideoUploadCardProps> = ({ video, onCancel, onRetry, onRemove }) => {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusColor = (status: VideoFile['status']) => {
    switch (status) {
      case 'completed': return 'text-white bg-gradient-to-r from-pink-500 to-rose-500 shadow-lg shadow-pink-500/25';
      case 'uploading': case 'processing': return 'text-white bg-gradient-to-r from-pink-500 to-rose-500 shadow-lg shadow-pink-500/25';
      case 'failed': return 'text-white bg-gradient-to-r from-red-500 to-red-600 shadow-lg shadow-red-500/25';
      case 'cancelled': return 'text-gray-600 bg-gray-100';
      default: return 'text-white bg-gradient-to-r from-pink-500 to-rose-500 shadow-lg shadow-pink-500/25';
    }
  };

  const getStatusIcon = (status: VideoFile['status']) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'uploading': case 'processing': return <RefreshCw className="w-4 h-4 animate-spin" />;
      case 'failed': return <AlertCircle className="w-4 h-4" />;
      case 'cancelled': return <X className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-lg border border-white/30 p-4 shadow-sm">
      <div className="flex items-start space-x-4">
        {/* Thumbnail */}
        <div className="flex-shrink-0">
          {video.thumbnail ? (
            <img
              src={video.thumbnail}
              alt={video.name}
              className="w-16 h-16 rounded-lg object-cover"
            />
          ) : (
            <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
              <FileVideo className="w-8 h-8 text-gray-400" />
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0 bg-pink-50/60 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-gray-800 truncate">{video.name}</h4>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center ${getStatusColor(video.status)}`}>
                {getStatusIcon(video.status)}
                <span className="ml-1 capitalize">{video.status}</span>
              </span>
              
              {/* Action buttons */}
              <div className="flex items-center space-x-1">
                {(video.status === 'uploading' || video.status === 'processing') && (
                  <button
                    onClick={onCancel}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    title="Cancel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                
                {(video.status === 'failed' || video.status === 'cancelled') && (
                  <button
                    onClick={onRetry}
                    className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                    title="Retry"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                
                <button
                  onClick={onRemove}
                  className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          
          {/* File details */}
          <div className="flex items-center text-xs text-gray-600 mb-2">
            <span>{formatFileSize(video.size)}</span>
            {video.metadata.width && video.metadata.height && (
              <>
                <span className="mx-2">•</span>
                <span>{video.metadata.width}x{video.metadata.height}</span>
              </>
            )}
            {video.duration && (
              <>
                <span className="mx-2">•</span>
                <span>{formatDuration(video.duration)}</span>
              </>
            )}
            <span className="mx-2">•</span>
            <span>{video.metadata.format.toUpperCase()}</span>
          </div>
          
          {/* Progress bar */}
          {(video.status === 'uploading' || video.status === 'processing') && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-gray-500">
                <span>
                  {video.status === 'uploading' ? 'Uploading' : 'Processing'}...
                </span>
                <span>{Math.round(video.uploadProgress)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    video.status === 'uploading' ? 'bg-blue-600' : 'bg-green-600'
                  }`}
                  style={{ width: `${video.uploadProgress}%` }}
                />
              </div>
            </div>
          )}
          
          {/* Error message */}
          {video.error && (
            <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded">
              {video.error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Processing Video Card Component
interface ProcessingVideoCardProps {
  video: VideoFile;
}

const ProcessingVideoCard: React.FC<ProcessingVideoCardProps> = ({ video }) => {
  return (
    <div className="bg-white rounded-lg border p-6">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          {video.thumbnail ? (
            <img
              src={video.thumbnail}
              alt={video.name}
              className="w-20 h-20 rounded-lg object-cover"
            />
          ) : (
            <div className="w-20 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
              <FileVideo className="w-10 h-10 text-gray-400" />
            </div>
          )}
        </div>
        
        <div className="flex-1">
          <h3 className="text-lg font-medium text-gray-900 mb-2">{video.name}</h3>
          
          {/* Processing steps */}
          <div className="space-y-3">
            {video.processingSteps?.map((step, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                  step.status === 'completed' ? 'bg-green-100 text-green-600' :
                  step.status === 'processing' ? 'bg-blue-100 text-blue-600' :
                  step.status === 'failed' ? 'bg-red-100 text-red-600' :
                  'bg-gray-100 text-gray-400'
                }`}>
                  {step.status === 'completed' ? (
                    <CheckCircle className="w-3 h-3" />
                  ) : step.status === 'processing' ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : step.status === 'failed' ? (
                    <AlertCircle className="w-3 h-3" />
                  ) : (
                    index + 1
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{step.step}</span>
                    {step.status === 'processing' && (
                      <span className="text-xs text-gray-500">{step.progress}%</span>
                    )}
                  </div>
                  
                  {step.status === 'processing' && (
                    <div className="w-full bg-gray-200 rounded-full h-1">
                      <div
                        className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                        style={{ width: `${step.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Video Library Card Component
interface VideoLibraryCardProps {
  video: VideoFile;
}

const VideoLibraryCard: React.FC<VideoLibraryCardProps> = ({ video }) => {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-white rounded-lg border overflow-hidden hover:shadow-md transition-shadow">
      {/* Thumbnail */}
      <div className="aspect-video bg-gray-200 relative group">
        {video.thumbnail ? (
          <img
            src={video.thumbnail}
            alt={video.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FileVideo className="w-16 h-16 text-gray-400" />
          </div>
        )}
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-2">
            <button className="p-2 bg-white rounded-full hover:bg-gray-100">
              <Play className="w-4 h-4 text-gray-700" />
            </button>
            <button className="p-2 bg-white rounded-full hover:bg-gray-100">
              <Download className="w-4 h-4 text-gray-700" />
            </button>
            <button className="p-2 bg-white rounded-full hover:bg-gray-100">
              <Share2 className="w-4 h-4 text-gray-700" />
            </button>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-4 bg-pink-50/60 backdrop-blur-sm">
        <h3 className="font-medium text-gray-900 truncate mb-2">{video.name}</h3>
        
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>{formatFileSize(video.size)}</span>
          {video.uploadedAt && (
            <span>{video.uploadedAt.toLocaleDateString()}</span>
          )}
        </div>
        
        {video.metadata.width && video.metadata.height && (
          <div className="text-xs text-gray-400 mt-1">
            {video.metadata.width}x{video.metadata.height} • {video.metadata.format.toUpperCase()}
          </div>
        )}
      </div>
    </div>
  );
};

// Upload Settings Modal Component
interface UploadSettingsModalProps {
  settings: UploadSettings;
  onSave: (settings: UploadSettings) => void;
  onClose: () => void;
}

const UploadSettingsModal: React.FC<UploadSettingsModalProps> = ({ settings, onSave, onClose }) => {
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = () => {
    onSave(localSettings);
    onClose();
    toast.success('Settings saved successfully!');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Upload Settings</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Quality Settings */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Quality
            </label>
            <select
              value={localSettings.quality}
              onChange={(e) => setLocalSettings({ ...localSettings, quality: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              <option value="auto">Auto</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* File Size Limit */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max File Size (MB)
            </label>
            <input
              type="number"
              value={localSettings.maxFileSize}
              onChange={(e) => setLocalSettings({ ...localSettings, maxFileSize: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              min="1"
              max="5000"
            />
          </div>

          {/* Checkboxes */}
          <div className="space-y-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={localSettings.enableCompression}
                onChange={(e) => setLocalSettings({ ...localSettings, enableCompression: e.target.checked })}
                className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
              />
              <span className="ml-2 text-sm text-gray-700">Enable video compression</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={localSettings.generateThumbnails}
                onChange={(e) => setLocalSettings({ ...localSettings, generateThumbnails: e.target.checked })}
                className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
              />
              <span className="ml-2 text-sm text-gray-700">Generate thumbnails automatically</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={localSettings.enableChunkedUpload}
                onChange={(e) => setLocalSettings({ ...localSettings, enableChunkedUpload: e.target.checked })}
                className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
              />
              <span className="ml-2 text-sm text-gray-700">Enable chunked uploads</span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={localSettings.autoRetry}
                onChange={(e) => setLocalSettings({ ...localSettings, autoRetry: e.target.checked })}
                className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
              />
              <span className="ml-2 text-sm text-gray-700">Auto-retry failed uploads</span>
            </label>
          </div>

          {/* Allowed Formats */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Allowed Formats
            </label>
            <div className="text-sm text-gray-600">
              {localSettings.allowedFormats.join(', ')}
            </div>
          </div>
        </div>
        
        <div className="p-6 border-t border-gray-200 flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

// Library Video Card Component for database videos
interface LibraryVideoCardProps {
  video: VideoType;
  onDelete: (videoId: number) => void;
  onView: (video: VideoType) => void;
}

const LibraryVideoCard: React.FC<LibraryVideoCardProps> = ({ video, onDelete, onView }) => {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-lg border border-white/30 overflow-hidden hover:shadow-lg hover:scale-105 transition-all duration-300">
      {/* Thumbnail */}
      <div className="aspect-video bg-gray-200 relative group">
        {video.thumbnail_url ? (
          <img
            src={video.thumbnail_url}
            alt={video.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FileVideo className="w-16 h-16 text-gray-400" />
          </div>
        )}
        <div className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            onClick={() => onView(video)}
            className="bg-white/90 backdrop-blur-sm rounded-full p-3 hover:bg-white hover:scale-110 transition-all duration-300 shadow-lg"
            title="Watch video"
          >
            <Play className="w-6 h-6 text-gray-900" />
          </button>
        </div>
      </div>

      {/* Video Info */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-800 truncate mb-2" title={video.title}>
          {video.title}
        </h3>
        
        {/* Essential Details */}
        <div className="space-y-1 text-sm text-gray-600 mb-3">
          <div>Size: {formatFileSize(video.file_size)}</div>
          <div>Uploaded: {new Date(video.created_at).toLocaleDateString('en-GB')}</div>
        </div>

        {/* Actions */}
        <div className="flex justify-end">
          <button
            onClick={() => onDelete(video.id)}
            className="flex items-center gap-1 text-red-600 hover:text-red-700 text-sm hover:bg-red-50 px-2 py-1 rounded transition-colors"
            title="Delete video"
          >
            <Trash2 className="w-3 h-3" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoUploadSupport;
