import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  FiMenu, FiX, FiHome, FiCamera, FiVideo, FiUser, FiSettings,
  FiHeart, FiCalendar, FiStar, FiMessageCircle, FiSun, FiMoon
} from 'react-icons/fi';
import useAccessibility from '../../hooks/useAccessibility';
import useTouchGestures from '../../hooks/useTouchGestures';

// Type assertions to fix React 19 compatibility with react-icons
const Menu = FiMenu as React.ComponentType<any>;
const X = FiX as React.ComponentType<any>;
const Home = FiHome as React.ComponentType<any>;
const Camera = FiCamera as React.ComponentType<any>;
const Video = FiVideo as React.ComponentType<any>;
const User = FiUser as React.ComponentType<any>;
const Settings = FiSettings as React.ComponentType<any>;
const Heart = FiHeart as React.ComponentType<any>;
const Calendar = FiCalendar as React.ComponentType<any>;
const Star = FiStar as React.ComponentType<any>;
const MessageCircle = FiMessageCircle as React.ComponentType<any>;
const Sun = FiSun as React.ComponentType<any>;
const Moon = FiMoon as React.ComponentType<any>;

interface NavItem {
  name: string;
  path: string;
  icon: React.ElementType;
  description: string;
}

const navigationItems: NavItem[] = [
  { name: 'Home', path: '/', icon: Home, description: 'Go to home page' },
  { name: 'Gallery', path: '/gallery', icon: Camera, description: 'View photo gallery' },
  { name: 'Videos', path: '/videos', icon: Video, description: 'Watch wedding videos' },
  { name: 'Couples', path: '/couples', icon: Heart, description: 'View couple profiles' },
  { name: 'Bookings', path: '/bookings', icon: Calendar, description: 'Manage bookings' },
  { name: 'Reviews', path: '/reviews', icon: Star, description: 'Read client reviews' },
  { name: 'Contact', path: '/contact', icon: MessageCircle, description: 'Contact us' },
  { name: 'Profile', path: '/profile', icon: User, description: 'Your profile' },
  { name: 'Settings', path: '/settings', icon: Settings, description: 'App settings' }
];

const ResponsiveNavigation: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 768);
  const location = useLocation();
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  
  const {
    announce,
    trapFocus,
    handleKeyboardNavigation,
    toggleDarkMode,
    isDarkMode
  } = useAccessibility();

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const desktop = window.innerWidth >= 768;
      setIsDesktop(desktop);
      
      if (desktop && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobileMenuOpen]);

  // Close mobile menu when route changes
  useEffect(() => {
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
      announce('Navigation menu closed');
    }
  }, [location.pathname, isMobileMenuOpen, announce]);

  // Focus trap for mobile menu
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    
    if (isMobileMenuOpen && mobileMenuRef.current) {
      cleanup = trapFocus(mobileMenuRef.current);
    }

    return cleanup;
  }, [isMobileMenuOpen, trapFocus]);

  // Touch gestures for mobile menu
  useTouchGestures(mobileMenuRef as React.RefObject<HTMLElement>, {
    onSwipe: (event) => {
      if (event.direction === 'left' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        announce('Navigation menu closed by swipe');
      }
    },
    swipeThreshold: 100
  });

  // Toggle mobile menu
  const toggleMobileMenu = () => {
    const newState = !isMobileMenuOpen;
    setIsMobileMenuOpen(newState);
    announce(newState ? 'Navigation menu opened' : 'Navigation menu closed');
  };

  // Close mobile menu
  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    announce('Navigation menu closed');
    // Return focus to menu button
    menuButtonRef.current?.focus();
  };

  // Handle keyboard navigation
  const handleMenuKeydown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    handleKeyboardNavigation(event.nativeEvent, {
      onEscape: closeMobileMenu
    });
  };

  // Check if current path is active
  const isActive = (path: string): boolean => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  // Desktop navigation
  if (isDesktop) {
    return (
      <nav className="bg-white shadow-lg border-b border-gray-200 dark:bg-gray-900 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link 
              to="/" 
              className="flex items-center space-x-2 focus-visible text-xl font-bold text-pink-600"
              aria-label="Wedding Studio AI - Home"
            >
              <Heart className="w-6 h-6" />
              <span className="hidden sm:inline">Wedding Studio AI</span>
            </Link>

            {/* Desktop navigation links */}
            <div className="hidden md:flex items-center space-x-1">
              {navigationItems.slice(0, -2).map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`
                      px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200
                      focus-visible flex items-center gap-2
                      ${active 
                        ? 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800'
                      }
                    `}
                    aria-current={active ? 'page' : undefined}
                    title={item.description}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden lg:inline">{item.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Desktop actions */}
            <div className="flex items-center space-x-2">
              {/* Theme toggle */}
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800 focus-visible"
                title={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
                aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {/* Profile and settings */}
              {navigationItems.slice(-2).map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`
                      p-2 rounded-lg transition-colors duration-200 focus-visible
                      ${active 
                        ? 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800'
                      }
                    `}
                    aria-current={active ? 'page' : undefined}
                    title={item.description}
                  >
                    <Icon className="w-5 h-5" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </nav>
    );
  }

  // Mobile navigation
  return (
    <>
      {/* Mobile header */}
      <header className="bg-white shadow-lg border-b border-gray-200 dark:bg-gray-900 dark:border-gray-700">
        <div className="flex justify-between items-center h-16 px-4">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center space-x-2 focus-visible text-xl font-bold text-pink-600"
            aria-label="Wedding Studio AI - Home"
          >
            <Heart className="w-6 h-6" />
            <span>Wedding Studio AI</span>
          </Link>

          {/* Mobile menu button */}
          <button
            ref={menuButtonRef}
            onClick={toggleMobileMenu}
            className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800 focus-visible"
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile menu overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Mobile menu */}
      <div
        ref={mobileMenuRef}
        id="mobile-menu"
        className={`
          fixed top-0 right-0 h-full w-80 max-w-full bg-white dark:bg-gray-900 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
        aria-hidden={!isMobileMenuOpen}
        onKeyDown={handleMenuKeydown}
      >
        {/* Mobile menu header */}
        <div className="flex justify-between items-center h-16 px-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Navigation
          </h2>
          <button
            onClick={closeMobileMenu}
            className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800 focus-visible"
            aria-label="Close navigation menu"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Mobile menu content */}
        <div className="flex flex-col h-full">
          {/* Navigation links */}
          <nav className="flex-1 px-4 py-6">
            <ul className="space-y-2" role="list">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`
                        flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors duration-200
                        focus-visible w-full
                        ${active 
                          ? 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300' 
                          : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800'
                        }
                      `}
                      aria-current={active ? 'page' : undefined}
                      onClick={closeMobileMenu}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      <span>{item.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Mobile menu footer */}
          <div className="border-t border-gray-200 dark:border-gray-700 p-4">
            <button
              onClick={() => {
                toggleDarkMode();
                closeMobileMenu();
              }}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium w-full text-gray-700 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800 focus-visible"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="mobile-nav">
        <div className="flex justify-around items-center py-2">
          {navigationItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  flex flex-col items-center justify-center p-2 rounded-lg transition-colors duration-200
                  focus-visible min-h-12 min-w-12
                  ${active 
                    ? 'text-pink-600 dark:text-pink-400' 
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                  }
                `}
                aria-current={active ? 'page' : undefined}
                title={item.description}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs mt-1 font-medium">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default ResponsiveNavigation;
