import React, { useState } from 'react';
import { FiSmartphone, FiEye, FiGlobe, FiSettings, FiHeart } from 'react-icons/fi';
import MobileLayout from '../layout/MobileLayout';
import MobileUpload from '../mobile/MobileUpload';
import MobileImageGallery from '../mobile/MobileImageGallery';
import MobileVideoGallery from '../mobile/MobileVideoGallery';
import useAccessibility from '../../hooks/useAccessibility';

// Type assertion to fix React 19 compatibility with react-icons
const Smartphone = FiSmartphone as React.ComponentType<any>;
const Eye = FiEye as React.ComponentType<any>;
const Globe = FiGlobe as React.ComponentType<any>;
const Settings = FiSettings as React.ComponentType<any>;
const Heart = FiHeart as React.ComponentType<any>;

// Sample data for demos
const sampleImages = [
  {
    id: '1',
    title: 'Beautiful Wedding Ceremony',
    description: 'A stunning outdoor wedding ceremony with mountain views',
    url: 'https://via.placeholder.com/800x600/d97706/ffffff?text=Wedding+Photo+1',
    thumbnailUrl: 'https://via.placeholder.com/300x300/d97706/ffffff?text=Photo+1',
    uploadDate: '2025-08-01',
    tags: ['ceremony', 'outdoor', 'mountains'],
    isLiked: true,
    likes: 245,
    photographer: 'John Smith',
    location: 'Mountain View Resort',
    camera: 'Canon 5D Mark IV',
    dimensions: { width: 800, height: 600 }
  },
  {
    id: '2',
    title: 'Reception Dance Floor',
    description: 'Couples dancing under twinkling lights',
    url: 'https://via.placeholder.com/800x600/059669/ffffff?text=Wedding+Photo+2',
    thumbnailUrl: 'https://via.placeholder.com/300x300/059669/ffffff?text=Photo+2',
    uploadDate: '2025-07-28',
    tags: ['reception', 'dancing', 'lights'],
    isLiked: false,
    likes: 189,
    photographer: 'Sarah Johnson',
    location: 'Grand Ballroom',
    camera: 'Sony A7R IV',
    dimensions: { width: 800, height: 600 }
  },
  {
    id: '3',
    title: 'Intimate First Look',
    description: 'Emotional first look moment between bride and groom',
    url: 'https://via.placeholder.com/800x600/7c3aed/ffffff?text=Wedding+Photo+3',
    thumbnailUrl: 'https://via.placeholder.com/300x300/7c3aed/ffffff?text=Photo+3',
    uploadDate: '2025-07-25',
    tags: ['first-look', 'emotion', 'intimate'],
    isLiked: true,
    likes: 324,
    photographer: 'Mike Davis',
    location: 'Private Garden',
    camera: 'Nikon Z9',
    dimensions: { width: 800, height: 600 }
  }
];

const sampleVideos = [
  {
    id: '1',
    title: 'Wedding Highlight Reel',
    description: 'A beautiful 3-minute highlight reel of the wedding day',
    thumbnailUrl: 'https://via.placeholder.com/400x300/dc2626/ffffff?text=Video+1',
    videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
    duration: 180,
    uploadDate: '2025-08-01',
    tags: ['highlight', 'ceremony', 'reception'],
    isLiked: true,
    likes: 456,
    views: 1234
  },
  {
    id: '2',
    title: 'Ceremony Exchange',
    description: 'The beautiful vow exchange ceremony',
    thumbnailUrl: 'https://via.placeholder.com/400x300/2563eb/ffffff?text=Video+2',
    videoUrl: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4',
    duration: 420,
    uploadDate: '2025-07-30',
    tags: ['ceremony', 'vows', 'emotional'],
    isLiked: false,
    likes: 312,
    views: 987
  }
];

