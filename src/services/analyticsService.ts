import { apiClient } from './apiUtils';

export interface AnalyticsMetrics {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
  totalProjects: number;
  completedProjects: number;
  totalRevenue: number;
  conversionRate: number;
  averageProjectValue: number;
  userRetentionRate: number;
  customerSatisfaction: number;
}

export interface TimeSeriesData {
  date: string;
  value: number;
  label?: string;
}

export interface UserAnalytics {
  userId: string;
  email: string;
  registrationDate: string;
  lastLoginDate: string;
  totalProjects: number;
  completedProjects: number;
  totalSpent: number;
  averageProjectValue: number;
  preferredServices: string[];
  deviceType: string;
  location: string;
  source: string;
  status: 'active' | 'inactive' | 'churned';
}

export interface ProjectAnalytics {
  projectId: string;
  projectName: string;
  projectType: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  createdDate: string;
  completionDate?: string;
  revenue: number;
  clientSatisfaction?: number;
  photographer: string;
  duration: number; // in days
  deliveryTime: number; // in days
  revisions: number;
  assets: {
    photos: number;
    videos: number;
    moodboards: number;
  };
}

export interface RevenueAnalytics {
  totalRevenue: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  averageOrderValue: number;
  revenueByService: Array<{ service: string; revenue: number; percentage: number }>;
  revenueByMonth: TimeSeriesData[];
  revenueByQuarter: TimeSeriesData[];
  projectedRevenue: number;
}

export interface ServiceAnalytics {
  serviceName: string;
  totalBookings: number;
  revenue: number;
  averagePrice: number;
  satisfactionScore: number;
  completionRate: number;
  popularityTrend: TimeSeriesData[];
  seasonalTrends: Array<{ month: string; bookings: number; revenue: number }>;
}

export interface TrafficAnalytics {
  totalPageViews: number;
  uniqueVisitors: number;
  bounceRate: number;
  averageSessionDuration: number;
  topPages: Array<{ page: string; views: number; uniqueViews: number }>;
  trafficSources: Array<{ source: string; visitors: number; percentage: number }>;
  deviceBreakdown: Array<{ device: string; users: number; percentage: number }>;
  locationBreakdown: Array<{ country: string; users: number; percentage: number }>;
}

export interface ConversionFunnel {
  stage: string;
  users: number;
  conversionRate: number;
  dropoffRate: number;
}

export interface CustomerInsights {
  averageLifetimeValue: number;
  churnRate: number;
  retentionRate: number;
  customerSegments: Array<{
    segment: string;
    users: number;
    averageValue: number;
    characteristics: string[];
  }>;
  satisfactionTrends: TimeSeriesData[];
  feedbackSummary: {
    positive: number;
    neutral: number;
    negative: number;
    commonThemes: string[];
  };
}

export interface AnalyticsFilters {
  dateRange: {
    start: string;
    end: string;
  };
  projectType?: string[];
  userSegment?: string[];
  location?: string[];
  service?: string[];
}

export interface DashboardData {
  metrics: AnalyticsMetrics;
  revenue: RevenueAnalytics;
  traffic: TrafficAnalytics;
  conversionFunnel: ConversionFunnel[];
  topProjects: ProjectAnalytics[];
  topUsers: UserAnalytics[];
  insights: CustomerInsights;
  alerts: Array<{
    type: 'warning' | 'info' | 'success' | 'error';
    message: string;
    timestamp: string;
  }>;
}

class AnalyticsService {
  private baseUrl = '/api/v1/analytics';

  // Dashboard overview
  async getDashboardData(filters?: AnalyticsFilters): Promise<DashboardData> {
    const response = await apiClient.post(`${this.baseUrl}/dashboard`, filters || {});
    return response.data;
  }

  async getMetrics(filters?: AnalyticsFilters): Promise<AnalyticsMetrics> {
    const response = await apiClient.post(`${this.baseUrl}/metrics`, filters || {});
    return response.data;
  }

