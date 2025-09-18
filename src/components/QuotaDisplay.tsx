import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Zap, Clock, Star, AlertCircle } from 'lucide-react';

interface QuotaInfo {
  allowed: boolean;
  type: string;
  remaining: number | string;
  message?: string;
}

interface QuotaDisplayProps {
  quotaInfo?: QuotaInfo;
  userCredits?: number;
  freeRemaining?: number;
  onUpgrade?: () => void;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const QuotaDisplay: React.FC<QuotaDisplayProps> = ({
  quotaInfo,
  userCredits = 0,
  freeRemaining = 0,
  onUpgrade
}) => {
  const [userCreditInfo, setUserCreditInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserCredits();
  }, []);

  const loadUserCredits = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE_URL}/api/v1/payments/user-credits`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUserCreditInfo(data);
      }
    } catch (error) {
      console.error('Failed to load user credits:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  const creditInfo = userCreditInfo || {
    video_credits: userCredits,
    free_demos_remaining: freeRemaining,
    tier: 'free'
  };

  const hasCredits = creditInfo.video_credits > 0;
  const hasFreeRemaining = creditInfo.free_demos_remaining > 0;
  const isUnlimited = creditInfo.unlimited_until && new Date(creditInfo.unlimited_until) > new Date();

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Your Video Credits</h3>
        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
          creditInfo.tier === 'premium' 
            ? 'bg-purple-100 text-purple-800'
            : creditInfo.tier === 'plus'
            ? 'bg-blue-100 text-blue-800'
            : 'bg-gray-100 text-gray-800'
        }`}>
          {creditInfo.tier?.charAt(0).toUpperCase() + creditInfo.tier?.slice(1)} Plan
        </div>
      </div>

      {/* Credit Status */}
      <div className="space-y-4 mb-6">
        {isUnlimited ? (
          <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
            <Star className="w-5 h-5 text-purple-500" />
            <div>
              <p className="font-medium text-purple-900">Unlimited Videos</p>
              <p className="text-sm text-purple-600">
                Valid until {new Date(creditInfo.unlimited_until).toLocaleDateString()}
              </p>
            </div>
          </div>
        ) : (
          <>
            {hasCredits && (
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <CreditCard className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="font-medium text-green-900">Paid Credits</p>
                    <p className="text-sm text-green-600">Premium video generation</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-900">{creditInfo.video_credits}</p>
                  <p className="text-xs text-green-600">remaining</p>
                </div>
              </div>
            )}

            {hasFreeRemaining && (
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Zap className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="font-medium text-blue-900">Free Demos</p>
                    <p className="text-sm text-blue-600">Try our AI video generation</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-900">{creditInfo.free_demos_remaining}</p>
                  <p className="text-xs text-blue-600">remaining</p>
                </div>
              </div>
            )}
          </>
        )}

        {!hasCredits && !hasFreeRemaining && !isUnlimited && (
          <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <div>
              <p className="font-medium text-red-900">No Credits Available</p>
              <p className="text-sm text-red-600">Purchase credits to continue generating videos</p>
            </div>
          </div>
        )}
      </div>

      {/* Credit Expiration */}
      {creditInfo.credits_expire_at && (
        <div className="flex items-center space-x-2 mb-4 p-2 bg-yellow-50 rounded">
          <Clock className="w-4 h-4 text-yellow-600" />
          <p className="text-sm text-yellow-800">
            Credits expire on {new Date(creditInfo.credits_expire_at).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        {(!hasCredits && !isUnlimited) && (
          <Link
            to="/payment"
            className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 px-4 rounded-lg hover:from-pink-600 hover:to-rose-600 transition-all flex items-center justify-center space-x-2 font-medium"
          >
            <CreditCard className="w-5 h-5" />
            <span>Purchase Credits</span>
          </Link>
        )}

        {hasCredits && (
          <Link
            to="/payment"
            className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2 text-sm"
          >
            <Zap className="w-4 h-4" />
            <span>Add More Credits</span>
          </Link>
        )}

        <button
          onClick={() => window.location.reload()}
          className="w-full text-gray-500 hover:text-gray-700 text-sm py-2"
        >
          Refresh Credit Status
        </button>
      </div>
    </div>
  );
};

export const QuotaModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  quotaInfo: QuotaInfo;
}> = ({ isOpen, onClose, quotaInfo }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Insufficient Credits
          </h3>
          <p className="text-gray-600">
            {quotaInfo.message || 'You need more credits to generate this video.'}
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-gray-900 mb-2">Current Status:</h4>
          <p className="text-sm text-gray-600">
            Type: {quotaInfo.type.replace('_', ' ')}
          </p>
          <p className="text-sm text-gray-600">
            Remaining: {quotaInfo.remaining}
          </p>
        </div>

        <div className="space-y-3">
          <Link
            to="/payment"
            className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-3 px-4 rounded-lg hover:from-pink-600 hover:to-rose-600 transition-all flex items-center justify-center space-x-2 font-medium"
          >
            <CreditCard className="w-5 h-5" />
            <span>Purchase Credits</span>
          </Link>

          <button
            onClick={onClose}
            className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
