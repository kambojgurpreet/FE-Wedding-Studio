import React, { useState, useEffect } from 'react';
import { Bell, Settings, X, Check, Info, AlertTriangle, Heart } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface PushNotification {
  id: string;
  title: string;
  body: string;
  type: 'video_ready' | 'payment_success' | 'request_approved' | 'system' | 'promotional';
  priority: 'low' | 'normal' | 'high';
  data?: any;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

interface NotificationSettings {
  enabled: boolean;
  videoUpdates: boolean;
  paymentUpdates: boolean;
  requestUpdates: boolean;
  systemUpdates: boolean;
  promotional: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
}

const PushNotificationManager: React.FC = () => {
  const [notifications, setNotifications] = useState<PushNotification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    enabled: false,
    videoUpdates: true,
    paymentUpdates: true,
    requestUpdates: true,
    systemUpdates: true,
    promotional: false,
    quietHours: {
      enabled: false,
      start: '22:00',
      end: '08:00'
    }
  });
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    // Check notification permission
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }

    // Load settings from localStorage
    const savedSettings = localStorage.getItem('notification-settings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(parsedSettings);
      } catch (error) {
        console.error('Failed to parse saved notification settings:', error);
      }
    }

    // Load notifications from localStorage
    const savedNotifications = localStorage.getItem('notifications');
    if (savedNotifications) {
      try {
        const parsedNotifications = JSON.parse(savedNotifications);
        // Convert timestamp strings back to Date objects
        const notificationsWithDates = parsedNotifications.map((n: any) => ({
          ...n,
          timestamp: new Date(n.timestamp)
        }));
        setNotifications(notificationsWithDates);
      } catch (error) {
        console.error('Failed to parse saved notifications:', error);
      }
    }

    // Register service worker and subscribe to push notifications
    registerPushNotifications();
    
    // Listen for push messages
    const cleanup = setupPushListeners();

    // Cleanup function
    return () => {
      if (cleanup) cleanup();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const registerPushNotifications = async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.warn('Push notifications not supported');
      return;
    }

    try {
      // Register service worker
      const registration = await navigator.serviceWorker.register('/sw.js');
      
      // Wait for service worker to be ready
      await navigator.serviceWorker.ready;
      
      // Check if already subscribed
      const existingSubscription = await registration.pushManager.getSubscription();
      
      if (!existingSubscription && settings.enabled && permission === 'granted') {
        await subscribeToPush(registration);
      }
    } catch (error) {
      console.error('Service worker registration failed:', error);
      // Don't show user error as this is for progressive enhancement
    }
  };

  const subscribeToPush = async (registration: ServiceWorkerRegistration) => {
    try {
      const vapidKey = process.env.REACT_APP_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        console.warn('VAPID public key not configured');
        toast.error('Push notifications not properly configured');
        return;
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey)
      });

      // Send subscription to backend
      const response = await fetch('/api/v1/notifications/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          subscription,
          settings
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      toast.success('Push notifications enabled!');
    } catch (error) {
      console.error('Push subscription failed:', error);
      toast.error('Failed to enable notifications');
    }
  };

  const urlBase64ToUint8Array = (base64String: string) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const setupPushListeners = () => {
    if ('serviceWorker' in navigator) {
      const messageHandler = (event: MessageEvent) => {
        if (event.data && event.data.type === 'push-notification') {
          addNotification(event.data.notification);
        }
      };

      navigator.serviceWorker.addEventListener('message', messageHandler);

      // Return cleanup function
      return () => {
        navigator.serviceWorker.removeEventListener('message', messageHandler);
      };
    }
    return null;
  };

  const requestPermission = async () => {
    if (!('Notification' in window)) {
      toast.error('This browser does not support notifications');
      return;
    }

    const permission = await Notification.requestPermission();
    setPermission(permission);

    if (permission === 'granted') {
      await registerPushNotifications();
      setSettings(prev => ({ ...prev, enabled: true }));
    } else {
      toast.error('Notification permission denied');
    }
  };

  const updateSettings = async (newSettings: NotificationSettings) => {
    setSettings(newSettings);
    localStorage.setItem('notification-settings', JSON.stringify(newSettings));

    // Update backend subscription
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.warn('No auth token available for updating notification settings');
        return;
      }

      const response = await fetch('/api/v1/notifications/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newSettings)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to update notification settings:', error);
      // Don't show user error for settings sync as local storage still works
    }
  };

  const addNotification = (notification: Omit<PushNotification, 'id' | 'timestamp' | 'read'>) => {
    // Check if this type of notification is enabled
    const typeSettings = {
      'video_ready': settings.videoUpdates,
      'payment_success': settings.paymentUpdates,
      'request_approved': settings.requestUpdates,
      'system': settings.systemUpdates,
      'promotional': settings.promotional
    };

    if (!settings.enabled || !typeSettings[notification.type]) {
      return; // Don't add notification if type is disabled
    }

    const newNotification: PushNotification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false
    };

    setNotifications(prev => {
      const updated = [newNotification, ...prev].slice(0, 50); // Keep last 50 notifications
      localStorage.setItem('notifications', JSON.stringify(updated));
      return updated;
    });

    // Show browser notification if permission granted
    if (permission === 'granted' && settings.enabled) {
      showBrowserNotification(newNotification);
    }
  };

  const showBrowserNotification = (notification: PushNotification) => {
    // Check quiet hours
    if (settings.quietHours.enabled) {
      const now = new Date();
      const currentTime = now.getHours() * 100 + now.getMinutes();
      const startTime = parseInt(settings.quietHours.start.replace(':', ''));
      const endTime = parseInt(settings.quietHours.end.replace(':', ''));
      
      if (startTime > endTime) {
        // Overnight quiet hours (e.g., 22:00 to 08:00)
        if (currentTime >= startTime || currentTime <= endTime) {
          return;
        }
      } else {
        // Same day quiet hours
        if (currentTime >= startTime && currentTime <= endTime) {
          return;
        }
      }
    }

    const options: NotificationOptions = {
      body: notification.body,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      data: {
        id: notification.id,
        actionUrl: notification.actionUrl
      }
    };

    const browserNotification = new Notification(notification.title, options);
    
    // Add vibration if supported
    if ('vibrate' in navigator && navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }

    // Handle notification click
    browserNotification.onclick = () => {
      if (notification.actionUrl) {
        window.open(notification.actionUrl, '_blank');
      }
      browserNotification.close();
    };
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      );
      localStorage.setItem('notifications', JSON.stringify(updated));
      return updated;
    });
  };

  const markAllAsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      localStorage.setItem('notifications', JSON.stringify(updated));
      return updated;
    });
  };

  const deleteNotification = (notificationId: string) => {
    setNotifications(prev => {
      const updated = prev.filter(n => n.id !== notificationId);
      localStorage.setItem('notifications', JSON.stringify(updated));
      return updated;
    });
  };

  const getNotificationIcon = (type: PushNotification['type']) => {
    switch (type) {
      case 'video_ready':
        return <Heart className="w-5 h-5 text-pink-500" />;
      case 'payment_success':
        return <Check className="w-5 h-5 text-green-500" />;
      case 'request_approved':
        return <Check className="w-5 h-5 text-blue-500" />;
      case 'system':
        return <Info className="w-5 h-5 text-gray-500" />;
      case 'promotional':
        return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Development helper function - can be called from browser console for testing
  if (process.env.NODE_ENV === 'development') {
    (window as any).testNotification = (type: PushNotification['type'] = 'system') => {
      addNotification({
        title: 'Test Notification',
        body: `This is a test ${type} notification`,
        type,
        priority: 'normal'
      });
    };
  }

  return (
    <>
      {/* Notification Bell */}
      <div className="relative">
        <button
          onClick={() => setShowNotifications(true)}
          className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <Bell className="w-6 h-6" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Notifications Panel */}
      {showNotifications && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Notifications</h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowSettings(true)}
                    className="p-2 text-gray-400 hover:text-gray-600"
                  >
                    <Settings className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="p-2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="mt-2 text-sm text-pink-600 hover:text-pink-700"
                >
                  Mark all as read
                </button>
              )}
            </div>
            
            <div className="overflow-y-auto max-h-[60vh]">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Bell className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No notifications yet</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {notifications.map(notification => (
                    <div
                      key={notification.id}
                      className={`p-4 hover:bg-gray-50 cursor-pointer ${
                        !notification.read ? 'bg-pink-50' : ''
                      }`}
                      onClick={() => {
                        markAsRead(notification.id);
                        if (notification.actionUrl) {
                          window.location.href = notification.actionUrl;
                        }
                      }}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className={`text-sm font-medium ${
                              !notification.read ? 'text-gray-900' : 'text-gray-700'
                            }`}>
                              {notification.title}
                            </h3>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(notification.id);
                              }}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {notification.body}
                          </p>
                          <p className="text-xs text-gray-400 mt-2">
                            {notification.timestamp.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Notification Settings</h2>
                <button
                  onClick={() => setShowSettings(false)}
                  className="p-2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Enable Notifications */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Push Notifications</h3>
                  <p className="text-sm text-gray-500">Get notified about important updates</p>
                </div>
                <button
                  onClick={permission === 'granted' ? 
                    () => updateSettings({ ...settings, enabled: !settings.enabled }) :
                    requestPermission
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.enabled && permission === 'granted' ? 'bg-pink-600' : 'bg-gray-200'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.enabled && permission === 'granted' ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>

              {permission === 'granted' && settings.enabled && (
                <>
                  {/* Notification Types */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Notification Types</h4>
                    
                    {[
                      { key: 'videoUpdates', label: 'Video Updates', desc: 'When your videos are ready' },
                      { key: 'paymentUpdates', label: 'Payment Updates', desc: 'Payment confirmations and receipts' },
                      { key: 'requestUpdates', label: 'Request Updates', desc: 'Status changes for your requests' },
                      { key: 'systemUpdates', label: 'System Updates', desc: 'Important system announcements' },
                      { key: 'promotional', label: 'Promotional', desc: 'Special offers and new features' },
                    ].map(({ key, label, desc }) => (
                      <div key={key} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{label}</p>
                          <p className="text-sm text-gray-500">{desc}</p>
                        </div>
                        <button
                          onClick={() => updateSettings({
                            ...settings,
                            [key]: !settings[key as keyof NotificationSettings]
                          })}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            settings[key as keyof NotificationSettings] ? 'bg-pink-600' : 'bg-gray-200'
                          }`}
                        >
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            settings[key as keyof NotificationSettings] ? 'translate-x-6' : 'translate-x-1'
                          }`} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Quiet Hours */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">Quiet Hours</h4>
                        <p className="text-sm text-gray-500">Disable notifications during specific hours</p>
                      </div>
                      <button
                        onClick={() => updateSettings({
                          ...settings,
                          quietHours: { ...settings.quietHours, enabled: !settings.quietHours.enabled }
                        })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          settings.quietHours.enabled ? 'bg-pink-600' : 'bg-gray-200'
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          settings.quietHours.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                    
                    {settings.quietHours.enabled && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Start</label>
                          <input
                            type="time"
                            value={settings.quietHours.start}
                            onChange={(e) => updateSettings({
                              ...settings,
                              quietHours: { ...settings.quietHours, start: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">End</label>
                          <input
                            type="time"
                            value={settings.quietHours.end}
                            onChange={(e) => updateSettings({
                              ...settings,
                              quietHours: { ...settings.quietHours, end: e.target.value }
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {permission === 'denied' && (
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    Notifications are blocked. Please enable them in your browser settings.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PushNotificationManager;