  // User analytics
  async getUserAnalytics(filters?: AnalyticsFilters): Promise<UserAnalytics[]> {
    const response = await apiClient.post(`${this.baseUrl}/users`, filters || {});
    return response.data;
  }

  async getUserGrowth(period: 'daily' | 'weekly' | 'monthly' = 'monthly'): Promise<TimeSeriesData[]> {
    const response = await apiClient.get(`${this.baseUrl}/users/growth?period=${period}`);
    return response.data;
  }

  async getUserRetention(): Promise<{
    cohorts: Array<{
      cohort: string;
      totalUsers: number;
      retentionRates: number[];
    }>;
    averageRetention: number[];
  }> {
    const response = await apiClient.get(`${this.baseUrl}/users/retention`);
    return response.data;
  }

  async getUserSegmentation(): Promise<Array<{
    segment: string;
    users: number;
    revenue: number;
    characteristics: string[];
  }>> {
    const response = await apiClient.get(`${this.baseUrl}/users/segmentation`);
    return response.data;
  }

  // Project analytics
  async getProjectAnalytics(filters?: AnalyticsFilters): Promise<ProjectAnalytics[]> {
    const response = await apiClient.post(`${this.baseUrl}/projects`, filters || {});
    return response.data;
  }

  async getProjectPerformance(): Promise<{
    averageCompletionTime: number;
    onTimeDeliveryRate: number;
    clientSatisfactionScore: number;
    revisionRate: number;
    performanceTrends: TimeSeriesData[];
  }> {
    const response = await apiClient.get(`${this.baseUrl}/projects/performance`);
    return response.data;
  }

  async getProjectTrends(period: 'daily' | 'weekly' | 'monthly' = 'monthly'): Promise<TimeSeriesData[]> {
    const response = await apiClient.get(`${this.baseUrl}/projects/trends?period=${period}`);
    return response.data;
  }

  // Revenue analytics
  async getRevenueAnalytics(filters?: AnalyticsFilters): Promise<RevenueAnalytics> {
    const response = await apiClient.post(`${this.baseUrl}/revenue`, filters || {});
    return response.data;
  }

  async getRevenueForecasting(months: number = 6): Promise<{
    historical: TimeSeriesData[];
    predicted: TimeSeriesData[];
    confidence: number;
    factors: string[];
  }> {
    const response = await apiClient.get(`${this.baseUrl}/revenue/forecast?months=${months}`);
    return response.data;
  }

  async getRevenueByService(filters?: AnalyticsFilters): Promise<ServiceAnalytics[]> {
    const response = await apiClient.post(`${this.baseUrl}/revenue/services`, filters || {});
    return response.data;
  }

  // Traffic analytics
  async getTrafficAnalytics(filters?: AnalyticsFilters): Promise<TrafficAnalytics> {
    const response = await apiClient.post(`${this.baseUrl}/traffic`, filters || {});
    return response.data;
  }

  async getPageAnalytics(page?: string): Promise<{
    pageViews: TimeSeriesData[];
    uniqueViews: TimeSeriesData[];
    bounceRate: number;
    averageTimeOnPage: number;
    exitRate: number;
    conversionRate: number;
  }> {
    const url = page ? `${this.baseUrl}/traffic/pages?page=${encodeURIComponent(page)}` : `${this.baseUrl}/traffic/pages`;
    const response = await apiClient.get(url);
    return response.data;
  }

  async getTrafficSources(): Promise<Array<{
    source: string;
    medium: string;
    users: number;
    sessions: number;
    bounceRate: number;
    conversionRate: number;
  }>> {
    const response = await apiClient.get(`${this.baseUrl}/traffic/sources`);
    return response.data;
  }

  // Conversion analytics
  async getConversionFunnel(funnelType: 'booking' | 'signup' | 'purchase' = 'booking'): Promise<ConversionFunnel[]> {
    const response = await apiClient.get(`${this.baseUrl}/conversion/funnel?type=${funnelType}`);
    return response.data;
  }

