import React, { useState, useRef, useEffect } from 'react';
import { 
  FiPlay, FiPause, FiVolume2, FiVolumeX, FiMaximize, FiMinimize,
  FiSkipBack, FiSkipForward, FiHeart, FiShare2, FiDownload,
  FiMoreVertical, FiX
} from 'react-icons/fi';
import useAccessibility from '../../hooks/useAccessibility';
import useTouchGestures from '../../hooks/useTouchGestures';

// Type assertions to fix React 19 compatibility with react-icons
const Play = FiPlay as React.ComponentType<any>;
const Pause = FiPause as React.ComponentType<any>;
const Volume2 = FiVolume2 as React.ComponentType<any>;
const VolumeX = FiVolumeX as React.ComponentType<any>;
const Maximize = FiMaximize as React.ComponentType<any>;
const Minimize = FiMinimize as React.ComponentType<any>;
const SkipBack = FiSkipBack as React.ComponentType<any>;
const SkipForward = FiSkipForward as React.ComponentType<any>;
const Heart = FiHeart as React.ComponentType<any>;
const Share2 = FiShare2 as React.ComponentType<any>;
const Download = FiDownload as React.ComponentType<any>;
const MoreVertical = FiMoreVertical as React.ComponentType<any>;
const X = FiX as React.ComponentType<any>;

interface VideoItem {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  duration: number;
  uploadDate: string;
  tags: string[];
  isLiked: boolean;
  likes: number;
  views: number;
}

interface MobileVideoGalleryProps {
  videos: VideoItem[];
  onVideoSelect?: (video: VideoItem) => void;
  onLike?: (videoId: string) => void;
  onShare?: (video: VideoItem) => void;
  onDownload?: (video: VideoItem) => void;
  className?: string;
}

