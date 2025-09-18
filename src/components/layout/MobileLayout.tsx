import React, { useState, useEffect } from 'react';
import { FiSettings } from 'react-icons/fi';
import ResponsiveNavigation from '../navigation/ResponsiveNavigation';
import AccessibilityMenu from '../accessibility/AccessibilityMenu';
import useAccessibility from '../../hooks/useAccessibility';

// Type assertion to fix React 19 compatibility with react-icons
const Settings = FiSettings as React.ComponentType<any>;

interface MobileLayoutProps {
  children: React.ReactNode;
  className?: string;
}

const MobileLayout: React.FC<MobileLayoutProps> = ({ children, className = '' }) => {
  const [isAccessibilityMenuOpen, setIsAccessibilityMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  const { announce, skipToContent } = useAccessibility();

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      announce('You are back online');
    };

    const handleOffline = () => {
      setIsOnline(false);
      announce('You are now offline. Some features may be limited.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [announce]);

  // Handle accessibility menu toggle
  const toggleAccessibilityMenu = () => {
    const newState = !isAccessibilityMenuOpen;
    setIsAccessibilityMenuOpen(newState);
    announce(newState ? 'Accessibility menu opened' : 'Accessibility menu closed');
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-white dark:bg-gray-900 ${className}`}>
      {/* Skip to content link */}
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          skipToContent();
        }}
      >
        Skip to main content
      </a>

      {/* Offline indicator */}
      {!isOnline && (
        <div 
          className="bg-yellow-500 text-white text-center py-2 px-4 text-sm"
          role="banner"
          aria-live="polite"
        >
          <span className="font-medium">You're offline.</span> Some features may be limited.
        </div>
      )}

      {/* Navigation */}
      <ResponsiveNavigation />

      {/* Main content area */}
      <main 
        id="main-content" 
        className="pb-20 md:pb-0"
        role="main"
        aria-label="Main content"
      >
        {children}
      </main>

      {/* Floating accessibility button */}
      <button
        onClick={toggleAccessibilityMenu}
        className="fixed bottom-24 right-4 md:bottom-6 bg-gold-600 hover:bg-gold-700 text-white p-3 rounded-full shadow-lg z-40 focus-visible"
        aria-label="Open accessibility options"
        title="Accessibility Options"
      >
        <Settings className="w-6 h-6" />
      </button>

      {/* Accessibility menu */}
      <AccessibilityMenu
        isOpen={isAccessibilityMenuOpen}
        onClose={() => setIsAccessibilityMenuOpen(false)}
      />

      {/* PWA install prompt */}
      <PWAInstallPrompt />
    </div>
  );
};

// PWA Install Prompt Component
const PWAInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    const handleAppInstalled = () => {
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Show the install prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }
    
    setDeferredPrompt(null);
    setShowInstallPrompt(false);
  };

  const handleDismiss = () => {
    setShowInstallPrompt(false);
    // Remember user dismissed the prompt
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  // Don't show if recently dismissed
  useEffect(() => {
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed);
      const daysSinceDismissed = (Date.now() - dismissedTime) / (1000 * 60 * 60 * 24);
      if (daysSinceDismissed < 7) { // Don't show for 7 days
        setShowInstallPrompt(false);
      }
    }
  }, []);

  if (!showInstallPrompt || !deferredPrompt) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 md:bottom-6 md:left-6 md:right-auto md:max-w-sm bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 z-30">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-10 h-10 bg-gold-100 dark:bg-gold-900 rounded-lg flex items-center justify-center">
          <Settings className="w-5 h-5 text-primary-600 dark:text-primary-400" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white">
            Install Wedding Studio AI
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            Get quick access and work offline with our app
          </p>
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleInstallClick}
              className="text-xs bg-gold-600 hover:bg-gold-700 text-white px-3 py-1.5 rounded-md font-medium focus-visible"
            >
              Install
            </button>
            <button
              onClick={handleDismiss}
              className="text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-3 py-1.5 focus-visible"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileLayout;
