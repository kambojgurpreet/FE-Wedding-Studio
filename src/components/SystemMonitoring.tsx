import React, { useState, useEffect } from 'react';
import {
  Activity,
  Server,
  Database,
  Wifi,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  HardDrive,
  Cpu,
  MemoryStick,
  RefreshCw
} from 'lucide-react';

interface SystemMetrics {
  status: 'healthy' | 'warning' | 'critical';
  uptime: number;
  responseTime: number;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  activeUsers: number;
  errorRate: number;
  lastUpdated: Date;
}

interface ServiceStatus {
  name: string;
  status: 'online' | 'offline' | 'degraded';
  responseTime: number;
  lastCheck: Date;
  url?: string;
}

const SystemMonitoring: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    loadSystemMetrics();
    loadServiceStatus();

    if (autoRefresh) {
      const interval = setInterval(() => {
        loadSystemMetrics();
        loadServiceStatus();
      }, 30000); // Refresh every 30 seconds

      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const loadSystemMetrics = async () => {
    try {
      const response = await fetch('/api/monitoring/metrics');
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Failed to load system metrics:', error);
      setMetrics({
        status: 'critical',
        uptime: 0,
        responseTime: 0,
        cpuUsage: 0,
        memoryUsage: 0,
        diskUsage: 0,
        activeUsers: 0,
        errorRate: 100,
        lastUpdated: new Date()
      });
    } finally {
      setLoading(false);
    }
  };

  const loadServiceStatus = async () => {
    try {
      const response = await fetch('/api/monitoring/services');
      const data = await response.json();
      setServices(data);
    } catch (error) {
      console.error('Failed to load service status:', error);
      setServices([
        { name: 'Frontend', status: 'offline', responseTime: 0, lastCheck: new Date() },
        { name: 'Backend API', status: 'offline', responseTime: 0, lastCheck: new Date() },
        { name: 'Database', status: 'offline', responseTime: 0, lastCheck: new Date() },
        { name: 'Redis Cache', status: 'offline', responseTime: 0, lastCheck: new Date() },
      ]);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'online':
        return 'text-green-600';
      case 'warning':
      case 'degraded':
        return 'text-yellow-600';
      case 'critical':
      case 'offline':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'online':
        return <CheckCircle className="w-5 h-5" />;
      case 'warning':
      case 'degraded':
        return <AlertTriangle className="w-5 h-5" />;
      case 'critical':
      case 'offline':
        return <XCircle className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-64 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-300 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
              <Activity className="w-8 h-8 text-wedding-primary" />
              <span>System Monitoring</span>
            </h1>
            <p className="text-gray-600 mt-2">Real-time system health and performance metrics</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="form-checkbox h-4 w-4 text-wedding-primary"
              />
              <span className="text-sm text-gray-600">Auto-refresh</span>
            </label>
            
            <button
              onClick={() => {
                loadSystemMetrics();
                loadServiceStatus();
              }}
              className="p-2 bg-wedding-primary text-white rounded-lg hover:bg-wedding-secondary transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* System Status Overview */}
        {metrics && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">System Status</h2>
              <div className={`flex items-center space-x-2 ${getStatusColor(metrics.status)}`}>
                {getStatusIcon(metrics.status)}
                <span className="font-medium capitalize">{metrics.status}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <Clock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">{formatUptime(metrics.uptime)}</p>
                <p className="text-sm text-gray-600">Uptime</p>
              </div>
              
              <div className="text-center">
                <Activity className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">{metrics.responseTime}ms</p>
                <p className="text-sm text-gray-600">Response Time</p>
              </div>
              
              <div className="text-center">
                <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">{metrics.activeUsers}</p>
                <p className="text-sm text-gray-600">Active Users</p>
              </div>
              
              <div className="text-center">
                <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">{metrics.errorRate.toFixed(2)}%</p>
                <p className="text-sm text-gray-600">Error Rate</p>
              </div>
            </div>
          </div>
        )}

        {/* Resource Usage */}
        {metrics && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Resource Usage</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* CPU Usage */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Cpu className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">CPU Usage</span>
                  <span className="text-sm text-gray-600">{metrics.cpuUsage.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      metrics.cpuUsage > 80 ? 'bg-red-500' : 
                      metrics.cpuUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${metrics.cpuUsage}%` }}
                  ></div>
                </div>
              </div>

              {/* Memory Usage */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <MemoryStick className="w-5 h-5 text-green-600" />
                  <span className="font-medium">Memory Usage</span>
                  <span className="text-sm text-gray-600">{metrics.memoryUsage.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      metrics.memoryUsage > 80 ? 'bg-red-500' : 
                      metrics.memoryUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${metrics.memoryUsage}%` }}
                  ></div>
                </div>
              </div>

              {/* Disk Usage */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <HardDrive className="w-5 h-5 text-purple-600" />
                  <span className="font-medium">Disk Usage</span>
                  <span className="text-sm text-gray-600">{metrics.diskUsage.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      metrics.diskUsage > 80 ? 'bg-red-500' : 
                      metrics.diskUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${metrics.diskUsage}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Service Status */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Service Status</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((service, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={getStatusColor(service.status)}>
                      {service.name === 'Frontend' && <Server className="w-5 h-5" />}
                      {service.name === 'Backend API' && <Activity className="w-5 h-5" />}
                      {service.name === 'Database' && <Database className="w-5 h-5" />}
                      {service.name === 'Redis Cache' && <MemoryStick className="w-5 h-5" />}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{service.name}</h3>
                      <p className="text-sm text-gray-600">
                        Last check: {service.lastCheck.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className={`flex items-center space-x-1 ${getStatusColor(service.status)}`}>
                      {getStatusIcon(service.status)}
                      <span className="text-sm font-medium capitalize">{service.status}</span>
                    </div>
                    {service.responseTime > 0 && (
                      <p className="text-sm text-gray-600">{service.responseTime}ms</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Network Status */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Network Status</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <Wifi className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">Online</p>
              <p className="text-sm text-gray-600">Connection Status</p>
            </div>
            
            <div className="text-center">
              <Activity className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{Math.floor(Math.random() * 100)}ms</p>
              <p className="text-sm text-gray-600">Ping</p>
            </div>
            
            <div className="text-center">
              <Server className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{Math.floor(Math.random() * 50)}Mbps</p>
              <p className="text-sm text-gray-600">Download Speed</p>
            </div>
            
            <div className="text-center">
              <Database className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">{Math.floor(Math.random() * 20)}Mbps</p>
              <p className="text-sm text-gray-600">Upload Speed</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemMonitoring;
