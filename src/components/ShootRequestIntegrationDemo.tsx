/**
 * Shoot Request Integration Demo
 * Shows how to connect the ShootRequestWizard to backend services
 */

import React, { useState, useEffect } from 'react';
import { ShootRequestWizard } from '../components/ShootRequestWizard';
import { 
  shootRequestService, 
  type ShootRequestCreateData, 
  type CreditSummaryResponse 
} from '../services';
import { toast } from 'react-hot-toast';

// Demo component showing service integration
export const ShootRequestIntegrationDemo: React.FC = () => {
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [creditBalance, setCreditBalance] = useState<CreditSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load credit balance on component mount
  useEffect(() => {
    loadCreditBalance();
  }, []);

  const loadCreditBalance = async () => {
    try {
      const balance = await shootRequestService.getCreditBalance();
      setCreditBalance(balance);
    } catch (error) {
      console.error('Failed to load credit balance:', error);
      toast.error('Failed to load credit balance');
    }
  };

  const handleShootRequestSubmit = async (wizardData: any) => {
    setIsLoading(true);
    
    try {
      // First, check if user has sufficient credits
      const quotaCheck = await shootRequestService.checkQuota();
      
      if (!quotaCheck.allowed) {
        toast.error('Insufficient credits. Please purchase more credits to continue.');
        setIsLoading(false);
        return;
      }

      // Transform wizard data to API format
      const requestData: ShootRequestCreateData = {
        title: `${wizardData.brideName} & ${wizardData.groomName} - ${wizardData.eventType}`,
        user_script: generateScriptFromWizardData(wizardData),
        selected_assets: [], // Would be populated from asset selection
        user_images: [],    // Would be populated from photo uploads
        event_details: {
          event_date: wizardData.eventDate,
          event_time: wizardData.eventTime,
          venue: wizardData.venue,
          city: wizardData.city,
          bride_name: wizardData.brideName,
          groom_name: wizardData.groomName,
          event_type: wizardData.eventType,
          guest_count: wizardData.guestCount,
          duration: wizardData.duration,
          delivery_format: wizardData.deliveryFormat,
          style_preference: wizardData.stylePreference,
        },
        notes: wizardData.specialRequests,
      };

      // Submit the shoot request
      const response = await shootRequestService.createShootRequest(requestData);
      
      toast.success('Shoot request created successfully!');
      setIsWizardOpen(false);
      
      // Refresh credit balance
      await loadCreditBalance();
      
      // Optionally redirect to video status page
      console.log('Shoot request created:', response);
      
    } catch (error: any) {
      console.error('Failed to create shoot request:', error);
      toast.error(error.message || 'Failed to create shoot request');
    } finally {
      setIsLoading(false);
    }
  };

  const generateScriptFromWizardData = (data: any): string => {
    return `Create a ${data.stylePreference} style wedding video for ${data.brideName} and ${data.groomName}.
    
Event Details:
- Date: ${data.eventDate}
- Time: ${data.eventTime}
- Venue: ${data.venue}, ${data.city}
- Type: ${data.eventType}
- Guests: ${data.guestCount}
- Duration: ${data.duration} hours

Style: ${data.stylePreference}
Delivery Format: ${data.deliveryFormat}

Special Requests: ${data.specialRequests || 'None'}

Please create a beautiful video that captures the essence of this special day.`;
  };

  const handleCheckQuota = async () => {
    try {
      const quotaCheck = await shootRequestService.checkQuota();
      
      if (quotaCheck.allowed) {
        toast.success(`You can create videos! ${quotaCheck.remaining ? `${quotaCheck.remaining} credits remaining` : 'Unlimited access'}`);
      } else {
        toast.error('Insufficient credits. Please purchase more credits.');
      }
    } catch (error) {
      toast.error('Failed to check quota');
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Shoot Request Integration Demo</h1>
      
      {/* Credit Balance Display */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Credit Balance</h2>
        {creditBalance ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-medium text-blue-800">Total Credits</h3>
                <p className="text-2xl font-bold text-blue-600">{creditBalance.credit_balance.total_credits}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-medium text-green-800">Purchased Credits</h3>
                <p className="text-2xl font-bold text-green-600">{creditBalance.credit_balance.purchased_credits}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-medium text-purple-800">Bonus Credits</h3>
                <p className="text-2xl font-bold text-purple-600">{creditBalance.credit_balance.bonus_credits}</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <h3 className="font-medium text-orange-800">Free Demos</h3>
                <p className="text-2xl font-bold text-orange-600">{creditBalance.credit_balance.free_demos_remaining}</p>
              </div>
            </div>
            
            {/* Additional Credit Info */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-800 mb-2">Account Tier</h4>
                <p className="text-lg font-semibold text-gray-700 capitalize">{creditBalance.tier}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-800 mb-2">Quota Status</h4>
                <p className={`text-lg font-semibold ${
                  creditBalance.quota_status.allowed ? 'text-green-600' : 'text-red-600'
                }`}>
                  {creditBalance.quota_status.allowed ? 'Can Create Videos' : 'Quota Exceeded'}
                </p>
              </div>
            </div>
            
            {/* Recent Transactions */}
            {creditBalance.recent_transactions && creditBalance.recent_transactions.length > 0 && (
              <div className="mt-6">
                <h4 className="font-medium text-gray-800 mb-3">Recent Transactions</h4>
                <div className="space-y-2">
                  {creditBalance.recent_transactions.slice(0, 3).map((transaction) => (
                    <div key={transaction.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-800">{transaction.description}</p>
                        <p className="text-sm text-gray-500">{new Date(transaction.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${
                          transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                        </p>
                        <p className="text-sm text-gray-500">Balance: {transaction.balance_after}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-gray-500">Loading credit balance...</div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setIsWizardOpen(true)}
          className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
          disabled={isLoading}
        >
          {isLoading ? 'Creating Request...' : 'Start New Shoot Request'}
        </button>
        
        <button
          onClick={handleCheckQuota}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Check Quota
        </button>
        
        <button
          onClick={loadCreditBalance}
          className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
        >
          Refresh Balance
        </button>
      </div>

      {/* Integration Notes */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-yellow-800 mb-3">Integration Features Demonstrated:</h3>
        <ul className="space-y-2 text-yellow-700">
          <li>✅ Credit balance checking before allowing new requests</li>
          <li>✅ Quota validation to prevent unauthorized usage</li>
          <li>✅ Automatic data transformation from UI to API format</li>
          <li>✅ Error handling with user-friendly messages</li>
          <li>✅ Loading states and progress feedback</li>
          <li>✅ Real-time credit balance updates</li>
          <li>✅ TypeScript integration for type safety</li>
        </ul>
        
        <div className="mt-4 p-4 bg-yellow-100 rounded">
          <p className="text-sm text-yellow-800">
            <strong>Next Steps:</strong> Replace the existing ShootRequestWizard component 
            calls throughout the app with this integrated version to connect the beautiful 
            UI to the robust backend system.
          </p>
        </div>
      </div>

      {/* Shoot Request Wizard Modal */}
      {isWizardOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
            <ShootRequestWizard
              onSubmit={handleShootRequestSubmit}
              onCancel={() => setIsWizardOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
