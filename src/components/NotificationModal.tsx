import React, { useState, useEffect } from 'react';
import { Bell, X, Check, Clock, AlertCircle, Trash2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { notificationService, PushNotification } from '../services/notificationService';
import { useAuth } from '../contexts/AuthContext';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  category?: 'booking' | 'reminder' | 'update' | 'marketing' | 'system';
  priority?: 'high' | 'normal' | 'low';
}

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnreadCountChange?: (count: number) => void;
}

const NotificationModal: React.FC<NotificationModalProps> = ({ isOpen, onClose, onUnreadCountChange }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Convert PushNotification to Notification format
  const convertPushNotification = (pushNotification: PushNotification): Notification => {
    // Map category to type for display
    const getTypeFromCategory = (category: string, priority: string): 'info' | 'success' | 'warning' | 'error' => {
      if (priority === 'high') {
        switch (category) {
          case 'booking': return 'success';
          case 'system': return 'error';
          default: return 'warning';
        }
      }
      return category === 'system' ? 'warning' : 'info';
    };

    // Format timestamp to relative time
    const formatTimestamp = (dateString: string): string => {
      const date = new Date(dateString);
      const now = new Date();
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      
      if (diffInMinutes < 1) return 'Just now';
      if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
      
      const diffInHours = Math.floor(diffInMinutes / 60);
      if (diffInHours < 24) return `${diffInHours} hours ago`;
      
      const diffInDays = Math.floor(diffInHours / 24);
      if (diffInDays < 7) return `${diffInDays} days ago`;
      
      return date.toLocaleDateString();
    };

    // Generate action URL based on category
    const getActionUrl = (category: string): string | undefined => {
      switch (category) {
        case 'booking': return '/app/bookings';
        case 'update': return '/app/assets';
        case 'system': return '/app/notifications';
        default: return undefined;
      }
    };

    return {
      id: pushNotification.id,
      title: pushNotification.title,
      message: pushNotification.body,
      type: getTypeFromCategory(pushNotification.category, pushNotification.priority),
      timestamp: formatTimestamp(pushNotification.createdAt),
      read: pushNotification.status === 'sent', // Assume sent notifications are read for now
      actionUrl: getActionUrl(pushNotification.category),
      category: pushNotification.category,
      priority: pushNotification.priority
    };
  };

  // Load notifications from backend
  const loadNotifications = async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const pushNotifications = await notificationService.getNotifications({
        status: 'sent',
        dateRange: {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // Last 30 days
          end: new Date().toISOString()
        }
      });

      if (pushNotifications.length > 0) {
        const convertedNotifications = pushNotifications.map(convertPushNotification);
        setNotifications(convertedNotifications);
      } else {
        // No notifications available - show empty state
        setNotifications([]);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
      setError('Failed to load notifications. Please try again.');
      // Fall back to empty array
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  // Load notifications when modal opens
  useEffect(() => {
    if (isOpen && user) {
      loadNotifications();
    }
  }, [isOpen, user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Notify parent component of unread count changes
  useEffect(() => {
    if (onUnreadCountChange) {
      onUnreadCountChange(unreadCount);
    }
  }, [unreadCount, onUnreadCountChange]);

  // Close modal on escape key and handle outside clicks
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      // Check if click is outside the modal content or on the backdrop
      if (target.closest('.notification-modal-content') === null) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.addEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const markAsRead = async (id: string) => {
    try {
      // Track notification as opened
      await notificationService.trackNotificationEvent(id, 'opened');
      
      setNotifications(prev =>
        prev.map(notification =>
          notification.id === id ? { ...notification, read: true } : notification
        )
      );
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
      // Still update UI optimistically
      setNotifications(prev =>
        prev.map(notification =>
          notification.id === id ? { ...notification, read: true } : notification
        )
      );
    }
  };

  const markAllAsRead = async () => {
    try {
      // Track all unread notifications as opened
      const unreadNotifications = notifications.filter(n => !n.read);
      await Promise.all(
        unreadNotifications.map(notification =>
          notificationService.trackNotificationEvent(notification.id, 'opened')
        )
      );
      
      setNotifications(prev =>
        prev.map(notification => ({ ...notification, read: true }))
      );
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
      // Still update UI optimistically
      setNotifications(prev =>
        prev.map(notification => ({ ...notification, read: true }))
      );
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await notificationService.deleteNotification(id);
      setNotifications(prev => prev.filter(notification => notification.id !== id));
    } catch (err) {
      console.error('Failed to delete notification:', err);
      setError('Failed to delete notification. Please try again.');
    }
  };

  const clearAllNotifications = async () => {
    try {
      await Promise.all(
        notifications.map(notification =>
          notificationService.deleteNotification(notification.id)
        )
      );
      setNotifications([]);
    } catch (err) {
      console.error('Failed to clear all notifications:', err);
      setError('Failed to clear notifications. Please try again.');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <Check className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-blue-500" />;
    }
  };

  const getNotificationBg = (type: string, read: boolean) => {
    const baseClasses = "p-3 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200";
    if (!read) {
      switch (type) {
        case 'success':
          return `${baseClasses} bg-green-50 border-l-4 border-l-green-400`;
        case 'warning':
          return `${baseClasses} bg-yellow-50 border-l-4 border-l-yellow-400`;
        case 'error':
          return `${baseClasses} bg-red-50 border-l-4 border-l-red-400`;
        default:
          return `${baseClasses} bg-blue-50 border-l-4 border-l-blue-400`;
      }
    }
    return baseClasses;
  };

  if (!isOpen) return null;

  const modalContent = (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-gradient-to-br from-rose-900/40 to-purple-900/40 backdrop-blur-sm transition-opacity duration-300" style={{ zIndex: 99998 }} />
      
      {/* Modal Container */}
      <div className="fixed top-0 left-0 right-0 bottom-0 flex items-center justify-center p-4 pointer-events-none" style={{ zIndex: 99999 }}>
        {/* Modal Content */}
        <div className="notification-modal-content bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col transform transition-all duration-300 scale-100 mx-auto pointer-events-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-pink-100 rounded-lg">
                <Bell className="w-4 h-4 text-primary-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
                <p className="text-xs text-gray-600">
                  {loading ? 'Loading...' : (unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!')}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={loadNotifications}
                disabled={loading}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors duration-200 disabled:opacity-50"
                title="Refresh notifications"
              >
                <RefreshCw className={`w-4 h-4 text-gray-500 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto">
            {error && (
              <div className="p-4 bg-red-50 border-l-4 border-l-red-400">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}
            
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="p-4 bg-gray-100 rounded-full mb-4">
                  <RefreshCw className="w-8 h-8 text-gray-400 animate-spin" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Loading notifications</h3>
                <p className="text-gray-600">Please wait while we fetch your latest notifications...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="p-4 bg-gray-100 rounded-full mb-4">
                  <Bell className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
                <p className="text-gray-600">You're all caught up! Check back later for updates.</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={getNotificationBg(notification.type, notification.read)}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-0.5">
                      {getIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className={`text-sm font-medium mb-1 ${
                            !notification.read ? 'text-gray-900' : 'text-gray-700'
                          }`}>
                            {notification.title}
                          </h4>
                          <p className="text-xs text-gray-600 mb-1 line-clamp-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">
                              {notification.timestamp}
                            </span>
                            {notification.actionUrl && (
                              <Link
                                to={notification.actionUrl}
                                onClick={async () => {
                                  await markAsRead(notification.id);
                                  // Track click event
                                  try {
                                    await notificationService.trackNotificationEvent(notification.id, 'clicked');
                                  } catch (err) {
                                    console.error('Failed to track notification click:', err);
                                  }
                                  onClose();
                                }}
                                className="text-xs text-primary-600 hover:text-primary-700 font-medium transition-colors duration-200"
                              >
                                View →
                              </Link>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-1 ml-3">
                          {!notification.read && (
                            <button
                              onClick={() => markAsRead(notification.id)}
                              className="p-1 hover:bg-gray-200 rounded-full transition-colors duration-200"
                              title="Mark as read"
                            >
                              <Check className="w-3 h-3 text-gray-500" />
                            </button>
                          )}
                          <button
                            onClick={() => deleteNotification(notification.id)}
                            className="p-1 hover:bg-gray-200 rounded-full transition-colors duration-200"
                            title="Delete notification"
                          >
                            <X className="w-3 h-3 text-gray-500" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && !loading && (
            <div className="flex items-center justify-between p-3 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center space-x-4">
                <button
                  onClick={clearAllNotifications}
                  className="flex items-center space-x-1 text-xs text-red-600 hover:text-red-700 font-medium transition-colors duration-200"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear all</span>
                </button>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium transition-colors duration-200"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <Link
                to="/app/notifications"
                onClick={onClose}
                className="text-xs text-primary-600 hover:text-primary-700 font-medium transition-colors duration-200"
              >
                View Notification Settings
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );

  // Render the modal content using a portal to document.body
  return createPortal(modalContent, document.body);
};

export default NotificationModal;
