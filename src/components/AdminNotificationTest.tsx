import React, { useState } from 'react';
import { Send, Bell, Users, MessageSquare, AlertCircle, Check } from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { useAuth } from '../contexts/AuthContext';

interface NotificationTestFormData {
  title: string;
  message: string;
  category: 'booking' | 'reminder' | 'update' | 'marketing' | 'system';
  priority: 'high' | 'normal' | 'low';
  targetType: 'all' | 'specific';
  userIds: string;
}

const AdminNotificationTest: React.FC = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState<NotificationTestFormData>({
    title: '',
    message: '',
    category: 'system',
    priority: 'normal',
    targetType: 'all',
    userIds: ''
  });
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || user.role !== 'admin') {
      setError('Admin access required');
      return;
    }

    if (!formData.title || !formData.message) {
      setError('Title and message are required');
      return;
    }

    setSending(true);
    setError(null);
    setSuccess(null);

    try {
      const targetAudience = formData.targetType === 'all' 
        ? { segments: ['all_users'] }
        : { userIds: formData.userIds.split(',').map(id => id.trim()).filter(id => id) };

      await notificationService.sendNotification({
        title: formData.title,
        body: formData.message,
        category: formData.category,
        priority: formData.priority,
        targetAudience
      });

      setSuccess('Notification sent successfully!');
      
      // Reset form
      setFormData({
        title: '',
        message: '',
        category: 'system',
        priority: 'normal',
        targetType: 'all',
        userIds: ''
      });
    } catch (err) {
      console.error('Failed to send notification:', err);
      setError('Failed to send notification. The API may not be fully implemented yet.');
    } finally {
      setSending(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Admin Access Required</h3>
          <p className="text-gray-600">This feature is only available to administrators.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Send className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Send Test Notification</h2>
          <p className="text-gray-600">Send notifications to users for testing the notification system</p>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border-l-4 border-l-green-400 rounded-lg">
          <div className="flex items-center">
            <Check className="w-5 h-5 text-green-500 mr-2" />
            <p className="text-sm text-green-700">{success}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-l-red-400 rounded-lg">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notification Title
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter notification title..."
            required
          />
        </div>

        {/* Message */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Message
          </label>
          <textarea
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter notification message..."
            required
          />
        </div>

        {/* Category and Priority */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="system">System</option>
              <option value="booking">Booking</option>
              <option value="reminder">Reminder</option>
              <option value="update">Update</option>
              <option value="marketing">Marketing</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        {/* Target Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Target Audience
          </label>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="radio"
                name="targetType"
                value="all"
                checked={formData.targetType === 'all'}
                onChange={(e) => setFormData({ ...formData, targetType: e.target.value as any })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <span className="ml-3 text-sm text-gray-700 flex items-center">
                <Users className="w-4 h-4 mr-1" />
                All Users
              </span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="targetType"
                value="specific"
                checked={formData.targetType === 'specific'}
                onChange={(e) => setFormData({ ...formData, targetType: e.target.value as any })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <span className="ml-3 text-sm text-gray-700">Specific Users</span>
            </label>
          </div>

          {formData.targetType === 'specific' && (
            <div className="mt-3">
              <input
                type="text"
                value={formData.userIds}
                onChange={(e) => setFormData({ ...formData, userIds: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter user IDs separated by commas (e.g., 1, 2, 3)"
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter comma-separated user IDs for targeted notifications
              </p>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={sending}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 flex items-center space-x-2"
          >
            {sending ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Notification</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminNotificationTest;
