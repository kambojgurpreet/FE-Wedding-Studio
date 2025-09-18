import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';

// Layout Components
import PublicLayout from './components/layout/PublicLayout';
import AuthenticatedLayout from './components/layout/AuthenticatedLayout';
import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';

// User Pages
import DashboardPage from './pages/dashboard/DashboardPage';
import CreditDashboardPage from './pages/dashboard/CreditDashboardPage';
import AssetsPage from './pages/AssetsPage';
import VideosPage from './pages/VideosPage';
import PaymentPage from './pages/PaymentPage';
import UserSettingsPage from './pages/settings/UserSettingsPage';
import NotificationsPage from './pages/NotificationsPage';

// New Feature Components (for authenticated users)
import MoodboardBuilder from './components/MoodboardBuilder';
import PushNotificationManager from './components/PushNotificationManager';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import CouponDiscountSystem from './components/CouponDiscountSystem';
import LocalizationSystem from './components/LocalizationSystem';
import AdminNotificationTest from './components/AdminNotificationTest';

// Admin Pages
import AdminDashboardPage from './pages/dashboard/AdminDashboardPage';
// Temporarily comment out admin pages to test basic structure
// import AdminUserManagement from './pages/admin/AdminUserManagement';
// import AdminRequestManagement from './pages/admin/AdminRequestManagement';
// import AdminAssetManagement from './pages/admin/AdminAssetManagement';
// import AdminAnalytics from './pages/admin/AdminAnalytics';
// import AdminCreditManagement from './pages/admin/AdminCreditManagement';
// import AdminNotifications from './pages/admin/AdminNotifications';
// import AdminVerification from './pages/admin/AdminVerification';
// import AdminSettings from './pages/admin/AdminSettings';
// import AdminDatabase from './pages/admin/AdminDatabase';

// Context
import { AuthProvider } from './contexts/AuthContext';

// Styles
import './index.css';

// Placeholder component for admin routes while testing
const AdminPlaceholder: React.FC<{ title: string }> = ({ title }) => (
  <div className="p-6">
    <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
    <p className="text-gray-600 mt-2">This admin page is under development.</p>
  </div>
);

function App() {
  // Simple event delegation for toast clicks
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Look for any toast element in the DOM
      const toastElement = target.closest('[data-hot-toast]') || 
                          target.closest('[role="status"]') ||
                          target.closest('.react-hot-toast') ||
                          target.closest('div[style*="min-width: 250px"]');
      
      if (toastElement) {
        
        // Try multiple dismissal methods
        toast.dismiss(); // Dismiss all toasts
        
        // Also try to get the specific toast ID if available
        const toastId = toastElement.getAttribute('data-hot-toast') || 
                       toastElement.getAttribute('data-toast-id');
        if (toastId) {
          toast.dismiss(toastId);
        }
        
        // Force remove the element as a fallback
        setTimeout(() => {
          if (toastElement.parentNode && toastElement instanceof HTMLElement) {
            toastElement.style.opacity = '0';
            toastElement.style.transform = 'translateX(100%)';
            setTimeout(() => {
              if (toastElement.parentNode) {
                toastElement.parentNode.removeChild(toastElement);
              }
            }, 300);
          }
        }, 50);
        
        e.preventDefault();
        e.stopPropagation();
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<LandingPage />} />
            <Route path="login" element={<LoginPage />} />
          </Route>

          {/* Authenticated User Routes */}
          <Route path="/app" element={
            <ProtectedRoute requiredRole="user">
              <AuthenticatedLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="assets" element={<AssetsPage />} />
            <Route path="videos" element={<VideosPage />} />
            <Route path="moodboard" element={<MoodboardBuilder />} />
            {/* <Route path="notifications" element={<PushNotificationManager />} />
            <Route path="analytics" element={<AnalyticsDashboard />} /> */}
            <Route path="credits" element={<CreditDashboardPage />} />
            <Route path="settings" element={<UserSettingsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="payment" element={<PaymentPage />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminPlaceholder title="User Management" />} />
            <Route path="requests" element={<AdminPlaceholder title="Request Management" />} />
            <Route path="assets" element={<AdminPlaceholder title="Asset Management" />} />
            <Route path="analytics" element={<AdminPlaceholder title="Admin Analytics" />} />
            <Route path="credits" element={<AdminPlaceholder title="Credit Management" />} />
            <Route path="coupons" element={<CouponDiscountSystem />} />
            <Route path="notifications" element={<AdminNotificationTest />} />
            <Route path="verification" element={<AdminPlaceholder title="User Verification" />} />
            <Route path="settings" element={<AdminPlaceholder title="Admin Settings" />} />
            <Route path="database" element={<AdminPlaceholder title="Database Management" />} />
          </Route>

          {/* Legacy route redirects for backward compatibility */}
          <Route path="/features" element={<Navigate to="/" replace />} />
          <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
          <Route path="/credits" element={<Navigate to="/app/credits" replace />} />
          <Route path="/assets" element={<Navigate to="/app/assets" replace />} />
          <Route path="/videos" element={<Navigate to="/app/videos" replace />} />
          <Route path="/payment" element={<Navigate to="/app/payment" replace />} />
          <Route path="/moodboard" element={<Navigate to="/app/moodboard" replace />} />
          <Route path="/notifications" element={<Navigate to="/app/notifications" replace />} />
          <Route path="/analytics" element={<Navigate to="/app/analytics" replace />} />
          <Route path="/coupons" element={<Navigate to="/app/coupons" replace />} />
          <Route path="/video-upload" element={<Navigate to="/app/video-upload" replace />} />
          <Route path="/settings" element={<Navigate to="/app/settings" replace />} />

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Toast notifications */}
        <Toaster 
          position="bottom-right"
          containerStyle={{
            bottom: '20px',
            right: '20px',
          }}
          toastOptions={{
            duration: 4000,
            style: {
              background: 'rgba(255, 255, 255, 1)',
              backdropFilter: 'blur(32px)',
              color: '#374151',
              boxShadow: '0 10px 60px rgba(236, 72, 153, 1)',
              borderRadius: '12px',
              padding: '16px',
              cursor: 'pointer',
              minWidth: '250px',
              border: '1px solid rgba(255, 255, 255, 1)',
            },
            success: {
              iconTheme: {
                primary: '#ec4899',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </Router>
    </AuthProvider>
  );
}

export default App;
