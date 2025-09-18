import React, { useState, useEffect } from 'react';
import { CreditCard, Check, Star, Zap, Shield, Clock, History, Download, RefreshCw, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { paymentService, type CreditPackage, type PaymentHistory } from '../services';
import toast from 'react-hot-toast';

const PaymentPage: React.FC = () => {
  const { user } = useAuth();
  const [packages, setPackages] = useState<CreditPackage[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'packages' | 'history'>('packages');

  useEffect(() => {
    loadPackages();
    if (activeTab === 'history') {
      loadPaymentHistory();
    }
  }, [activeTab]);

  const loadPackages = async () => {
    try {
      setLoading(true);
      const packages = await paymentService.getCreditPackages();
      setPackages(packages);
    } catch (error: any) {
      console.error('Failed to load packages:', error);
      toast.error('Failed to load credit packages');
    } finally {
      setLoading(false);
    }
  };

  const loadPaymentHistory = async () => {
    try {
      setHistoryLoading(true);
      const history = await paymentService.getPaymentHistory();
      setPaymentHistory(history.payments || []);
    } catch (error: any) {
      console.error('Failed to load payment history:', error);
      toast.error('Failed to load payment history');
    } finally {
      setHistoryLoading(false);
    }
  };

  const formatPrice = (price: number): string => {
    return `₹${price.toFixed(2)}`;
  };

  const handlePurchase = async (packageId: string) => {
    if (!user) {
      toast.error('Please log in to purchase credits');
      return;
    }
    
    setProcessingPayment(true);
    setSelectedPackage(packageId);

    try {
      // Create payment intent
      const paymentIntent = await paymentService.createPaymentIntent(packageId, 'razorpay');
      
      // Initialize Razorpay payment
      await initializeRazorpay(paymentIntent);
      
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Payment failed. Please try again.');
    } finally {
      setProcessingPayment(false);
      setSelectedPackage('');
    }
  };

  const initializeRazorpay = async (paymentIntent: any) => {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      
      script.onload = () => {
        const options = {
          key: paymentIntent.razorpay_key_id,
          amount: paymentIntent.amount_paise,
          currency: paymentIntent.currency,
          name: 'Wedding Studio AI',
          description: `Credit Package Purchase`,
          order_id: paymentIntent.razorpay_order_id,
          handler: async (response: any) => {
            await handlePaymentSuccess(response, paymentIntent.id);
            resolve(response);
          },
          prefill: {
            name: user?.full_name || '',
            email: user?.email || '',
          },
          modal: {
            ondismiss: () => {
              toast.error('Payment cancelled');
              reject(new Error('Payment cancelled'));
            }
          }
        };

        const razorpay = new (window as any).Razorpay(options);
        razorpay.open();
      };

      script.onerror = () => {
        toast.error('Failed to load payment gateway');
        reject(new Error('Failed to load payment gateway'));
      };

      document.body.appendChild(script);
    });
  };

  const handlePaymentSuccess = async (razorpayResponse: any, paymentIntentId: string) => {
    try {
      // Confirm payment with backend
      const result = await paymentService.confirmPayment(paymentIntentId, razorpayResponse.razorpay_payment_id);
      
      if (result.success) {
        toast.success('Payment successful! Credits added to your account.');
        // Refresh packages to show updated credit info
        await loadPackages();
      } else {
        toast.error('Payment verification failed');
      }
    } catch (error: any) {
      console.error('Payment confirmation error:', error);
      toast.error('Payment verification failed');
    }
  };

  const downloadInvoice = async (paymentId: number) => {
    try {
      const blob = await paymentService.downloadInvoice(paymentId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${paymentId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Invoice downloaded successfully');
    } catch (error: any) {
      console.error('Failed to download invoice:', error);
      toast.error('Failed to download invoice');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-pink-200 shadow-lg shadow-pink-500/25';
      case 'pending':
        return 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-pink-200 shadow-lg shadow-pink-500/25';
      case 'failed':
      case 'cancelled':
        return 'bg-gradient-to-r from-red-500 to-red-600 text-white border-red-200 shadow-lg shadow-red-500/25';
      case 'refunded':
        return 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-pink-200 shadow-lg shadow-pink-500/25';
      default:
        return 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-pink-200 shadow-lg shadow-pink-500/25';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <Check className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'failed':
      case 'cancelled':
        return <AlertCircle className="w-4 h-4" />;
      case 'refunded':
        return <RefreshCw className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const PackageCard = ({ pkg, isPopular }: { pkg: CreditPackage; isPopular?: boolean }) => (
    <div className={`relative bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/30 hover:shadow-lg hover:bg-white/70 hover:scale-[1.02] transition-all duration-300 p-6 ${
      isPopular ? 'ring-2 ring-pink-500 shadow-pink-500/25' : ''
    }`}>
      {isPopular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <span className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1 shadow-lg shadow-pink-500/25">
            <Star className="w-4 h-4" />
            Most Popular
          </span>
        </div>
      )}
      
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full mb-4">
          <Zap className="w-8 h-8 text-white" />
        </div>
        
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{pkg.name}</h3>
        <p className="text-gray-600 mb-4">{pkg.description}</p>
        
        <div className="mb-4">
          <span className="text-4xl font-bold text-gray-900">{formatPrice(pkg.price)}</span>
          <span className="text-gray-600">/{pkg.currency}</span>
        </div>
        
        <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4 mb-6 border border-white/40">
          <div className="flex items-center justify-center gap-2 text-pink-700">
            <div className="p-1 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-semibold">{pkg.credits} Credits</span>
          </div>
          {pkg.validity_days && (
            <p className="text-sm text-pink-600 mt-1">Valid for {pkg.validity_days} days</p>
          )}
          {pkg.discount_percentage && (
            <p className="text-sm text-green-600 mt-1">{pkg.discount_percentage}% discount</p>
          )}
        </div>
        
        <div className="space-y-3 text-left mb-6">
          <div className="flex items-center gap-2 text-gray-600">
            <div className="w-4 h-4 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span>Generate {pkg.credits} AI videos</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <div className="w-4 h-4 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span>HD quality output</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <div className="w-4 h-4 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span>Multiple style options</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <div className="w-4 h-4 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
              <Check className="w-3 h-3 text-white" />
            </div>
            <span>Priority processing</span>
          </div>
        </div>
      </div>
      
      <button
        onClick={() => handlePurchase(pkg.id)}
        disabled={processingPayment && selectedPackage === pkg.id}
        className="w-full py-3 px-6 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg font-semibold hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        {processingPayment && selectedPackage === pkg.id ? (
          <div className="flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            Processing...
          </div>
        ) : (
          <>
            <CreditCard className="w-5 h-5 inline mr-2" />
            Purchase Now
          </>
        )}
      </button>
    </div>
  );

  const PaymentHistoryCard = ({ payment }: { payment: PaymentHistory }) => (
    <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/30 hover:shadow-lg hover:bg-white/70 hover:scale-[1.01] transition-all duration-300 p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">{payment.package_name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <div className="p-1 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full">
              <Zap className="w-3 h-3 text-white" />
            </div>
            <p className="text-sm text-gray-600">{payment.credits_purchased} credits</p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-medium border flex items-center gap-1 ${getStatusColor(payment.status)}`}>
          {getStatusIcon(payment.status)}
          {payment.status}
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4 text-sm mb-4 bg-white/40 backdrop-blur-sm rounded-lg p-4 border border-white/30">
        <div>
          <span className="text-gray-600">Amount:</span>
          <span className="ml-1 font-medium text-gray-900">{formatPrice(payment.amount)}</span>
        </div>
        <div>
          <span className="text-gray-600">Date:</span>
          <span className="ml-1 font-medium text-gray-900">
            {new Date(payment.created_at).toLocaleDateString()}
          </span>
        </div>
        <div>
          <span className="text-gray-600">Gateway:</span>
          <span className="ml-1 font-medium text-gray-900 capitalize">{payment.gateway}</span>
        </div>
        <div>
          <span className="text-gray-600">Transaction ID:</span>
          <span className="ml-1 font-mono text-xs text-gray-900">{payment.gateway_payment_id?.slice(-8) || 'N/A'}</span>
        </div>
      </div>
      
      {payment.status === 'completed' && (
        <button
          onClick={() => downloadInvoice(payment.id)}
          className="flex items-center gap-2 text-pink-600 hover:text-pink-700 text-sm hover:scale-105 transition-all duration-300 bg-white/40 backdrop-blur-sm border border-white/30 rounded-lg px-3 py-2 hover:bg-white/60"
        >
          <Download className="w-4 h-4" />
          Download Invoice
        </button>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-12 text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-pink-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading credit packages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="bg-white/60 backdrop-blur-sm border-b border-white/30">
            <div className="px-6 py-8 text-center">
              <h1 className="text-3xl font-bold text-gray-800 mb-4">
                Credit Packages & Payment
              </h1>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Purchase credits to generate stunning AI wedding videos. Choose the package that fits your needs and start creating beautiful memories.
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="p-8 space-y-8 bg-pink-50/60 backdrop-blur-sm">
            {/* Mode Selection / Tabs */}
            <div className="flex justify-center">
              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-1 shadow-sm border border-white/30">
                <button
                  onClick={() => setActiveTab('packages')}
                  className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 ${
                    activeTab === 'packages'
                      ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/25'
                      : 'text-gray-600 hover:text-pink-600 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50'
                  }`}
                >
                  <CreditCard className="w-5 h-5 inline mr-2" />
                  Credit Packages
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 ${
                    activeTab === 'history'
                      ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/25'
                      : 'text-gray-600 hover:text-pink-600 hover:bg-gradient-to-r hover:from-rose-50 hover:to-pink-50'
                  }`}
                >
                  <History className="w-5 h-5 inline mr-2" />
                  Payment History
                </button>
              </div>
            </div>

        {/* Content */}
        {activeTab === 'packages' ? (
          <div className="space-y-8">
            {/* Security Notice */}
            <div className="bg-white/60 backdrop-blur-sm border border-white/30 rounded-xl p-6 shadow-sm hover:shadow-lg hover:scale-[1.01] transition-all duration-300">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-gradient-to-r from-pink-500 to-rose-500 rounded-lg">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Secure Payment Processing</h3>
                  <p className="text-gray-700">
                    Your payment information is encrypted and processed securely through Razorpay. 
                    We don't store your card details on our servers.
                  </p>
                </div>
              </div>
            </div>

            {/* Packages Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg, index) => (
                <PackageCard 
                  key={pkg.id} 
                  pkg={pkg} 
                  isPopular={pkg.is_featured || index === 1} 
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Payment History Header */}
            <div className="bg-white/60 backdrop-blur-sm border border-white/30 rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Payment History</h2>
                <button
                  onClick={loadPaymentHistory}
                  disabled={historyLoading}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-pink-600 border border-white/30 rounded-lg hover:bg-white/60 hover:scale-105 transition-all duration-300 shadow-sm"
                >
                  <RefreshCw className={`w-4 h-4 ${historyLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>
            </div>

            {historyLoading ? (
              <div className="flex justify-center py-12">
                <RefreshCw className="w-8 h-8 animate-spin text-pink-600" />
              </div>
            ) : paymentHistory.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {paymentHistory.map((payment) => (
                  <PaymentHistoryCard key={payment.id} payment={payment} />
                ))}
              </div>
            ) : (
              <div className="bg-white/60 backdrop-blur-sm border border-white/30 rounded-xl p-12 shadow-sm text-center">
                <div className="p-4 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <CreditCard className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No payment history</h3>
                <p className="text-gray-600 mb-6">You haven't made any payments yet</p>
                <button
                  onClick={() => setActiveTab('packages')}
                  className="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:scale-105 transition-all duration-300 shadow-lg shadow-pink-500/25 hover:shadow-xl hover:shadow-pink-500/30"
                >
                  Browse Credit Packages
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  </div>
</div>
  );
};

export default PaymentPage;
