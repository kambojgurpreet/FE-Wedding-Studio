import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

interface OtpResponse {
  message: string;
  expires_in_minutes: number;
}

interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: {
    id: number;
    phone_number: string;
    email?: string;
    full_name?: string;
    profile_image_url?: string;
    preferences?: Record<string, any>;
    role: 'user' | 'admin' | 'editor';
    tier?: string;
    is_verified: boolean;
    free_demos_used: number;
    free_demos_limit: number;
    video_credits?: number;
    created_at?: string;
  };
}

export class AuthService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('wedding_studio_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          
          try {
            // Try to refresh the token using a separate axios instance to avoid recursion
            const refreshApi = axios.create({ baseURL: API_BASE_URL });
            const token = localStorage.getItem('wedding_studio_token');
            
            if (token) {
              console.log('401 error detected, attempting token refresh');
              const response = await refreshApi.post('/api/v1/auth/refresh-token', {}, {
                headers: { Authorization: `Bearer ${token}` }
              });
              
              const newToken = response.data.access_token;
              console.log('Token refresh successful, retrying original request');
              
              // Update stored token and user data
              localStorage.setItem('wedding_studio_token', newToken);
              localStorage.setItem('wedding_studio_user', JSON.stringify(response.data.user));
              this.setToken(newToken);
              
              // Retry the original request with new token
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return this.api(originalRequest);
            }
          } catch (refreshError: any) {
            console.log('Token refresh failed:', refreshError.message);
            // Only redirect to login if we're on a protected route
            if (window.location.pathname.startsWith('/app') || window.location.pathname.startsWith('/admin')) {
              console.log('Redirecting to login from protected route');
              this.clearAuth();
              window.location.href = '/login';
            } else {
              console.log('Not on protected route, not redirecting');
            }
            return Promise.reject(refreshError);
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string | null) {
    if (token) {
      this.api.defaults.headers.Authorization = `Bearer ${token}`;
    } else {
      delete this.api.defaults.headers.Authorization;
    }
  }

  clearAuth() {
    localStorage.removeItem('wedding_studio_token');
    localStorage.removeItem('wedding_studio_user');
    delete this.api.defaults.headers.Authorization;
  }

  async sendOtp(phone_number: string): Promise<OtpResponse> {
    const response = await this.api.post('/auth/send-otp', { phone_number });
    return response.data;
  }

  async verifyOtp(phone_number: string, otp_code: string): Promise<LoginResponse> {
    const response = await this.api.post('/auth/verify-otp', { 
      phone_number, 
      otp_code 
    });
    return response.data;
  }

  async resendOtp(phone_number: string): Promise<OtpResponse> {
    const response = await this.api.post('/auth/resend-otp', { phone_number });
    return response.data;
  }

  async getCurrentUser() {
    const response = await this.api.get('/auth/me');
    return response.data;
  }

  async refreshToken(): Promise<LoginResponse> {
    const response = await this.api.post('/auth/refresh-token');
    return response.data;
  }

  async logout() {
    try {
      await this.api.post('/auth/logout');
    } catch (error) {
      // Continue with logout even if API call fails
      console.error('Logout API call failed:', error);
    } finally {
      this.clearAuth();
    }
  }

  async switchUserRole(userId: number, newRole: 'user' | 'admin'): Promise<any> {
    // Convert to uppercase for backend
    const backendRole = newRole === 'user' ? 'USER' : 'ADMIN';
    console.log(`Switching user ${userId} role to ${backendRole}`);
    
    try {
      const response = await this.api.put(`/admin/users/${userId}/role?role=${backendRole}&reason=Role switch`);
      console.log('Role switch API response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Role switch API error:', error.response?.data || error.message);
      throw error;
    }
  }

  async updateUserProfile(data: { 
    full_name?: string; 
    email?: string; 
    phone_number?: string; 
    preferences?: Record<string, any> 
  }): Promise<any> {
    const response = await this.api.put('/users/profile', data);
    return response.data;
  }

  async uploadProfileImage(file: File): Promise<{ message: string; profile_image_url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await this.api.post('/users/profile/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
}

// Create and export a singleton instance
export const authService = new AuthService();
