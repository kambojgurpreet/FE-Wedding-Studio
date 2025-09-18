import React, { useState } from 'react';
import { VideoGallery } from '../components/VideoGallery';
import { VideoGenerationWizard } from '../components/VideoGenerationWizard';
import { Video, Sparkles, Clock, Zap, Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const VideosPage = () => {
  const { user } = useAuth();
  const [showWizard, setShowWizard] = useState(false);

  const handleVideoGenerated = (videoUrl: string) => {
    setShowWizard(false);
    // The VideoGallery will refresh automatically
  };

  const features = [
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: 'AI-Powered Generation',
      description: 'Transform your wedding photos into cinematic videos using advanced AI technology'
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: 'Multiple Durations',
      description: 'Choose from 5, 10, or 15-second videos to fit your social media needs'
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'Multiple Styles',
      description: 'Select from romantic, cinematic, elegant, or dramatic styles to match your vision'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="bg-white/60 backdrop-blur-sm border-b border-white/30">
            <div className="px-6 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Video className="w-8 h-8 text-pink-500 mr-3" />
                  <h1 className="text-2xl font-bold text-gray-800">AI Video Generation</h1>
                </div>
                
                <div className="flex items-center space-x-4">
                  {user && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Sparkles className="w-4 h-4" />
                      <span>{user.free_demos_limit - user.free_demos_used} free generations</span>
                    </div>
                  )}
                  
                  <button
                    onClick={() => setShowWizard(true)}
                    className="flex items-center px-3 py-2 border border-white/30 rounded-lg text-sm hover:bg-white/60 hover:scale-105 transition-all duration-300 shadow-sm"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    New Video Request
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 bg-pink-50/60 backdrop-blur-sm">
            <div className="space-y-8">
              {/* Hero Section */}
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full mb-6 shadow-lg shadow-pink-500/25">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Transform your wedding photos into stunning cinematic videos with our advanced AI technology. 
                  Create professional-quality videos in minutes, not hours.
                </p>
              </div>

              {/* Features */}
              <div className="grid md:grid-cols-3 gap-6">
                {features.map((feature, index) => (
                  <div key={index} className="bg-white/60 backdrop-blur-sm rounded-lg p-6 text-center border border-white/30 hover:shadow-lg hover:scale-105 transition-all duration-300">
                    <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg shadow-pink-500/25">
                      {feature.icon}
                    </div>
                    <h3 className="text-lg font-semibold mb-3 text-gray-800">{feature.title}</h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                ))}
              </div>

              {/* Video Gallery */}
              <VideoGallery userId={user?.id} />
            </div>
          </div>
        </div>
      </div>

      {/* Generation Wizard Modal */}
      {showWizard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[95vh] overflow-y-auto shadow-2xl">
            <VideoGenerationWizard
              onComplete={handleVideoGenerated}
              onCancel={() => setShowWizard(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default VideosPage;
