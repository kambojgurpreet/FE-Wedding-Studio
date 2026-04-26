import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getFullImageUrl } from '../utils/imageUtils';
import { 
  User, 
  Shirt, 
  Wand2, 
  Upload, 
  Image as ImageIcon, 
  Download, 
  Heart, 
  Trash2, 
  Eye,
  Star,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Clock,
  Sparkles,
  Camera,
  X
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

// Types
interface CharacterGeneration {
  generation_id: number;
  person_image_key: string;
  costume_image_key: string;
  prompt?: string;
  style: string;
  status: string;
  progress: number;
  created_at: string;
  result_image_url?: string;
  asset_id?: number;
  is_favorite: boolean;
}

interface GenerationStyle {
  id: string;
  name: string;
  description: string;
}

interface AssetResponse {
  id: number;
  user_id: number;
  filename: string;
  file_url: string;
  file_key: string;
  title: string;
  content_type: string;
  asset_type: string;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const CharacterGenerationTab: React.FC = () => {
  const { user } = useAuth();
  
  // State management
  const [selectedPersonImage, setSelectedPersonImage] = useState<AssetResponse | null>(null);
  const [selectedCostume, setSelectedCostume] = useState<AssetResponse | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('realistic');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationHistory, setGenerationHistory] = useState<CharacterGeneration[]>([]);
  const [favorites, setFavorites] = useState<CharacterGeneration[]>([]);
  const [availableStyles, setAvailableStyles] = useState<GenerationStyle[]>([]);
  const [activeTab, setActiveTab] = useState<'generate' | 'history' | 'favorites'>('generate');
  const [userAssets, setUserAssets] = useState<AssetResponse[]>([]);
  const [costumeAssets, setCostumeAssets] = useState<AssetResponse[]>([]);
  const [showPersonPicker, setShowPersonPicker] = useState(false);
  const [showCostumePicker, setShowCostumePicker] = useState(false);
  const [currentGeneration, setCurrentGeneration] = useState<CharacterGeneration | null>(null);
  const [loadingStates, setLoadingStates] = useState<{[key: number]: boolean}>({});

  // Load initial data
  useEffect(() => {
    loadGenerationHistory();
    loadFavorites();
    loadAvailableStyles();
    loadUserAssets();
    loadCostumeAssets();
  }, []);

  // API calls
  const loadGenerationHistory = async () => {
    try {
      const token = localStorage.getItem('wedding_studio_token');
      const response = await fetch(`${API_BASE_URL}/character/history`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setGenerationHistory(data);
      }
    } catch (error) {
      console.error('Failed to load generation history:', error);
    }
  };

  const loadFavorites = async () => {
    try {
      const token = localStorage.getItem('wedding_studio_token');
      const response = await fetch(`${API_BASE_URL}/character/favorites`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setFavorites(data);
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  };

  const loadAvailableStyles = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/character/styles`);
      if (response.ok) {
        const data = await response.json();
        setAvailableStyles(data.styles);
      }
    } catch (error) {
      console.error('Failed to load styles:', error);
    }
  };

  // Upload handler for person images
  const handlePersonImageUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name);
    formData.append('description', 'Person image for character generation');
    formData.append('asset_type', 'photo');

    const token = localStorage.getItem('wedding_studio_token');
    const response = await fetch(`${API_BASE_URL}/assets/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    const uploadedAsset = await response.json();
    
    // Add to user assets and select it
    setUserAssets(prev => [uploadedAsset, ...prev]);
    setSelectedPersonImage(uploadedAsset);
    setShowPersonPicker(false);
  };

  // Upload handler for costume images
  const handleCostumeUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name);
    formData.append('description', 'Costume/apparel for character generation');
    formData.append('asset_type', 'apparel');

    const token = localStorage.getItem('wedding_studio_token');
    const response = await fetch(`${API_BASE_URL}/assets/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    const uploadedAsset = await response.json();
    
    // Add to costume assets and select it
    setCostumeAssets(prev => [uploadedAsset, ...prev]);
    setSelectedCostume(uploadedAsset);
    setShowCostumePicker(false);
  };

  // Delete handler for assets
  const handleAssetDelete = async (assetId: number, assetType: 'person' | 'costume') => {
    console.log('handleAssetDelete called with:', { assetId, assetType });
    try {
      const token = localStorage.getItem('wedding_studio_token');
      console.log('Sending DELETE request to:', `${API_BASE_URL}/assets/${assetId}`);
      
      const response = await fetch(`${API_BASE_URL}/assets/${assetId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('Delete response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Delete failed with response:', errorData);
        throw new Error(errorData.detail || 'Delete failed');
      }

      // Remove from appropriate asset list
      if (assetType === 'person') {
        setUserAssets(prev => prev.filter(asset => asset.id !== assetId));
        // Clear selection if deleted asset was selected
        if (selectedPersonImage?.id === assetId) {
          setSelectedPersonImage(null);
        }
      } else {
        setCostumeAssets(prev => prev.filter(asset => asset.id !== assetId));
        // Clear selection if deleted asset was selected
        if (selectedCostume?.id === assetId) {
          setSelectedCostume(null);
        }
      }

      toast.success('Image deleted successfully');
      console.log('Asset deleted successfully');
    } catch (error) {
      console.error('Delete error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Delete failed';
      toast.error(`Failed to delete image: ${errorMessage}`);
    }
  };

  const loadUserAssets = async () => {
    try {
      const token = localStorage.getItem('wedding_studio_token');
      const response = await fetch(`${API_BASE_URL}/assets/my-assets?asset_type=image`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserAssets(data.filter((asset: AssetResponse) => asset.content_type.startsWith('image/')));
      }
    } catch (error) {
      console.error('Failed to load user assets:', error);
    }
  };

  const loadCostumeAssets = async () => {
    try {
      const token = localStorage.getItem('wedding_studio_token');
      
      // Load costume/apparel assets using the dedicated costumes endpoint
      const response = await fetch(`${API_BASE_URL}/assets/costumes?include_public=true`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCostumeAssets(data);
      } else {
        console.warn('Costume endpoint failed, status:', response.status);
        // Fallback to all image assets if costume endpoint fails
        const imageAssets = userAssets.filter((asset: AssetResponse) => asset.content_type.startsWith('image/'));
        setCostumeAssets(imageAssets);
      }
    } catch (error) {
      console.error('Failed to load costume assets:', error);
      const imageAssets = userAssets.filter((asset: AssetResponse) => asset.content_type.startsWith('image/'));
      setCostumeAssets(imageAssets); // Fallback
    }
  };

  const generateCharacter = async () => {
    if (!selectedPersonImage || !selectedCostume) {
      toast.error('Please select both a person image and a costume');
      return;
    }

    setIsGenerating(true);
    try {
      const token = localStorage.getItem('wedding_studio_token');
      const response = await fetch(`${API_BASE_URL}/character/generate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          person_image_key: selectedPersonImage.file_key,
          costume_image_key: selectedCostume.file_key,
          prompt: customPrompt || null,
          style: selectedStyle
        })
      });

      if (response.ok) {
        const result = await response.json();
        toast.success('Character generation started!');
        
        // Set current generation for tracking
        setCurrentGeneration({
          generation_id: result.generation_id,
          person_image_key: selectedPersonImage.file_key,
          costume_image_key: selectedCostume.file_key,
          prompt: customPrompt,
          style: selectedStyle,
          status: 'processing',
          progress: 0,
          created_at: new Date().toISOString(),
          is_favorite: false
        });

        // Start polling for status
        pollGenerationStatus(result.generation_id);
        
        // Switch to history tab to show progress
        setActiveTab('history');
        
        // Refresh history
        loadGenerationHistory();
      } else {
        const errorData = await response.json();
        toast.error(errorData.detail || 'Failed to start character generation');
      }
    } catch (error) {
      console.error('Character generation failed:', error);
      toast.error('Failed to generate character');
    } finally {
      setIsGenerating(false);
    }
  };

  const pollGenerationStatus = (generationId: number) => {
    const checkStatus = async () => {
      try {
        const token = localStorage.getItem('wedding_studio_token');
        const response = await fetch(`${API_BASE_URL}/character/status/${generationId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          const status = await response.json();
          
          // Update current generation
          if (currentGeneration?.generation_id === generationId) {
            setCurrentGeneration(prev => prev ? { ...prev, ...status } : null);
          }

          if (status.status === 'completed') {
            toast.success('Character generation completed!');
            loadGenerationHistory();
            setCurrentGeneration(null);
            return;
          } else if (status.status === 'failed') {
            toast.error(status.error_message || 'Character generation failed');
            setCurrentGeneration(null);
            return;
          }

          // Continue polling if still processing
          if (status.status === 'processing' || status.status === 'pending') {
            setTimeout(checkStatus, 2000);
          }
        }
      } catch (error) {
        console.error('Failed to check generation status:', error);
      }
    };

    checkStatus();
  };

  const toggleFavorite = async (generationId: number) => {
    setLoadingStates(prev => ({ ...prev, [generationId]: true }));
    try {
      const token = localStorage.getItem('wedding_studio_token');
      const response = await fetch(`${API_BASE_URL}/character/favorite/${generationId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        toast.success(result.is_favorite ? 'Added to favorites' : 'Removed from favorites');
        
        // Update the generation in history
        setGenerationHistory(prev => 
          prev.map(gen => 
            gen.generation_id === generationId 
              ? { ...gen, is_favorite: result.is_favorite }
              : gen
          )
        );
        
        // Refresh favorites
        loadFavorites();
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      toast.error('Failed to update favorite status');
    } finally {
      setLoadingStates(prev => ({ ...prev, [generationId]: false }));
    }
  };

  const downloadImage = (imageUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Component rendering helpers
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'processing':
        return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'failed': return 'text-red-600 bg-red-50';
      case 'processing': return 'text-blue-600 bg-blue-50';
      default: return 'text-yellow-600 bg-yellow-50';
    }
  };

  const AssetPicker = ({ 
    title, 
    assets, 
    onSelect, 
    onClose, 
    selectedAsset,
    onUpload,
    uploadType,
    onDelete
  }: {
    title: string;
    assets: AssetResponse[];
    onSelect: (asset: AssetResponse) => void;
    onClose: () => void;
    selectedAsset: AssetResponse | null;
    onUpload?: (file: File) => void;
    uploadType?: 'person' | 'costume';
    onDelete?: (assetId: number, assetType: 'person' | 'costume') => Promise<void>;
  }) => {
    const [isUploading, setIsUploading] = useState(false);
    const [deletingAssetId, setDeletingAssetId] = useState<number | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Debug: Check if onDelete prop is passed
    useEffect(() => {
      console.log('AssetPicker onDelete prop:', !!onDelete, 'uploadType:', uploadType);
    }, [onDelete, uploadType]);

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file || !onUpload) return;

      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }

      setIsUploading(true);
      try {
        await onUpload(file);
        toast.success('Image uploaded successfully!');
      } catch (error) {
        toast.error('Failed to upload image');
        console.error('Upload error:', error);
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };

    const handleDeleteAsset = async (assetId: number) => {
      if (!onDelete || !uploadType) return;
      
      console.log('handleDeleteAsset called with:', assetId, uploadType);
      setDeletingAssetId(assetId);
      try {
        await onDelete(assetId, uploadType);
        setShowDeleteConfirm(null);
        console.log('Delete completed successfully');
      } catch (error) {
        console.error('Delete error:', error);
      } finally {
        setDeletingAssetId(null);
      }
    };

    return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[85vh] overflow-hidden shadow-2xl border border-gray-100 animate-slideUp">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-pink-50 via-purple-50 to-blue-50">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-1">
                {title}
              </h3>
              <p className="text-sm text-gray-600 flex items-center">
                <Sparkles className="w-4 h-4 mr-2 text-pink-500" />
                {uploadType === 'person' 
                  ? 'Choose or upload a person photo for character generation'
                  : 'Choose or upload the perfect costume for your character'
                }
              </p>
            </div>
            <div className="flex items-center space-x-3">
              {/* Upload Button */}
              {onUpload && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-lg hover:from-blue-600 hover:to-cyan-700 transition-all duration-200 transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isUploading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span className="text-sm font-medium">Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span className="text-sm font-medium">Upload New</span>
                      </>
                    )}
                  </button>
                </>
              )}
              
              {/* Close Button */}
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-all duration-200 p-2 hover:bg-white rounded-full hover:shadow-md transform hover:scale-110"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
        
        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(85vh-120px)]">
          {assets.length === 0 ? (
            <div className="text-center py-20">
              <div className="relative mx-auto mb-8">
                <div className="w-32 h-32 bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                  <div className="w-24 h-24 bg-gradient-to-br from-pink-200 to-purple-200 rounded-full flex items-center justify-center">
                    <Shirt className="w-12 h-12 text-pink-500" />
                  </div>
                </div>
                {/* Floating decoration elements */}
                <div className="absolute top-4 left-4 w-3 h-3 bg-pink-400 rounded-full animate-bounce" style={{animationDelay: '0.5s'}}></div>
                <div className="absolute top-8 right-8 w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '1s'}}></div>
                <div className="absolute bottom-8 left-8 w-2.5 h-2.5 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '1.5s'}}></div>
              </div>
              
              <div className="max-w-md mx-auto">
                <h4 className="text-2xl font-bold text-gray-900 mb-3">
                  {uploadType === 'person' ? 'No Person Images Available' : 'No Costumes Available'}
                </h4>
                <p className="text-gray-500 mb-4 leading-relaxed">
                  {uploadType === 'person' 
                    ? 'Upload person photos to start creating amazing character generations'
                    : 'Upload costume images to start creating amazing character generations'
                  }
                </p>
                
                {/* Quick Upload Button */}
                {onUpload && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="mb-6 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 mx-auto"
                  >
                    {isUploading ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        <span>Upload {uploadType === 'person' ? 'Person Image' : 'Costume'}</span>
                      </>
                    )}
                  </button>
                )}
                
                <div className="grid grid-cols-3 gap-4 mt-8 mb-6">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Upload className="w-6 h-6 text-pink-500" />
                    </div>
                    <p className="text-xs text-gray-600">Upload</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Eye className="w-6 h-6 text-purple-500" />
                    </div>
                    <p className="text-xs text-gray-600">Preview</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Wand2 className="w-6 h-6 text-blue-500" />
                    </div>
                    <p className="text-xs text-gray-600">Generate</p>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg p-4 border border-pink-100">
                  <p className="text-sm text-gray-600 mb-2">
                    <strong className="text-gray-800">Supported formats:</strong>
                  </p>
                  <div className="flex justify-center space-x-4 text-xs text-gray-500">
                    <span className="bg-white px-2 py-1 rounded">JPG</span>
                    <span className="bg-white px-2 py-1 rounded">PNG</span>
                    <span className="bg-white px-2 py-1 rounded">WebP</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Assets Count & Upload */}
              <div className="mb-6 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  <span className="font-medium text-pink-600">{assets.length}</span> {uploadType === 'person' ? 'image' : 'costume'}{assets.length !== 1 ? 's' : ''} available
                </p>
                
                {onUpload && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="flex items-center space-x-2 px-3 py-1.5 text-sm bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-lg hover:from-blue-600 hover:to-cyan-700 transition-all duration-200 transform hover:scale-105 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isUploading ? (
                      <>
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3 h-3" />
                        <span>Add More</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              
              {/* Asset Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {assets.map((asset, index) => (
                  <div
                    key={asset.id}
                    onClick={() => onSelect(asset)}
                    className={`relative group cursor-pointer rounded-xl overflow-hidden border-2 transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 ${
                      selectedAsset?.id === asset.id
                        ? 'border-pink-500 shadow-xl shadow-pink-500/30 ring-4 ring-pink-500/20 scale-105'
                        : 'border-gray-200 hover:border-pink-300 hover:shadow-xl shadow-sm'
                    }`}
                    style={{
                      animationDelay: `${index * 50}ms`
                    }}
                  >
                    {/* Image Container */}
                    <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
                      <img
                        src={getFullImageUrl(asset.file_url) || asset.file_url}
                        alt={asset.title}
                        className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                        loading="lazy"
                      />
                      
                      {/* Gradient Overlay */}
                      <div className={`absolute inset-0 transition-all duration-300 ${
                        selectedAsset?.id === asset.id 
                          ? 'bg-gradient-to-t from-pink-500/30 via-transparent to-pink-500/10' 
                          : 'bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100'
                      }`} />
                      
                      {/* Selection Indicator */}
                      {selectedAsset?.id === asset.id && (
                        <div className="absolute top-3 right-3 transform transition-all duration-300 animate-bounce">
                          <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                            <CheckCircle className="w-5 h-5 text-white" />
                          </div>
                        </div>
                      )}

                      {/* Delete Button - Only show for user's own assets */}
                      {onDelete && user && asset.user_id === user.id && (
                        <div className="absolute top-3 left-3 transform transition-all duration-300 opacity-0 group-hover:opacity-100 z-20">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              console.log('Delete button clicked for asset:', asset.id);
                              setShowDeleteConfirm(asset.id);
                            }}
                            className="w-8 h-8 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center shadow-lg transform hover:scale-110 transition-all duration-200 z-30"
                            title="Delete image"
                            type="button"
                          >
                            <Trash2 className="w-4 h-4 text-white" />
                          </button>
                        </div>
                      )}
                      
                      {/* Preview Overlay */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center z-10">
                        <div className="bg-white/90 backdrop-blur-sm rounded-full p-3 transform scale-75 group-hover:scale-100 transition-all duration-300 shadow-lg">
                          <Eye className="w-5 h-5 text-gray-700" />
                        </div>
                      </div>

                      {/* Costume Type Badge - Show ownership info */}
                      {!onDelete && (
                        <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                          <div className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full">
                            <p className="text-xs font-medium text-gray-700">
                              {user && asset.user_id === user.id ? 'My Costume' : 'Public'}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Title */}
                    <div className="p-3 bg-white group-hover:bg-gray-50 transition-colors duration-200">
                      <p className="text-sm font-medium text-gray-900 truncate mb-1 group-hover:text-pink-600 transition-colors duration-200">
                        {asset.title}
                      </p>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-500">Apparel</p>
                        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                          <p className="text-xs text-green-600 font-medium">Available</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Selection Border Animation */}
                    {selectedAsset?.id === asset.id && (
                      <div className="absolute inset-0 border-2 border-pink-500 rounded-xl animate-pulse" />
                    )}

                    {/* Hover Glow Effect */}
                    <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-pink-500/10 to-purple-500/10"></div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
        
        {/* Footer */}
        {assets.length > 0 && (
          <div className="p-6 border-t border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {selectedAsset ? (
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      <span className="text-gray-700">Selected:</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-lg overflow-hidden border border-gray-200">
                        <img 
                          src={getFullImageUrl(selectedAsset.file_url) || selectedAsset.file_url} 
                          alt={selectedAsset.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="font-medium text-gray-900">{selectedAsset.title}</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-orange-400 rounded-full mr-2 animate-pulse"></div>
                    Click on a costume to select it
                  </div>
                )}
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                {selectedAsset && (
                  <button
                    onClick={onClose}
                    className="px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Use This Costume</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 mx-4 max-w-md w-full shadow-xl">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Image</h3>
                <p className="text-sm text-gray-500">This action cannot be undone</p>
              </div>
            </div>
            
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete this image? This will permanently remove it from your collection.
            </p>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200 rounded-lg hover:bg-gray-100"
                disabled={deletingAssetId === showDeleteConfirm}
              >
                Cancel
              </button>
              <button
                onClick={() => showDeleteConfirm && handleDeleteAsset(showDeleteConfirm)}
                disabled={deletingAssetId === showDeleteConfirm}
                className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {deletingAssetId === showDeleteConfirm ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
    );
  };

  const GenerationCard = ({ generation }: { generation: CharacterGeneration }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
      {/* Result Image */}
      <div className="aspect-square bg-gray-100 relative">
        {generation.result_image_url ? (
          <img
            src={getFullImageUrl(generation.result_image_url) || generation.result_image_url}
            alt="Generated Character"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            {generation.status === 'processing' ? (
              <div className="text-center">
                <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-2" />
                <p className="text-sm text-gray-500">Generating...</p>
                <div className="w-24 bg-gray-200 rounded-full h-2 mt-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${generation.progress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-400 mt-1">{generation.progress}%</p>
              </div>
            ) : generation.status === 'failed' ? (
              <div className="text-center">
                <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
                <p className="text-sm text-red-500">Generation Failed</p>
              </div>
            ) : (
              <div className="text-center">
                <Clock className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Processing...</p>
              </div>
            )}
          </div>
        )}
        
        {/* Status Badge */}
        <div className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(generation.status)}`}>
          <div className="flex items-center space-x-1">
            {getStatusIcon(generation.status)}
            <span className="capitalize">{generation.status}</span>
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-900 capitalize">{generation.style}</span>
          <span className="text-xs text-gray-500">
            {new Date(generation.created_at).toLocaleDateString()}
          </span>
        </div>
        
        {generation.prompt && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{generation.prompt}</p>
        )}

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          {generation.result_image_url && (
            <>
              <button
                onClick={() => downloadImage(getFullImageUrl(generation.result_image_url!) || generation.result_image_url!, `character-${generation.generation_id}.png`)}
                className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm"
              >
                <Download className="w-4 h-4 mr-1" />
                Download
              </button>
              
              <button
                onClick={() => toggleFavorite(generation.generation_id)}
                disabled={loadingStates[generation.generation_id]}
                className={`p-2 rounded-lg transition-colors ${
                  generation.is_favorite
                    ? 'bg-pink-50 text-pink-600 hover:bg-pink-100'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {loadingStates[generation.generation_id] ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Heart className={`w-4 h-4 ${generation.is_favorite ? 'fill-current' : ''}`} />
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
          <Wand2 className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Character Generation</h2>
          <p className="text-sm text-gray-600">Generate AI characters with different costumes and styles</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'generate', label: 'Generate', icon: Sparkles },
            { id: 'history', label: 'History', icon: Clock },
            { id: 'favorites', label: 'Favorites', icon: Star }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center py-3 px-1 border-b-2 font-medium text-sm transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'border-pink-500 text-pink-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.label}
                {tab.id === 'history' && generationHistory.length > 0 && (
                  <span className="ml-2 bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                    {generationHistory.length}
                  </span>
                )}
                {tab.id === 'favorites' && favorites.length > 0 && (
                  <span className="ml-2 bg-pink-100 text-pink-600 text-xs px-2 py-1 rounded-full">
                    {favorites.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'generate' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            {/* Person Image Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Person Image
              </label>
              <div 
                onClick={() => setShowPersonPicker(true)}
                className="relative border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-pink-400 transition-colors cursor-pointer group"
              >
                {selectedPersonImage ? (
                  <div className="flex items-center space-x-4">
                    <img
                      src={getFullImageUrl(selectedPersonImage.file_url) || selectedPersonImage.file_url}
                      alt="Selected Person"
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div>
                      <p className="font-medium text-gray-900">{selectedPersonImage.title}</p>
                      <p className="text-sm text-gray-500">Click to change</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <User className="w-12 h-12 text-gray-400 mx-auto mb-3 group-hover:text-pink-500 transition-colors" />
                    <p className="text-gray-600 font-medium">Choose Person Image</p>
                    <p className="text-sm text-gray-500 mt-1">Select a photo of the person</p>
                  </div>
                )}
              </div>
            </div>

            {/* Costume Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Costume/Apparel
              </label>
              <div 
                onClick={() => setShowCostumePicker(true)}
                className="relative border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-pink-400 transition-colors cursor-pointer group"
              >
                {selectedCostume ? (
                  <div className="flex items-center space-x-4">
                    <img
                      src={getFullImageUrl(selectedCostume.file_url) || selectedCostume.file_url}
                      alt="Selected Costume"
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div>
                      <p className="font-medium text-gray-900">{selectedCostume.title}</p>
                      <p className="text-sm text-gray-500">Click to change</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <Shirt className="w-12 h-12 text-gray-400 mx-auto mb-3 group-hover:text-pink-500 transition-colors" />
                    <p className="text-gray-600 font-medium">Choose Costume</p>
                    <p className="text-sm text-gray-500 mt-1">Select dress, suit, or apparel</p>
                  </div>
                )}
              </div>
            </div>

            {/* Style Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Generation Style
              </label>
              <div className="grid grid-cols-1 gap-2">
                {availableStyles.map((style) => (
                  <label
                    key={style.id}
                    className={`relative flex items-center p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                      selectedStyle === style.id
                        ? 'border-pink-500 bg-pink-50 text-pink-700'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="style"
                      value={style.id}
                      checked={selectedStyle === style.id}
                      onChange={(e) => setSelectedStyle(e.target.value)}
                      className="sr-only"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{style.name}</span>
                        {selectedStyle === style.id && (
                          <CheckCircle className="w-5 h-5 text-pink-600" />
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{style.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Custom Prompt */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Custom Prompt (Optional)
              </label>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Add any specific details or requirements..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
                rows={3}
              />
            </div>

            {/* Generate Button */}
            <button
              onClick={generateCharacter}
              disabled={!selectedPersonImage || !selectedCostume || isGenerating}
              className="w-full flex items-center justify-center px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:from-purple-600 hover:to-pink-600 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5 mr-2" />
                  Generate Character
                </>
              )}
            </button>
          </div>

          {/* Preview Section */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview</h3>
              
              {/* Current Generation Progress */}
              {currentGeneration && (
                <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <div className="flex items-center space-x-3 mb-3">
                    <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
                    <span className="font-medium text-blue-900">Generating Character...</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${currentGeneration.progress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-blue-700 mt-2">{currentGeneration.progress}% complete</p>
                </div>
              )}

              {/* Input Preview */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-700 mb-2">Person</p>
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                    {selectedPersonImage ? (
                      <img
                        src={getFullImageUrl(selectedPersonImage.file_url) || selectedPersonImage.file_url}
                        alt="Person"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-700 mb-2">Costume</p>
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                    {selectedCostume ? (
                      <img
                        src={getFullImageUrl(selectedCostume.file_url) || selectedCostume.file_url}
                        alt="Costume"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Shirt className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Selected Options Summary */}
              {(selectedPersonImage || selectedCostume || selectedStyle !== 'realistic' || customPrompt) && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">Generation Settings</h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    {selectedStyle !== 'realistic' && (
                      <div>
                        <span className="font-medium">Style:</span> {availableStyles.find(s => s.id === selectedStyle)?.name}
                      </div>
                    )}
                    {customPrompt && (
                      <div>
                        <span className="font-medium">Custom Prompt:</span> {customPrompt}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div>
          {generationHistory.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Generation History</h3>
              <p className="text-gray-600 mb-6">Your character generations will appear here</p>
              <button
                onClick={() => setActiveTab('generate')}
                className="inline-flex items-center px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
              >
                <Wand2 className="w-4 h-4 mr-2" />
                Generate Your First Character
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {generationHistory.map((generation) => (
                <GenerationCard key={generation.generation_id} generation={generation} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'favorites' && (
        <div>
          {favorites.length === 0 ? (
            <div className="text-center py-12">
              <Star className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Favorites Yet</h3>
              <p className="text-gray-600 mb-6">Mark your best character generations as favorites</p>
              <button
                onClick={() => setActiveTab('history')}
                className="inline-flex items-center px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
              >
                <Clock className="w-4 h-4 mr-2" />
                View Generation History
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {favorites.map((generation) => (
                <GenerationCard key={generation.generation_id} generation={generation} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Asset Pickers */}
      {showPersonPicker && (
        <AssetPicker
          title="Select Person Image"
          assets={userAssets}
          selectedAsset={selectedPersonImage}
          onSelect={(asset) => {
            setSelectedPersonImage(asset);
            setShowPersonPicker(false);
          }}
          onClose={() => setShowPersonPicker(false)}
          onUpload={handlePersonImageUpload}
          uploadType="person"
          onDelete={handleAssetDelete}
        />
      )}

      {showCostumePicker && (
        <AssetPicker
          title="Select Costume/Apparel"
          assets={costumeAssets}
          selectedAsset={selectedCostume}
          onSelect={(asset) => {
            setSelectedCostume(asset);
            setShowCostumePicker(false);
          }}
          onClose={() => setShowCostumePicker(false)}
          onUpload={handleCostumeUpload}
          uploadType="costume"
          onDelete={handleAssetDelete}
        />
      )}
    </div>
  );
};

export default CharacterGenerationTab;