const MobileVideoGallery: React.FC<MobileVideoGalleryProps> = ({
  videos,
  onVideoSelect,
  onLike,
  onShare,
  onDownload,
  className = ''
}) => {
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [volume, setVolume] = useState(1);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const { announce, handleKeyboardNavigation, trapFocus } = useAccessibility();

  // Format time display
  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Format view count
  const formatViews = (count: number): string => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  // Handle video selection
  const handleVideoSelect = (video: VideoItem) => {
    setSelectedVideo(video);
    setCurrentTime(0);
    setIsPlaying(false);
    onVideoSelect?.(video);
    announce(`Selected video: ${video.title}`);
  };

  // Close video player
  const closePlayer = () => {
    setSelectedVideo(null);
    setIsPlaying(false);
    setIsFullscreen(false);
    announce('Video player closed');
  };

  // Toggle play/pause
  const togglePlayPause = () => {
    if (!videoRef.current) return;
    
    if (isPlaying) {
      videoRef.current.pause();
      announce('Video paused');
    } else {
      videoRef.current.play();
      announce('Video playing');
    }
    setIsPlaying(!isPlaying);
  };

  // Toggle mute
  const toggleMute = () => {
    if (!videoRef.current) return;
    
    const newMuted = !isMuted;
    videoRef.current.muted = newMuted;
    setIsMuted(newMuted);
    announce(newMuted ? 'Video muted' : 'Video unmuted');
  };

  // Handle volume change
  const handleVolumeChange = (newVolume: number) => {
    if (!videoRef.current) return;
    
    videoRef.current.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  // Seek to position
  const seekTo = (time: number) => {
    if (!videoRef.current) return;
    
    videoRef.current.currentTime = time;
    setCurrentTime(time);
    announce(`Seeked to ${formatTime(time)}`);
  };

  // Skip forward/backward
  const skip = (seconds: number) => {
    if (!videoRef.current) return;
    
    const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
    seekTo(newTime);
  };

  // Toggle fullscreen
  const toggleFullscreen = async () => {
    if (!playerRef.current) return;

    try {
      if (!isFullscreen) {
        if (playerRef.current.requestFullscreen) {
          await playerRef.current.requestFullscreen();
        }
        announce('Entered fullscreen mode');
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
        announce('Exited fullscreen mode');
      }
      setIsFullscreen(!isFullscreen);
    } catch (error) {
      console.error('Fullscreen error:', error);
      announce('Fullscreen not supported');
    }
  };

  // Show controls temporarily
  const showControlsTemporarily = () => {
    setShowControls(true);
    
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  // Touch gestures for video player
  useTouchGestures(playerRef as React.RefObject<HTMLElement>, {
    onTap: (event) => {
      if (event.isDoubleTap) {
        toggleFullscreen();
      } else {
        showControlsTemporarily();
      }
    },
    onSwipe: (event) => {
      if (event.direction === 'left') {
        skip(10);
      } else if (event.direction === 'right') {
        skip(-10);
      } else if (event.direction === 'up') {
        handleVolumeChange(Math.min(1, volume + 0.1));
      } else if (event.direction === 'down') {
        handleVolumeChange(Math.max(0, volume - 0.1));
      }
    },
    swipeThreshold: 50
  });

  // Video event handlers
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleDurationChange = () => setDuration(video.duration);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, [selectedVideo]);

  // Keyboard navigation for video player
  const handleVideoKeydown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    handleKeyboardNavigation(event.nativeEvent, {
      onEscape: closePlayer
    });

    switch (event.key) {
      case ' ':
        event.preventDefault();
        togglePlayPause();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        skip(-10);
        break;
      case 'ArrowRight':
        event.preventDefault();
        skip(10);
        break;
      case 'ArrowUp':
        event.preventDefault();
        handleVolumeChange(Math.min(1, volume + 0.1));
        break;
      case 'ArrowDown':
        event.preventDefault();
        handleVolumeChange(Math.max(0, volume - 0.1));
        break;
      case 'm':
      case 'M':
        event.preventDefault();
        toggleMute();
        break;
      case 'f':
      case 'F':
        event.preventDefault();
        toggleFullscreen();
        break;
    }
  };

  // Focus trap for fullscreen mode
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    
    if (isFullscreen && playerRef.current) {
      cleanup = trapFocus(playerRef.current);
    }

    return cleanup;
  }, [isFullscreen, trapFocus]);

  return (
    <div className={`mobile-video-gallery ${className}`}>
      {/* Video grid */}
      <div className="mobile-video-grid">
        {videos.map((video) => (
          <div
            key={video.id}
            className="mobile-card cursor-pointer group"
            onClick={() => handleVideoSelect(video)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleVideoSelect(video);
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={`Play video: ${video.title}`}
          >
            {/* Thumbnail */}
            <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-200">
              <img
                src={video.thumbnailUrl}
                alt={`Thumbnail for ${video.title}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              
              {/* Play overlay */}
              <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center group-hover:bg-opacity-40 transition-colors">
                <div className="bg-white rounded-full p-3 shadow-lg group-hover:scale-110 transition-transform">
                  <Play className="w-6 h-6 text-gray-900 ml-1" />
                </div>
              </div>
              
              {/* Duration */}
              <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                {formatTime(video.duration)}
              </div>
            </div>

            {/* Video info */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">
                {video.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                {video.description}
              </p>
              
              {/* Stats */}
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>{formatViews(video.views)} views</span>
                <span>{new Date(video.uploadDate).toLocaleDateString()}</span>
              </div>
              
              {/* Tags */}
              {video.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {video.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs px-2 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Video player modal */}
      {selectedVideo && (
        <div className="mobile-modal" onKeyDown={handleVideoKeydown}>
          <div 
            ref={playerRef}
            className={`
              mobile-modal modal-content bg-black relative
              ${isFullscreen ? 'fullscreen-player' : ''}
            `}
          >
            {/* Video element */}
            <video
              ref={videoRef}
              src={selectedVideo.videoUrl}
              className="w-full h-auto max-h-full"
              poster={selectedVideo.thumbnailUrl}
              preload="metadata"
              playsInline
              onClick={showControlsTemporarily}
            />

            {/* Video controls overlay */}
            <div 
              className={`
                absolute inset-0 bg-gradient-to-t from-black via-transparent to-black
                transition-opacity duration-300
                ${showControls ? 'opacity-100' : 'opacity-0'}
              `}
            >
              {/* Top controls */}
              <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between">
                <h2 className="text-white font-semibold text-lg truncate flex-1 mr-4">
                  {selectedVideo.title}
                </h2>
                <button
                  onClick={closePlayer}
                  className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                  aria-label="Close video player"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Center play button */}
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <button
                    onClick={togglePlayPause}
                    className="bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-4 hover:bg-opacity-30 focus-visible"
                    aria-label="Play video"
                  >
                    <Play className="w-12 h-12 text-white ml-1" />
                  </button>
                </div>
              )}

              {/* Bottom controls */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                {/* Progress bar */}
                <div className="mb-4">
                  <input
                    type="range"
                    min={0}
                    max={duration || 0}
                    value={currentTime}
                    onChange={(e) => seekTo(Number(e.target.value))}
                    className="w-full h-1 bg-white bg-opacity-30 rounded-lg appearance-none cursor-pointer"
                    aria-label="Video progress"
                  />
                </div>

                {/* Control buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Play/Pause */}
                    <button
                      onClick={togglePlayPause}
                      className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                      aria-label={isPlaying ? 'Pause video' : 'Play video'}
                    >
                      {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                    </button>

                    {/* Skip buttons */}
                    <button
                      onClick={() => skip(-10)}
                      className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                      aria-label="Skip backward 10 seconds"
                    >
                      <SkipBack className="w-5 h-5" />
                    </button>

                    <button
                      onClick={() => skip(10)}
                      className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                      aria-label="Skip forward 10 seconds"
                    >
                      <SkipForward className="w-5 h-5" />
                    </button>

                    {/* Volume */}
                    <button
                      onClick={toggleMute}
                      className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                      aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                    >
                      {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                    </button>

                    {/* Time display */}
                    <span className="text-white text-sm">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* Action buttons */}
                    <button
                      onClick={() => onLike?.(selectedVideo.id)}
                      className={`
                        text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible
                        ${selectedVideo.isLiked ? 'text-red-400' : ''}
                      `}
                      aria-label={selectedVideo.isLiked ? 'Unlike video' : 'Like video'}
                    >
                      <Heart className="w-5 h-5" />
                    </button>

                    <button
                      onClick={() => onShare?.(selectedVideo)}
                      className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                      aria-label="Share video"
                    >
                      <Share2 className="w-5 h-5" />
                    </button>

                    <button
                      onClick={() => onDownload?.(selectedVideo)}
                      className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                      aria-label="Download video"
                    >
                      <Download className="w-5 h-5" />
                    </button>

                    {/* Fullscreen */}
                    <button
                      onClick={toggleFullscreen}
                      className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                      aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                    >
                      {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileVideoGallery;
