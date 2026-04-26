import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface WebSocketMessage {
  type: string;
  shoot_request_id?: number;
  new_status?: string;
  progress_percentage?: number;
  current_step?: string;
  error_message?: string;
  message?: string;
  timestamp: string;
  details?: any;
}

interface VideoStatus {
  shoot_request_id: number;
  status: string;
  progress_percentage: number;
  current_step: string;
  last_updated: string;
  error_message?: string;
}

interface UseVideoStatusReturn {
  statuses: Record<number, VideoStatus>;
  isConnected: boolean;
  connectionError: string | null;
  subscribeToRequest: (shootRequestId: number) => void;
  unsubscribeFromRequest: (shootRequestId: number) => void;
  reconnect: () => void;
}

export const useVideoStatus = (): UseVideoStatusReturn => {
  const { token } = useAuth();
  const [statuses, setStatuses] = useState<Record<number, VideoStatus>>({});
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [subscriptions, setSubscriptions] = useState<Set<number>>(new Set());
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const hasConnectedOnce = useRef(false);
  
  const connect = useCallback(() => {
    if (!token) {
      setConnectionError('No authentication token available');
      return;
    }

    try {
      // Use the backend server URL for WebSocket connection
      const backendHost = process.env.REACT_APP_API_URL?.replace(/^https?:\/\//, '').replace('/api/v1', '') || 'localhost:8000';
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${backendHost}/api/v1/websocket/ws?token=${token}`;
      
      console.log('WebSocket: Attempting to connect to:', wsUrl);
      console.log('WebSocket: Backend host extracted:', backendHost);
      console.log('WebSocket: Token available:', !!token);
      
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected for video status updates');
        setIsConnected(true);
        setConnectionError(null);
        reconnectAttempts.current = 0;
        
        // Re-subscribe to all previous subscriptions
        subscriptions.forEach(shootRequestId => {
          ws.send(JSON.stringify({
            type: 'subscribe_request',
            shoot_request_id: shootRequestId
          }));
        });
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          handleWebSocketMessage(message);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.reason);
        setIsConnected(false);
        wsRef.current = null;
        
        // Attempt to reconnect if not a normal closure
        if (event.code !== 1000 && reconnectAttempts.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
          reconnectAttempts.current++;
          
          setConnectionError(`Connection lost. Reconnecting in ${delay / 1000}s... (${reconnectAttempts.current}/${maxReconnectAttempts})`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        } else if (reconnectAttempts.current >= maxReconnectAttempts) {
          setConnectionError('Failed to reconnect after multiple attempts');
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionError('WebSocket connection error');
      };

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setConnectionError('Failed to establish WebSocket connection');
    }
  }, [token, subscriptions]);

  const handleWebSocketMessage = useCallback((message: WebSocketMessage) => {
    switch (message.type) {
      case 'connection_established':
        if (!hasConnectedOnce.current) {
          toast.success('Connected to real-time updates');
          hasConnectedOnce.current = true;
        }
        break;

      case 'status_update':
        if (message.shoot_request_id && message.new_status) {
          setStatuses(prev => ({
            ...prev,
            [message.shoot_request_id!]: {
              ...prev[message.shoot_request_id!],
              shoot_request_id: message.shoot_request_id!,
              status: message.new_status!,
              progress_percentage: getProgressFromStatus(message.new_status!),
              current_step: getStepFromStatus(message.new_status!),
              last_updated: message.timestamp,
              error_message: undefined
            }
          }));

          // Show toast notification for important status changes
          const importantStatuses = ['processing', 'preview_ready', 'final_ready', 'delivered', 'cancelled'];
          if (importantStatuses.includes(message.new_status)) {
            toast.success(`Video ${message.shoot_request_id}: ${formatStatusForDisplay(message.new_status)}`);
          }
        }
        break;

      case 'progress_update':
        if (message.shoot_request_id) {
          setStatuses(prev => ({
            ...prev,
            [message.shoot_request_id!]: {
              ...prev[message.shoot_request_id!],
              shoot_request_id: message.shoot_request_id!,
              status: prev[message.shoot_request_id!]?.status || 'processing',
              progress_percentage: message.progress_percentage || 0,
              current_step: message.current_step || 'Processing...',
              last_updated: message.timestamp,
              error_message: undefined
            }
          }));
        }
        break;

      case 'error_notification':
        if (message.shoot_request_id && message.error_message) {
          setStatuses(prev => ({
            ...prev,
            [message.shoot_request_id!]: {
              ...prev[message.shoot_request_id!],
              shoot_request_id: message.shoot_request_id!,
              status: 'error',
              progress_percentage: 0,
              current_step: 'Error occurred',
              last_updated: message.timestamp,
              error_message: message.error_message
            }
          }));

          toast.error(`Video ${message.shoot_request_id}: ${message.error_message}`);
        }
        break;

      case 'system_notification':
        if (message.message) {
          const notificationType = message.details?.notification_type || 'info';
          if (notificationType === 'error') {
            toast.error(message.message);
          } else if (notificationType === 'warning') {
            toast('⚠️ ' + message.message);
          } else {
            toast.success(message.message);
          }
        }
        break;

      case 'subscription_confirmed':
        console.log(`Subscribed to shoot request ${message.shoot_request_id}`);
        break;

      case 'unsubscription_confirmed':
        console.log(`Unsubscribed from shoot request ${message.shoot_request_id}`);
        break;

      default:
        console.log('Unknown WebSocket message type:', message.type);
    }
  }, []);

  const subscribeToRequest = useCallback((shootRequestId: number) => {
    setSubscriptions(prev => new Set(Array.from(prev).concat([shootRequestId])));
    
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'subscribe_request',
        shoot_request_id: shootRequestId
      }));
    }
  }, []);

  const unsubscribeFromRequest = useCallback((shootRequestId: number) => {
    setSubscriptions(prev => {
      const newSubs = new Set(prev);
      newSubs.delete(shootRequestId);
      return newSubs;
    });
    
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'unsubscribe_request',
        shoot_request_id: shootRequestId
      }));
    }

    // Remove from statuses
    setStatuses(prev => {
      const newStatuses = { ...prev };
      delete newStatuses[shootRequestId];
      return newStatuses;
    });
  }, []);

  const reconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (wsRef.current) {
      wsRef.current.close();
    }
    
    reconnectAttempts.current = 0;
    setConnectionError(null);
    connect();
  }, [connect]);

  // Connect on mount and when token changes
  useEffect(() => {
    if (token) {
      connect();
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [token, connect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return {
    statuses,
    isConnected,
    connectionError,
    subscribeToRequest,
    unsubscribeFromRequest,
    reconnect
  };
};

// Helper functions
function getProgressFromStatus(status: string): number {
  const statusProgress: Record<string, number> = {
    'draft': 0,
    'submitted': 10,
    'script_review': 25,
    'processing': 50,
    'preview_ready': 75,
    'final_ready': 90,
    'delivered': 100,
    'cancelled': 0,
    'error': 0
  };
  return statusProgress[status] || 0;
}

function getStepFromStatus(status: string): string {
  const statusSteps: Record<string, string> = {
    'draft': 'Draft Created',
    'submitted': 'Request Submitted',
    'script_review': 'Script Under Review',
    'processing': 'Video Processing',
    'preview_ready': 'Preview Generated',
    'final_ready': 'Final Video Ready',
    'delivered': 'Video Delivered',
    'cancelled': 'Request Cancelled',
    'error': 'Error Occurred'
  };
  return statusSteps[status] || status;
}

function formatStatusForDisplay(status: string): string {
  return status.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
}
