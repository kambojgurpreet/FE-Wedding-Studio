import React, { useState } from 'react';
import {
  X,
  Crown,
  Check,
  Star,
  Zap,
  Infinity,
  CreditCard,
  Smartphone,
  ArrowRight,
  Loader2,
  Calendar
} from 'lucide-react';
import {
  SubscriptionPlan,
  UserSubscription,
  PaymentIntent
} from '../../types/credit';
import { creditService } from '../../services/creditService';
import toast from 'react-hot-toast';

// Gateway interface for payment methods
interface PaymentGateway {
  id: 'stripe' | 'razorpay';
  name: string;
  enabled: boolean;
  icon: string;
}

interface SubscriptionUpgradeModalProps {
  plans: SubscriptionPlan[];
  currentSubscription: UserSubscription | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const SubscriptionUpgradeModal: React.FC<SubscriptionUpgradeModalProps> = ({
  plans,
  currentSubscription,
  onClose,
  onSuccess
}) => {
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [selectedBilling, setSelectedBilling] = useState<'monthly' | 'annual'>('monthly');
  const [selectedGateway, setSelectedGateway] = useState<'stripe' | 'razorpay'>('stripe');
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState<'select' | 'billing' | 'payment' | 'processing'>('select');
  const [paymentIntent, setPaymentIntent] = useState<PaymentIntent | null>(null);

  const isCurrentPlan = (plan: SubscriptionPlan) => {
    return currentSubscription?.subscription_plan_id === plan.id;
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'basic':
        return 'from-blue-500 to-blue-600';
      case 'premium':
        return 'from-purple-500 to-purple-600';
      case 'enterprise':
        return 'from-indigo-500 to-indigo-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'basic':
        return <Star className="w-5 h-5" />;
      case 'premium':
        return <Crown className="w-5 h-5" />;
      case 'enterprise':
        return <Zap className="w-5 h-5" />;
      default:
        return <Crown className="w-5 h-5" />;
    }
  };

  const handlePlanSelect = (plan: SubscriptionPlan) => {
    if (isCurrentPlan(plan)) {
      toast.success('You are already on this plan');
      return;
    }
    setSelectedPlan(plan);
    setStep('billing');
  };

  const handleBillingSelect = (billing: 'monthly' | 'annual') => {
    setSelectedBilling(billing);
    setPaymentIntent(null); // Reset payment intent when billing changes
  };

  const handleGatewaySelect = (gateway: 'stripe' | 'razorpay') => {
    setSelectedGateway(gateway);
    setPaymentIntent(null); // Reset payment intent when gateway changes
  };

  const handleProceedToPayment = () => {
    if (!selectedPlan) return;
    
    // Check if annual billing is available
    if (selectedBilling === 'annual' && !selectedPlan.annual_price) {
      toast.error('Annual billing not available for this plan');
      return;
    }

    setStep('payment');
    setPaymentIntent(null); // Reset payment intent when proceeding to payment
  };

  const handleSubscribe = async () => {
    if (!selectedPlan) return;

    try {
      setProcessing(true);
      setStep('processing');

      // Create subscription payment intent
      const intent: PaymentIntent = await creditService.purchaseSubscription({
        plan_id: selectedPlan.id,
        billing_cycle: selectedBilling,
        gateway: selectedGateway
      });

      setPaymentIntent(intent);

      // Handle different payment gateways
      if (selectedGateway === 'stripe' && intent.gateway_client_secret) {
        // Redirect to Stripe checkout
        window.location.href = intent.gateway_client_secret;
        return;
      } else if (selectedGateway === 'razorpay' && intent.razorpay_order_id) {
        // For Razorpay, we could show an embedded payment form
        // For now, show success message
        toast.success('Payment intent created. Redirecting to payment...');
      }

      // Handle other payment flows here
      toast.success('Subscription created successfully!');
      onSuccess();
    } catch (error: any) {
      console.error('Subscription error:', error);
      toast.error(error.message || 'Failed to create subscription');
      setStep('payment');
      setPaymentIntent(null);
    } finally {
      setProcessing(false);
    }
  };

  const getPrice = (plan: SubscriptionPlan, billing: 'monthly' | 'annual') => {
    return billing === 'annual' && plan.annual_price ? plan.annual_price : plan.monthly_price;
  };

