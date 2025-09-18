import React from 'react';
import { User } from 'lucide-react';
import { getUserProfileImageUrl } from '../utils/imageUtils';

interface UserAvatarProps {
  user?: {
    full_name?: string;
    profile_image_url?: string;
  } | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showFallback?: boolean;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ 
  user, 
  size = 'md', 
  className = '',
  showFallback = true 
}) => {
  const profileImageUrl = user ? getUserProfileImageUrl(user) : null;
  
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };
  
  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-6 h-6',
    xl: 'w-8 h-8'
  };
  
  const baseClasses = `${sizeClasses[size]} rounded-full flex items-center justify-center overflow-hidden ${className}`;
  
  if (profileImageUrl) {
    return (
      <div className={`${baseClasses} bg-gradient-to-r from-pink-500 to-rose-500`}>
        <img 
          src={profileImageUrl} 
          alt={user?.full_name || 'Profile'} 
          className="w-full h-full object-cover"
          onError={(e) => {
            // If image fails to load, show fallback
            if (showFallback) {
              e.currentTarget.style.display = 'none';
              const parent = e.currentTarget.parentElement;
              if (parent) {
                const fallbackIcon = document.createElement('div');
                fallbackIcon.innerHTML = '<svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';
                parent.appendChild(fallbackIcon);
              }
            }
          }}
        />
      </div>
    );
  }
  
  // Fallback to gradient background with user icon
  return (
    <div className={`${baseClasses} bg-gradient-to-r from-pink-500 to-rose-500 shadow-lg shadow-pink-500/25`}>
      <User className={`${iconSizes[size]} text-white`} />
    </div>
  );
};

export default UserAvatar;