const MobileAccessibilityDemo: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState<'upload' | 'gallery' | 'video' | 'overview'>('overview');
  const { announce, isDarkMode, fontSize, isHighContrast } = useAccessibility();

  // Handle upload demo
  const handleUpload = async (files: File[]) => {
    announce(`Demo: ${files.length} file(s) uploaded successfully`);
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 2000));
  };

  // Handle image interactions
  const handleImageLike = (imageId: string) => {
    announce(`Demo: Image ${imageId} liked`);
  };

  const handleImageShare = (image: any) => {
    announce(`Demo: Sharing ${image.title}`);
  };

  const handleImageDownload = (image: any) => {
    announce(`Demo: Downloading ${image.title}`);
  };

  // Handle video interactions
  const handleVideoLike = (videoId: string) => {
    announce(`Demo: Video ${videoId} liked`);
  };

  const handleVideoShare = (video: any) => {
    announce(`Demo: Sharing ${video.title}`);
  };

  const handleVideoDownload = (video: any) => {
    announce(`Demo: Downloading ${video.title}`);
  };

  return (
    <MobileLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Mobile & Accessibility Demo
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Experience Wedding Studio AI's mobile-first design and comprehensive accessibility features
          </p>
          
          {/* Current Settings Display */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 mb-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
              Current Accessibility Settings
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="text-center">
                <div className="text-gray-600 dark:text-gray-400">Theme</div>
                <div className="font-medium text-gray-900 dark:text-white">
                  {isDarkMode ? 'Dark' : 'Light'}
                </div>
              </div>
              <div className="text-center">
                <div className="text-gray-600 dark:text-gray-400">Font Size</div>
                <div className="font-medium text-gray-900 dark:text-white capitalize">
                  {fontSize}
                </div>
              </div>
              <div className="text-center">
                <div className="text-gray-600 dark:text-gray-400">Contrast</div>
                <div className="font-medium text-gray-900 dark:text-white">
                  {isHighContrast ? 'High' : 'Normal'}
                </div>
              </div>
              <div className="text-center">
                <div className="text-gray-600 dark:text-gray-400">Device</div>
                <div className="font-medium text-gray-900 dark:text-white">
                  {window.innerWidth < 768 ? 'Mobile' : 'Desktop'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Demo Navigation */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {[
            { key: 'overview', label: 'Overview', icon: Globe },
            { key: 'upload', label: 'Upload Demo', icon: Smartphone },
            { key: 'gallery', label: 'Image Gallery', icon: Eye },
            { key: 'video', label: 'Video Player', icon: Heart }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => {
                setActiveDemo(key as any);
                announce(`Switched to ${label} demo`);
              }}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors
                ${activeDemo === key 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }
                focus-visible
              `}
              aria-pressed={activeDemo === key}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Demo Content */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          {activeDemo === 'overview' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Features Overview
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                {/* Mobile Features */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Smartphone className="w-5 h-5" />
                    Mobile Features
                  </h3>
                  <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                    <li>✅ Progressive Web App (PWA) with offline support</li>
                    <li>✅ Touch gestures (swipe, pinch, tap, long-press)</li>
                    <li>✅ Mobile-optimized upload with camera access</li>
                    <li>✅ Responsive design with mobile-first approach</li>
                    <li>✅ Bottom navigation for easy thumb access</li>
                    <li>✅ Pull-to-refresh and infinite scroll</li>
                    <li>✅ Native-like animations and transitions</li>
                  </ul>
                </div>

                {/* Accessibility Features */}
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <Eye className="w-5 h-5" />
                    Accessibility Features
                  </h3>
                  <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                    <li>✅ WCAG 2.1 AA compliant</li>
                    <li>✅ Screen reader support with ARIA labels</li>
                    <li>✅ Keyboard navigation throughout</li>
                    <li>✅ Focus management and skip links</li>
                    <li>✅ High contrast and dark mode</li>
                    <li>✅ Adjustable font sizes</li>
                    <li>✅ Reduced motion support</li>
                    <li>✅ Voice announcements for interactions</li>
                  </ul>
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mt-6">
                <h4 className="font-semibold text-blue-900 dark:text-blue-200 mb-2">
                  Try These Features:
                </h4>
                <ul className="text-blue-800 dark:text-blue-300 text-sm space-y-1">
                  <li>• Use the floating accessibility button to adjust settings</li>
                  <li>• Try keyboard navigation (Tab, Enter, Escape, Arrow keys)</li>
                  <li>• Test touch gestures on mobile devices</li>
                  <li>• Switch between light and dark modes</li>
                  <li>• Adjust font size and contrast settings</li>
                </ul>
              </div>
            </div>
          )}

          {activeDemo === 'upload' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Mobile Upload Demo
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Try our touch-optimized upload interface with camera access and drag-and-drop support.
              </p>
              <MobileUpload
                onUpload={handleUpload}
                acceptedTypes={['image/*', 'video/*']}
                maxSize={50 * 1024 * 1024} // 50MB
                multiple={true}
                uploadType="any"
              />
            </div>
          )}

          {activeDemo === 'gallery' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Mobile Image Gallery Demo
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Experience our touch-enabled image gallery with zoom, rotation, and gesture controls.
              </p>
              <MobileImageGallery
                images={sampleImages}
                onLike={handleImageLike}
                onShare={handleImageShare}
                onDownload={handleImageDownload}
              />
            </div>
          )}

          {activeDemo === 'video' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Mobile Video Player Demo
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Try our mobile-optimized video player with touch controls and accessibility features.
              </p>
              <MobileVideoGallery
                videos={sampleVideos}
                onLike={handleVideoLike}
                onShare={handleVideoShare}
                onDownload={handleVideoDownload}
              />
            </div>
          )}
        </div>

        {/* Keyboard Shortcuts Help */}
        <div className="mt-8 bg-gray-50 dark:bg-gray-900 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Keyboard Shortcuts
          </h3>
          <div className="grid md:grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Navigation</h4>
              <div className="space-y-1 text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>Skip to content</span>
                  <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded font-mono">Tab</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Close dialogs</span>
                  <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded font-mono">Esc</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Activate buttons</span>
                  <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded font-mono">Enter</kbd>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-2">Media Controls</h4>
              <div className="space-y-1 text-gray-600 dark:text-gray-400">
                <div className="flex justify-between">
                  <span>Play/Pause</span>
                  <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded font-mono">Space</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Fullscreen</span>
                  <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded font-mono">F</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Zoom/Navigate</span>
                  <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded font-mono">Arrows</kbd>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
};

export default MobileAccessibilityDemo;