  const getSavings = (plan: SubscriptionPlan) => {
    if (!plan.annual_price || !plan.monthly_price) return 0;
    const monthlyTotal = plan.monthly_price * 12;
    const savings = monthlyTotal - plan.annual_price;
    return Math.round((savings / monthlyTotal) * 100);
  };

  const availableGateways: PaymentGateway[] = [
    {
      id: 'stripe',
      name: 'Stripe',
      enabled: true,
      icon: '💳'
    },
    {
      id: 'razorpay',
      name: 'Razorpay',
      enabled: true,
      icon: '🏦'
    }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Upgrade Your Plan</h2>
            <p className="text-gray-600">Choose a subscription plan that fits your needs</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={processing}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 bg-pink-50/60 backdrop-blur-sm">
          {step === 'select' && (
            <div className="space-y-6">
              {/* Current Subscription Info */}
              {currentSubscription && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-medium text-blue-800 mb-2">Current Subscription</h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-700">
                        {currentSubscription.subscription_plan.name}
                      </p>
                      <p className="text-sm text-blue-600">
                        Expires: {new Date(currentSubscription.ends_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-blue-700 font-medium">
                      {currentSubscription.auto_renew ? 'Auto-renewing' : 'One-time'}
                    </div>
                  </div>
                </div>
              )}

              {/* Plan Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`relative border-2 rounded-xl p-6 cursor-pointer transition-all ${
                      isCurrentPlan(plan)
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-purple-300 hover:shadow-lg'
                    }`}
                    onClick={() => !isCurrentPlan(plan) && handlePlanSelect(plan)}
                  >
                    {/* Tier Badge */}
                    <div className={`absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r ${getTierColor(plan.tier)} text-white px-4 py-1 rounded-full text-sm font-medium flex items-center gap-1`}>
                      {getTierIcon(plan.tier)}
                      {plan.tier.charAt(0).toUpperCase() + plan.tier.slice(1)}
                    </div>

                    <div className="pt-4 space-y-4">
                      {/* Plan Name & Description */}
                      <div className="text-center">
                        <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                        <p className="text-sm text-gray-600 mt-1">{plan.description}</p>
                      </div>

                      {/* Pricing */}
                      <div className="text-center space-y-2">
                        <div className="space-y-1">
                          <div className="text-3xl font-bold text-gray-900">
                            ₹{plan.monthly_price?.toFixed(2) || 0}
                          </div>
                          <div className="text-sm text-gray-500">per month</div>
                        </div>
                        
                        {plan.annual_price && (
                          <div className="text-sm text-green-600 font-medium">
                            Save {getSavings(plan)}% with annual billing
                          </div>
                        )}
                      </div>

                      {/* Credits Info */}
                      <div className="text-center">
                        {plan.is_unlimited ? (
                          <div className="flex items-center justify-center gap-2 text-purple-600 font-semibold">
                            <Infinity className="w-5 h-5" />
                            Unlimited Credits
                          </div>
                        ) : (
                          <div className="text-lg font-semibold text-gray-700">
                            {plan.credits_per_month} Credits/month
                          </div>
                        )}
                      </div>

                      {/* Features */}
                      <div className="space-y-2">
                        {plan.features.slice(0, 5).map((feature, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span className="text-gray-600">{feature}</span>
                          </div>
                        ))}
                        
                        {plan.features.length > 5 && (
                          <div className="text-sm text-gray-500 text-center">
                            +{plan.features.length - 5} more features
                          </div>
                        )}
                      </div>

                      {/* Action Button */}
                      <div className="pt-4">
                        {isCurrentPlan(plan) ? (
                          <div className="w-full py-3 bg-green-100 text-green-800 rounded-lg text-center font-medium">
                            Current Plan
                          </div>
                        ) : (
                          <button
                            onClick={() => handlePlanSelect(plan)}
                            className={`w-full py-3 rounded-lg font-medium transition-all bg-gradient-to-r ${getTierColor(plan.tier)} text-white hover:shadow-lg`}
                          >
                            Upgrade to {plan.name}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 'billing' && selectedPlan && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-2">Choose Billing Cycle</h3>
                <p className="text-gray-600">Selected plan: {selectedPlan.name}</p>
              </div>

              <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Monthly Billing */}
                <div
                  className={`border-2 rounded-xl p-6 cursor-pointer transition-all ${
                    selectedBilling === 'monthly'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleBillingSelect('monthly')}
                >
                  <div className="text-center space-y-3">
                    <Calendar className="w-8 h-8 mx-auto text-blue-600" />
                    <h4 className="font-semibold text-gray-900">Monthly</h4>
                    <div className="text-2xl font-bold text-gray-900">
                      ₹{selectedPlan.monthly_price?.toFixed(2) || 0}
                    </div>
                    <p className="text-sm text-gray-600">Billed monthly</p>
                  </div>
                </div>

                {/* Annual Billing */}
                {selectedPlan.annual_price && (
                  <div
                    className={`border-2 rounded-xl p-6 cursor-pointer transition-all relative ${
                      selectedBilling === 'annual'
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleBillingSelect('annual')}
                  >
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                        Save {getSavings(selectedPlan)}%
                      </span>
                    </div>

                    <div className="text-center space-y-3">
                      <Calendar className="w-8 h-8 mx-auto text-green-600" />
                      <h4 className="font-semibold text-gray-900">Annual</h4>
                      <div className="space-y-1">
                        <div className="text-2xl font-bold text-gray-900">
                          ₹{selectedPlan.annual_price.toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-500">
                          ₹{(selectedPlan.annual_price / 12).toFixed(2)}/month
                        </div>
                      </div>
                      <p className="text-sm text-green-600 font-medium">Best Value!</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 max-w-md mx-auto">
                <button
                  onClick={() => setStep('select')}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleProceedToPayment}
                  className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 'payment' && selectedPlan && (
            <div className="space-y-6">
              {/* Order Summary */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">Subscription Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Plan</span>
                    <span className="font-medium">{selectedPlan.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Billing</span>
                    <span className="font-medium capitalize">{selectedBilling}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Credits</span>
                    <span className="font-medium">
                      {selectedPlan.is_unlimited ? 'Unlimited' : `${selectedPlan.credits_per_month}/month`}
                    </span>
                  </div>
                  <div className="border-t pt-3 flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>₹{getPrice(selectedPlan, selectedBilling)?.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Intent Status */}
              {paymentIntent && (
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-blue-700">Payment Intent Created</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Intent ID:</span>
                      <span className="block font-mono text-blue-700">#{paymentIntent.id}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Status:</span>
                      <span className={`block font-medium capitalize ${
                        paymentIntent.status === 'pending' ? 'text-yellow-600' :
                        paymentIntent.status === 'succeeded' ? 'text-green-600' :
                        paymentIntent.status === 'failed' ? 'text-red-600' : 'text-gray-600'
                      }`}>
                        {paymentIntent.status}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600">Amount:</span>
                      <span className="block font-medium">₹{paymentIntent.amount}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Gateway:</span>
                      <span className="block font-medium capitalize">{paymentIntent.payment_method}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Method Selection */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availableGateways.map((gateway) => (
                    <div
                      key={gateway.id}
                      className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                        !gateway.enabled
                          ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-50'
                          : selectedGateway === gateway.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => gateway.enabled && handleGatewaySelect(gateway.id as 'stripe' | 'razorpay')}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-lg ${
                          gateway.id === 'stripe' ? 'bg-purple-100' : 'bg-blue-100'
                        }`}>
                          {gateway.id === 'stripe' ? (
                            <CreditCard className="w-6 h-6 text-purple-600" />
                          ) : (
                            <Smartphone className="w-6 h-6 text-blue-600" />
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{gateway.name}</h4>
                          <p className="text-sm text-gray-600">
                            {gateway.id === 'stripe' 
                              ? 'Secure card payments worldwide'
                              : 'UPI, Cards, Wallets & more'
                            }
                          </p>
                        </div>

                        {selectedGateway === gateway.id && gateway.enabled && (
                          <div className="bg-blue-500 text-white p-1 rounded-full">
                            <Check className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setStep('billing')}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={processing}
                >
                  Back
                </button>
                <button
                  onClick={handleSubscribe}
                  disabled={processing}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {processing ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Subscribe Now
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Setting Up Subscription</h3>
              <p className="text-gray-600">Please wait while we set up your subscription...</p>
              <p className="text-sm text-gray-500 mt-2">You may be redirected to complete payment</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
