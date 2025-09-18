import React, { useState } from 'react';
import { VideoStatusTracker } from '../components/VideoStatusTracker';
import { useVideoStatus } from '../hooks/useVideoStatus';
import { Activity, Play, Pause } from 'lucide-react';

const WebSocketTestPage: React.FC = () => {
  const [activeTrackers, setActiveTrackers] = useState<Set<number>>(new Set());
  const [testRequestId, setTestRequestId] = useState(1);
  const { statuses, isConnected, connectionError, subscribeToRequest, unsubscribeFromRequest, reconnect } = useVideoStatus();

  const toggleTracker = (requestId: number) => {
    setActiveTrackers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(requestId)) {
        newSet.delete(requestId);
        unsubscribeFromRequest(requestId);
      } else {
        newSet.add(requestId);
        subscribeToRequest(requestId);
      }
      return newSet;
    });
  };

  const simulateStatusUpdate = async (requestId: number) => {
    // This would normally be called from the backend
    // For testing, we can simulate by calling the backend API
    try {
      const response = await fetch('/api/v1/websocket/test-notification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          message: `Test status update for request ${requestId}`,
          user_id: null // Send to all users
        })
      });
      
      if (response.ok) {
        console.log('Test notification sent');
      }
    } catch (error) {
      console.error('Failed to send test notification:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-pink-rose p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">WebSocket Video Status Testing</h1>
        
        {/* Connection Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Connection Status</h2>
            <div className={`flex items-center gap-2 px-3 py-2 rounded-full ${
              isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
              }`} />
              {isConnected ? 'Connected' : 'Disconnected'}
            </div>
          </div>
          
          {connectionError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
              {connectionError}
            </div>
          )}
          
          <div className="flex gap-4">
            <button
              onClick={reconnect}
              disabled={isConnected}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              Reconnect
            </button>
          </div>
        </div>

        {/* Test Controls */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Test Controls</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Test Request ID
              </label>
              <input
                type="number"
                value={testRequestId}
                onChange={(e) => setTestRequestId(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="1"
              />
            </div>
            
            <div className="flex items-end">
              <button
                onClick={() => toggleTracker(testRequestId)}
                className={`px-4 py-2 rounded flex items-center gap-2 ${
                  activeTrackers.has(testRequestId)
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                {activeTrackers.has(testRequestId) ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Stop Tracking
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Start Tracking
                  </>
                )}
              </button>
            </div>
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={() => simulateStatusUpdate(testRequestId)}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
            >
              Send Test Notification
            </button>
          </div>
        </div>

        {/* Active Statuses */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Active Status Updates</h2>
          
          {Object.keys(statuses).length === 0 ? (
            <p className="text-gray-600">No active status tracking sessions</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(statuses).map(([requestId, status]) => (
                <div key={requestId} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">Request #{requestId}</h3>
                    <span className="text-sm text-gray-600">
                      Last updated: {new Date(status.last_updated).toLocaleTimeString()}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Status:</span>
                      <span className="ml-1 font-medium">{status.status}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Progress:</span>
                      <span className="ml-1 font-medium">{status.progress_percentage}%</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Step:</span>
                      <span className="ml-1 font-medium">{status.current_step}</span>
                    </div>
                    <div>
                      {status.error_message && (
                        <>
                          <span className="text-red-600">Error:</span>
                          <span className="ml-1 text-red-600">{status.error_message}</span>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-2">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 bg-blue-500 rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(status.progress_percentage, 2)}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-blue-900 mb-4">Testing Instructions</h2>
          <ol className="list-decimal list-inside space-y-2 text-blue-800">
            <li>Ensure your backend server is running with WebSocket support</li>
            <li>Check that the connection status shows "Connected"</li>
            <li>Enter a test request ID and click "Start Tracking"</li>
            <li>Use the "Send Test Notification" button to simulate status updates</li>
            <li>Run the Python test script: <code className="bg-blue-100 px-2 py-1 rounded">python test_websocket_status.py</code></li>
            <li>Observe real-time updates in the status tracker windows</li>
          </ol>
        </div>

        {/* Status Tracker Windows */}
        {Array.from(activeTrackers).map((requestId, index) => (
          <div
            key={requestId}
            className="fixed bottom-4 right-4"
            style={{
              transform: `translateY(-${index * 120}px)`,
              zIndex: 1000
            }}
          >
            <VideoStatusTracker
              shootRequestId={requestId}
              onClose={() => toggleTracker(requestId)}
              showMinimized={false}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default WebSocketTestPage;
