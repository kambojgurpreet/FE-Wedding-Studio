import React, { useState, useEffect } from 'react';
import { Bell, Shield, Clock, Smartphone, Mail, MessageSquare, Settings, Check, X, RefreshCw, AlertCircle, Info, Star } from 'lucide-react';
import { notificationService, NotificationPreferences, UserSubscription } from '../services/notificationService';
import { useAuth } from '../contexts/AuthContext';

const NotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>('default');

  useEffect(() => {
    loadNotificationSettings();
    checkPermissionStatus();
  }, []);

  const loadNotificationSettings = async () => {
    setLoading(true);
    setError(null);

    try {
      const [prefsData, subsData] = await Promise.all([
        notificationService.getPreferences(),
        notificationService.getUserSubscriptions()
      ]);

      setPreferences(prefsData);
      setSubscriptions(subsData);
    } catch (err) {
      console.error('Failed to load notification settings:', err);
      setError('Failed to load notification settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const checkPermissionStatus = () => {
    if ('Notification' in window) {
      setPermissionStatus(Notification.permission);
    }
  };

  const requestNotificationPermission = async () => {
    try {
      const permission = await notificationService.requestPermission();
      setPermissionStatus(permission);
      
      if (permission === 'granted') {
        setSuccess('Notification permissions granted! You can now receive push notifications.');
        // Reload subscriptions to get the new subscription
        const subsData = await notificationService.getUserSubscriptions();
        setSubscriptions(subsData);
      }
    } catch (err) {
      console.error('Failed to request notification permission:', err);
      setError('Failed to enable notifications. Please try again.');
    }
  };

  const updatePreferences = async (newPreferences: Partial<NotificationPreferences>) => {
    if (!preferences) return;

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const updatedPrefs = await notificationService.updatePreferences({
        ...preferences,
        ...newPreferences
      });
      
      setPreferences(updatedPrefs);
      setSuccess('Notification preferences updated successfully!');
    } catch (err) {
      console.error('Failed to update preferences:', err);
      setError('Failed to update preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const unsubscribeDevice = async (subscription: UserSubscription) => {
    try {
      await notificationService.unsubscribeUser();
      setSubscriptions(prev => prev.filter(sub => sub.endpoint !== subscription.endpoint));
      setSuccess('Device unsubscribed successfully!');
    } catch (err) {
      console.error('Failed to unsubscribe device:', err);
      setError('Failed to unsubscribe device. Please try again.');
    }
  };

  const CategoryToggle: React.FC<{
    label: string;
    description: string;
    icon: React.ReactNode;
    enabled: boolean;
    onChange: (enabled: boolean) => void;
    disabled?: boolean;
  }> = ({ label, description, icon, enabled, onChange, disabled }) => (
    <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-colors">
      <div className="flex items-start space-x-3">
        <div className="p-2 bg-gray-100 rounded-lg">
          {icon}
        </div>
        <div className="flex-1">
          <h3 className="font-medium text-gray-900">{label}</h3>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>
      </div>
      <button
        onClick={() => onChange(!enabled)}
        disabled={disabled || saving}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 ${
          enabled ? 'bg-primary-600' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  const TimeSlotInput: React.FC<{
    label: string;
    start: string;
    end: string;
    onChange: (start: string, end: string) => void;
    disabled?: boolean;
  }> = ({ label, start, end, onChange, disabled }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="flex items-center space-x-2">
        <input
          type="time"
          value={start}
          onChange={(e) => onChange(e.target.value, end)}
          disabled={disabled || saving}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50"
        />
        <span className="text-gray-500">to</span>
        <input
          type="time"
          value={end}
          onChange={(e) => onChange(start, e.target.value)}
          disabled={disabled || saving}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50"
        />
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-primary-600 animate-spin mx-auto mb-4" />
          <h2 className="text-lg font-medium text-gray-900 mb-2">Loading notification settings</h2>
          <p className="text-gray-600">Please wait while we fetch your preferences...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Bell className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Notification Settings</h1>
              <p className="text-gray-600">Manage how and when you receive notifications</p>
            </div>
          </div>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-l-red-400 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border-l-4 border-l-green-400 rounded-lg">
            <div className="flex items-center">
              <Check className="w-5 h-5 text-green-500 mr-2" />
              <p className="text-sm text-green-700">{success}</p>
            </div>
          </div>
        )}

        <div className="grid gap-8">
          {/* Browser Permissions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-6">
              <Shield className="w-5 h-5 text-primary-600" />
              <h2 className="text-lg font-semibold text-gray-900">Browser Permissions</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">Push Notifications</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Receive real-time notifications in your browser
                  </p>
                  <div className="mt-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      permissionStatus === 'granted' 
                        ? 'bg-green-100 text-green-800'
                        : permissionStatus === 'denied'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {permissionStatus === 'granted' && 'Enabled'}
                      {permissionStatus === 'denied' && 'Blocked'}
                      {permissionStatus === 'default' && 'Not Set'}
                    </span>
                  </div>
                </div>
                {permissionStatus !== 'granted' && (
                  <button
                    onClick={requestNotificationPermission}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors duration-200"
                  >
                    Enable Notifications
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Notification Categories */}
          {preferences && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <Settings className="w-5 h-5 text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-900">Notification Categories</h2>
              </div>

              <div className="space-y-4">
                <CategoryToggle
                  label="Booking Updates"
                  description="Get notified about booking confirmations, changes, and reminders"
                  icon={<Bell className="w-4 h-4 text-gray-600" />}
                  enabled={preferences.categories.booking}
                  onChange={(enabled) => updatePreferences({
                    categories: { ...preferences.categories, booking: enabled }
                  })}
                />

                <CategoryToggle
                  label="Reminders"
                  description="Receive reminders for upcoming events and important dates"
                  icon={<Clock className="w-4 h-4 text-gray-600" />}
                  enabled={preferences.categories.reminder}
                  onChange={(enabled) => updatePreferences({
                    categories: { ...preferences.categories, reminder: enabled }
                  })}
                />

                <CategoryToggle
                  label="System Updates"
                  description="Stay informed about app updates, new features, and improvements"
                  icon={<RefreshCw className="w-4 h-4 text-gray-600" />}
                  enabled={preferences.categories.update}
                  onChange={(enabled) => updatePreferences({
                    categories: { ...preferences.categories, update: enabled }
                  })}
                />

                <CategoryToggle
                  label="Marketing & Promotions"
                  description="Receive offers, promotions, and marketing communications"
                  icon={<Star className="w-4 h-4 text-gray-600" />}
                  enabled={preferences.categories.marketing}
                  onChange={(enabled) => updatePreferences({
                    categories: { ...preferences.categories, marketing: enabled }
                  })}
                />

                <CategoryToggle
                  label="System Notifications"
                  description="Important system messages and security alerts"
                  icon={<Shield className="w-4 h-4 text-gray-600" />}
                  enabled={preferences.categories.system}
                  onChange={(enabled) => updatePreferences({
                    categories: { ...preferences.categories, system: enabled }
                  })}
                />
              </div>
            </div>
          )}

          {/* Communication Channels */}
          {preferences && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <MessageSquare className="w-5 h-5 text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-900">Communication Channels</h2>
              </div>

              <div className="space-y-4">
                <CategoryToggle
                  label="Push Notifications"
                  description="Receive notifications directly in your browser or device"
                  icon={<Smartphone className="w-4 h-4 text-gray-600" />}
                  enabled={preferences.channels.push}
                  onChange={(enabled) => updatePreferences({
                    channels: { ...preferences.channels, push: enabled }
                  })}
                />

                <CategoryToggle
                  label="Email Notifications"
                  description="Receive notifications via email"
                  icon={<Mail className="w-4 h-4 text-gray-600" />}
                  enabled={preferences.channels.email}
                  onChange={(enabled) => updatePreferences({
                    channels: { ...preferences.channels, email: enabled }
                  })}
                />
              </div>
            </div>
          )}

          {/* Notification Frequency */}
          {preferences && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <Clock className="w-5 h-5 text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-900">Notification Frequency</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-3 block">
                    How often would you like to receive notifications?
                  </label>
                  <div className="space-y-2">
                    {['all', 'important', 'minimal'].map((frequency) => (
                      <label key={frequency} className="flex items-center">
                        <input
                          type="radio"
                          name="frequency"
                          value={frequency}
                          checked={preferences.frequency === frequency}
                          onChange={(e) => updatePreferences({ frequency: e.target.value as any })}
                          disabled={saving}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 disabled:opacity-50"
                        />
                        <span className="ml-3 text-sm text-gray-700 capitalize">
                          {frequency === 'all' && 'All notifications'}
                          {frequency === 'important' && 'Important notifications only'}
                          {frequency === 'minimal' && 'Essential notifications only'}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Do Not Disturb */}
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-medium text-gray-900">Do Not Disturb</h3>
                      <p className="text-sm text-gray-600">Pause notifications during specific hours</p>
                    </div>
                    <button
                      onClick={() => updatePreferences({
                        doNotDisturb: {
                          ...preferences.doNotDisturb,
                          enabled: !preferences.doNotDisturb.enabled
                        }
                      })}
                      disabled={saving}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 ${
                        preferences.doNotDisturb.enabled ? 'bg-primary-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                          preferences.doNotDisturb.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {preferences.doNotDisturb.enabled && (
                    <TimeSlotInput
                      label="Quiet Hours"
                      start={preferences.doNotDisturb.start}
                      end={preferences.doNotDisturb.end}
                      onChange={(start, end) => updatePreferences({
                        doNotDisturb: { ...preferences.doNotDisturb, start, end }
                      })}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Device Subscriptions */}
          {subscriptions.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <Smartphone className="w-5 h-5 text-primary-600" />
                <h2 className="text-lg font-semibold text-gray-900">Connected Devices</h2>
              </div>

              <div className="space-y-4">
                {subscriptions.map((subscription, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-white rounded-lg">
                        <Smartphone className="w-4 h-4 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {subscription.browser} on {subscription.os}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {subscription.deviceType} • Subscribed {new Date(subscription.subscribedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => unsubscribeDevice(subscription)}
                      className="px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    >
                      Unsubscribe
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={loadNotificationSettings}
              disabled={saving}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors duration-200 disabled:opacity-50 flex items-center space-x-2"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>Refresh Settings</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
