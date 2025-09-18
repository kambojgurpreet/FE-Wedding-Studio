import { apiClient } from './apiUtils';

export interface Coupon {
  id: string;
  code: string;
  name: string;
  description: string;
  type: 'percentage' | 'fixed_amount' | 'free_shipping' | 'bogo';
  value: number;
  currency?: string;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usageCount: number;
  userUsageLimit?: number;
  validFrom: string;
  validUntil?: string;
  isActive: boolean;
  applicableServices: string[];
  excludedServices: string[];
  targetCustomers: 'all' | 'new' | 'returning' | 'vip';
  autoApply: boolean;
  stackable: boolean;
  metadata?: {
    campaign?: string;
    source?: string;
    tags?: string[];
    notes?: string;
  };
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface CouponUsage {
  id: string;
  couponId: string;
  userId: string;
  orderId?: string;
  discountAmount: number;
  originalAmount: number;
  finalAmount: number;
  usedAt: string;
  refundedAt?: string;
  status: 'active' | 'refunded' | 'expired';
}

export interface DiscountRule {
  id: string;
  name: string;
  description: string;
  type: 'bulk_discount' | 'seasonal' | 'loyalty' | 'referral' | 'bundle';
  conditions: {
    minQuantity?: number;
    minAmount?: number;
    services?: string[];
    dateRange?: { start: string; end: string };
    customerTier?: string;
    firstTimeCustomer?: boolean;
    referralRequired?: boolean;
  };
  discounts: Array<{
    threshold: number;
    type: 'percentage' | 'fixed_amount';
    value: number;
    maxDiscount?: number;
  }>;
  priority: number;
  isActive: boolean;
  autoApply: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoyaltyProgram {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  pointsPerDollar: number;
  pointsValue: number; // How much 1 point is worth in currency
  tiers: Array<{
    name: string;
    minPoints: number;
    benefits: string[];
    discountPercentage: number;
    bonusPoints: number;
  }>;
  rewards: Array<{
    id: string;
    name: string;
    description: string;
    pointsCost: number;
    type: 'discount' | 'service' | 'upgrade';
    value: number;
    isActive: boolean;
  }>;
  expirationMonths?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerLoyalty {
  userId: string;
  totalPoints: number;
  availablePoints: number;
  currentTier: string;
  nextTier?: string;
  pointsToNextTier?: number;
  lifetimeSpent: number;
  joinedAt: string;
  lastActivity: string;
  pointsHistory: Array<{
    id: string;
    points: number;
    type: 'earned' | 'redeemed' | 'expired' | 'bonus';
    description: string;
    orderId?: string;
    createdAt: string;
  }>;
}

export interface ReferralProgram {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  referrerReward: {
    type: 'percentage' | 'fixed_amount' | 'points';
    value: number;
    maxReward?: number;
  };
  refereeReward: {
    type: 'percentage' | 'fixed_amount' | 'points';
    value: number;
    maxReward?: number;
  };
  conditions: {
    minOrderAmount?: number;
    validDays?: number;
    maxReferrals?: number;
    requiresCompletion?: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Referral {
  id: string;
  referrerId: string;
  refereeId?: string;
  refereeEmail: string;
  status: 'pending' | 'completed' | 'expired' | 'cancelled';
  referrerRewardAmount?: number;
  refereeRewardAmount?: number;
  orderId?: string;
  createdAt: string;
  completedAt?: string;
  expiresAt?: string;
}

export interface PromotionalCampaign {
  id: string;
  name: string;
  description: string;
  type: 'flash_sale' | 'seasonal' | 'holiday' | 'clearance' | 'launch';
  status: 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';
  startDate: string;
  endDate: string;
  targetAudience: {
    segments: string[];
    locations?: string[];
    demographics?: any;
    behavior?: any;
  };
  channels: Array<'email' | 'sms' | 'push' | 'social' | 'website'>;
  coupons: string[];
  rules: string[];
  budget?: number;
  goals: {
    revenue?: number;
    orders?: number;
    newCustomers?: number;
    engagement?: number;
  };
  performance?: {
    revenue: number;
    orders: number;
    newCustomers: number;
    redemptions: number;
    conversionRate: number;
    roi: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface DiscountValidation {
  valid: boolean;
  coupon?: Coupon;
  discountAmount: number;
  finalAmount: number;
  appliedRules: string[];
  errors?: string[];
  warnings?: string[];
}

export interface BulkCouponGeneration {
  count: number;
  prefix?: string;
  length?: number;
  type: 'percentage' | 'fixed_amount';
  value: number;
  validFrom: string;
  validUntil?: string;
  usageLimit?: number;
  minOrderAmount?: number;
  applicableServices?: string[];
}

class CouponDiscountService {
  private baseUrl = '/api/v1/coupons';

  // Coupon Management
  async getCoupons(filters?: {
    status?: 'active' | 'inactive' | 'expired';
    type?: string;
    campaign?: string;
    dateRange?: { start: string; end: string };
  }): Promise<Coupon[]> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          if (typeof value === 'object' && 'start' in value) {
            params.append(`${key}_start`, value.start);
            params.append(`${key}_end`, value.end);
          } else {
            params.append(key, value.toString());
          }
        }
      });
    }

    const response = await apiClient.get(`${this.baseUrl}?${params.toString()}`);
    return response.data;
  }

  async getCoupon(id: string): Promise<Coupon> {
    const response = await apiClient.get(`${this.baseUrl}/${id}`);
    return response.data;
  }

  async getCouponByCode(code: string): Promise<Coupon> {
    const response = await apiClient.get(`${this.baseUrl}/code/${code}`);
    return response.data;
  }

  async createCoupon(couponData: {
    code: string;
    name: string;
    description: string;
    type: 'percentage' | 'fixed_amount' | 'free_shipping' | 'bogo';
    value: number;
    currency?: string;
    minOrderAmount?: number;
    maxDiscountAmount?: number;
    usageLimit?: number;
    userUsageLimit?: number;
    validFrom: string;
    validUntil?: string;
    applicableServices?: string[];
    excludedServices?: string[];
    targetCustomers?: 'all' | 'new' | 'returning' | 'vip';
    autoApply?: boolean;
    stackable?: boolean;
    metadata?: any;
  }): Promise<Coupon> {
    const response = await apiClient.post(`${this.baseUrl}`, couponData);
    return response.data;
  }

  async updateCoupon(id: string, updates: Partial<Coupon>): Promise<Coupon> {
    const response = await apiClient.put(`${this.baseUrl}/${id}`, updates);
    return response.data;
  }

  async deleteCoupon(id: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/${id}`);
  }

  async activateCoupon(id: string): Promise<Coupon> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/activate`);
    return response.data;
  }

