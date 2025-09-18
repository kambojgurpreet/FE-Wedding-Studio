import React, { useState, useRef, useEffect } from 'react';
import { X, Play, Pause, Volume2, Volume1, VolumeX, Maximize, Minimize, RotateCcw } from 'lucide-react';

interface VideoPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  video: {
    title: string;
    thumbnail: string;
    duration: string;
    style: string;
    likes: number;
    videoUrl?: string;
    description?: string;
    tags?: string[];
  } | null;
}

const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({ isOpen, onClose, video }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('videoPlayerVolume');
    return saved ? parseFloat(saved) : 1;
  });
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const volumeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mouseMoveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Save volume to localStorage whenever it changes
  useEffect(() => {
    if (!isMuted && volume > 0) {
      localStorage.setItem('videoPlayerVolume', volume.toString());
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isOpen && videoRef.current && video) {
      const videoElement = videoRef.current;
      
      // Reset video state
      videoElement.pause();
      videoElement.currentTime = 0;
      setCurrentTime(0);
      setDuration(0);
      setIsPlaying(false);
      setIsMuted(false);
      
      // Force video to load new source
      videoElement.load();
    }
  }, [isOpen, video]);

  // Separate effect to handle volume changes without resetting video
  useEffect(() => {
    if (videoRef.current && isOpen) {
      videoRef.current.volume = volume;
    }
  }, [volume, isOpen]);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement || !isOpen) return;

    const updateTime = () => setCurrentTime(videoElement.currentTime);
    const updateDuration = () => {
      if (videoElement.duration && !isNaN(videoElement.duration)) {
        setDuration(videoElement.duration);
      }
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    const handleFullscreenChange = () => {
      // Check all possible fullscreen element properties for cross-browser compatibility
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement || 
        // @ts-ignore
        document.webkitFullscreenElement || 
        // @ts-ignore
        document.mozFullScreenElement || 
        // @ts-ignore
        document.msFullscreenElement
      );
      setIsFullscreen(isCurrentlyFullscreen);
    };

    videoElement.addEventListener('timeupdate', updateTime);
    videoElement.addEventListener('loadedmetadata', updateDuration);
    videoElement.addEventListener('loadeddata', updateDuration);
    videoElement.addEventListener('play', handlePlay);
    videoElement.addEventListener('pause', handlePause);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    // Also listen for webkit and moz variants
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      videoElement.removeEventListener('timeupdate', updateTime);
      videoElement.removeEventListener('loadedmetadata', updateDuration);
      videoElement.removeEventListener('loadeddata', updateDuration);
      videoElement.removeEventListener('play', handlePlay);
      videoElement.removeEventListener('pause', handlePause);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, [isOpen, video]);

  // Cleanup timeout on unmount and when modal closes
  useEffect(() => {
    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    // Capture the current video element reference
    const currentVideoElement = videoRef.current;

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      if (volumeTimeoutRef.current) {
        clearTimeout(volumeTimeoutRef.current);
      }
      if (mouseMoveTimeoutRef.current) {
        clearTimeout(mouseMoveTimeoutRef.current);
      }
      // Pause video when modal closes
      if (!isOpen && currentVideoElement) {
        currentVideoElement.pause();
      }
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose]);

  // Auto-hide controls when video is playing
  useEffect(() => {
    if (isPlaying) {
      const timeout = isFullscreen ? 4000 : 2500;
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, timeout);
    } else {
      // Show controls when video is paused
      setShowControls(true);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    }

    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      if (mouseMoveTimeoutRef.current) {
        clearTimeout(mouseMoveTimeoutRef.current);
      }
    };
  }, [isPlaying, isFullscreen]);

  const togglePlayPause = async () => {
    if (videoRef.current) {
      try {
        if (isPlaying) {
          videoRef.current.pause();
          setIsPlaying(false);
        } else {
          await videoRef.current.play();
          setIsPlaying(true);
        }
      } catch (error) {
        // Handle play interruption error
        console.log('Video play interrupted:', error);
        setIsPlaying(false);
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      if (isMuted) {
        // Unmuting: restore volume from localStorage
        const savedVolume = localStorage.getItem('videoPlayerVolume');
        const restoreVolume = savedVolume ? parseFloat(savedVolume) : 1;
        
        videoRef.current.muted = false;
        setIsMuted(false);
        setVolume(restoreVolume);
        videoRef.current.volume = restoreVolume;
      } else {
        // Muting: save current volume to localStorage and mute
        if (volume > 0) {
          localStorage.setItem('videoPlayerVolume', volume.toString());
        }
        videoRef.current.muted = true;
        setIsMuted(true);
      }
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      // Automatically unmute if volume is set above 0
      if (newVolume > 0 && isMuted) {
        videoRef.current.muted = false;
        setIsMuted(false);
      }
      // Save volume to localStorage when user adjusts it
      if (newVolume > 0) {
        localStorage.setItem('videoPlayerVolume', newVolume.toString());
      }
    }
  };

  const getVolumeIcon = () => {
    if (isMuted) {
      return <VolumeX className="w-5 h-5 text-white" />;
    } else if (volume < 0.5) {
      return <Volume1 className="w-5 h-5 text-white" />;
    } else {
      return <Volume2 className="w-5 h-5 text-white" />;
    }
  };

  const showVolumeControl = () => {
    if (volumeTimeoutRef.current) {
      clearTimeout(volumeTimeoutRef.current);
    }
    setShowVolumeSlider(true);
  };

  const hideVolumeControl = () => {
    volumeTimeoutRef.current = setTimeout(() => {
      setShowVolumeSlider(false);
    }, 300); // 300ms delay before hiding
  };

  const toggleFullscreen = async () => {
    if (containerRef.current) {
      try {
        if (!document.fullscreenElement) {
          await containerRef.current.requestFullscreen();
          // Manually update state since event might not fire immediately
          setTimeout(() => {
            const isNowFullscreen = !!document.fullscreenElement;
            setIsFullscreen(isNowFullscreen);
          }, 100);
        } else {
          await document.exitFullscreen();
          // Manually update state since event might not fire immediately
          setTimeout(() => {
            const isNowFullscreen = !!document.fullscreenElement;
            setIsFullscreen(isNowFullscreen);
          }, 100);
        }
      } catch (error) {
        // If the main API fails, try to manually update the state
        // This helps with some edge cases where the event doesn't fire properly
        setTimeout(() => {
          const isCurrentlyFullscreen = !!document.fullscreenElement;
          setIsFullscreen(isCurrentlyFullscreen);
        }, 100);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (time: number) => {
    if (!time || isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleMouseMove = () => {
    // Throttle mouse move events to avoid excessive timeout resets
    if (mouseMoveTimeoutRef.current) return;
    
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    
    // Only set timeout to hide controls if video is playing
    if (isPlaying) {
      // In fullscreen, give more time before hiding controls
      const timeout = isFullscreen ? 4000 : 2500;
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, timeout);
    }

    // Throttle mouse move events (prevent rapid firing)
    mouseMoveTimeoutRef.current = setTimeout(() => {
      mouseMoveTimeoutRef.current = null;
    }, 100);
  };

  const resetVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setCurrentTime(0);
      setIsPlaying(false);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen || !video) return null;

  return (
    <>
      {/* Global CSS to hide video controls */}
      <style>
        {`
          video::-webkit-media-controls {
            display: none !important;
          }
          video::-webkit-media-controls-enclosure {
            display: none !important;
          }
          video::-webkit-media-controls-panel {
            display: none !important;
          }
          video::-webkit-media-controls-play-button {
            display: none !important;
          }
          video::-webkit-media-controls-volume-slider {
            display: none !important;
          }
          video::-webkit-media-controls-mute-button {
            display: none !important;
          }
          video::-webkit-media-controls-timeline {
            display: none !important;
          }
          video::-webkit-media-controls-current-time-display {
            display: none !important;
          }
          video::-webkit-media-controls-time-remaining-display {
            display: none !important;
          }
          video::-webkit-media-controls-fullscreen-button {
            display: none !important;
          }
          video::-webkit-media-controls-overlay-play-button {
            display: none !important;
          }
          video::-moz-media-controls {
            display: none !important;
          }
        `}
      </style>
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={handleOverlayClick}
      >
      <div className="relative w-full max-w-4xl bg-black rounded-xl overflow-hidden shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-50 w-10 h-10 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-black/70 transition-all duration-300 cursor-pointer"
        >
          <X className="w-5 h-5 text-white" />
        </button>

        {/* Video Player */}
        <div 
          className="relative bg-black aspect-video"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => {
            if (isPlaying) {
              setShowControls(false);
              if (controlsTimeoutRef.current) {
                clearTimeout(controlsTimeoutRef.current);
              }
            }
          }}
          ref={containerRef}
        >
          {/* Video Element */}
          <video
            key={video?.videoUrl || 'default'}
            ref={videoRef}
            className="w-full h-full object-contain [&::-webkit-media-controls]:hidden [&::-webkit-media-controls-enclosure]:hidden [&::-webkit-media-controls-panel]:hidden [&::-webkit-media-controls-play-button]:hidden [&::-webkit-media-controls-volume-slider]:hidden [&::-webkit-media-controls-mute-button]:hidden [&::-webkit-media-controls-timeline]:hidden [&::-webkit-media-controls-current-time-display]:hidden [&::-webkit-media-controls-time-remaining-display]:hidden [&::-webkit-media-controls-fullscreen-button]:hidden [&::-webkit-media-controls-overlay-play-button]:hidden"
            poster={video.thumbnail}
            onClick={togglePlayPause}
            controls={false}
            controlsList="nodownload nofullscreen noremoteplayback"
            disablePictureInPicture
            playsInline
            preload="metadata"
            style={{
              outline: 'none',
            }}
            onContextMenu={(e) => e.preventDefault()}
            onLoadedMetadata={() => {
              if (videoRef.current && videoRef.current.duration && !isNaN(videoRef.current.duration)) {
                setDuration(videoRef.current.duration);
              }
            }}
            onLoadedData={() => {
              if (videoRef.current && videoRef.current.duration && !isNaN(videoRef.current.duration)) {
                setDuration(videoRef.current.duration);
              }
            }}
            onTimeUpdate={() => {
              if (videoRef.current) {
                setCurrentTime(videoRef.current.currentTime);
              }
            }}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onCanPlay={() => {
              if (videoRef.current && videoRef.current.duration && !isNaN(videoRef.current.duration)) {
                setDuration(videoRef.current.duration);
              }
            }}
            onError={(e) => {
              console.error('Video loading error:', e);
            }}
          >
            {/* Use video URL from props if available, otherwise fallback to sample */}
            <source src={video.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"} type="video/mp4" />
            Your browser does not support the video tag.
          </video>

          {/* Play/Pause Overlay */}
          {!isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <button
                onClick={togglePlayPause}
                className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-300 group"
              >
                <Play className="w-10 h-10 text-white ml-1 group-hover:scale-110 transition-transform duration-300" />
              </button>
            </div>
          )}

          {/* Video Controls */}
          <div 
            className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 transition-opacity duration-300 z-20 ${
              showControls ? 'opacity-100' : 'opacity-0'
            }`}
            onMouseEnter={() => {
              setShowControls(true);
              if (controlsTimeoutRef.current) {
                clearTimeout(controlsTimeoutRef.current);
              }
            }}
            onMouseLeave={() => {
              if (isPlaying) {
                const timeout = isFullscreen ? 2000 : 1500;
                controlsTimeoutRef.current = setTimeout(() => {
                  setShowControls(false);
                }, timeout);
              }
            }}
          >
            {/* Progress Bar */}
            <div className="mb-4">
              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, #f26430 0%, #f26430 ${duration > 0 ? (currentTime / duration) * 100 : 0}%, #4b5563 ${duration > 0 ? (currentTime / duration) * 100 : 0}%, #4b5563 100%)`
                }}
              />
              <div className="flex justify-between text-white text-sm mt-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={togglePlayPause}
                  className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-300"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 text-white" />
                  ) : (
                    <Play className="w-6 h-6 text-white ml-0.5" />
                  )}
                </button>
                
                <button
                  onClick={resetVideo}
                  className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-300"
                >
                  <RotateCcw className="w-5 h-5 text-white" />
                </button>
                
                {/* Volume Control */}
                <div 
                  className="relative flex items-center"
                  onMouseEnter={showVolumeControl}
                  onMouseLeave={hideVolumeControl}
                >
                  <button
                    onClick={toggleMute}
                    className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-300"
                  >
                    {getVolumeIcon()}
                  </button>
                  
                  {/* Volume Slider */}
                  <div 
                    className={`absolute left-10 top-1/2 -translate-y-1/2 bg-black/80 backdrop-blur-sm rounded-lg px-3 py-2 transition-all duration-200 z-30 ${
                      showVolumeSlider ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'
                    }`}
                    onMouseEnter={showVolumeControl}
                    onMouseLeave={hideVolumeControl}
                  >
                    <div className="flex items-center space-x-2">
                      <VolumeX className="w-4 h-4 text-gray-400" />
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                        style={{
                          background: `linear-gradient(to right, #f26430 0%, #f26430 ${(isMuted ? 0 : volume) * 100}%, #4b5563 ${(isMuted ? 0 : volume) * 100}%, #4b5563 100%)`
                        }}
                      />
                      <Volume2 className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <button 
                  onClick={toggleFullscreen}
                  className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all duration-300"
                  title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                >
                  {isFullscreen ? (
                    <Minimize className="w-5 h-5 text-white" />
                  ) : (
                    <Maximize className="w-5 h-5 text-white" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default VideoPlayerModal;
