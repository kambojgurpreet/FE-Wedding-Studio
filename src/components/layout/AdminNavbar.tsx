import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Heart, User, LogOut, Bell, Settings } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import NotificationModal from '../NotificationModal';
import UserProfileDropdown from '../UserProfileDropdown';
import UserAvatar from '../UserAvatar';

const AdminNavbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const profileButtonRef = useRef<HTMLButtonElement>(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  // Close notification dropdown when clicking on other elements
  const handleNavClick = () => {
    setIsNotificationOpen(false);
    setIsProfileOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 bg-gradient-to-r from-white via-rose-50/30 to-white shadow-xl border-b border-rose-100 z-50 h-[80px] flex items-center">
      <div className="px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link 
            to="/admin" 
            className="flex items-center space-x-2 group"
            onClick={handleNavClick}
          >
            <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-lg shadow-pink-500/25">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-display font-semibold text-gray-900 group-hover:text-pink-600 transition-colors duration-300">
              Admin Panel
            </span>
          </Link>

          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                className="relative p-2 rounded-xl hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50 transition-all duration-300 group hover:scale-105"
                title="Notifications"
              >
                <Bell className="w-5 h-5 text-gray-600 group-hover:text-pink-600 transition-colors duration-300" />
                {/* Notification badge - only show if there are unread notifications */}
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full shadow-lg"></span>
                )}
              </button>
              
              {/* Notification Modal */}
              <NotificationModal 
                isOpen={isNotificationOpen}
                onClose={() => setIsNotificationOpen(false)}
                onUnreadCountChange={setUnreadNotificationCount}
              />
            </div>
            
            {/* User Profile */}
            <div className="relative">
              <button
                ref={profileButtonRef}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsProfileOpen(!isProfileOpen);
                }}
                className="flex items-center space-x-2 p-2 rounded-xl hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50 transition-all duration-300 hover:scale-105"
                title="Profile"
              >
                <UserAvatar user={user} size="md" />
              </button>
              
              {/* User Profile Dropdown */}
              <UserProfileDropdown 
                isOpen={isProfileOpen}
                onClose={() => setIsProfileOpen(false)}
                onLogout={handleLogout}
                buttonRef={profileButtonRef}
              />
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => {
              setIsMenuOpen(!isMenuOpen);
              setIsNotificationOpen(false); // Close notifications when opening mobile menu
              setIsProfileOpen(false); // Close profile when opening mobile menu
            }}
            className="md:hidden p-2 rounded-xl hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50 transition-all duration-300 hover:scale-105"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6 text-gray-600 hover:text-pink-600 transition-colors duration-300" />
            ) : (
              <Menu className="w-6 h-6 text-gray-600 hover:text-pink-600 transition-colors duration-300" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-rose-100">
            <div className="flex flex-col space-y-3 pt-4">
              {/* User Profile Info */}
              <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl border border-rose-100">
                <UserAvatar 
                  user={user} 
                  size="md" 
                  className="shadow-lg shadow-pink-500/25"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 truncate">
                    {user?.full_name || 'Administrator'}
                  </h4>
                  {user?.email && (
                    <p className="text-xs text-gray-600 truncate">
                      {user.email}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>
              </div>
              
              {/* Mobile Notifications Link */}
              <Link
                to="/admin/notifications"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center space-x-2 text-gray-600 hover:text-pink-600 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50 p-2 rounded-xl transition-all duration-300"
              >
                <Bell className="w-4 h-4" />
                <span>Notifications</span>
              </Link>
              
              {/* Mobile Settings Link */}
              <Link
                to="/admin/settings"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center space-x-2 text-gray-600 hover:text-pink-600 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50 p-2 rounded-xl transition-all duration-300"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </Link>
              
              <button
                onClick={() => {
                  handleLogout();
                  setIsMenuOpen(false);
                }}
                className="flex items-center space-x-2 text-gray-600 hover:text-pink-600 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50 p-2 rounded-xl transition-all duration-300"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default AdminNavbar;
