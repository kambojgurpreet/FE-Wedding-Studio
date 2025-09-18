import React, { useState, useRef, useCallback } from 'react';
import { 
  FiHeart, FiShare2, FiDownload, FiMaximize, FiMinimize, FiX,
  FiChevronLeft, FiChevronRight, FiRotateCw, FiZoomIn, FiZoomOut
} from 'react-icons/fi';

// Type assertions for React 19 compatibility
const Heart = FiHeart as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const Share2 = FiShare2 as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const Download = FiDownload as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const Maximize = FiMaximize as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const Minimize = FiMinimize as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const X = FiX as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const ChevronLeft = FiChevronLeft as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const ChevronRight = FiChevronRight as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const RotateCw = FiRotateCw as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const ZoomIn = FiZoomIn as React.ComponentType<React.SVGProps<SVGSVGElement>>;
const ZoomOut = FiZoomOut as React.ComponentType<React.SVGProps<SVGSVGElement>>;
import useAccessibility from '../../hooks/useAccessibility';
import useTouchGestures from '../../hooks/useTouchGestures';

interface ImageItem {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnailUrl: string;
  uploadDate: string;
  tags: string[];
  isLiked: boolean;
  likes: number;
  photographer?: string;
  location?: string;
  camera?: string;
  dimensions: { width: number; height: number };
}

interface MobileImageGalleryProps {
  images: ImageItem[];
  onImageSelect?: (image: ImageItem) => void;
  onLike?: (imageId: string) => void;
  onShare?: (image: ImageItem) => void;
  onDownload?: (image: ImageItem) => void;
  className?: string;
}

