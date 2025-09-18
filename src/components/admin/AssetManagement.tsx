import React, { useState, useEffect, useCallback } from 'react';
import {
  Images,
  Upload,
  Search,
  Filter,
  MoreVertical,
  Download,
  Trash2,
  Edit,
  Eye,
  Grid,
  List,
  FileImage,
  FileVideo,
  File,
  Tag,
  Calendar,
  HardDrive,
  FolderOpen,
  Plus,
  Star
} from 'lucide-react';
import { Asset } from '../../types';

interface AssetFilters {
  category: 'all' | 'images' | 'videos' | 'templates' | 'music' | 'other';
  dateRange: 'all' | 'today' | 'week' | 'month' | 'year';
  size: 'all' | 'small' | 'medium' | 'large';
}

const AssetManagement = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [filteredAssets, setFilteredAssets] = useState<Asset[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<AssetFilters>({
    category: 'all',
    dateRange: 'all',
    size: 'all'
  });
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [assetsPerPage] = useState(20);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [favoriteAssets, setFavoriteAssets] = useState<string[]>([]);
  const [showTagModal, setShowTagModal] = useState(false);
  const [selectedAssetForTags, setSelectedAssetForTags] = useState<string | null>(null);

  useEffect(() => {
    loadAssets();
  }, []);

  const filterAssets = useCallback(() => {
    let filtered = [...assets];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(asset =>
        asset.original_filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())) ||
        asset.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter(asset => asset.category === filters.category);
    }

    // Size filter
    if (filters.size !== 'all') {
      const sizeRanges = {
        small: [0, 1024 * 1024], // 0-1MB
        medium: [1024 * 1024, 10 * 1024 * 1024], // 1-10MB
        large: [10 * 1024 * 1024, Infinity] // 10MB+
      };
      const [min, max] = sizeRanges[filters.size as keyof typeof sizeRanges];
      filtered = filtered.filter(asset => asset.size >= min && asset.size < max);
    }

    setFilteredAssets(filtered);
    setCurrentPage(1);
  }, [assets, searchTerm, filters]);

  useEffect(() => {
    filterAssets();
  }, [filterAssets]);

  const loadAssets = async () => {
    try {
      // Mock data - replace with actual API call
      const mockAssets: Asset[] = [
        {
          id: '1',
          filename: 'wedding-template-1.jpg',
          original_filename: 'Beautiful Wedding Template.jpg',
          content_type: 'image/jpeg',
          size: 2048576,
          category: 'templates',
          tags: ['wedding', 'romantic', 'flowers'],
          metadata: { width: 1920, height: 1080, aspectRatio: '16:9' },
          url: 'https://images.unsplash.com/photo-1519741497674-611481863552',
          thumbnail_url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=300&h=200&fit=crop',
          created_at: '2024-01-15T10:30:00Z',
          updated_at: '2024-01-15T10:30:00Z'
        },
        {
          id: '2',
          filename: 'beach-wedding-video.mp4',
          original_filename: 'Beach Wedding Scene.mp4',
          content_type: 'video/mp4',
          size: 15728640,
          category: 'videos',
          tags: ['beach', 'sunset', 'romantic'],
          metadata: { duration: 30, resolution: '1920x1080', fps: 30 },
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          thumbnail_url: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=300&h=200&fit=crop',
          created_at: '2024-01-14T15:45:00Z',
          updated_at: '2024-01-14T15:45:00Z'
        },
        {
          id: '3',
          filename: 'romantic-music-1.mp3',
          original_filename: 'Wedding March Classical.mp3',
          content_type: 'audio/mpeg',
          size: 5242880,
          category: 'music',
          tags: ['classical', 'wedding', 'ceremony'],
          metadata: { duration: 180, bitrate: 320 },
          url: '/assets/music/romantic-music-1.mp3',
          created_at: '2024-01-13T09:20:00Z',
          updated_at: '2024-01-13T09:20:00Z'
        },
        {
          id: '4',
          filename: 'garden-ceremony.jpg',
          original_filename: 'Garden Ceremony Setup.jpg',
          content_type: 'image/jpeg',
          size: 3145728,
          category: 'images',
          tags: ['garden', 'ceremony', 'outdoor'],
          metadata: { width: 2560, height: 1440, aspectRatio: '16:9' },
          url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a',
          thumbnail_url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=300&h=200&fit=crop',
          created_at: '2024-01-12T14:10:00Z',
          updated_at: '2024-01-12T14:10:00Z'
        },
        {
          id: '5',
          filename: 'indian-wedding-template.jpg',
          original_filename: 'Traditional Indian Wedding.jpg',
          content_type: 'image/jpeg',
          size: 4194304,
          category: 'templates',
          tags: ['indian', 'traditional', 'colorful'],
          metadata: { width: 3840, height: 2160, aspectRatio: '16:9' },
          url: 'https://images.unsplash.com/photo-1514924013411-cbf25faa35bb',
          thumbnail_url: 'https://images.unsplash.com/photo-1514924013411-cbf25faa35bb?w=300&h=200&fit=crop',
          created_at: '2024-01-11T11:30:00Z',
          updated_at: '2024-01-11T11:30:00Z'
        }
      ];
      setAssets(mockAssets);
    } catch (error) {
      console.error('Failed to load assets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (contentType: string) => {
    if (contentType.startsWith('image/')) {
      return <FileImage className="w-5 h-5 text-blue-600" />;
    } else if (contentType.startsWith('video/')) {
      return <FileVideo className="w-5 h-5 text-purple-600" />;
    } else {
      return <File className="w-5 h-5 text-gray-600" />;
    }
  };

  const handleAssetAction = async (assetId: string, action: string) => {
    try {
      switch (action) {
        case 'view':
          console.log('View asset:', assetId);
          break;
        case 'edit':
          console.log('Edit asset:', assetId);
          break;
        case 'download':
          console.log('Download asset:', assetId);
          break;
        case 'delete':
          if (window.confirm('Are you sure you want to delete this asset?')) {
            setAssets(assets.filter(asset => asset.id !== assetId));
          }
          break;
      }
    } catch (error) {
      console.error('Failed to perform asset action:', error);
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedAssets.length === 0) return;

    try {
      switch (action) {
        case 'delete':
          if (window.confirm(`Are you sure you want to delete ${selectedAssets.length} assets?`)) {
            setAssets(assets.filter(asset => !selectedAssets.includes(asset.id)));
            setSelectedAssets([]);
          }
          break;
        case 'download':
          console.log('Download assets:', selectedAssets);
          break;
        case 'tag':
          setShowTagModal(true);
          break;
      }
    } catch (error) {
      console.error('Failed to perform bulk action:', error);
    }
  };

  const toggleAssetSelection = (assetId: string) => {
    setSelectedAssets(prev =>
      prev.includes(assetId)
        ? prev.filter(id => id !== assetId)
        : [...prev, assetId]
    );
  };

  const toggleFavoriteAsset = (assetId: string) => {
    setFavoriteAssets(prev =>
      prev.includes(assetId)
        ? prev.filter(id => id !== assetId)
        : [...prev, assetId]
    );
  };

  const openTagModalForAsset = (assetId: string) => {
    setSelectedAssetForTags(assetId);
    setShowTagModal(true);
  };

  const getCurrentPageAssets = () => {
    const indexOfLastAsset = currentPage * assetsPerPage;
    const indexOfFirstAsset = indexOfLastAsset - assetsPerPage;
    return filteredAssets.slice(indexOfFirstAsset, indexOfLastAsset);
  };

  const totalPages = Math.ceil(filteredAssets.length / assetsPerPage);
  const currentPageAssets = getCurrentPageAssets();

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Asset Management</h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage images, videos, templates, and other media assets
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors duration-200 ${
                  viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors duration-200 ${
                  viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={() => setShowUploadModal(true)}
              className="btn-primary flex items-center"
            >
              <Plus className="w-4 h-4 mr-1" />
              <Upload className="w-4 h-4 mr-2" />
              Upload Assets
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search assets by name, tags, or category..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center ${showFilters ? 'bg-primary-50 border-primary-200' : ''}`}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
        </div>

        {/* Filter Options */}
        {showFilters && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  value={filters.category}
                  onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value as any }))}
                >
                  <option value="all">All Categories</option>
                  <option value="images">Images</option>
                  <option value="videos">Videos</option>
                  <option value="templates">Templates</option>
                  <option value="music">Music</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">File Size</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  value={filters.size}
                  onChange={(e) => setFilters(prev => ({ ...prev, size: e.target.value as any }))}
                >
                  <option value="all">All Sizes</option>
                  <option value="small">Small (&lt; 1MB)</option>
                  <option value="medium">Medium (1-10MB)</option>
                  <option value="large">Large (&gt; 10MB)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  value={filters.dateRange}
                  onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value as any }))}
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="year">This Year</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Asset Stats */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="flex items-center">
              <Images className="w-5 h-5 text-blue-600 mr-2" />
              <div>
                <p className="text-sm font-medium text-blue-900">Total Assets</p>
                <p className="text-lg font-semibold text-blue-700">{filteredAssets.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-green-50 rounded-lg p-3">
            <div className="flex items-center">
              <HardDrive className="w-5 h-5 text-green-600 mr-2" />
              <div>
                <p className="text-sm font-medium text-green-900">Total Size</p>
                <p className="text-lg font-semibold text-green-700">
                  {formatFileSize(filteredAssets.reduce((total, asset) => total + asset.size, 0))}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-purple-50 rounded-lg p-3">
            <div className="flex items-center">
              <FolderOpen className="w-5 h-5 text-purple-600 mr-2" />
              <div>
                <p className="text-sm font-medium text-purple-900">Categories</p>
                <p className="text-lg font-semibold text-purple-700">
                  {new Set(filteredAssets.map(a => a.category)).size}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-amber-50 rounded-lg p-3">
            <div className="flex items-center">
              <Calendar className="w-5 h-5 text-amber-600 mr-2" />
              <div>
                <p className="text-sm font-medium text-amber-900">This Month</p>
                <p className="text-lg font-semibold text-amber-700">47</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedAssets.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-800">
                {selectedAssets.length} asset(s) selected
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleBulkAction('download')}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Download
                </button>
                <button
                  onClick={() => handleBulkAction('tag')}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center"
                >
                  <Tag className="w-4 h-4 mr-1" />
                  Add Tags
                </button>
                <button
                  onClick={() => handleBulkAction('delete')}
                  className="text-sm text-red-600 hover:text-red-800 font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Assets Grid/List */}
      <div className="p-6">
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {currentPageAssets.map((asset) => (
              <div
                key={asset.id}
                className="group relative bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-200"
              >
                <div className="absolute top-2 left-2 z-10">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    checked={selectedAssets.includes(asset.id)}
                    onChange={() => toggleAssetSelection(asset.id)}
                  />
                </div>
                <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-1">
                  <button
                    onClick={() => toggleFavoriteAsset(asset.id)}
                    className={`p-1 rounded-lg shadow-md transition-colors ${
                      favoriteAssets.includes(asset.id)
                        ? 'bg-yellow-100 hover:bg-yellow-200'
                        : 'bg-white hover:bg-gray-50'
                    }`}
                    title={favoriteAssets.includes(asset.id) ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star className={`w-4 h-4 ${
                      favoriteAssets.includes(asset.id) ? 'text-yellow-500 fill-current' : 'text-gray-600'
                    }`} />
                  </button>
                  <button
                    onClick={() => openTagModalForAsset(asset.id)}
                    className="p-1 rounded-lg bg-white shadow-md hover:bg-blue-50"
                    title="Add tags"
                  >
                    <Tag className="w-4 h-4 text-blue-600" />
                  </button>
                  <button className="p-1 rounded-lg bg-white shadow-md hover:bg-gray-50">
                    <MoreVertical className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
                <div className="aspect-w-16 aspect-h-9 bg-gray-100">
                  {asset.thumbnail_url ? (
                    <img
                      src={asset.thumbnail_url}
                      alt={asset.original_filename}
                      className="w-full h-32 object-cover"
                    />
                  ) : (
                    <div className="w-full h-32 flex items-center justify-center bg-gray-100">
                      {getFileIcon(asset.content_type)}
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h4 className="text-sm font-medium text-gray-900 truncate" title={asset.original_filename}>
                    {asset.original_filename}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatFileSize(asset.size)}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-400 capitalize">
                      {asset.category}
                    </span>
                    {getFileIcon(asset.content_type)}
                  </div>
                  {asset.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {asset.tags.slice(0, 2).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                      {asset.tags.length > 2 && (
                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                          +{asset.tags.length - 2}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      onChange={() => {
                        const allSelected = currentPageAssets.every(asset => selectedAssets.includes(asset.id));
                        if (allSelected) {
                          setSelectedAssets(prev => prev.filter(id => !currentPageAssets.map(a => a.id).includes(id)));
                        } else {
                          setSelectedAssets(prev => Array.from(new Set([...prev, ...currentPageAssets.map(a => a.id)])));
                        }
                      }}
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    File
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type & Size
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tags
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentPageAssets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        checked={selectedAssets.includes(asset.id)}
                        onChange={() => toggleAssetSelection(asset.id)}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          {asset.thumbnail_url ? (
                            <img
                              src={asset.thumbnail_url}
                              alt={asset.original_filename}
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center">
                              {getFileIcon(asset.content_type)}
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{asset.original_filename}</div>
                          <div className="text-sm text-gray-500">{asset.filename}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        {getFileIcon(asset.content_type)}
                        <div className="ml-2">
                          <div className="text-sm text-gray-900">{asset.content_type}</div>
                          <div className="text-sm text-gray-500">{formatFileSize(asset.size)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full capitalize">
                        {asset.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {asset.tags.slice(0, 3).map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                        {asset.tags.length > 3 && (
                          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                            +{asset.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(asset.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleAssetAction(asset.id, 'view')}
                          className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                          title="View"
                        >
                          <Eye className="w-4 h-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => handleAssetAction(asset.id, 'download')}
                          className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                          title="Download"
                        >
                          <Download className="w-4 h-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => handleAssetAction(asset.id, 'edit')}
                          className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => handleAssetAction(asset.id, 'delete')}
                          className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Showing {((currentPage - 1) * assetsPerPage) + 1} to {Math.min(currentPage * assetsPerPage, filteredAssets.length)} of {filteredAssets.length} assets
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {[...Array(Math.min(totalPages, 7))].map((_, i) => {
                let pageNum: number;
                if (totalPages <= 7) {
                  pageNum = i + 1;
                } else if (currentPage <= 4) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 3) {
                  pageNum = totalPages - 6 + i;
                } else {
                  pageNum = currentPage - 3 + i;
                }
                
                return (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-2 text-sm font-medium rounded-lg ${
                      currentPage === pageNum
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Plus className="w-5 h-5 mr-2 text-primary-600" />
                <Upload className="w-5 h-5 mr-2 text-primary-600" />
                Upload New Assets
              </h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Upload Area */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-400 transition-colors">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">Upload Files</h4>
                <p className="text-sm text-gray-500 mb-4">
                  Drag and drop files here, or click to browse
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*,audio/*"
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 cursor-pointer"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Choose Files
                </label>
              </div>
              
              {/* Upload Guidelines */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h5 className="font-medium text-blue-900 mb-2">Upload Guidelines:</h5>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Maximum file size: 100MB per file</li>
                  <li>• Supported formats: JPG, PNG, MP4, MP3, PDF</li>
                  <li>• Images will be automatically optimized</li>
                  <li>• Videos will be compressed for web delivery</li>
                </ul>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Here you would handle the upload
                  setShowUploadModal(false);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors duration-200"
              >
                Start Upload
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tag Modal */}
      {showTagModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Tag className="w-5 h-5 mr-2 text-blue-600" />
              Add Tags to {selectedAssetForTags ? 'Asset' : 'Assets'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Add Tags (comma-separated)
                </label>
                <input
                  type="text"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="e.g., romantic, outdoor, vintage"
                />
              </div>
              <div className="text-sm text-gray-500">
                {selectedAssetForTags 
                  ? 'Adding tags to selected asset'
                  : `Adding tags to ${selectedAssets.length} selected asset(s)`
                }
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowTagModal(false);
                  setSelectedAssetForTags(null);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  // Here you would save the tags
                  setShowTagModal(false);
                  setSelectedAssetForTags(null);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors duration-200"
              >
                Add Tags
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetManagement;
