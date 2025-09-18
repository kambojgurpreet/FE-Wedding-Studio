import React from 'react';
import { Database, Server, HardDrive, Activity, RefreshCw } from 'lucide-react';

const AdminDatabase: React.FC = () => {
  const dbStats = [
    { name: 'Total Users', value: '2,340', icon: Database },
    { name: 'Total Videos', value: '15,620', icon: HardDrive },
    { name: 'Storage Used', value: '1.2 TB', icon: Server },
    { name: 'Active Sessions', value: '145', icon: Activity },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Database className="w-6 h-6 text-primary-600 mr-3" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Database Management</h1>
            <p className="text-gray-600">Monitor database performance and manage data</p>
          </div>
        </div>
        <button className="btn-primary flex items-center">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Stats
        </button>
      </div>

      {/* Database Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {dbStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <Icon className="w-8 h-8 text-primary-500 mr-3" />
                <div>
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.name}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Database Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Database Operations</h3>
          
          <div className="space-y-3">
            <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="font-medium text-gray-900">Backup Database</div>
              <div className="text-sm text-gray-600">Create a full database backup</div>
            </button>
            
            <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="font-medium text-gray-900">Optimize Tables</div>
              <div className="text-sm text-gray-600">Optimize database tables for better performance</div>
            </button>
            
            <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="font-medium text-gray-900">Clean Temporary Data</div>
              <div className="text-sm text-gray-600">Remove temporary files and cache</div>
            </button>
            
            <button className="w-full text-left p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors text-red-700">
              <div className="font-medium">Reset Database</div>
              <div className="text-sm">⚠️ This will delete all data permanently</div>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="text-sm font-medium text-gray-900">Database Backup</div>
                <div className="text-xs text-gray-600">2 hours ago</div>
              </div>
              <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Success</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="text-sm font-medium text-gray-900">Table Optimization</div>
                <div className="text-xs text-gray-600">1 day ago</div>
              </div>
              <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Success</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="text-sm font-medium text-gray-900">Cache Cleanup</div>
                <div className="text-xs text-gray-600">2 days ago</div>
              </div>
              <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Success</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Health */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-gray-600 mb-2">CPU Usage</div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '35%' }}></div>
            </div>
            <div className="text-sm text-gray-900 mt-1">35%</div>
          </div>
          
          <div>
            <div className="text-sm text-gray-600 mb-2">Memory Usage</div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '68%' }}></div>
            </div>
            <div className="text-sm text-gray-900 mt-1">68%</div>
          </div>
          
          <div>
            <div className="text-sm text-gray-600 mb-2">Storage Usage</div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-red-500 h-2 rounded-full" style={{ width: '82%' }}></div>
            </div>
            <div className="text-sm text-gray-900 mt-1">82%</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDatabase;