const MobileImageGallery: React.FC<MobileImageGalleryProps> = ({
  images,
  onImageSelect,
  onLike,
  onShare,
  onDownload,
  className = ''
}) => {
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  
  const viewerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const { announce, handleKeyboardNavigation, trapFocus } = useAccessibility();

  // Format view count
  const formatLikes = (count: number): string => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  // Handle image selection
  const handleImageSelect = (image: ImageItem, index: number) => {
    setSelectedImage(image);
    setCurrentIndex(index);
    setZoom(1);
    setPosition({ x: 0, y: 0 });
    setRotation(0);
    onImageSelect?.(image);
    announce(`Viewing image: ${image.title}`);
  };

  // Close image viewer
  const closeViewer = () => {
    setSelectedImage(null);
    setIsFullscreen(false);
    setZoom(1);
    setPosition({ x: 0, y: 0 });
    setRotation(0);
    announce('Image viewer closed');
  };

  // Navigate to next/previous image
  const navigateImage = (direction: 'next' | 'prev') => {
    if (!images.length) return;
    
    const newIndex = direction === 'next' 
      ? (currentIndex + 1) % images.length
      : (currentIndex - 1 + images.length) % images.length;
    
    const newImage = images[newIndex];
    setSelectedImage(newImage);
    setCurrentIndex(newIndex);
    setZoom(1);
    setPosition({ x: 0, y: 0 });
    setRotation(0);
    
    announce(`${direction === 'next' ? 'Next' : 'Previous'} image: ${newImage.title}`);
  };

  // Toggle fullscreen
  const toggleFullscreen = async () => {
    if (!viewerRef.current) return;

    try {
      if (!isFullscreen) {
        if (viewerRef.current.requestFullscreen) {
          await viewerRef.current.requestFullscreen();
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

  // Zoom controls
  const handleZoom = (delta: number) => {
    const newZoom = Math.max(0.5, Math.min(5, zoom + delta));
    setZoom(newZoom);
    announce(`Zoom level: ${Math.round(newZoom * 100)}%`);
  };

  // Reset zoom and position
  const resetView = () => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
    setRotation(0);
    announce('View reset');
  };

  // Rotate image
  const rotateImage = () => {
    const newRotation = (rotation + 90) % 360;
    setRotation(newRotation);
    announce(`Rotated to ${newRotation} degrees`);
  };

  // Show controls temporarily
  const showControlsTemporarily = () => {
    setShowControls(true);
    
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    
    controlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false);
    }, 3000);
  };

  // Touch gestures for image viewer
  useTouchGestures(viewerRef as React.RefObject<HTMLElement>, {
    onTap: (event) => {
      if (event.isDoubleTap) {
        if (zoom === 1) {
          handleZoom(1);
        } else {
          resetView();
        }
      } else {
        showControlsTemporarily();
      }
    },
    onSwipe: (event) => {
      if (zoom === 1) {
        if (event.direction === 'left') {
          navigateImage('next');
        } else if (event.direction === 'right') {
          navigateImage('prev');
        }
      }
    },
    onPinch: (event) => {
      const newZoom = Math.max(0.5, Math.min(5, event.scale));
      setZoom(newZoom);
    },
    swipeThreshold: 50
  });

  // Keyboard navigation for image viewer
  const handleViewerKeydown = useCallback((event: KeyboardEvent) => {
    handleKeyboardNavigation(event, {
      onEscape: closeViewer
    });

    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        navigateImage('prev');
        break;
      case 'ArrowRight':
        event.preventDefault();
        navigateImage('next');
        break;
      case 'ArrowUp':
        event.preventDefault();
        handleZoom(0.2);
        break;
      case 'ArrowDown':
        event.preventDefault();
        handleZoom(-0.2);
        break;
      case 'r':
      case 'R':
        event.preventDefault();
        rotateImage();
        break;
      case '0':
        event.preventDefault();
        resetView();
        break;
      case 'f':
      case 'F':
        event.preventDefault();
        toggleFullscreen();
        break;
    }
  }, [currentIndex, zoom, rotation]);

  // Focus trap for fullscreen mode
  React.useEffect(() => {
    let cleanup: (() => void) | undefined;
    
    if (isFullscreen && viewerRef.current) {
      cleanup = trapFocus(viewerRef.current);
    }

    return cleanup;
  }, [isFullscreen, trapFocus]);

  // Keyboard event listener
  React.useEffect(() => {
    if (selectedImage) {
      document.addEventListener('keydown', handleViewerKeydown);
      return () => document.removeEventListener('keydown', handleViewerKeydown);
    }
  }, [selectedImage, handleViewerKeydown]);

  return (
    <div className={`mobile-image-gallery ${className}`}>
      {/* Image grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {images.map((image, index) => (
          <div
            key={image.id}
            className="mobile-card cursor-pointer group overflow-hidden"
            onClick={() => handleImageSelect(image, index)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleImageSelect(image, index);
              }
            }}
            role="button"
            tabIndex={0}
            aria-label={`View image: ${image.title}`}
          >
            {/* Thumbnail */}
            <div className="relative aspect-square bg-gray-200 dark:bg-gray-700">
              <img
                src={image.thumbnailUrl}
                alt={image.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              
              {/* Like indicator */}
              {image.isLiked && (
                <div className="absolute top-2 right-2">
                  <Heart className="w-5 h-5 text-red-500 fill-current" />
                </div>
              )}
              
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Maximize className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>

            {/* Image info */}
            <div className="p-3">
              <h3 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-1 mb-1">
                {image.title}
              </h3>
              
              {/* Stats */}
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>{formatLikes(image.likes)} likes</span>
                <span>{new Date(image.uploadDate).toLocaleDateString()}</span>
              </div>
              
              {/* Tags */}
              {image.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {image.tags.slice(0, 2).map((tag) => (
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

      {/* Image viewer modal */}
      {selectedImage && (
        <div className="mobile-modal" onKeyDown={(e) => e.stopPropagation()}>
          <div 
            ref={viewerRef}
            className={`
              mobile-modal modal-content bg-black relative overflow-hidden
              ${isFullscreen ? 'fullscreen-viewer' : ''}
            `}
          >
            {/* Image container */}
            <div 
              className="w-full h-full flex items-center justify-center relative overflow-hidden"
              onClick={showControlsTemporarily}
            >
              <img
                ref={imageRef}
                src={selectedImage.url}
                alt={selectedImage.title}
                className="max-w-full max-h-full object-contain transition-transform duration-200"
                style={{
                  transform: `scale(${zoom}) translate(${position.x}px, ${position.y}px) rotate(${rotation}deg)`
                }}
                onLoad={() => announce(`Image loaded: ${selectedImage.title}`)}
              />
            </div>

            {/* Controls overlay */}
            <div 
              className={`
                absolute inset-0 pointer-events-none transition-opacity duration-300
                ${showControls ? 'opacity-100' : 'opacity-0'}
              `}
            >
              {/* Top controls */}
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent p-4 pointer-events-auto">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-white font-semibold text-lg truncate">
                      {selectedImage.title}
                    </h2>
                    <p className="text-gray-300 text-sm">
                      {currentIndex + 1} of {images.length}
                    </p>
                  </div>
                  <button
                    onClick={closeViewer}
                    className="ml-4 text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                    aria-label="Close image viewer"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Navigation arrows */}
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-auto">
                <button
                  onClick={() => navigateImage('prev')}
                  className="text-white p-3 rounded-full bg-black bg-opacity-50 hover:bg-opacity-70 focus-visible"
                  aria-label="Previous image"
                  disabled={images.length <= 1}
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              </div>

              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-auto">
                <button
                  onClick={() => navigateImage('next')}
                  className="text-white p-3 rounded-full bg-black bg-opacity-50 hover:bg-opacity-70 focus-visible"
                  aria-label="Next image"
                  disabled={images.length <= 1}
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              {/* Bottom controls */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 pointer-events-auto">
                {/* Zoom controls */}
                <div className="flex items-center justify-center mb-4 space-x-4">
                  <button
                    onClick={() => handleZoom(-0.2)}
                    className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                    aria-label="Zoom out"
                    disabled={zoom <= 0.5}
                  >
                    <ZoomOut className="w-5 h-5" />
                  </button>
                  
                  <span className="text-white text-sm min-w-16 text-center">
                    {Math.round(zoom * 100)}%
                  </span>
                  
                  <button
                    onClick={() => handleZoom(0.2)}
                    className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                    aria-label="Zoom in"
                    disabled={zoom >= 5}
                  >
                    <ZoomIn className="w-5 h-5" />
                  </button>
                  
                  <button
                    onClick={rotateImage}
                    className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                    aria-label="Rotate image"
                  >
                    <RotateCw className="w-5 h-5" />
                  </button>
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onLike?.(selectedImage.id)}
                      className={`
                        text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible
                        ${selectedImage.isLiked ? 'text-red-400' : ''}
                      `}
                      aria-label={selectedImage.isLiked ? 'Unlike image' : 'Like image'}
                    >
                      <Heart className="w-5 h-5" />
                    </button>

                    <button
                      onClick={() => onShare?.(selectedImage)}
                      className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                      aria-label="Share image"
                    >
                      <Share2 className="w-5 h-5" />
                    </button>

                    <button
                      onClick={() => onDownload?.(selectedImage)}
                      className="text-white p-2 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                      aria-label="Download image"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={resetView}
                      className="text-white text-sm px-3 py-1 rounded-full hover:bg-white hover:bg-opacity-20 focus-visible"
                      aria-label="Reset view"
                    >
                      Reset
                    </button>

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

export default MobileImageGallery;
