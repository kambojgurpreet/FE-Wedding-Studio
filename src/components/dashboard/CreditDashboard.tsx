import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Coins,
  Calendar,
  TrendingUp,
  Clock,
  Download,
  Plus,
  Eye,
  AlertCircle,
  CheckCircle,
  Crown,
  Zap
} from 'lucide-react';
import { creditService } from '../../services/creditService';
import {
  CreditBalance,
  CreditTransaction,
  CreditPackageDefinition,
  UserSubscription,
  SubscriptionPlan
} from '../../types/credit';
import { CreditPurchaseModal } from './CreditPurchaseModal';
import { SubscriptionUpgradeModal } from './SubscriptionUpgradeModal';
import { TransactionHistory } from './TransactionHistory';

interface CreditDashboardProps {
  onNavigate?: (section: string) => void;
}

export const CreditDashboard: React.FC<CreditDashboardProps> = ({ onNavigate }) => {
  const [creditBalance, setCreditBalance] = useState<CreditBalance | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<CreditTransaction[]>([]);
  const [creditPackages, setCreditPackages] = useState<CreditPackageDefinition[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<UserSubscription | null>(null);
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [showTransactionHistory, setShowTransactionHistory] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [
        balance,
        transactions,
        packages,
        subscription,
        plans
      ] = await Promise.all([
        creditService.getCreditBalance(),
        creditService.getCreditTransactions(10, 0),
        creditService.getCreditPackages(),
        creditService.getCurrentSubscription(),
        creditService.getSubscriptionPlans()
      ]);

      setCreditBalance(balance);
      setRecentTransactions(transactions);
      setCreditPackages(packages.filter(pkg => pkg.is_active));
      setCurrentSubscription(subscription);
      setSubscriptionPlans(plans.filter(plan => plan.is_active));
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load credit data');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchaseSuccess = () => {
    setShowPurchaseModal(false);
    loadDashboardData(); // Refresh data
  };

  const handleSubscriptionSuccess = () => {
    setShowSubscriptionModal(false);
    loadDashboardData(); // Refresh data
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-8">
            <div className="animate-pulse space-y-6">
              <div className="h-8 bg-gray-200 rounded-lg w-1/3"></div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
                ))}
              </div>
              <div className="h-64 bg-gray-200 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-8">
            <div className="bg-red-50/80 backdrop-blur-sm border border-red-200 rounded-xl p-6 text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Dashboard</h3>
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={loadDashboardData}
                className="bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-lg hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isSubscriptionActive = currentSubscription?.is_active && 
    new Date(currentSubscription.ends_at) > new Date();

  return (
    <div className="min-h-screen min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="bg-white/60 backdrop-blur-sm border-b border-white/30 p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Credit Dashboard</h1>
                <p className="text-gray-600 mt-1">Manage your credits and subscriptions</p>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowPurchaseModal(true)}
                  className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white px-4 py-2 rounded-lg hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Buy Credits
                </button>
                
                {!isSubscriptionActive && (
                  <button
                    onClick={() => setShowSubscriptionModal(true)}
                    className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 py-2 rounded-lg hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2"
                  >
                    <Crown className="w-4 h-4" />
                    Upgrade
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6 bg-pink-50/60 backdrop-blur-sm">

        {/* Credit Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Available Credits */}
          <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-white/30 hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-white rounded-lg shadow-lg">
                  <Coins className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Available Credits</h3>
                  <p className="text-sm text-gray-600">Ready to use</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-3xl font-bold text-amber-600">
                {creditBalance?.available_credits || 0}
              </div>
              {creditBalance?.expires_at && (
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Clock className="w-4 h-4" />
                  Expires: {new Date(creditBalance.expires_at).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>

          {/* Total Credits */}
          <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-white/30 hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-lg">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Total Credits</h3>
                  <p className="text-sm text-gray-600">All time</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-3xl font-bold text-blue-600">
                {creditBalance?.total_credits || 0}
              </div>
              <div className="text-sm text-gray-600">
                Used: {creditBalance?.used_credits || 0}
              </div>
            </div>
          </div>

          {/* Subscription Status */}
          <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-white/30 hover:scale-105 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-lg shadow-lg ${
                  isSubscriptionActive 
                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white' 
                    : 'bg-gradient-to-r from-gray-400 to-gray-500 text-white'
                }`}>
                  {isSubscriptionActive ? (
                    <CheckCircle className="w-6 h-6" />
                  ) : (
                    <Crown className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">Subscription</h3>
                  <p className="text-sm text-gray-600">
                    {isSubscriptionActive ? 'Active' : 'No active plan'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              {isSubscriptionActive && currentSubscription ? (
                <>
                  <div className="text-lg font-semibold text-green-600">
                    {currentSubscription.subscription_plan.name}
                  </div>
                  <div className="text-sm text-gray-600">
                    Ends: {new Date(currentSubscription.ends_at).toLocaleDateString()}
                  </div>
                </>
              ) : (
                <div className="text-lg font-semibold text-gray-500">
                  Free Plan
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions & Recent Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Popular Credit Packages */}
          <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-white/30">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-800">Popular Packages</h3>
              <button
                onClick={() => setShowPurchaseModal(true)}
                className="text-amber-600 hover:text-amber-700 font-medium text-sm"
              >
                View All
              </button>
            </div>
            
            <div className="space-y-4">
              {creditPackages.slice(0, 3).map((pkg) => (
                <div
                  key={pkg.id}
                  className="border border-white/30 rounded-lg p-4 hover:border-amber-300 hover:bg-white/50 transition-all duration-300 cursor-pointer"
                  onClick={() => setShowPurchaseModal(true)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                        {pkg.name}
                        {pkg.is_popular && (
                          <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full">
                            Popular
                          </span>
                        )}
                      </h4>
                      <p className="text-sm text-gray-600">{pkg.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-800">
                        ₹{pkg.price.toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-600">
                        {pkg.credits_amount} credits
                      </div>
                    </div>
                  </div>
                  
                  {pkg.bonus_credits && pkg.bonus_credits > 0 && (
                    <div className="flex items-center gap-1 text-sm text-green-600">
                      <Zap className="w-4 h-4" />
                      +{pkg.bonus_credits} bonus credits
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-white/30">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-800">Recent Activity</h3>
              <button
                onClick={() => setShowTransactionHistory(true)}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1"
              >
                <Eye className="w-4 h-4" />
                View All
              </button>
            </div>
            
            <div className="space-y-4">
              {recentTransactions.length > 0 ? (
                recentTransactions.slice(0, 5).map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between py-3 border-b border-white/30 last:border-b-0">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        transaction.transaction_type === 'purchase' ? 'bg-green-100' :
                        transaction.transaction_type === 'consumption' ? 'bg-red-100' :
                        'bg-gray-100'
                      }`}>
                        {transaction.transaction_type === 'purchase' ? (
                          <Plus className="w-4 h-4 text-green-600" />
                        ) : transaction.transaction_type === 'consumption' ? (
                          <Coins className="w-4 h-4 text-red-600" />
                        ) : (
                          <TrendingUp className="w-4 h-4 text-gray-600" />
                        )}
                      </div>
                      
                      <div>
                        <p className="font-medium text-gray-800 text-sm">
                          {transaction.description}
                        </p>
                        <p className="text-xs text-gray-600">
                          {new Date(transaction.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className={`font-semibold text-sm ${
                      transaction.transaction_type === 'purchase' ? 'text-green-600' :
                      transaction.transaction_type === 'consumption' ? 'text-red-600' :
                      'text-gray-600'
                    }`}>
                      {transaction.transaction_type === 'purchase' ? '+' : 
                       transaction.transaction_type === 'consumption' ? '-' : ''}
                      {Math.abs(transaction.amount)}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Coins className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No transactions yet</p>
                  <p className="text-sm">Purchase credits to get started</p>
                </div>
              )}
            </div>
          </div>
        </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showPurchaseModal && (
        <CreditPurchaseModal
          packages={creditPackages}
          onClose={() => setShowPurchaseModal(false)}
          onSuccess={handlePurchaseSuccess}
        />
      )}

      {showSubscriptionModal && (
        <SubscriptionUpgradeModal
          plans={subscriptionPlans}
          currentSubscription={currentSubscription}
          onClose={() => setShowSubscriptionModal(false)}
          onSuccess={handleSubscriptionSuccess}
        />
      )}

      {showTransactionHistory && (
        <TransactionHistory
          onClose={() => setShowTransactionHistory(false)}
        />
      )}
    </div>
  );
};
