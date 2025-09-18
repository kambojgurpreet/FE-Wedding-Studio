import axios, { AxiosResponse } from 'axios';
import {
  CreditBalance,
  CreditTransaction,
  CreditPackageDefinition,
  SubscriptionPlan,
  UserSubscription,
  PaymentIntent,
  Invoice,
  UsageQuota,
  CreditPurchaseRequest,
  SubscriptionPurchaseRequest,
  PaymentVerificationRequest,
  AdminCreditStats,
  AdminUserCreditOverview,
  CreditAdjustmentRequest
} from '../types/credit';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class CreditService {
  private getAuthHeaders() {
    const token = localStorage.getItem('wedding_studio_token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  // User Credit Operations
  async getCreditBalance(): Promise<CreditBalance> {
    const response: AxiosResponse<CreditBalance> = await axios.get(
      `${API_BASE_URL}/credits/balance`,
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  async getCreditTransactions(
    limit: number = 50,
    offset: number = 0
  ): Promise<CreditTransaction[]> {
    const response = await axios.get(
      `${API_BASE_URL}/credits/history`,
      {
        headers: this.getAuthHeaders(),
        params: { limit, offset }
      }
    );
    // Backend returns { transactions: [...], pagination: {...} }
    // Extract just the transactions array
    return response.data.transactions || [];
  }

  async checkQuota(quotaType: string = 'video_generation'): Promise<{
    allowed: boolean;
    remaining: number;
    quota_type: string;
  }> {
    const response = await axios.get(
      `${API_BASE_URL}/credits/quota/check`,
      {
        headers: this.getAuthHeaders(),
        params: { quota_type: quotaType }
      }
    );
    return response.data;
  }

  // Credit Package Operations
  async getCreditPackages(): Promise<CreditPackageDefinition[]> {
    const response: AxiosResponse<CreditPackageDefinition[]> = await axios.get(
      `${API_BASE_URL}/credits/packages`
    );
    return response.data;
  }

  async purchaseCredits(request: CreditPurchaseRequest): Promise<PaymentIntent> {
    const response: AxiosResponse<PaymentIntent> = await axios.post(
      `${API_BASE_URL}/credits/purchase`,
      request,
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  // Subscription Operations
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    const response: AxiosResponse<SubscriptionPlan[]> = await axios.get(
      `${API_BASE_URL}/credits/subscriptions`
    );
    return response.data;
  }

  async getCurrentSubscription(): Promise<UserSubscription | null> {
    try {
      // Note: This endpoint doesn't exist in the backend yet
      // Returning null for now until backend implementation is added
      return null;
      
      /* When backend endpoint is available, uncomment this:
      const response: AxiosResponse<UserSubscription> = await axios.get(
        `${API_BASE_URL}/credits/subscription/current`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
      */
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  async purchaseSubscription(request: SubscriptionPurchaseRequest): Promise<PaymentIntent> {
    const response: AxiosResponse<PaymentIntent> = await axios.post(
      `${API_BASE_URL}/credits/purchase/subscription`,
      request,
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  async cancelSubscription(): Promise<{ success: boolean; message: string }> {
    const response = await axios.post(
      `${API_BASE_URL}/credits/subscription/cancel`,
      {},
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  // Payment Operations
  async getPaymentStatus(paymentIntentId: number): Promise<PaymentIntent> {
    const response: AxiosResponse<PaymentIntent> = await axios.get(
      `${API_BASE_URL}/credits/payment/${paymentIntentId}/status`,
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  async verifyPayment(request: PaymentVerificationRequest): Promise<{
    success: boolean;
    message: string;
  }> {
    const response = await axios.post(
      `${API_BASE_URL}/credits/payment/verify`,
      request,
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  // Invoice Operations
  async getUserInvoices(
    limit: number = 20,
    offset: number = 0
  ): Promise<Invoice[]> {
    try {
      // Note: Invoice endpoints are not implemented in backend yet
      // Returning empty array until backend implementation is added
      return [];
      
      /* When backend endpoint is available, uncomment this:
      const response: AxiosResponse<Invoice[]> = await axios.get(
        `${API_BASE_URL}/credits/invoices`,
        {
          headers: this.getAuthHeaders(),
          params: { limit, offset }
        }
      );
      return response.data;
      */
    } catch (error: any) {
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
  }

  async downloadInvoice(invoiceId: number): Promise<Blob> {
    try {
      // Note: Invoice endpoints are not implemented in backend yet
      // Throwing error until backend implementation is added
      throw new Error('Invoice download not available yet');
      
      /* When backend endpoint is available, uncomment this:
      const response = await axios.get(
        `${API_BASE_URL}/credits/invoices/${invoiceId}/download`,
        {
          headers: this.getAuthHeaders(),
          responseType: 'blob'
        }
      );
      return response.data;
      */
    } catch (error: any) {
      throw new Error('Invoice download not available yet');
    }
  }

  // ======================================
  // ADMIN OPERATIONS
  // ======================================

  // Admin Credit Statistics
  async getAdminCreditStats(): Promise<AdminCreditStats> {
    try {
      // Note: Some admin endpoints may not be fully implemented yet
      const response: AxiosResponse<AdminCreditStats> = await axios.get(
        `${API_BASE_URL}/credits/admin/stats`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        // Return empty stats if endpoint not found
        return {} as AdminCreditStats;
      }
      throw error;
    }
  }

  // Admin User Credit Management
  async getAdminUserCredits(
    page: number = 1,
    pageSize: number = 50,
    search?: string
  ): Promise<{
    users: AdminUserCreditOverview[];
    total: number;
    page: number;
    page_size: number;
  }> {
    const params: any = { page, page_size: pageSize };
    if (search) params.search = search;

    const response = await axios.get(
      `${API_BASE_URL}/credits/admin/users`,
      {
        headers: this.getAuthHeaders(),
        params
      }
    );
    return response.data;
  }

  async adminAddCredits(request: CreditAdjustmentRequest): Promise<{
    success: boolean;
    message: string;
  }> {
    const response = await axios.post(
      `${API_BASE_URL}/credits/admin/adjust`,
      request,
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  async adminGetUserTransactions(
    userId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<CreditTransaction[]> {
    const response: AxiosResponse<CreditTransaction[]> = await axios.get(
      `${API_BASE_URL}/credits/admin/users/${userId}/transactions`,
      {
        headers: this.getAuthHeaders(),
        params: { limit, offset }
      }
    );
    return response.data;
  }

  // Admin Package Management
  async adminCreateCreditPackage(packageData: Partial<CreditPackageDefinition>): Promise<CreditPackageDefinition> {
    const response: AxiosResponse<CreditPackageDefinition> = await axios.post(
      `${API_BASE_URL}/credits/admin/packages`,
      packageData,
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  async adminUpdateCreditPackage(
    packageId: number,
    packageData: Partial<CreditPackageDefinition>
  ): Promise<CreditPackageDefinition> {
    const response: AxiosResponse<CreditPackageDefinition> = await axios.put(
      `${API_BASE_URL}/credits/admin/packages/${packageId}`,
      packageData,
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  async adminDeleteCreditPackage(packageId: number): Promise<{ success: boolean; message: string }> {
    const response = await axios.delete(
      `${API_BASE_URL}/credits/admin/packages/${packageId}`,
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  // Admin Subscription Management
  async adminCreateSubscriptionPlan(planData: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> {
    const response: AxiosResponse<SubscriptionPlan> = await axios.post(
      `${API_BASE_URL}/credits/admin/subscription/plans`,
      planData,
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  async adminUpdateSubscriptionPlan(
    planId: number,
    planData: Partial<SubscriptionPlan>
  ): Promise<SubscriptionPlan> {
    const response: AxiosResponse<SubscriptionPlan> = await axios.put(
      `${API_BASE_URL}/credits/admin/subscription/plans/${planId}`,
      planData,
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }

  async adminGetAllSubscriptions(
    page: number = 1,
    pageSize: number = 50
  ): Promise<{
    subscriptions: UserSubscription[];
    total: number;
    page: number;
    page_size: number;
  }> {
    const response = await axios.get(
      `${API_BASE_URL}/credits/admin/subscriptions`,
      {
        headers: this.getAuthHeaders(),
        params: { page, page_size: pageSize }
      }
    );
    return response.data;
  }

  // Admin Payment Management
  async adminGetAllPayments(
    page: number = 1,
    pageSize: number = 50,
    status?: string
  ): Promise<{
    payments: PaymentIntent[];
    total: number;
    page: number;
    page_size: number;
  }> {
    const params: any = { page, page_size: pageSize };
    if (status) params.status = status;

    const response = await axios.get(
      `${API_BASE_URL}/credits/admin/payments`,
      {
        headers: this.getAuthHeaders(),
        params
      }
    );
    return response.data;
  }

  async adminRefundPayment(
    paymentIntentId: number,
    amount?: number,
    reason?: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await axios.post(
      `${API_BASE_URL}/credits/admin/payments/${paymentIntentId}/refund`,
      { amount, reason },
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }
}

export const creditService = new CreditService();
export default creditService;
