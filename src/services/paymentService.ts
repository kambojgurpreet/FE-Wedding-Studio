/**
 * Payment Service
 * Handles all payment-related API calls and credit management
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
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: number;
  currency: string;
  description: string;
  is_featured?: boolean;
  discount_percentage?: number;
  validity_days?: number;
}

export interface PaymentIntent {
  id: string;
  client_secret: string;
  amount: number;
  currency: string;
  status: string;
  package_id: string;
  payment_method_types: string[];
}

export interface PaymentHistory {
  id: number;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  package_name: string;
  credits_purchased: number;
  gateway: 'stripe' | 'razorpay';
  gateway_payment_id?: string;
  created_at: string;
  completed_at?: string;
  metadata?: any;
}

export interface PaymentHistoryResponse {
  payments: PaymentHistory[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

class PaymentService {
  /**
   * Get available credit packages
   */
  async getCreditPackages(): Promise<CreditPackage[]> {
    const response = await apiClient.get<CreditPackage[]>('/credits/packages');
    return response.data;
  }

  /**
   * Create payment intent for credit purchase
   */
  async createPaymentIntent(
    packageId: string,
    gateway: 'stripe' | 'razorpay' = 'stripe'
  ): Promise<PaymentIntent> {
    const response = await apiClient.post<PaymentIntent>('/payments/create-intent', {
      package_id: packageId,
      gateway,
    });
    return response.data;
  }

  /**
   * Confirm payment after successful processing
   */
  async confirmPayment(
    paymentIntentId: string,
    paymentMethodId?: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post('/payments/confirm', {
      payment_intent_id: paymentIntentId,
      payment_method_id: paymentMethodId,
    });
    return response.data;
  }

  /**
   * Get payment history for current user
   */
  async getPaymentHistory(
    page: number = 1,
    size: number = 20
  ): Promise<PaymentHistoryResponse> {
    const response = await apiClient.get<PaymentHistoryResponse>('/payments/history', {
      params: { page, size }
    });
    return response.data;
  }

  /**
   * Get a specific payment by ID
   */
  async getPayment(id: number): Promise<PaymentHistory> {
    const response = await apiClient.get<PaymentHistory>(`/payments/${id}`);
    return response.data;
  }

  /**
   * Request refund for a payment
   */
  async requestRefund(
    paymentId: number,
    reason?: string
  ): Promise<{ success: boolean; message: string; refund_id?: string }> {
    const response = await apiClient.post(`/payments/${paymentId}/refund`, { reason });
    return response.data;
  }

  /**
   * Apply coupon/discount code
   */
  async applyCoupon(
    code: string,
    packageId?: string
  ): Promise<{
    valid: boolean;
    discount_amount?: number;
    discount_percentage?: number;
    message: string;
  }> {
    const response = await apiClient.post('/payments/coupon/apply', {
      code,
      package_id: packageId,
    });
    return response.data;
  }

  /**
   * Download invoice PDF
   */
  async downloadInvoice(paymentId: number): Promise<Blob> {
    const response = await apiClient.get(`/payments/${paymentId}/invoice`, {
      responseType: 'blob',
    });
    return response.data;
  }
}

export const paymentService = new PaymentService();
export default paymentService;
