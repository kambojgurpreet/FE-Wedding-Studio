/**
 * Shoot Request Service
 * Handles all API calls related to shoot requests and video generation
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
      // Redirect to login if unauthorized
      localStorage.removeItem('wedding_studio_token');
      localStorage.removeItem('wedding_studio_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface ShootRequestCreateData {
  title: string;
  user_script: string;
  notes?: string;
  selected_assets: number[];
  user_images: string[];
  event_details?: {
    event_date?: string;
    event_time?: string;
    venue?: string;
    city?: string;
    bride_name?: string;
    groom_name?: string;
    event_type?: string;
    guest_count?: number;
    duration?: number;
    delivery_format?: string;
    style_preference?: string;
  };
}

export interface ShootRequestResponse {
  id: number;
  title: string;
  user_script: string;
  notes?: string;
  status: 'draft' | 'submitted' | 'script_review' | 'processing' | 'preview_ready' | 'final_ready' | 'delivered' | 'cancelled';
  estimated_price?: number;
  created_at: string;
  updated_at: string;
  event_details?: any;
  selected_assets: Array<{
    id: number;
    name: string;
    type: string;
    url: string;
  }>;
  user_images: Array<{
    id: number;
    original_url: string;
    optimized_url?: string;
  }>;
  preview_video_url?: string;
  final_video_url?: string;
}

export interface ShootRequestListResponse {
  requests: ShootRequestResponse[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface QuotaCheckResponse {
  allowed: boolean;
  type?: 'unlimited' | 'paid_credits' | 'free_demo';
  remaining?: number | string;
  required?: number;
  reason?: string;
  message?: string;
  expires_at?: string;
}

export interface CreditSummaryResponse {
  user_id: number;
  tier: string;
  credit_balance: {
    total_credits: number;
    purchased_credits: number;
    bonus_credits: number;
    free_demos_remaining: number;
  };
  unlimited_until?: string;
  credits_expire_at?: string;
  quota_status: QuotaCheckResponse;
  recent_transactions: Array<{
    id: number;
    type: string;
    amount: number;
    description: string;
    created_at: string;
    balance_after: number;
  }>;
}

class ShootRequestService {
  /**
   * Get user's credit balance and quota information
   */
  async getCreditBalance(): Promise<CreditSummaryResponse> {
    const response = await apiClient.get<CreditSummaryResponse>('/credits/balance');
    return response.data;
  }

  /**
   * Check if user has quota for video generation
   */
  async checkQuota(requiredCredits: number = 1): Promise<QuotaCheckResponse> {
    const response = await apiClient.get<QuotaCheckResponse>('/credits/quota-check', {
      params: { required_credits: requiredCredits }
    });
    return response.data;
  }

  /**
   * Create a new shoot request
   */
  async createShootRequest(data: ShootRequestCreateData): Promise<ShootRequestResponse> {
    const response = await apiClient.post<ShootRequestResponse>('/shoots/create', data);
    return response.data;
  }

  /**
   * Get all shoot requests for current user
   */
  async getShootRequests(page: number = 1, size: number = 20): Promise<ShootRequestListResponse> {
    const response = await apiClient.get<ShootRequestListResponse>('/shoots/my-requests', {
      params: { page: page, per_page: size }
    });
    return response.data;
  }

  /**
   * Get a specific shoot request by ID
   */
  async getShootRequest(id: number): Promise<ShootRequestResponse> {
    const response = await apiClient.get<ShootRequestResponse>(`/shoots/${id}`);
    return response.data;
  }

  /**
   * Submit a draft shoot request for processing
   */
  async submitShootRequest(id: number): Promise<ShootRequestResponse> {
    const response = await apiClient.post<ShootRequestResponse>(`/shoots/${id}/submit`);
    return response.data;
  }

  /**
   * Update an existing shoot request
   */
  async updateShootRequest(id: number, data: Partial<ShootRequestCreateData>): Promise<ShootRequestResponse> {
    const response = await apiClient.put<ShootRequestResponse>(`/shoots/${id}`, data);
    return response.data;
  }

  /**
   * Cancel a shoot request
   */
  async cancelShootRequest(id: number): Promise<void> {
    await apiClient.delete(`/shoots/request/${id}`);
  }

  /**
   * Upload user images for a shoot request
   */
  async uploadUserImages(files: File[]): Promise<string[]> {
    const uploadPromises = files.map(async (file) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await apiClient.post<{ url: string }>('/assets/upload/user-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data.url;
    });

    return Promise.all(uploadPromises);
  }

  /**
   * Get processing status for a shoot request
   */
  async getProcessingStatus(id: number): Promise<{
    status: string;
    progress?: number;
    estimated_completion?: string;
    current_stage?: string;
    error_message?: string;
  }> {
    const response = await apiClient.get(`/shoots/request/${id}/status`);
    return response.data;
  }
}

export const shootRequestService = new ShootRequestService();
export default shootRequestService;
