import { useState, useCallback } from 'react';
import { createApiClient } from '../services/apiUtils';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';

export interface AssetValidationResult {
  success: boolean;
  asset_id?: number;
  error_code?: string;
  error_message?: string;
  validation_details?: any;
  quality_score?: number;
  recommendations?: string[];
}

export interface AssetProcessingStatus {
  asset_id: number;
  status: string;
  is_validated: boolean;
  quality_score?: number;
  processing_stage: string;
  error_message?: string;
  last_updated: string;
}

export interface DuplicateCheckResult {
  asset_id: number;
  has_duplicates: boolean;
  exact_duplicates: any[];
  similar_images: any[];
}

export interface QualityReport {
  asset_id: number;
  overall_score?: number;
  category?: string;
  resolution_score?: number;
  format_score?: number;
  aspect_ratio_score?: number;
  content_analysis: {
    has_faces: boolean;
    face_count: number;
    complexity?: string;
    is_blurry: boolean;
    blur_score?: number;
    is_noisy: boolean;
    noise_score?: number;
  };
  color_analysis: {
    dominant_color?: string;
    temperature?: string;
    brightness?: number;
    total_colors?: number;
    has_transparency: boolean;
  };
  suitable_for_generation: boolean;
  recommendations: string[][];
  analyzed_at: string;
}

interface UseAssetValidationReturn {
  validating: boolean;
  uploadAndValidate: (file: File, metadata: any) => Promise<AssetValidationResult>;
  batchValidate: (assets: any[]) => Promise<AssetValidationResult[]>;
  checkDuplicates: (assetId: number) => Promise<DuplicateCheckResult>;
  getQualityReport: (assetId: number) => Promise<QualityReport>;
  getProcessingStatus: (assetId: number) => Promise<AssetProcessingStatus>;
  optimizeAsset: (assetId: number, options: any) => Promise<void>;
  error: string | null;
}

export const useAssetValidation = (): UseAssetValidationReturn => {
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { token } = useAuth();
  const api = createApiClient();

  const uploadAndValidate = useCallback(async (
    file: File, 
    metadata: {
      asset_type: string;
      title?: string;
      description?: string;
      category?: string;
    }
  ): Promise<AssetValidationResult> => {
    if (!token) {
      throw new Error('Authentication required');
    }

    setValidating(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('asset_type', metadata.asset_type);
      
      if (metadata.title) {
        formData.append('title', metadata.title);
      }
      if (metadata.description) {
        formData.append('description', metadata.description);
      }
      if (metadata.category) {
        formData.append('category', metadata.category);
      }

      const response = await fetch('/api/v1/assets/validation/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Upload failed');
      }

      const result = await response.json();
      
      if (result.success) {
        toast.success('Asset uploaded and validated successfully!');
      } else {
        toast.error(`Validation failed: ${result.error_message}`);
      }

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setValidating(false);
    }
  }, [token]);

  const batchValidate = useCallback(async (
    assets: Array<{
      file_path: string;
      asset_type: string;
      title?: string;
      description?: string;
      category?: string;
    }>
  ): Promise<AssetValidationResult[]> => {
    if (!token) {
      throw new Error('Authentication required');
    }

    setValidating(true);
    setError(null);

    try {
      const response = await api.post('/assets/validation/batch-validate', {
        assets
      });

      toast.success(`Batch validation completed for ${assets.length} assets`);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Batch validation failed';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setValidating(false);
    }
  }, [api, token]);

  const checkDuplicates = useCallback(async (assetId: number): Promise<DuplicateCheckResult> => {
    if (!token) {
      throw new Error('Authentication required');
    }

    try {
      const response = await api.get(`/assets/validation/duplicates/${assetId}`);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Duplicate check failed';
      setError(errorMessage);
      throw err;
    }
  }, [api, token]);

  const getQualityReport = useCallback(async (assetId: number): Promise<QualityReport> => {
    if (!token) {
      throw new Error('Authentication required');
    }

    try {
      const response = await api.get(`/assets/validation/quality-report/${assetId}`);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Quality report failed';
      setError(errorMessage);
      throw err;
    }
  }, [api, token]);

  const getProcessingStatus = useCallback(async (assetId: number): Promise<AssetProcessingStatus> => {
    if (!token) {
      throw new Error('Authentication required');
    }

    try {
      const response = await api.get(`/assets/validation/status/${assetId}`);
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Status check failed';
      setError(errorMessage);
      throw err;
    }
  }, [api, token]);

  const optimizeAsset = useCallback(async (
    assetId: number, 
    options: {
      optimization_level?: string;
      target_formats?: string[];
      thumbnail_sizes?: string[];
    }
  ): Promise<void> => {
    if (!token) {
      throw new Error('Authentication required');
    }

    try {
      await api.post(`/assets/validation/optimize/${assetId}`, options);
      toast.success('Asset optimization started');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Optimization failed';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    }
  }, [api, token]);

  return {
    validating,
    uploadAndValidate,
    batchValidate,
    checkDuplicates,
    getQualityReport,
    getProcessingStatus,
    optimizeAsset,
    error
  };
};
