import React from 'react';
import { X, Play } from 'lucide-react';

interface DemoVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DemoVideoModal: React.FC<DemoVideoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-peach text-white p-6 relative">
          <h3 className="text-2xl font-display font-semibold text-center">
            Wedding Studio Demo Video
          </h3>
          <p className="text-center text-white/90 mt-2">
            See how AI transforms photos into cinematic wedding videos
          </p>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors duration-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Content */}
        <div className="p-6">
          <div className="aspect-video bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl overflow-hidden relative">
            {/* Placeholder for actual demo video */}
            <img 
              src="https://images.unsplash.com/photo-1519741497674-611481863552?w=800&h=450&fit=crop" 
              alt="Wedding Demo"
              className="w-full h-full object-cover"
            />
            
            {/* Play Overlay */}
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform duration-300">
                <Play className="w-10 h-10 text-white ml-1" />
              </div>
            </div>
            
            {/* Demo Features Overlay */}
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-black/50 backdrop-blur-sm rounded-lg p-4">
                <div className="grid grid-cols-3 gap-4 text-white text-center">
                  <div>
                    <div className="text-lg font-bold">5min</div>
                    <div className="text-xs opacity-90">Processing Time</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold">HD</div>
                    <div className="text-xs opacity-90">Quality</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold">4 Styles</div>
                    <div className="text-xs opacity-90">Available</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Demo Steps */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gradient-wedding rounded-xl">
              <div className="w-8 h-8 bg-gradient-peach rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-white font-bold text-sm">1</span>
              </div>
              <div className="text-sm font-medium text-gray-900">Upload Photos</div>
              <div className="text-xs text-gray-600">Your wedding images</div>
            </div>
            
            <div className="text-center p-4 bg-gradient-wedding rounded-xl">
              <div className="w-8 h-8 bg-gradient-mint rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-white font-bold text-sm">2</span>
              </div>
              <div className="text-sm font-medium text-gray-900">AI Processing</div>
              <div className="text-xs text-gray-600">Smart analysis</div>
            </div>
            
            <div className="text-center p-4 bg-gradient-wedding rounded-xl">
              <div className="w-8 h-8 bg-gradient-lavender rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-white font-bold text-sm">3</span>
              </div>
              <div className="text-sm font-medium text-gray-900">Video Creation</div>
              <div className="text-xs text-gray-600">Cinematic scenes</div>
            </div>
            
            <div className="text-center p-4 bg-gradient-wedding rounded-xl">
              <div className="w-8 h-8 bg-gradient-teal rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-white font-bold text-sm">4</span>
              </div>
              <div className="text-sm font-medium text-gray-900">Download</div>
              <div className="text-xs text-gray-600">HD quality result</div>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-6 text-center">
            <button
              onClick={onClose}
              className="btn-primary mr-4"
            >
              Try It FREE Now
            </button>
            <button
              onClick={onClose}
              className="btn-outline"
            >
              Learn More
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemoVideoModal;
