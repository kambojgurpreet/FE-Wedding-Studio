// Common type definitions for Wedding Studio frontend

export interface User {
  id: number;
  phone_number: string;
  email?: string;
  full_name?: string;
  role: 'user' | 'admin' | 'editor';
  is_verified: boolean;
  free_demos_used: number;
  free_demos_limit: number;
  profile_image_url?: string;
  preferences?: Record<string, any>;
  
  // Payment and subscription fields
  tier?: string;  // 'free', 'plus', 'premium'
  video_credits?: number;
  credits_expire_at?: string;
  unlimited_until?: string;
}

// Export credit types
export * from './credit';

export interface VideoRequest {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  title: string;
  description: string;
  category: 'wedding' | 'engagement' | 'pre-wedding' | 'reception' | 'other';
  event_date: string;
  venue: string;
  duration_preference: string;
  style_preferences: string[];
  special_requirements: string;
  budget_range: string;
  status: 'pending' | 'approved' | 'rejected' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  created_at: string;
  updated_at: string;
  admin_notes: string;
  estimated_completion: string | null;
  
  // Legacy fields for backward compatibility
  request_id?: number;
  prompt?: string;
  duration?: number;
  style?: string;
  reference_images?: string[];
  jobs?: VideoJob[];
}

export interface VideoJob {
  job_id: string;
  status: string;
  progress: number;
  result_video_url?: string;
}

export interface Asset {
  id: string;
  filename: string;
  original_filename: string;
  content_type: string;
  size: number;
  category: string;
  tags: string[];
  metadata: Record<string, any>;
  url: string;
  thumbnail_url?: string;
  created_at: string;
  updated_at: string;
}

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: number;
  description: string;
  validity_days: number;
  bonus_credits?: number;
  features?: string[];
  popular?: boolean;
}

export interface QuotaInfo {
  allowed: boolean;
  type: string;
  remaining: number | string;
  message?: string;
}

export interface PaymentOrder {
  gateway: string;
  order_id?: string;
  session_id?: string;
  url?: string;
  amount: number;
  currency: string;
  key?: string;
  package: CreditPackage;
  user_id: number;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
  per_page: number;
}
