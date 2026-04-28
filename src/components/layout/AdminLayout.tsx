import React, { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import AdminNavbar from './AdminNavbar';
import AdminSidebar from './AdminSidebar';
import ScrollToTop from '../ScrollToTop';

const AdminLayout: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem('admin-sidebar-collapsed');
    return saved ? JSON.parse(saved) : false;
  });

  // Listen for sidebar state changes
  useEffect(() => {
    const handleToggle = (e: CustomEvent) => setSidebarCollapsed(e.detail);
    const handleStorage = () => {
      const saved = localStorage.getItem('admin-sidebar-collapsed');
      setSidebarCollapsed(saved ? JSON.parse(saved) : false);
    };
    window.addEventListener('admin-sidebar-toggle', handleToggle as EventListener);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('admin-sidebar-toggle', handleToggle as EventListener);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-wedding-ivory">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Only allow admin users
  if (user?.role?.toLowerCase() !== 'admin') {
    return <Navigate to="/app/dashboard" replace />;
  }

  return (
    <div className="h-screen bg-wedding-ivory overflow-hidden">
      {/* Fixed Top Navbar */}
      <AdminNavbar />
      
      {/* Content Area with Sidebar - Add top padding for fixed navbar */}
      <div className="flex h-full pt-[80px]">
        <AdminSidebar />
        <main className={`flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'md:ml-14' : 'md:ml-64'
        }`}>
          <ScrollToTop />
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
