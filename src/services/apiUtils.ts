/**
 * API Utilities
 * Centralized API configuration and utilities
 */

import axios, { AxiosInstance, AxiosError } from 'axios';

export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1';

/**
 * Create configured axios instance
 */
export function createApiClient(baseURL: string = API_BASE_URL): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor for auth
  client.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('wedding_studio_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor for error handling
  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      // Handle authentication errors (401 and 403)
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem('wedding_studio_token');
        localStorage.removeItem('wedding_studio_user');
        window.location.href = '/login';
        return Promise.reject(new Error('Authentication required'));
      }

      // Handle network errors
      if (!error.response) {
        return Promise.reject(new Error('Network error - please check your connection'));
      }

      // Handle server errors
      if (error.response.status >= 500) {
        return Promise.reject(new Error('Server error - please try again later'));
      }

      return Promise.reject(error);
    }
  );

  return client;
}

/**
 * Default API client instance
 */
export const apiClient = createApiClient();

/**
 * Upload progress callback type
 */
export type UploadProgressCallback = (progressEvent: { loaded: number; total: number }) => void;

/**
 * Upload file with progress tracking
 */
export async function uploadFile(
  endpoint: string,
  file: File,
  additionalData?: Record<string, any>,
  onProgress?: UploadProgressCallback
): Promise<any> {
  const formData = new FormData();
  formData.append('file', file);

  // Add additional form data
  if (additionalData) {
    Object.entries(additionalData).forEach(([key, value]) => {
      formData.append(key, typeof value === 'string' ? value : JSON.stringify(value));
    });
  }

  const response = await apiClient.post(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: onProgress ? (progressEvent) => {
      const { loaded, total } = progressEvent;
      if (total) {
        onProgress({ loaded, total });
      }
    } : undefined,
  });

  return response.data;
}

/**
 * Download file
 */
export async function downloadFile(
  endpoint: string,
  filename?: string
): Promise<void> {
  const response = await apiClient.get(endpoint, {
    responseType: 'blob',
  });

  // Create download link
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename || 'download');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

/**
 * Handle API errors consistently
 */
export function handleApiError(error: any): string {
  if (error.response?.data?.detail) {
    return error.response.data.detail;
  }
  
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.message) {
    return error.message;
  }

  return 'An unexpected error occurred';
}

/**
 * Common API response types
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T = any> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

/**
 * Query parameters for pagination and filtering
 */
export interface QueryParams {
  page?: number;
  size?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  [key: string]: any;
}

/**
 * Build query string from parameters
 */
export function buildQueryString(params: QueryParams): string {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });

  return searchParams.toString();
}