  async getConversionTrends(period: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<TimeSeriesData[]> {
    const response = await apiClient.get(`${this.baseUrl}/conversion/trends?period=${period}`);
    return response.data;
  }

  async getABTestResults(): Promise<Array<{
    testName: string;
    status: 'running' | 'completed' | 'paused';
    variants: Array<{
      name: string;
      users: number;
      conversions: number;
      conversionRate: number;
      confidence: number;
    }>;
    winner?: string;
  }>> {
    const response = await apiClient.get(`${this.baseUrl}/conversion/ab-tests`);
    return response.data;
  }

  // Customer insights
  async getCustomerInsights(filters?: AnalyticsFilters): Promise<CustomerInsights> {
    const response = await apiClient.post(`${this.baseUrl}/customers/insights`, filters || {});
    return response.data;
  }

  async getCustomerLifetimeValue(): Promise<{
    segments: Array<{
      segment: string;
      averageLTV: number;
      medianLTV: number;
      totalCustomers: number;
    }>;
    trends: TimeSeriesData[];
    predictions: TimeSeriesData[];
  }> {
    const response = await apiClient.get(`${this.baseUrl}/customers/ltv`);
    return response.data;
  }

  async getChurnAnalysis(): Promise<{
    churnRate: number;
    churnReasons: Array<{ reason: string; percentage: number }>;
    riskSegments: Array<{
      segment: string;
      users: number;
      riskScore: number;
      characteristics: string[];
    }>;
    retentionStrategies: string[];
  }> {
    const response = await apiClient.get(`${this.baseUrl}/customers/churn`);
    return response.data;
  }

  // Reporting
  async generateReport(reportType: string, filters?: AnalyticsFilters, format: 'pdf' | 'excel' | 'csv' = 'pdf'): Promise<Blob> {
    const response = await apiClient.post(`${this.baseUrl}/reports/${reportType}`, 
      { filters, format }, 
      { responseType: 'blob' }
    );
    return response.data;
  }

  async scheduleReport(reportConfig: {
    type: string;
    frequency: 'daily' | 'weekly' | 'monthly';
    recipients: string[];
    filters?: AnalyticsFilters;
    format: 'pdf' | 'excel' | 'csv';
  }): Promise<{ reportId: string }> {
    const response = await apiClient.post(`${this.baseUrl}/reports/schedule`, reportConfig);
    return response.data;
  }

  async getScheduledReports(): Promise<Array<{
    id: string;
    type: string;
    frequency: string;
    nextRun: string;
    status: 'active' | 'paused' | 'error';
  }>> {
    const response = await apiClient.get(`${this.baseUrl}/reports/scheduled`);
    return response.data;
  }

  // Real-time data
  async getRealTimeMetrics(): Promise<{
    activeUsers: number;
    pageViews: number;
    currentRevenue: number;
    activeBookings: number;
    systemHealth: {
      status: 'healthy' | 'warning' | 'critical';
      uptime: number;
      responseTime: number;
    };
  }> {
    const response = await apiClient.get(`${this.baseUrl}/realtime`);
    return response.data;
  }

  // Custom analytics
  async createCustomMetric(metric: {
    name: string;
    description: string;
    query: string;
    visualization: 'line' | 'bar' | 'pie' | 'number';
  }): Promise<{ metricId: string }> {
    const response = await apiClient.post(`${this.baseUrl}/custom/metrics`, metric);
    return response.data;
  }

  async getCustomMetrics(): Promise<Array<{
    id: string;
    name: string;
    description: string;
    lastUpdated: string;
    value: number;
  }>> {
    const response = await apiClient.get(`${this.baseUrl}/custom/metrics`);
    return response.data;
  }

  async executeCustomQuery(query: string): Promise<{
    data: any[];
    columns: string[];
    executionTime: number;
  }> {
    const response = await apiClient.post(`${this.baseUrl}/custom/query`, { query });
    return response.data;
  }
}

export const analyticsService = new AnalyticsService();
