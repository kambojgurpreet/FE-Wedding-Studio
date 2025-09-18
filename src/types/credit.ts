// Credit and Payment System Types for Frontend

export interface CreditBalance {
  id: number;
  user_id: number;
  total_credits: number;
  available_credits: number;
  used_credits: number;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreditTransaction {
  id: number;
  user_id: number;
  amount: number;
  transaction_type: 'purchase' | 'consumption' | 'refund' | 'bonus' | 'expiry' | 'admin_adjustment';
  description: string;
  reference_type?: string;
  reference_id?: number;
  expires_at?: string;
  created_at: string;
}

export interface CreditPackageDefinition {
  id: number;
  name: string;
  description: string;
  credits_amount: number;
  price: number;
  currency: string;
  validity_days: number;
  bonus_credits?: number;
  is_popular: boolean;
  is_active: boolean;
  features: string[];
  created_at: string;
}

export interface SubscriptionPlan {
  id: number;
  name: string;
  description: string;
  tier: 'free' | 'basic' | 'premium' | 'enterprise';
  monthly_price?: number;
  annual_price?: number;
  currency: string;
  credits_per_month?: number;
  is_unlimited: boolean;
  features: string[];
  is_active: boolean;
  created_at: string;
}

export interface UserSubscription {
  id: number;
  user_id: number;
  subscription_plan_id: number;
  subscription_plan: SubscriptionPlan;
  is_active: boolean;
  starts_at: string;
  ends_at: string;
  next_billing_date?: string;
  payment_method: 'stripe' | 'razorpay';
  auto_renew: boolean;
  stripe_subscription_id?: string;
  razorpay_subscription_id?: string;
  created_at: string;
}

export interface PaymentIntent {
  id: number;
  user_id: number;
  amount: number;
  currency: string;
  payment_method: 'stripe' | 'razorpay';
  intent_type: 'credit_purchase' | 'subscription';
  reference_id?: number;
  status: 'pending' | 'succeeded' | 'failed' | 'cancelled';
  stripe_payment_intent_id?: string;
  stripe_client_secret?: string;
  razorpay_order_id?: string;
  razorpay_key_id?: string;
  gateway_client_secret?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface Invoice {
  id: number;
  user_id: number;
  payment_intent_id?: number;
  subscription_id?: number;
  amount: number;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'uncollectible' | 'void';
  due_date?: string;
  paid_at?: string;
  invoice_number: string;
  line_items: InvoiceLineItem[];
  created_at: string;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface UsageQuota {
  id: number;
  user_id: number;
  quota_type: 'video_generation' | 'storage' | 'api_calls';
  limit_amount: number;
  used_amount: number;
  reset_period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  last_reset: string;
  created_at: string;
}

export interface CreditPurchaseRequest {
  package_id: number;
  gateway: 'stripe' | 'razorpay';
}

export interface SubscriptionPurchaseRequest {
  plan_id: number;
  billing_cycle: 'monthly' | 'annual';
  gateway: 'stripe' | 'razorpay';
}

export interface PaymentVerificationRequest {
  payment_intent_id: number;
  gateway_data: Record<string, any>;
}

// Admin specific types
export interface AdminCreditStats {
  total_credits_sold: number;
  total_revenue: number;
  active_subscriptions: number;
  credit_usage_rate: number;
  top_packages: Array<{
    package_name: string;
    sales_count: number;
    revenue: number;
  }>;
  monthly_trends: Array<{
    month: string;
    credits_sold: number;
    revenue: number;
    new_subscriptions: number;
  }>;
}

export interface AdminUserCreditOverview {
  user_id: number;
  user_name: string;
  user_email: string;
  total_credits: number;
  available_credits: number;
  subscription_status: 'none' | 'active' | 'expired';
  current_plan?: string;
  total_spent: number;
  last_purchase?: string;
}

export interface CreditAdjustmentRequest {
  user_id: number;
  amount: number;
  reason: string;
  adjustment_type: 'add' | 'deduct';
}
