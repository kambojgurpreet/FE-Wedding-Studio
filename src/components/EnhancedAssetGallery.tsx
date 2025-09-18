import React, { useState, useEffect } from 'react';
import { 
  Upload, 
  CheckCircle, 
  AlertTriangle, 
  BarChart3,
  Zap,
  Eye,
  Download,
  Trash2,
  RefreshCw,
  Filter,
  Search,
  Grid,
  List,
  SlidersHorizontal
} from 'lucide-react';
import AssetUploadWithValidation from './AssetUploadWithValidation';
import AssetQualityReport from './AssetQualityReport';
import { useAssetValidation } from '../hooks/useAssetValidation';
import { createApiClient } from '../services/apiUtils';

interface Asset {
  id: number;
  title: string;
  filename: string;
  file_url: string;
  thumbnail_url?: string;
  asset_type: string;
  file_size: number;
  content_type: string;
  validation_status: string;
  quality_score?: number;
  is_validated: boolean;
  created_at: string;
  metadata?: {
    width: number;
    height: number;
    quality_category: string;
    suitable_for_generation: boolean;
  };
}

interface EnhancedAssetGalleryProps {
  userId?: number;
  assetType?: string;
  onAssetSelect?: (asset: Asset) => void;
  className?: string;
}

const EnhancedAssetGallery: React.FC<EnhancedAssetGalleryProps> = ({
  userId,
  assetType = 'photo',
  onAssetSelect,
  className = ''
}) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [showQualityReport, setShowQualityReport] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'created_at' | 'quality_score' | 'filename'>('created_at');
  const [filterBy, setFilterBy] = useState<'all' | 'validated' | 'pending' | 'high_quality'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const api = createApiClient();
  const { getProcessingStatus } = useAssetValidation();

  useEffect(() => {
    loadAssets();
  }, [userId, assetType]);

  const loadAssets = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      if (assetType) params.append('asset_type', assetType);
      
      const response = await api.get(`/assets?${params.toString()}`);
      setAssets(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assets');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadComplete = (result: any) => {
    if (result.success) {
      loadAssets(); // Refresh the gallery
      setShowUpload(false);
    }
  };

  const handleAssetClick = (asset: Asset) => {
    setSelectedAsset(asset);
    if (onAssetSelect) {
      onAssetSelect(asset);
    }
  };

  const handleShowQualityReport = (asset: Asset) => {
    setSelectedAsset(asset);
    setShowQualityReport(true);
  };

  const handleDeleteAsset = async (assetId: number) => {
    if (!confirm('Are you sure you want to delete this asset?')) {
      return;
    }

    try {
      await api.delete(`/assets/${assetId}`);
      setAssets(prev => prev.filter(asset => asset.id !== assetId));
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const getQualityBadge = (asset: Asset) => {
    if (!asset.is_validated) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
          <RefreshCw className="w-3 h-3 mr-1" />
          Pending
        </span>
      );
    }

    if (!asset.quality_score) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
          No Score
        </span>
      );
    }

    const score = asset.quality_score;
    let colorClass = 'bg-gray-100 text-gray-800';
    let icon = <BarChart3 className="w-3 h-3 mr-1" />;

    if (score >= 0.8) {
      colorClass = 'bg-green-100 text-green-800';
      icon = <CheckCircle className="w-3 h-3 mr-1" />;
    } else if (score >= 0.6) {
      colorClass = 'bg-yellow-100 text-yellow-800';
    } else {
      colorClass = 'bg-red-100 text-red-800';
      icon = <AlertTriangle className="w-3 h-3 mr-1" />;
    }

    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${colorClass}`}>
        {icon}
        {(score * 100).toFixed(0)}%
      </span>
    );
  };

  const getValidationStatusIcon = (asset: Asset) => {
    switch (asset.validation_status) {
      case 'valid':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'invalid':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'processing':
        return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      default:
        return <RefreshCw className="w-4 h-4 text-gray-400" />;
    }
  };

  const filteredAndSortedAssets = React.useMemo(() => {
    let filtered = assets;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(asset =>
        asset.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.filename.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    switch (filterBy) {
      case 'validated':
        filtered = filtered.filter(asset => asset.is_validated);
        break;
      case 'pending':
        filtered = filtered.filter(asset => !asset.is_validated);
        break;
      case 'high_quality':
        filtered = filtered.filter(asset => asset.quality_score && asset.quality_score >= 0.8);
        break;
    }

    // Sort assets
    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'quality_score':
          return (b.quality_score || 0) - (a.quality_score || 0);
        case 'filename':
          return a.filename.localeCompare(b.filename);
        case 'created_at':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });
  }, [assets, searchTerm, filterBy, sortBy]);

  const renderGridView = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {filteredAndSortedAssets.map((asset) => (
        <div
          key={asset.id}
          className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
        >
          <div className="relative aspect-square">
            <img
              src={asset.thumbnail_url || asset.file_url}
              alt={asset.title}
              className="w-full h-full object-cover"
              onClick={() => handleAssetClick(asset)}
            />
            
            {/* Validation Status Overlay */}
            <div className="absolute top-2 left-2">
              {getValidationStatusIcon(asset)}
            </div>

            {/* Quality Badge */}
            <div className="absolute top-2 right-2">
              {getQualityBadge(asset)}
            </div>

            {/* Hover Actions */}
            <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleShowQualityReport(asset);
                }}
                className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
                title="Quality Report"
              >
                <BarChart3 className="w-4 h-4 text-gray-700" />
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(asset.file_url, '_blank');
                }}
                className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
                title="View Full Size"
              >
                <Eye className="w-4 h-4 text-gray-700" />
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteAsset(asset.id);
                }}
                className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>

          <div className="p-3">
            <h4 className="text-sm font-medium text-gray-900 truncate">
              {asset.title}
            </h4>
            <p className="text-xs text-gray-500 mt-1">
              {asset.metadata?.width && asset.metadata?.height 
                ? `${asset.metadata.width}×${asset.metadata.height}`
                : 'Unknown dimensions'
              }
            </p>
            <p className="text-xs text-gray-500">
              {(asset.file_size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
        </div>
      ))}
    </div>
  );

  const renderListView = () => (
    <div className="space-y-2">
      {filteredAndSortedAssets.map((asset) => (
        <div
          key={asset.id}
          className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => handleAssetClick(asset)}
        >
          <div className="flex items-center space-x-4">
            <img
              src={asset.thumbnail_url || asset.file_url}
              alt={asset.title}
              className="w-16 h-16 object-cover rounded-lg border border-gray-200"
            />
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-gray-900 truncate">
                  {asset.title}
                </h4>
                <div className="flex items-center space-x-2">
                  {getValidationStatusIcon(asset)}
                  {getQualityBadge(asset)}
                </div>
              </div>
              
              <div className="mt-1 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-gray-500">
                <div>
                  <span className="font-medium">Dimensions:</span>
                  <span className="ml-1">
                    {asset.metadata?.width && asset.metadata?.height 
                      ? `${asset.metadata.width}×${asset.metadata.height}`
                      : 'Unknown'
                    }
                  </span>
                </div>
                <div>
                  <span className="font-medium">Size:</span>
                  <span className="ml-1">{(asset.file_size / (1024 * 1024)).toFixed(2)} MB</span>
                </div>
                <div>
                  <span className="font-medium">Type:</span>
                  <span className="ml-1">{asset.content_type}</span>
                </div>
                <div>
                  <span className="font-medium">Created:</span>
                  <span className="ml-1">{new Date(asset.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleShowQualityReport(asset);
                }}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                title="Quality Report"
              >
                <BarChart3 className="w-4 h-4" />
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(asset.file_url, '_blank');
                }}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                title="View Full Size"
              >
                <Eye className="w-4 h-4" />
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteAsset(asset.id);
                }}
                className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
          <span className="ml-3 text-gray-600">Loading assets...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
        <div className="flex items-center justify-center py-12 text-red-600">
          <AlertTriangle className="w-8 h-8 mr-3" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-xl shadow-lg ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              Asset Gallery
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {filteredAndSortedAssets.length} of {assets.length} assets
            </p>
          </div>
          
          <button
            onClick={() => setShowUpload(true)}
            className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors flex items-center"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Assets
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search assets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            />
          </div>

          {/* Filters */}
          <select
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
          >
            <option value="all">All Assets</option>
            <option value="validated">Validated</option>
            <option value="pending">Pending</option>
            <option value="high_quality">High Quality</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
          >
            <option value="created_at">Date Created</option>
            <option value="quality_score">Quality Score</option>
            <option value="filename">Filename</option>
          </select>

          {/* View Mode */}
          <div className="flex items-center border border-gray-300 rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-gray-100 text-gray-900' : 'text-gray-500'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-gray-100 text-gray-900' : 'text-gray-500'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 bg-pink-50/60 backdrop-blur-sm">
        {filteredAndSortedAssets.length === 0 ? (
          <div className="text-center py-12">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">
              No assets found
            </h4>
            <p className="text-gray-600 mb-4">
              {searchTerm || filterBy !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Upload your first asset to get started'
              }
            </p>
            {(!searchTerm && filterBy === 'all') && (
              <button
                onClick={() => setShowUpload(true)}
                className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
              >
                Upload Assets
              </button>
            )}
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? renderGridView() : renderListView()}
          </>
        )}
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-screen overflow-y-auto">
            <AssetUploadWithValidation
              onUploadComplete={handleUploadComplete}
              onClose={() => setShowUpload(false)}
              assetType={assetType}
            />
          </div>
        </div>
      )}

      {/* Quality Report Modal */}
      {showQualityReport && selectedAsset && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-6xl w-full max-h-screen overflow-y-auto">
            <AssetQualityReport
              assetId={selectedAsset.id}
              onClose={() => setShowQualityReport(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedAssetGallery;
