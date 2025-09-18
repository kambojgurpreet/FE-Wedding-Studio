import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Upload, Video } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const DashboardPage = () => {
  const { user } = useAuth();

  const stats = [
    {
      icon: <Video className="w-6 h-6" />,
      label: 'Videos Created',
      value: '2',
      color: 'bg-gradient-to-r from-pink-500 to-rose-500'
    },
    {
      icon: <Heart className="w-6 h-6" />,
      label: 'Free Videos Left',
      value: user ? (user.free_demos_limit - user.free_demos_used).toString() : '0',
      color: 'bg-gradient-to-r from-pink-500 to-rose-500'
    },
    {
      icon: <Upload className="w-6 h-6" />,
      label: 'Photos Uploaded',
      value: '24',
      color: 'bg-gradient-to-r from-pink-500 to-rose-500'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 min-h-[calc(100vh-3rem)]">
          {/* Header */}
          <div className="bg-white/60 backdrop-blur-sm border-b border-white/20 rounded-t-xl">
            <div className="px-6 py-8">
              <h1 className="text-4xl font-bold mb-2 text-gray-800">
                Welcome back, {user?.full_name || 'User'}! 👋
              </h1>
              <p className="text-xl text-gray-600">
                Create magical wedding videos with our AI-powered platform
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-8 bg-pink-50/60 backdrop-blur-sm">
            {/* Stats Grid */}
            <div className="grid md:grid-cols-3 gap-6">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-6 hover:scale-105 transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
                      <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                    <div className={`w-12 h-12 ${stat.color} rounded-full flex items-center justify-center text-white shadow-md`}>
                      {stat.icon}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-8 text-center hover:scale-105 transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Upload className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-4 text-gray-800">Create AI Video</h3>
                <p className="text-gray-600 mb-6">
                  Transform your wedding photos into stunning cinematic videos with AI
                </p>
                <Link to="/videos" className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-3 rounded-xl hover:from-pink-600 hover:to-rose-600 transition-all duration-300 hover:scale-105 shadow-lg shadow-pink-500/25 font-medium">
                  Start Creating
                </Link>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-8 text-center hover:scale-105 transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Video className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-4 text-gray-800">View Your Videos</h3>
                <p className="text-gray-600 mb-6">
                  See all your AI-generated videos and download them
                </p>
                <Link to="/videos" className="border-2 border-pink-500 text-pink-600 px-6 py-3 rounded-xl hover:bg-pink-50 transition-all duration-300 hover:scale-105 font-medium">
                  Browse Videos
                </Link>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">
                Recent Activity
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 p-3 bg-white/40 backdrop-blur-sm border border-white/20 rounded-xl hover:scale-105 transition-all duration-300">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center shadow-sm">
                      <Video className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Wedding Video #2</p>
                      <p className="text-sm text-gray-600">Created today</p>
                    </div>
                  </div>
                  <span className="bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-xs font-medium">
                    Completed
                  </span>
                </div>
                
                <div className="flex items-center justify-between py-3 p-3 bg-white/40 backdrop-blur-sm border border-white/20 rounded-xl hover:scale-105 transition-all duration-300">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center shadow-sm">
                      <Upload className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Photos Uploaded</p>
                      <p className="text-sm text-gray-600">2 hours ago</p>
                    </div>
                  </div>
                  <span className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-xs font-medium">
                    12 photos
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
