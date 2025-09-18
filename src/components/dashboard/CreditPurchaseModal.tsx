import React, { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  Smartphone,
  Check,
  Zap,
  Star,
  Clock,
  Shield,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { CreditPackageDefinition, PaymentIntent } from '../../types/credit';
import { creditService } from '../../services/creditService';
import { paymentService } from '../../services/paymentService';
import { StripePaymentComponent } from '../payment/StripePaymentComponent';
import toast from 'react-hot-toast';

// Gateway interface for payment methods
interface PaymentGateway {
  id: 'stripe' | 'razorpay';
  name: string;
  enabled: boolean;
  icon: string;
}

interface CreditPurchaseModalProps {
  packages: CreditPackageDefinition[];
  onClose: () => void;
  onSuccess: () => void;
}

export const CreditPurchaseModal: React.FC<CreditPurchaseModalProps> = ({
  packages,
  onClose,
  onSuccess
}) => {
  const [selectedPackage, setSelectedPackage] = useState<CreditPackageDefinition | null>(null);
  const [selectedGateway, setSelectedGateway] = useState<'stripe' | 'razorpay'>('razorpay');
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState<'select' | 'payment' | 'stripe_payment' | 'processing'>('select');
  const [currentPaymentIntent, setCurrentPaymentIntent] = useState<PaymentIntent | null>(null);

  useEffect(() => {
    // Pre-select the most popular package
    const popularPackage = packages.find(pkg => pkg.is_popular);
    if (popularPackage) {
      setSelectedPackage(popularPackage);
    } else if (packages.length > 0) {
      setSelectedPackage(packages[0]);
    }
  }, [packages]);

  const handlePackageSelect = (pkg: CreditPackageDefinition) => {
    setSelectedPackage(pkg);
  };

  const handleGatewaySelect = (gateway: 'stripe' | 'razorpay') => {
    setSelectedGateway(gateway);
  };

  const handleProceedToPayment = () => {
    if (!selectedPackage) {
      toast.error('Please select a credit package');
      return;
    }
    setStep('payment');
  };

  const handlePayment = async () => {
    if (!selectedPackage) return;

    try {
      setProcessing(true);
      setStep('processing');

      // Create payment intent
      const paymentIntent = await creditService.purchaseCredits({
        package_id: selectedPackage.id,
        gateway: selectedGateway
      });

      setCurrentPaymentIntent(paymentIntent);

      // Handle different payment gateways
      if (selectedGateway === 'stripe' && paymentIntent.stripe_client_secret) {
        // Show Stripe payment form
        setStep('stripe_payment');
        setProcessing(false);
        return;
      } else if (selectedGateway === 'razorpay' && paymentIntent.razorpay_order_id) {
        // For now, show a message that Razorpay integration is in progress
        toast.success('Razorpay payment will be implemented. Using confirmation for now.');
        
        // Simulate payment confirmation
        const confirmResult = await paymentService.confirmPayment(
          paymentIntent.id.toString(),
          `razorpay_mock_${Date.now()}`
        );

        if (confirmResult.success) {
          onSuccess();
        } else {
          throw new Error(confirmResult.message || 'Payment failed');
        }
      } else {
        throw new Error('Invalid payment gateway configuration');
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Payment failed. Please try again.');
      setStep('payment');
    } finally {
      setProcessing(false);
    }
  };

  const handleStripePaymentSuccess = async (paymentIntent: any) => {
    try {
      setStep('processing');
      
      // Verify payment with backend
      await creditService.verifyPayment({
        payment_intent_id: paymentIntent.id,
        gateway_data: {
          stripe_payment_intent_id: paymentIntent.id,
          status: paymentIntent.status
        }
      });

      toast.success('Payment successful! Credits added to your account.');
      onSuccess();
    } catch (error: any) {
      console.error('Payment verification error:', error);
      toast.error('Payment succeeded but verification failed. Please contact support.');
    }
  };

  const handleStripePaymentError = (error: string) => {
    toast.error(error);
    setStep('payment');
  };

  // Available payment gateways
  const availableGateways: PaymentGateway[] = [
    {
      id: 'razorpay',
      name: 'Razorpay',
      enabled: true,
      icon: 'smartphone'
    },
    {
      id: 'stripe',
      name: 'Stripe',
      enabled: true,
      icon: 'credit-card'
    }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-white/60 backdrop-blur-sm border-b border-white/30">
          <div className="flex items-center justify-between p-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Purchase Credits</h2>
              <p className="text-gray-600">Choose a package and payment method</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/60 rounded-lg transition-all hover:scale-105 duration-300"
              disabled={processing}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 bg-pink-50/60 backdrop-blur-sm">
          {step === 'select' && (
            <div className="space-y-6">
              {/* Package Selection */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Choose Credit Package</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className={`relative bg-white/60 backdrop-blur-sm border-2 rounded-xl p-6 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg ${
                        selectedPackage?.id === pkg.id
                          ? 'border-pink-500 bg-white/80 shadow-lg shadow-pink-500/25'
                          : 'border-white/30 hover:border-white/50 hover:bg-white/70'
                      }`}
                      onClick={() => handlePackageSelect(pkg)}
                    >
                      {pkg.is_popular && (
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                          <span className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 shadow-lg shadow-pink-500/25">
                            <Star className="w-3 h-3" />
                            Most Popular
                          </span>
                        </div>
                      )}

                      <div className="text-center space-y-4">
                        <div>
                          <h4 className="text-xl font-bold text-gray-900">{pkg.name}</h4>
                          <p className="text-sm text-gray-600 mt-1">{pkg.description}</p>
                        </div>

                        <div className="space-y-2">
                          <div className="text-3xl font-bold text-amber-600">
                            ₹{pkg.price.toFixed(2)}
                          </div>
                          <div className="text-lg font-semibold text-gray-700">
                            {pkg.credits_amount} Credits
                          </div>
                          {pkg.bonus_credits && pkg.bonus_credits > 0 && (
                            <div className="flex items-center justify-center gap-1 text-green-600 font-medium">
                              <Zap className="w-4 h-4" />
                              +{pkg.bonus_credits} Bonus Credits
                            </div>
                          )}
                        </div>

                        <div className="space-y-2 text-sm text-gray-500">
                          <div className="flex items-center justify-center gap-1">
                            <Clock className="w-4 h-4" />
                            Valid for {pkg.validity_days} days
                          </div>
                        </div>

                        {pkg.features && pkg.features.length > 0 && (
                          <div className="space-y-1">
                            {pkg.features.slice(0, 3).map((feature, index) => (
                              <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                                <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                                <span>{feature}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {selectedPackage?.id === pkg.id && (
                          <div className="absolute inset-0 bg-pink-500 bg-opacity-10 rounded-xl flex items-center justify-center">
                            <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white p-2 rounded-full shadow-lg shadow-pink-500/25">
                              <Check className="w-5 h-5" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gateway Selection */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availableGateways.map((gateway: PaymentGateway) => (
                    <div
                      key={gateway.id}
                      className={`bg-white/60 backdrop-blur-sm border-2 rounded-xl p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] ${
                        !gateway.enabled
                          ? 'border-white/30 bg-gray-50/60 cursor-not-allowed opacity-50'
                          : selectedGateway === gateway.id
                          ? 'border-pink-500 bg-white/80 shadow-lg shadow-pink-500/25'
                          : 'border-white/30 hover:border-white/50 hover:bg-white/70'
                      }`}
                      onClick={() => gateway.enabled && handleGatewaySelect(gateway.id as 'stripe' | 'razorpay')}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-lg ${
                          gateway.id === 'stripe' 
                            ? 'bg-gradient-to-r from-purple-500 to-purple-600' 
                            : 'bg-gradient-to-r from-blue-500 to-blue-600'
                        }`}>
                          {gateway.id === 'stripe' ? (
                            <CreditCard className="w-6 h-6 text-white" />
                          ) : (
                            <Smartphone className="w-6 h-6 text-white" />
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
                          <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white p-1 rounded-full shadow-lg shadow-pink-500/25">
                            <Check className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security Notice */}
              <div className="bg-white/60 backdrop-blur-sm border border-white/30 rounded-xl p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-gradient-to-r from-green-500 to-green-600 rounded-lg">
                    <Shield className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Secure Payment</h4>
                    <p className="text-sm text-gray-700 mt-1">
                      Your payment information is encrypted and secure. We never store your card details.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 'payment' && selectedPackage && (
            <div className="space-y-6">
              {/* Order Summary */}
              <div className="bg-white/60 backdrop-blur-sm border border-white/30 rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Package</span>
                    <span className="font-medium">{selectedPackage.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Credits</span>
                    <span className="font-medium">{selectedPackage.credits_amount}</span>
                  </div>
                  {selectedPackage.bonus_credits && selectedPackage.bonus_credits > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Bonus Credits</span>
                      <span className="font-medium text-green-600">+{selectedPackage.bonus_credits}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment Method</span>
                    <span className="font-medium">
                      {selectedGateway === 'stripe' ? 'Stripe' : 'Razorpay'}
                    </span>
                  </div>
                  <div className="border-t pt-3 flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>₹{selectedPackage.price.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setStep('select')}
                  className="flex-1 px-6 py-3 bg-white/60 backdrop-blur-sm border border-white/30 text-gray-700 rounded-lg hover:bg-white/80 hover:scale-105 transition-all duration-300"
                  disabled={processing}
                >
                  Back
                </button>
                <button
                  onClick={handlePayment}
                  disabled={processing}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                >
                  {processing ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Pay Now
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 'stripe_payment' && selectedPackage && currentPaymentIntent && (
            <div className="space-y-6">
              {/* Order Summary */}
              <div className="bg-white/60 backdrop-blur-sm border border-white/30 rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold mb-4">Complete Payment</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Package</span>
                    <span className="font-medium">{selectedPackage.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Credits</span>
                    <span className="font-medium">{selectedPackage.credits_amount}</span>
                  </div>
                  {selectedPackage.bonus_credits && selectedPackage.bonus_credits > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Bonus Credits</span>
                      <span className="font-medium text-green-600">+{selectedPackage.bonus_credits}</span>
                    </div>
                  )}
                  <div className="border-t pt-3 flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>₹{selectedPackage.price.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Stripe Payment Form */}
              <StripePaymentComponent
                clientSecret={currentPaymentIntent.stripe_client_secret!}
                amount={selectedPackage.price}
                currency={selectedPackage.currency}
                onSuccess={handleStripePaymentSuccess}
                onError={handleStripePaymentError}
              />

              {/* Back Button */}
              <div className="text-center">
                <button
                  onClick={() => setStep('payment')}
                  className="text-pink-600 hover:text-pink-700 font-medium hover:scale-105 transition-all duration-300"
                >
                  ← Back to payment options
                </button>
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div className="text-center py-12">
              <div className="p-4 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing Payment</h3>
              <p className="text-gray-600">Please wait while we process your payment...</p>
              <p className="text-sm text-gray-500 mt-2">Do not close this window</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'select' && (
          <div className="border-t border-white/30 p-6 bg-white/60 backdrop-blur-sm rounded-b-2xl">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                {selectedPackage && (
                  <>Total: ₹{selectedPackage.price.toFixed(2)} for {selectedPackage.credits_amount} credits</>
                )}
              </div>
              <button
                onClick={handleProceedToPayment}
                disabled={!selectedPackage}
                className="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2"
              >
                Proceed to Payment
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
