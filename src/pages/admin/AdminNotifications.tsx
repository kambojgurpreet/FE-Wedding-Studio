import React from 'react';
import { Bell, Settings, Send, Users, AlertTriangle } from 'lucide-react';

const AdminNotifications: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Bell className="w-6 h-6 text-primary-600 mr-3" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Notification Management</h1>
            <p className="text-gray-600">Send notifications and manage user communication</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Send Notification */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Send New Notification</h3>
            
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notification Type
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                  <option>General Announcement</option>
                  <option>System Update</option>
                  <option>Maintenance Notice</option>
                  <option>Feature Release</option>
                  <option>Security Alert</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Audience
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                  <option>All Users</option>
                  <option>Free Tier Users</option>
                  <option>Plus Tier Users</option>
                  <option>Premium Tier Users</option>
                  <option>Admin Users</option>
                  <option>Unverified Users</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter notification title..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message
                </label>
                <textarea
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter notification message..."
                ></textarea>
              </div>

              <div className="flex items-center space-x-2">
                <input type="checkbox" id="immediate" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                <label htmlFor="immediate" className="text-sm text-gray-700">Send immediately</label>
              </div>

              <div className="flex items-center space-x-2">
                <input type="checkbox" id="email" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                <label htmlFor="email" className="text-sm text-gray-700">Also send via email</label>
              </div>

              <button
                type="submit"
                className="btn-primary flex items-center"
              >
                <Send className="w-4 h-4 mr-2" />
                Send Notification
              </button>
            </form>
          </div>
        </div>

        {/* Notification Stats */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Notification Stats</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Users className="w-4 h-4 text-blue-500 mr-2" />
                  <span className="text-sm text-gray-600">Total Recipients</span>
                </div>
                <span className="text-sm font-medium text-gray-900">2,340</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Bell className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-sm text-gray-600">Delivered Today</span>
                </div>
                <span className="text-sm font-medium text-gray-900">89</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertTriangle className="w-4 h-4 text-yellow-500 mr-2" />
                  <span className="text-sm text-gray-600">Failed Delivery</span>
                </div>
                <span className="text-sm font-medium text-gray-900">3</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Settings</h3>
              <Settings className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Auto-notifications</span>
                <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Email notifications</span>
                <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" defaultChecked />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">System alerts</span>
                <input type="checkbox" className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" defaultChecked />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Notifications */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Notifications</h3>
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            {[
              { type: 'System Update', title: 'New AI Features Available', recipients: 2340, sent: '2 hours ago', status: 'delivered' },
              { type: 'Maintenance', title: 'Scheduled Maintenance Notice', recipients: 2340, sent: '1 day ago', status: 'delivered' },
              { type: 'Feature Release', title: 'Mobile App Update', recipients: 1850, sent: '3 days ago', status: 'delivered' },
              { type: 'Security Alert', title: 'Password Policy Update', recipients: 2340, sent: '1 week ago', status: 'delivered' },
            ].map((notification, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">{notification.title}</span>
                    <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                      {notification.type}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    Sent to {notification.recipients} users • {notification.sent}
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                    {notification.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminNotifications;
