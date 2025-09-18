import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Settings, CreditCard, LogOut, Phone, Mail, RotateCcw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { createPortal } from 'react-dom';
import UserAvatar from './UserAvatar';

interface UserProfileDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
}

const UserProfileDropdown: React.FC<UserProfileDropdownProps> = ({ isOpen, onClose, onLogout, buttonRef }) => {
  const { user, switchRole } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = React.useState({ top: 0, right: 0 });
  const [isRoleSwitching, setIsRoleSwitching] = useState(false);

  // Check if current user is the test user who can switch roles
  const canSwitchRoles = user?.phone_number === '+919465963165';

  // Handle role switching
  const handleRoleSwitch = async () => {
    if (!user || !canSwitchRoles) return;
    
    setIsRoleSwitching(true);
    try {
      const newRole = user.role?.toLowerCase() === 'admin' ? 'user' : 'admin';
      console.log(`Attempting to switch role from ${user.role} to ${newRole}`);
      
      await switchRole(newRole);
      
      // Show success message
      console.log(`Role switched to ${newRole} successfully`);
      
      // Close dropdown after successful switch
      onClose();
      
      // Optional: Add a toast notification here if you have a toast system
      // toast.success(`Switched to ${newRole} mode successfully!`);
      
    } catch (error: any) {
      console.error('Failed to switch role:', error);
      console.error('Error details:', error.response?.data || error.message);
      alert(`Failed to switch role: ${error.response?.data?.detail || error.message || 'Unknown error'}`);
    } finally {
      setIsRoleSwitching(false);
    }
  };

  // Calculate position based on button position
  useEffect(() => {
    if (isOpen && buttonRef?.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect();
      setPosition({
        top: buttonRect.bottom + 8, // 8px gap below button
        right: window.innerWidth - buttonRect.right // Distance from right edge
      });
    }
  }, [isOpen, buttonRef]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      // Don't close if clicking on the dropdown itself or the profile button
      if (dropdownRef.current && !dropdownRef.current.contains(target) &&
          buttonRef?.current && !buttonRef.current.contains(target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose, buttonRef]);

  if (!isOpen) return null;

  const dropdownContent = (
    <div 
      ref={dropdownRef}
      className="fixed w-72 bg-white rounded-lg shadow-lg border border-gray-200"
      style={{ 
        top: position.top,
        right: position.right,
        zIndex: 99999 
      }}
    >
      {/* User Info Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <UserAvatar user={user} size="lg" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900 truncate">
                {user?.full_name || 'User Account'}
              </h3>
              {/* Role Badge */}
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                user?.role === 'admin' 
                  ? 'bg-red-100 text-red-700' 
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {user?.role === 'admin' ? 'Admin' : 'User'}
              </span>
            </div>
            {user?.email && (
              <p className="text-sm text-gray-600 truncate">
                {user.email}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* User Details */}
      <div className="p-4 border-b border-gray-200">
        <div className="space-y-2 text-sm">
          {user?.phone_number && (
            <div className="flex items-center space-x-2 text-gray-600">
              <Phone className="w-4 h-4 text-gray-400" />
              <span>{user.phone_number}</span>
            </div>
          )}
          {user?.email && (
            <div className="flex items-center space-x-2 text-gray-600">
              <Mail className="w-4 h-4 text-gray-400" />
              <span>{user.email}</span>
            </div>
          )}
        </div>
      </div>

      {/* Menu Items */}
      <div className="py-2">
        <Link
          to="/app/settings"
          onClick={onClose}
          className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors duration-200"
        >
          <Settings className="w-4 h-4 text-gray-400" />
          <span>Account Settings</span>
        </Link>
        
        {/* <Link
          to="/app/credits"
          onClick={onClose}
          className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors duration-200"
        >
          <CreditCard className="w-4 h-4 text-gray-400" />
          <span>Credits & Billing</span>
        </Link> */}
        
        {/* Role Switching Button - Only for test user */}
        {canSwitchRoles && (
          <button
            onClick={handleRoleSwitch}
            disabled={isRoleSwitching}
            className="flex items-center space-x-3 w-full px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RotateCcw className={`w-4 h-4 text-gray-400 ${isRoleSwitching ? 'animate-spin' : ''}`} />
            <span>
              {isRoleSwitching 
                ? 'Switching...' 
                : `Switch to ${user?.role?.toLowerCase() === 'admin' ? 'User' : 'Admin'} Mode`
              }
            </span>
          </button>
        )}
      </div>

      {/* Logout */}
      <div className="border-t border-gray-200 py-2">
        <button
          onClick={() => {
            onLogout();
            onClose();
          }}
          className="flex items-center space-x-3 w-full px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors duration-200"
        >
          <LogOut className="w-4 h-4 text-gray-400" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  // Render using portal to avoid z-index conflicts
  return createPortal(dropdownContent, document.body);
};

export default UserProfileDropdown;