  async deactivateCoupon(id: string): Promise<Coupon> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/deactivate`);
    return response.data;
  }

  async duplicateCoupon(id: string, newCode: string): Promise<Coupon> {
    const response = await apiClient.post(`${this.baseUrl}/${id}/duplicate`, { code: newCode });
    return response.data;
  }

  // Bulk Coupon Operations
  async generateBulkCoupons(data: BulkCouponGeneration): Promise<{
    coupons: Coupon[];
    codes: string[];
    success: boolean;
  }> {
    const response = await apiClient.post(`${this.baseUrl}/generate-bulk`, data);
    return response.data;
  }

  async exportCoupons(filters?: any): Promise<Blob> {
    const response = await apiClient.post(`${this.baseUrl}/export`, filters || {}, {
      responseType: 'blob'
    });
    return response.data;
  }

  async importCoupons(file: File): Promise<{
    success: boolean;
    imported: number;
    errors: string[];
  }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post(`${this.baseUrl}/import`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Coupon Validation and Application
  async validateCoupon(code: string, orderData: {
    subtotal: number;
    services: Array<{ id: string; price: number; quantity: number }>;
    userId?: string;
  }): Promise<DiscountValidation> {
    const response = await apiClient.post(`${this.baseUrl}/validate`, {
      code,
      order_data: orderData
    });
    return response.data;
  }

  async applyCoupon(code: string, orderId: string): Promise<{
    success: boolean;
    usage: CouponUsage;
    discountAmount: number;
    finalAmount: number;
  }> {
    const response = await apiClient.post(`${this.baseUrl}/apply`, {
      code,
      order_id: orderId
    });
    return response.data;
  }

  async removeCoupon(orderId: string, couponCode: string): Promise<{
    success: boolean;
    newTotal: number;
  }> {
    const response = await apiClient.post(`${this.baseUrl}/remove`, {
      order_id: orderId,
      coupon_code: couponCode
    });
    return response.data;
  }

  // Coupon Usage Analytics
  async getCouponUsage(couponId: string): Promise<CouponUsage[]> {
    const response = await apiClient.get(`${this.baseUrl}/${couponId}/usage`);
    return response.data;
  }

  async getCouponAnalytics(couponId: string): Promise<{
    totalUsage: number;
    totalDiscount: number;
    revenueGenerated: number;
    conversionRate: number;
    usageByDay: Array<{ date: string; usage: number; discount: number }>;
    topUsers: Array<{ userId: string; usage: number; discount: number }>;
  }> {
    const response = await apiClient.get(`${this.baseUrl}/${couponId}/analytics`);
    return response.data;
  }

  // Discount Rules Management
  async getDiscountRules(): Promise<DiscountRule[]> {
    const response = await apiClient.get(`/api/v1/discount-rules`);
    return response.data;
  }

  async createDiscountRule(ruleData: {
    name: string;
    description: string;
    type: 'bulk_discount' | 'seasonal' | 'loyalty' | 'referral' | 'bundle';
    conditions: any;
    discounts: Array<{
      threshold: number;
      type: 'percentage' | 'fixed_amount';
      value: number;
      maxDiscount?: number;
    }>;
    priority?: number;
    autoApply?: boolean;
  }): Promise<DiscountRule> {
    const response = await apiClient.post(`/api/v1/discount-rules`, ruleData);
    return response.data;
  }

  async updateDiscountRule(id: string, updates: Partial<DiscountRule>): Promise<DiscountRule> {
    const response = await apiClient.put(`/api/v1/discount-rules/${id}`, updates);
    return response.data;
  }

  async deleteDiscountRule(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/discount-rules/${id}`);
  }

  async testDiscountRule(ruleId: string, testData: any): Promise<{
    applicable: boolean;
    discountAmount: number;
    explanation: string;
  }> {
    const response = await apiClient.post(`/api/v1/discount-rules/${ruleId}/test`, testData);
    return response.data;
  }

  // Loyalty Program Management
  async getLoyaltyProgram(): Promise<LoyaltyProgram> {
    const response = await apiClient.get(`/api/v1/loyalty/program`);
    return response.data;
  }

  async updateLoyaltyProgram(updates: Partial<LoyaltyProgram>): Promise<LoyaltyProgram> {
    const response = await apiClient.put(`/api/v1/loyalty/program`, updates);
    return response.data;
  }

  async getCustomerLoyalty(userId?: string): Promise<CustomerLoyalty> {
    const url = userId ? `/api/v1/loyalty/customer/${userId}` : `/api/v1/loyalty/customer`;
    const response = await apiClient.get(url);
    return response.data;
  }

  async awardLoyaltyPoints(userId: string, points: number, description: string, orderId?: string): Promise<CustomerLoyalty> {
    const response = await apiClient.post(`/api/v1/loyalty/award`, {
      user_id: userId,
      points,
      description,
      order_id: orderId
    });
    return response.data;
  }

  async redeemLoyaltyPoints(rewardId: string, points: number): Promise<{
    success: boolean;
    coupon?: Coupon;
    newBalance: number;
  }> {
    const response = await apiClient.post(`/api/v1/loyalty/redeem`, {
      reward_id: rewardId,
      points
    });
    return response.data;
  }

  async getLoyaltyAnalytics(): Promise<{
    totalMembers: number;
    activeMembers: number;
    totalPointsIssued: number;
    totalPointsRedeemed: number;
    averagePointsPerCustomer: number;
    tierDistribution: Array<{ tier: string; count: number; percentage: number }>;
    redemptionTrends: Array<{ date: string; redemptions: number; points: number }>;
  }> {
    const response = await apiClient.get(`/api/v1/loyalty/analytics`);
    return response.data;
  }

  // Referral Program Management
  async getReferralProgram(): Promise<ReferralProgram> {
    const response = await apiClient.get(`/api/v1/referrals/program`);
    return response.data;
  }

  async updateReferralProgram(updates: Partial<ReferralProgram>): Promise<ReferralProgram> {
    const response = await apiClient.put(`/api/v1/referrals/program`, updates);
    return response.data;
  }

  async createReferral(refereeEmail: string): Promise<Referral> {
    const response = await apiClient.post(`/api/v1/referrals`, {
      referee_email: refereeEmail
    });
    return response.data;
  }

  async getReferrals(userId?: string): Promise<Referral[]> {
    const url = userId ? `/api/v1/referrals?user_id=${userId}` : `/api/v1/referrals`;
    const response = await apiClient.get(url);
    return response.data;
  }

  async processReferral(referralId: string, orderId: string): Promise<Referral> {
    const response = await apiClient.post(`/api/v1/referrals/${referralId}/process`, {
      order_id: orderId
    });
    return response.data;
  }

  // Promotional Campaigns
  async getCampaigns(): Promise<PromotionalCampaign[]> {
    const response = await apiClient.get(`/api/v1/campaigns`);
    return response.data;
  }

  async createCampaign(campaignData: {
    name: string;
    description: string;
    type: 'flash_sale' | 'seasonal' | 'holiday' | 'clearance' | 'launch';
    startDate: string;
    endDate: string;
    targetAudience: any;
    channels: Array<'email' | 'sms' | 'push' | 'social' | 'website'>;
    coupons?: string[];
    rules?: string[];
    budget?: number;
    goals?: any;
  }): Promise<PromotionalCampaign> {
    const response = await apiClient.post(`/api/v1/campaigns`, campaignData);
    return response.data;
  }

  async updateCampaign(id: string, updates: Partial<PromotionalCampaign>): Promise<PromotionalCampaign> {
    const response = await apiClient.put(`/api/v1/campaigns/${id}`, updates);
    return response.data;
  }

  async launchCampaign(id: string): Promise<PromotionalCampaign> {
    const response = await apiClient.post(`/api/v1/campaigns/${id}/launch`);
    return response.data;
  }

  async pauseCampaign(id: string): Promise<PromotionalCampaign> {
    const response = await apiClient.post(`/api/v1/campaigns/${id}/pause`);
    return response.data;
  }

  async getCampaignAnalytics(id: string): Promise<PromotionalCampaign['performance']> {
    const response = await apiClient.get(`/api/v1/campaigns/${id}/analytics`);
    return response.data;
  }

  // Auto-apply and Smart Recommendations
  async getAutoApplyCoupons(orderData: any): Promise<Coupon[]> {
    const response = await apiClient.post(`${this.baseUrl}/auto-apply`, { order_data: orderData });
    return response.data;
  }

  async getRecommendedCoupons(userId?: string, orderData?: any): Promise<{
    coupons: Coupon[];
    personalizedOffers: Array<{
      title: string;
      description: string;
      coupon: Coupon;
      reason: string;
      potential_savings: number;
    }>;
  }> {
    const response = await apiClient.post(`${this.baseUrl}/recommendations`, {
      user_id: userId,
      order_data: orderData
    });
    return response.data;
  }

  async getBestDeal(orderData: any): Promise<{
    bestCoupon?: Coupon;
    maxSavings: number;
    alternatives: Array<{
      coupon: Coupon;
      savings: number;
      conditions: string[];
    }>;
  }> {
    const response = await apiClient.post(`${this.baseUrl}/best-deal`, { order_data: orderData });
    return response.data;
  }
}

export const couponDiscountService = new CouponDiscountService();
