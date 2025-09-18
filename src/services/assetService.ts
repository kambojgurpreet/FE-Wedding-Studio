/**
 * Asset Service
 * Handles all asset-related API calls including locations, apparels, templates
 */

import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1';

// API client with auth interceptor
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('wedding_studio_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('wedding_studio_token');
      localStorage.removeItem('wedding_studio_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface Asset {
  id: string;
  name: string;
  description?: string;
  type: 'location' | 'apparel' | 'template' | 'prop' | 'other';
  category?: string;
  tags: string[];
  image_url: string;
  thumbnail_url?: string;
  gallery_images?: string[];
  price?: number;
  availability: 'available' | 'booked' | 'maintenance';
  rating?: number;
  review_count?: number;
  featured: boolean;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface AssetFilters {
  type?: 'location' | 'apparel' | 'template' | 'prop' | 'other';
  category?: string;
  tags?: string[];
  availability?: 'available' | 'booked' | 'maintenance';
  featured?: boolean;
  min_price?: number;
  max_price?: number;
  rating_min?: number;
  search?: string;
}

export interface AssetResponse {
  assets: Asset[];
  total: number;
  page: number;
  size: number;
  pages: number;
  filters_applied: AssetFilters;
}

export interface AssetUploadData {
  name: string;
  description?: string;
  type: 'location' | 'apparel' | 'template' | 'prop' | 'other';
  category?: string;
  tags: string[];
  price?: number;
  metadata?: Record<string, any>;
}

export interface AssetCategory {
  id: string;
  name: string;
  description?: string;
  type: 'location' | 'apparel' | 'template' | 'prop' | 'other';
  asset_count: number;
  featured: boolean;
  icon_url?: string;
}

class AssetService {
  /**
   * Get assets with filtering and pagination
   */
  async getAssets(
    filters: AssetFilters = {},
    page: number = 1,
    size: number = 20
  ): Promise<AssetResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
      ...Object.fromEntries(
        Object.entries(filters).map(([key, value]) => [
          key,
          Array.isArray(value) ? value.join(',') : String(value)
        ])
      ),
    });

    const response = await apiClient.get<AssetResponse>(`/assets?${params}`);
    return response.data;
  }

  /**
   * Search assets with text query
   */
  async searchAssets(
    query: string,
    type?: string,
    page: number = 1,
    size: number = 20
  ): Promise<AssetResponse> {
    const params = new URLSearchParams({
      search: query,
      page: page.toString(),
      size: size.toString(),
    });

    if (type) {
      params.append('type', type);
    }

    const response = await apiClient.get<AssetResponse>(`/assets/search?${params}`);
    return response.data;
  }

  /**
   * Get a specific asset by ID
   */
  async getAsset(id: string): Promise<Asset> {
    const response = await apiClient.get<Asset>(`/assets/${id}`);
    return response.data;
  }

  /**
   * Get featured assets for homepage/highlights
   */
  async getFeaturedAssets(
    type?: string,
    limit: number = 10
  ): Promise<Asset[]> {
    const params = new URLSearchParams({
      featured: 'true',
      size: limit.toString(),
    });

    if (type) {
      params.append('type', type);
    }

    const response = await apiClient.get<AssetResponse>(`/assets?${params}`);
    return response.data.assets;
  }

  /**
   * Get asset categories for filtering
   */
  async getCategories(type?: string): Promise<AssetCategory[]> {
    const params = type ? `?type=${type}` : '';
    const response = await apiClient.get<AssetCategory[]>(`/assets/categories${params}`);
    return response.data;
  }

  /**
   * Upload new asset (admin function)
   */
  async uploadAsset(
    file: File,
    data: AssetUploadData,
    galleryFiles?: File[]
  ): Promise<Asset> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('data', JSON.stringify(data));

    // Add gallery images if provided
    if (galleryFiles && galleryFiles.length > 0) {
      galleryFiles.forEach((galleryFile, index) => {
        formData.append(`gallery_${index}`, galleryFile);
      });
    }

    const response = await apiClient.post<Asset>('/assets/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  /**
   * Update asset information (admin function)
   */
  async updateAsset(id: string, data: Partial<AssetUploadData>): Promise<Asset> {
    const response = await apiClient.patch<Asset>(`/assets/${id}`, data);
    return response.data;
  }

  /**
   * Delete asset (admin function)
   */
  async deleteAsset(id: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete(`/assets/${id}`);
    return response.data;
  }

  /**
   * Get popular/trending assets
   */
  async getPopularAssets(
    type?: string,
    days: number = 30,
    limit: number = 10
  ): Promise<Asset[]> {
    const params = new URLSearchParams({
      popular: 'true',
      days: days.toString(),
      size: limit.toString(),
    });

    if (type) {
      params.append('type', type);
    }

    const response = await apiClient.get<AssetResponse>(`/assets?${params}`);
    return response.data.assets;
  }

  /**
   * Check asset availability for specific dates
   */
  async checkAvailability(
    assetId: string,
    startDate: string,
    endDate: string
  ): Promise<{
    available: boolean;
    conflicts?: string[];
    alternative_dates?: string[];
  }> {
    const response = await apiClient.post(`/assets/${assetId}/check-availability`, {
      start_date: startDate,
      end_date: endDate,
    });
    return response.data;
  }

  /**
   * Get asset recommendations based on previous selections
   */
  async getRecommendations(
    assetIds: string[],
    type?: string,
    limit: number = 5
  ): Promise<Asset[]> {
    const response = await apiClient.post<Asset[]>('/assets/recommendations', {
      asset_ids: assetIds,
      type,
      limit,
    });
    return response.data;
  }
}

export const assetService = new AssetService();
export default assetService;
