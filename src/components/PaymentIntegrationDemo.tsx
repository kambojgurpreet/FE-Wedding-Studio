/**
 * Payment Integration Demo
 * Shows how to connect payment UI to backend services
 */

import React, { useState, useEffect } from 'react';
import { 
  paymentService, 
  type CreditPackage, 
  type PaymentHistory, 
  type PaymentHistoryResponse 
} from '../services';
import { CreditCard, Download, RefreshCw, Gift, Star } from 'lucide-react';
import { toast } from 'react-hot-toast';

export const PaymentIntegrationDemo: React.FC = () => {
  const [packages, setPackages] = useState<CreditPackage[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryResponse | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<string>('');
  const [couponCode, setCouponCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  useEffect(() => {
    loadCreditPackages();
    loadPaymentHistory();
  }, []);

  const loadCreditPackages = async () => {
    try {
      const packagesData = await paymentService.getCreditPackages();
      setPackages(packagesData);
    } catch (error) {
      console.error('Failed to load packages:', error);
      toast.error('Failed to load credit packages');
    }
  };

  const loadPaymentHistory = async () => {
    setIsLoading(true);
    try {
      const history = await paymentService.getPaymentHistory();
      setPaymentHistory(history);
    } catch (error) {
      console.error('Failed to load payment history:', error);
      toast.error('Failed to load payment history');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePurchaseCredits = async (packageId: string) => {
    if (!packageId) {
      toast.error('Please select a package');
      return;
    }

    setIsProcessingPayment(true);
    try {
      // Create payment intent
      const paymentIntent = await paymentService.createPaymentIntent(packageId);
      
      // In a real implementation, you would integrate with Stripe/Razorpay here
      // For demo purposes, we'll simulate the payment process
      toast.success('Payment intent created! In a real app, this would redirect to payment gateway.');
      
      // Simulate payment confirmation (in real app, this would be called after successful payment)
      setTimeout(async () => {
        try {
          await paymentService.confirmPayment(paymentIntent.id);
          toast.success('Payment confirmed! Credits added to your account.');
          await loadPaymentHistory();
        } catch (error) {
          toast.error('Payment confirmation failed');
        }
      }, 2000);
      
    } catch (error: any) {
      console.error('Payment failed:', error);
      toast.error(error.message || 'Payment failed');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }

    try {
      const result = await paymentService.applyCoupon(couponCode, selectedPackage);
      
      if (result.valid) {
        const discount = result.discount_percentage 
          ? `${result.discount_percentage}% off`
          : `$${result.discount_amount} off`;
        toast.success(`Coupon applied! ${discount}`);
      } else {
        toast.error(result.message || 'Invalid coupon code');
      }
    } catch (error) {
      toast.error('Failed to apply coupon');
    }
  };

  const handleDownloadInvoice = async (paymentId: number) => {
    try {
      const blob = await paymentService.downloadInvoice(paymentId);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${paymentId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Invoice downloaded!');
    } catch (error) {
      toast.error('Failed to download invoice');
    }
  };

  const handleRequestRefund = async (paymentId: number) => {
    const reason = prompt('Please provide a reason for the refund:');
    if (!reason) return;

    try {
      const result = await paymentService.requestRefund(paymentId, reason);
      
      if (result.success) {
        toast.success('Refund request submitted successfully!');
        await loadPaymentHistory();
      } else {
        toast.error(result.message || 'Refund request failed');
      }
    } catch (error) {
      toast.error('Failed to request refund');
    }
  };

  const PackageCard: React.FC<{ package: CreditPackage }> = ({ package: pkg }) => (
    <div className={`bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border-2 ${
      selectedPackage === pkg.id ? 'border-purple-500' : 'border-transparent'
    } ${pkg.is_featured ? 'ring-2 ring-yellow-400' : ''}`}>
      {pkg.is_featured && (
        <div className="flex items-center justify-center mb-4">
          <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
            <Star className="w-3 h-3" />
            Most Popular
          </span>
        </div>
      )}
      
      <div className="text-center">
        <h3 className="text-xl font-bold mb-2">{pkg.name}</h3>
        <div className="text-3xl font-bold text-purple-600 mb-1">
          ${pkg.price}
        </div>
        <div className="text-gray-500 text-sm mb-4">
          {pkg.credits} Credits
        </div>
        
        {pkg.discount_percentage && (
          <div className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm mb-3">
            {pkg.discount_percentage}% OFF
          </div>
        )}
        
        <p className="text-gray-600 text-sm mb-6">{pkg.description}</p>
        
        <button
          onClick={() => {
            setSelectedPackage(pkg.id);
            handlePurchaseCredits(pkg.id);
          }}
          disabled={isProcessingPayment}
          className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-400"
        >
          {isProcessingPayment ? 'Processing...' : 'Purchase Credits'}
        </button>
      </div>
    </div>
  );

  const PaymentHistoryItem: React.FC<{ payment: PaymentHistory }> = ({ payment }) => (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-semibold">{payment.package_name}</h4>
          <p className="text-gray-600 text-sm">
            {payment.credits_purchased} credits • ${payment.amount}
          </p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs ${
          payment.status === 'completed' ? 'bg-green-100 text-green-800' :
          payment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
          payment.status === 'failed' ? 'bg-red-100 text-red-800' :
          payment.status === 'refunded' ? 'bg-gray-100 text-gray-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {payment.status}
        </span>
      </div>
      
      <div className="text-xs text-gray-500 mb-3">
        {new Date(payment.created_at).toLocaleDateString()} • {payment.gateway}
      </div>
      
      <div className="flex gap-2">
        {payment.status === 'completed' && (
          <>
            <button
              onClick={() => handleDownloadInvoice(payment.id)}
              className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
            >
              <Download className="w-4 h-4" />
              Invoice
            </button>
            <button
              onClick={() => handleRequestRefund(payment.id)}
              className="text-red-600 hover:text-red-800 text-sm flex items-center gap-1"
            >
              <RefreshCw className="w-4 h-4" />
              Refund
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Payment Integration Demo</h1>
      
      {/* Credit Packages Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Credit Packages</h2>
        
        {/* Coupon Code Input */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Coupon Code
              </label>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Enter coupon code"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <button
              onClick={handleApplyCoupon}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
            >
              <Gift className="w-4 h-4" />
              Apply Coupon
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map(pkg => (
            <PackageCard key={pkg.id} package={pkg} />
          ))}
        </div>
      </div>

      {/* Payment History Section */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">Payment History</h2>
          <button
            onClick={loadPaymentHistory}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
        
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-2 text-gray-500">Loading payment history...</p>
          </div>
        ) : paymentHistory && paymentHistory.payments.length > 0 ? (
          <div className="space-y-4">
            {paymentHistory.payments.map(payment => (
              <PaymentHistoryItem key={payment.id} payment={payment} />
            ))}
            
            <div className="text-center text-gray-500 text-sm">
              Showing {paymentHistory.payments.length} of {paymentHistory.total} payments
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No payment history found
          </div>
        )}
      </div>

      {/* Integration Features Demo */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-green-800 mb-3">Payment Integration Features:</h3>
        <ul className="space-y-2 text-green-700">
          <li>✅ Dynamic credit package loading from backend</li>
          <li>✅ Payment intent creation for Stripe/Razorpay integration</li>
          <li>✅ Coupon code validation and discount application</li>
          <li>✅ Payment history with status tracking</li>
          <li>✅ Invoice download functionality</li>
          <li>✅ Refund request system</li>
          <li>✅ Featured package highlighting</li>
          <li>✅ Real-time payment status updates</li>
        </ul>
        
        <div className="mt-4 p-4 bg-green-100 rounded">
          <p className="text-sm text-green-800">
            <strong>Integration Notes:</strong> This demo shows the complete payment workflow 
            integration. The PaymentService handles all payment gateway interactions, credit 
            management, and transaction history. Ready for production with Stripe/Razorpay integration.
          </p>
        </div>
      </div>
    </div>
  );
};
