import { apiClient } from './apiUtils';

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  icon?: string;
  image?: string;
  badge?: string;
  data?: any;
  actions?: Array<{
    action: string;
    title: string;
    icon?: string;
  }>;
  priority: 'high' | 'normal' | 'low';
  category: 'booking' | 'reminder' | 'update' | 'marketing' | 'system';
  scheduledFor?: string;
  expiresAt?: string;
  targetAudience: {
    userIds?: string[];
    segments?: string[];
    tags?: string[];
    location?: {
      countries?: string[];
      cities?: string[];
      radius?: { lat: number; lng: number; km: number };
    };
    behavior?: {
      lastVisit?: string;
      purchases?: boolean;
      engagement?: 'high' | 'medium' | 'low';
    };
  };
  status: 'draft' | 'scheduled' | 'sent' | 'failed' | 'cancelled';
  createdAt: string;
  sentAt?: string;
  metrics?: {
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    dismissed: number;
    conversionRate: number;
  };
  campaignId?: string;
  userId: string;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  description: string;
  category: 'booking' | 'reminder' | 'update' | 'marketing' | 'system';
  title: string;
  body: string;
  icon?: string;
  image?: string;
  actions?: Array<{
    action: string;
    title: string;
    icon?: string;
  }>;
  variables: string[];
  isActive: boolean;
  usage: number;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationCampaign {
  id: string;
  name: string;
  description: string;
  type: 'immediate' | 'scheduled' | 'triggered' | 'recurring';
  templateId: string;
  targetAudience: PushNotification['targetAudience'];
  schedule?: {
    sendAt?: string;
    timezone?: string;
    recurring?: {
      frequency: 'daily' | 'weekly' | 'monthly';
      interval: number;
      daysOfWeek?: number[];
      time: string;
      endDate?: string;
    };
  };
  triggers?: {
    event: string;
    conditions: any;
    delay?: number; // minutes
  };
  content: {
    title: string;
    body: string;
    icon?: string;
    image?: string;
    data?: any;
    actions?: Array<{
      action: string;
      title: string;
      icon?: string;
    }>;
  };
  status: 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';
  performance?: {
    totalSent: number;
    delivered: number;
    opened: number;
    clicked: number;
    conversionRate: number;
    revenue?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface UserSubscription {
  userId: string;
  endpoint: string;
  p256dhKey: string;
  authKey: string;
  deviceType: 'desktop' | 'mobile' | 'tablet';
  browser: string;
  os: string;
  isActive: boolean;
  preferences: {
    categories: string[];
    timeSlots: Array<{ start: string; end: string }>;
    frequency: 'all' | 'important' | 'minimal';
    marketing: boolean;
    reminders: boolean;
    updates: boolean;
  };
  subscribedAt: string;
  lastNotificationAt?: string;
}

export interface NotificationPreferences {
  categories: {
    booking: boolean;
    reminder: boolean;
    update: boolean;
    marketing: boolean;
    system: boolean;
  };
  frequency: 'all' | 'important' | 'minimal';
  timeSlots: Array<{ start: string; end: string }>;
  doNotDisturb: {
    enabled: boolean;
    start: string;
    end: string;
  };
  deviceTypes: {
    desktop: boolean;
    mobile: boolean;
    tablet: boolean;
  };
  channels: {
    push: boolean;
    email: boolean;
    sms: boolean;
  };
}

export interface NotificationAnalytics {
  overview: {
    totalSent: number;
    deliveryRate: number;
    openRate: number;
    clickRate: number;
    subscriptionRate: number;
    unsubscriptionRate: number;
  };
  performance: Array<{
    date: string;
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
  }>;
  categoryPerformance: Array<{
    category: string;
    sent: number;
    openRate: number;
    clickRate: number;
  }>;
  deviceBreakdown: Array<{
    device: string;
    subscriptions: number;
    openRate: number;
  }>;
  timeAnalysis: {
    bestSendTimes: Array<{ hour: number; openRate: number }>;
    dayOfWeekPerformance: Array<{ day: string; openRate: number }>;
  };
}

class NotificationService {
  private baseUrl = '/notifications';
  private registration: ServiceWorkerRegistration | null = null;

  // Service Worker and Registration
  async initializeServiceWorker(): Promise<boolean> {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.warn('Push notifications are not supported in this browser');
      return false;
    }

    try {
      this.registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered successfully');
      return true;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      return false;
    }
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      throw new Error('This browser does not support notifications');
    }

    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
      await this.subscribeUser();
    }
    
    return permission;
  }

  async subscribeUser(): Promise<UserSubscription | null> {
    if (!this.registration) {
      await this.initializeServiceWorker();
    }

    if (!this.registration) {
      throw new Error('Service Worker not available');
    }

    try {
      const applicationServerKey = await this.getVapidPublicKey();
      const subscription = await this.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(applicationServerKey)
      });

      const subscriptionData = {
        endpoint: subscription.endpoint,
        p256dh_key: arrayBufferToBase64(subscription.getKey('p256dh')!),
        auth_key: arrayBufferToBase64(subscription.getKey('auth')!),
        device_type: this.getDeviceType(),
        browser: this.getBrowser(),
        os: this.getOS()
      };

      const response = await apiClient.post(`${this.baseUrl}/subscribe`, subscriptionData);
      return response.data;
    } catch (error) {
      console.error('Failed to subscribe user:', error);
      return null;
    }
  }

  async unsubscribeUser(): Promise<boolean> {
    if (!this.registration) {
      return false;
    }

    try {
      const subscription = await this.registration.pushManager.getSubscription();
      if (subscription) {
        await subscription.unsubscribe();
        await apiClient.post(`${this.baseUrl}/unsubscribe`, {
          endpoint: subscription.endpoint
        });
      }
      return true;
    } catch (error) {
      console.error('Failed to unsubscribe user:', error);
      return false;
    }
  }

  async getSubscriptionStatus(): Promise<{
    subscribed: boolean;
    permission: NotificationPermission;
    subscription?: UserSubscription;
  }> {
    const permission = Notification.permission;
    
    if (permission !== 'granted') {
      return { subscribed: false, permission };
    }

    try {
      const response = await apiClient.get(`${this.baseUrl}/subscription`);
      return {
        subscribed: true,
        permission,
        subscription: response.data
      };
    } catch (error) {
      return { subscribed: false, permission };
    }
  }

  // Notification Management
  async sendNotification(notificationData: {
    title: string;
    body: string;
    icon?: string;
    image?: string;
    data?: any;
    actions?: Array<{ action: string; title: string; icon?: string }>;
    targetAudience: PushNotification['targetAudience'];
    priority?: 'high' | 'normal' | 'low';
    category?: string;
    scheduledFor?: string;
    expiresAt?: string;
  }): Promise<PushNotification> {
    const response = await apiClient.post(`${this.baseUrl}/send`, notificationData);
    return response.data;
  }

  async sendImmediateNotification(
    userIds: string[],
    title: string,
    body: string,
    options?: {
      icon?: string;
      image?: string;
      data?: any;
      actions?: Array<{ action: string; title: string; icon?: string }>;
    }
  ): Promise<PushNotification> {
    return this.sendNotification({
      title,
      body,
      ...options,
      targetAudience: { userIds },
      priority: 'high'
    });
  }

  async scheduleNotification(
    notificationData: Omit<PushNotification, 'id' | 'status' | 'createdAt' | 'userId'>,
    scheduledFor: string
  ): Promise<PushNotification> {
    const response = await apiClient.post(`${this.baseUrl}/schedule`, {
      ...notificationData,
      scheduled_for: scheduledFor
    });
    return response.data;
  }

  async getNotifications(filters?: {
    status?: string;
    category?: string;
    dateRange?: { start: string; end: string };
  }): Promise<PushNotification[]> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value) {
            if (typeof value === 'object' && 'start' in value) {
              params.append(`${key}_start`, value.start);
              params.append(`${key}_end`, value.end);
            } else {
              params.append(key, value.toString());
            }
          }
        });
      }

      const response = await apiClient.get(`${this.baseUrl}/user/notifications?${params.toString()}`);
      return response.data.notifications || response.data;
    } catch (error) {
      console.warn('Notification API not available, returning empty array:', error);
      // Return empty array if API is not implemented yet
      return [];
    }
  }

  async getNotification(id: string): Promise<PushNotification> {
    const response = await apiClient.get(`${this.baseUrl}/${id}`);
    return response.data;
  }

  async cancelNotification(id: string): Promise<void> {
    await apiClient.post(`${this.baseUrl}/${id}/cancel`);
  }

  async deleteNotification(id: string): Promise<void> {
    try {
      await apiClient.delete(`${this.baseUrl}/user/notifications/${id}`);
    } catch (error) {
      console.warn('Delete notification API not available:', error);
      // Silently fail if API is not implemented yet
    }
  }

  // Templates
  async getTemplates(category?: string): Promise<NotificationTemplate[]> {
    const params = category ? `?category=${category}` : '';
    const response = await apiClient.get(`${this.baseUrl}/templates${params}`);
    return response.data;
  }

  async createTemplate(templateData: {
    name: string;
    description: string;
    category: string;
    title: string;
    body: string;
    icon?: string;
    image?: string;
    actions?: Array<{ action: string; title: string; icon?: string }>;
    variables?: string[];
  }): Promise<NotificationTemplate> {
    const response = await apiClient.post(`${this.baseUrl}/templates`, templateData);
    return response.data;
  }

  async updateTemplate(id: string, updates: Partial<NotificationTemplate>): Promise<NotificationTemplate> {
    const response = await apiClient.put(`${this.baseUrl}/templates/${id}`, updates);
    return response.data;
  }

  async deleteTemplate(id: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/templates/${id}`);
  }

  async renderTemplate(templateId: string, variables: Record<string, any>): Promise<{
    title: string;
    body: string;
    preview: string;
  }> {
    const response = await apiClient.post(`${this.baseUrl}/templates/${templateId}/render`, {
      variables
    });
    return response.data;
  }

  // Campaigns
  async getCampaigns(): Promise<NotificationCampaign[]> {
    const response = await apiClient.get(`${this.baseUrl}/campaigns`);
    return response.data;
  }

  async createCampaign(campaignData: {
    name: string;
    description: string;
    type: 'immediate' | 'scheduled' | 'triggered' | 'recurring';
    templateId: string;
    targetAudience: PushNotification['targetAudience'];
    schedule?: any;
    triggers?: any;
    content: any;
  }): Promise<NotificationCampaign> {
    const response = await apiClient.post(`${this.baseUrl}/campaigns`, campaignData);
    return response.data;
  }

  async updateCampaign(id: string, updates: Partial<NotificationCampaign>): Promise<NotificationCampaign> {
    const response = await apiClient.put(`${this.baseUrl}/campaigns/${id}`, updates);
    return response.data;
  }

  async launchCampaign(id: string): Promise<NotificationCampaign> {
    const response = await apiClient.post(`${this.baseUrl}/campaigns/${id}/launch`);
    return response.data;
  }

  async pauseCampaign(id: string): Promise<NotificationCampaign> {
    const response = await apiClient.post(`${this.baseUrl}/campaigns/${id}/pause`);
    return response.data;
  }

  async deleteCampaign(id: string): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/campaigns/${id}`);
  }

  // User Preferences
  async getPreferences(): Promise<NotificationPreferences> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/settings`);
      return response.data;
    } catch (error) {
      console.warn('Get preferences API not available, returning defaults:', error);
      // Return default preferences if API is not implemented yet
      return {
        categories: {
          booking: true,
          reminder: true,
          update: true,
          marketing: false,
          system: true,
        },
        frequency: 'important',
        timeSlots: [{ start: '09:00', end: '21:00' }],
        doNotDisturb: {
          enabled: false,
          start: '22:00',
          end: '08:00',
        },
        deviceTypes: {
          desktop: true,
          mobile: true,
          tablet: true,
        },
        channels: {
          push: true,
          email: true,
          sms: false,
        },
      };
    }
  }

  async updatePreferences(preferences: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
    try {
      const response = await apiClient.put(`${this.baseUrl}/settings`, preferences);
      return response.data;
    } catch (error) {
      console.warn('Update preferences API not available:', error);
      // Return the updated preferences optimistically
      const currentPrefs = await this.getPreferences();
      return { ...currentPrefs, ...preferences };
    }
  }

  async getUserSubscriptions(): Promise<UserSubscription[]> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/subscriptions`);
      return response.data;
    } catch (error) {
      console.warn('Get subscriptions API not available, returning empty array:', error);
      // Return empty array if API is not implemented yet
      return [];
    }
  }

  // Analytics
  async getAnalytics(dateRange?: { start: string; end: string }): Promise<NotificationAnalytics> {
    const params = new URLSearchParams();
    if (dateRange) {
      params.append('start_date', dateRange.start);
      params.append('end_date', dateRange.end);
    }

    const response = await apiClient.get(`${this.baseUrl}/analytics?${params.toString()}`);
    return response.data;
  }

  async getNotificationMetrics(id: string): Promise<PushNotification['metrics']> {
    const response = await apiClient.get(`${this.baseUrl}/${id}/metrics`);
    return response.data;
  }

  async getCampaignAnalytics(id: string): Promise<NotificationCampaign['performance']> {
    const response = await apiClient.get(`${this.baseUrl}/campaigns/${id}/analytics`);
    return response.data;
  }

  // Event Tracking
  async trackNotificationEvent(notificationId: string, event: 'delivered' | 'opened' | 'clicked' | 'dismissed', data?: any): Promise<void> {
    try {
      await apiClient.post(`${this.baseUrl}/user/notifications/${notificationId}/track`, {
        event,
        data,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.warn('Track notification event API not available:', error);
      // Silently fail if API is not implemented yet
    }
  }

  // Local Notifications (for immediate display)
  async showLocalNotification(title: string, options?: NotificationOptions): Promise<void> {
    if (Notification.permission === 'granted') {
      new Notification(title, options);
    }
  }

  // Utility Methods
  private async getVapidPublicKey(): Promise<string> {
    const response = await apiClient.get(`${this.baseUrl}/vapid-public-key`);
    return response.data.publicKey;
  }

  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  private getDeviceType(): 'desktop' | 'mobile' | 'tablet' {
    const userAgent = navigator.userAgent.toLowerCase();
    if (/tablet|ipad|playbook|silk/.test(userAgent)) {
      return 'tablet';
    }
    if (/mobile|iphone|ipod|android|blackberry|opera|mini|windows\sce|palm|smartphone|iemobile/.test(userAgent)) {
      return 'mobile';
    }
    return 'desktop';
  }

  private getBrowser(): string {
    const userAgent = navigator.userAgent;
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Unknown';
  }

  private getOS(): string {
    const platform = navigator.platform;
    if (platform.includes('Win')) return 'Windows';
    if (platform.includes('Mac')) return 'macOS';
    if (platform.includes('Linux')) return 'Linux';
    if (platform.includes('iPhone')) return 'iOS';
    if (platform.includes('Android')) return 'Android';
    return 'Unknown';
  }
}

// Utility function for converting ArrayBuffer to Base64
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

export const notificationService = new NotificationService();
