import React, { useState, useEffect } from 'react';
import { getFullImageUrl } from '../utils/imageUtils';
import {
  Wand2,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader,
  Download,
  RefreshCw
} from 'lucide-react';

interface VideoGenerationWizardProps {
  onComplete?: (videoUrl: string) => void;
  onCancel?: () => void;
}

interface Asset {
  id: number;
  filename: string;
  title: string;
  file_url: string;
  content_type: string;
  file_size: number;
}

interface VideoJob {
  job_id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  result_video_url?: string;
  error_message?: string;
  estimated_completion: string;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const VideoGenerationWizard: React.FC<VideoGenerationWizardProps> = ({
  onComplete,
  onCancel
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedImages, setSelectedImages] = useState<Asset[]>([]);
  const [userAssets, setUserAssets] = useState<Asset[]>([]);
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('cinematic');
  const [duration, setDuration] = useState(5);
  const [loading, setLoading] = useState(false);
  const [generationJob, setGenerationJob] = useState<VideoJob | null>(null);
  const [suggestedPrompts, setSuggestedPrompts] = useState<any>(null);

  useEffect(() => {
    loadUserAssets();
    loadPromptSuggestions();
  }, []);

  const loadUserAssets = async () => {
    try {
      const token = localStorage.getItem('wedding_studio_token');
      const response = await fetch(`${API_BASE_URL}/assets/my-assets?asset_type=photo`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const assets = await response.json();
        setUserAssets(assets);
      }
    } catch (error) {
      console.error('Failed to load assets:', error);
    }
  };

  const loadPromptSuggestions = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/videos/prompts/suggestions`);
      if (response.ok) {
        const suggestions = await response.json();
        setSuggestedPrompts(suggestions);
      }
    } catch (error) {
      console.error('Failed to load prompt suggestions:', error);
    }
  };

  const toggleImageSelection = (asset: Asset) => {
    setSelectedImages(prev => {
      const isSelected = prev.some(img => img.id === asset.id);
      if (isSelected) {
        return prev.filter(img => img.id !== asset.id);
      } else if (prev.length < 10) {
        return [...prev, asset];
      }
      return prev;
    });
  };

  const generateVideo = async () => {
    if (!prompt.trim() || selectedImages.length === 0) {
      alert('Please provide a prompt and select at least one image');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('wedding_studio_token');
      console.log('Token for video generation:', token ? 'Token found' : 'No token found');
      
      const response = await fetch(`${API_BASE_URL}/videos/generate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          reference_images: selectedImages.map(img => img.file_url),
          duration,
          style
        })
      });

      if (response.ok) {
        const result = await response.json();
        setGenerationJob({
          job_id: result.job_id,
          status: 'queued',
          progress: 0,
          estimated_completion: result.estimated_completion
        });
        setCurrentStep(4);
        startJobPolling(result.job_id);
      } else {
        const error = await response.json();
        console.error('Video generation failed:', response.status, error);
        alert(`Failed to start video generation: ${error.detail || error.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Video generation failed:', error);
      alert('Failed to start video generation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const startJobPolling = (jobId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const token = localStorage.getItem('wedding_studio_token');
        const response = await fetch(`${API_BASE_URL}/videos/job/${jobId}/status`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const jobStatus = await response.json();
          setGenerationJob(jobStatus);

          if (jobStatus.status === 'completed' || jobStatus.status === 'failed') {
            clearInterval(pollInterval);
            if (jobStatus.status === 'completed' && jobStatus.result_video_url) {
              onComplete?.(jobStatus.result_video_url);
            }
          }
        }
      } catch (error) {
        console.error('Failed to poll job status:', error);
      }
    }, 3000); // Poll every 3 seconds
  };

  const VideoStyles = [
    { id: 'cinematic', name: 'Cinematic', description: 'Professional movie-like quality with smooth camera movements' },
    { id: 'realistic', name: 'Realistic', description: 'Natural, documentary-style footage' },
    { id: 'artistic', name: 'Artistic', description: 'Creative and stylized visuals' },
    { id: 'romantic', name: 'Romantic', description: 'Soft, warm lighting perfect for weddings' },
    { id: 'dramatic', name: 'Dramatic', description: 'High contrast with emotional intensity' }
  ];

  const StepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3, 4].map((step) => (
        <div key={step} className="flex items-center">
          <div className={`
            w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
            ${currentStep >= step ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-600'}
          `}>
            {step}
          </div>
          {step < 4 && (
            <div className={`
              w-16 h-1 mx-2
              ${currentStep > step ? 'bg-pink-600' : 'bg-gray-200'}
            `} />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center mb-4">
          <Wand2 className="w-8 h-8 text-pink-600 mr-2" />
          <h2 className="text-2xl font-bold text-gray-900">AI Video Generation</h2>
        </div>
        <p className="text-gray-600">Create stunning wedding videos with AI</p>
      </div>

      <StepIndicator />

      {/* Step 1: Select Images */}
      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Select Reference Images</h3>
            <p className="text-gray-600">Choose up to 10 images that will guide the video generation</p>
          </div>

          <div className="bg-pink-50 border border-pink-200 rounded-lg p-4">
            <p className="text-pink-800 text-sm">
              Selected: {selectedImages.length}/10 images
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {userAssets.map((asset) => {
              const isSelected = selectedImages.some(img => img.id === asset.id);
              return (
                <div
                  key={asset.id}
                  className={`
                    relative cursor-pointer border-2 rounded-lg overflow-hidden transition-all
                    ${isSelected ? 'border-pink-500 ring-2 ring-pink-200' : 'border-gray-200 hover:border-gray-300'}
                  `}
                  onClick={() => toggleImageSelection(asset)}
                >
                  <img
                    src={getFullImageUrl(asset.file_url) || asset.file_url}
                    alt={asset.title}
                    className="w-full h-32 object-cover"
                  />
                  {isSelected && (
                    <div className="absolute top-2 right-2">
                      <CheckCircle className="w-6 h-6 text-pink-600 bg-white rounded-full" />
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                    <p className="text-white text-xs truncate">{asset.title}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between">
            <button
              onClick={onCancel}
              className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => setCurrentStep(2)}
              disabled={selectedImages.length === 0}
              className="bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next: Describe Your Video
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Write Prompt */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Describe Your Video</h3>
            <p className="text-gray-600">Write a detailed description of the video you want to create</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video Description
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Example: Bride walking down the aisle in a beautiful garden setting with soft romantic lighting and gentle breeze..."
                className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-pink-500 focus:border-pink-500"
                maxLength={2000}
              />
              <p className="text-sm text-gray-500 mt-1">
                {prompt.length}/2000 characters
              </p>
            </div>

            {suggestedPrompts && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Suggested Prompts</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.entries(suggestedPrompts.categories).map(([category, prompts]) => (
                    <div key={category}>
                      <h5 className="text-sm font-medium text-gray-700 mb-2 capitalize">{category}</h5>
                      {(prompts as string[]).slice(0, 2).map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => setPrompt(suggestion)}
                          className="block w-full text-left text-sm text-gray-600 hover:text-pink-600 mb-1 transition-colors"
                        >
                          "{suggestion}"
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Back
            </button>
            <button
              onClick={() => setCurrentStep(3)}
              disabled={prompt.trim().length < 10}
              className="bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next: Choose Style
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Choose Style & Duration */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Choose Style & Duration</h3>
            <p className="text-gray-600">Select the visual style and length for your video</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Video Style
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {VideoStyles.map((videoStyle) => (
                  <button
                    key={videoStyle.id}
                    onClick={() => setStyle(videoStyle.id)}
                    className={`
                      p-4 border rounded-lg text-left transition-all
                      ${style === videoStyle.id
                        ? 'border-pink-500 bg-pink-50 ring-2 ring-pink-200'
                        : 'border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <h4 className="font-medium text-gray-900">{videoStyle.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">{videoStyle.description}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Duration: {duration} seconds
              </label>
              <input
                type="range"
                min="5"
                max="60"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb"
              />
              <div className="flex justify-between text-sm text-gray-500 mt-1">
                <span>5s</span>
                <span>30s</span>
                <span>60s</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Back
            </button>
            <button
              onClick={generateVideo}
              disabled={loading}
              className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-8 py-2 rounded-lg hover:from-pink-600 hover:to-rose-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Starting Generation...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  <span>Generate Video</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Generation Progress */}
      {currentStep === 4 && generationJob && (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Generating Your Video</h3>
            <p className="text-gray-600">AI is creating your wedding video using the latest technology</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                {generationJob.status === 'completed' ? (
                  <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-white" />
                  </div>
                ) : generationJob.status === 'failed' ? (
                  <AlertCircle className="w-8 h-8 text-red-500" />
                ) : (
                  <Loader className="w-8 h-8 text-pink-600 animate-spin" />
                )}
                <div>
                  <h4 className="font-medium text-gray-900 capitalize">
                    {generationJob.status === 'queued' ? 'In Queue' : generationJob.status}
                  </h4>
                  <p className="text-sm text-gray-600">
                    Job ID: {generationJob.job_id.slice(0, 8)}...
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">
                  {generationJob.progress}%
                </div>
              </div>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
              <div
                className="bg-gradient-to-r from-pink-500 to-rose-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${generationJob.progress}%` }}
              />
            </div>

            {generationJob.status === 'failed' && generationJob.error_message && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-red-800 text-sm">{generationJob.error_message}</p>
              </div>
            )}

            {generationJob.status === 'completed' && generationJob.result_video_url && (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800 font-medium">Video generation completed successfully!</p>
                </div>
                
                <video
                  controls
                  className="w-full max-w-2xl mx-auto rounded-lg"
                  src={generationJob.result_video_url}
                >
                  Your browser does not support the video tag.
                </video>

                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => window.open(generationJob.result_video_url, '_blank')}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                  >
                    <Download className="w-5 h-5" />
                    <span>Download</span>
                  </button>
                  <button
                    onClick={() => {
                      onComplete?.(generationJob.result_video_url!);
                    }}
                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span>Use This Video</span>
                  </button>
                </div>
              </div>
            )}

            {(generationJob.status === 'queued' || generationJob.status === 'processing') && (
              <div className="text-center text-sm text-gray-600">
                <Clock className="w-5 h-5 inline mr-2" />
                Estimated completion: {new Date(generationJob.estimated_completion).toLocaleTimeString()}
              </div>
            )}
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => {
                setCurrentStep(1);
                setGenerationJob(null);
                setSelectedImages([]);
                setPrompt('');
              }}
              className="text-pink-600 hover:text-pink-700 transition-colors flex items-center space-x-2"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Generate Another Video</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
