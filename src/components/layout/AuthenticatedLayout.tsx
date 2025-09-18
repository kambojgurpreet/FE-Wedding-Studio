import React, { useState, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import AuthenticatedNavbar from './AuthenticatedNavbar';
import AuthenticatedSidebar from './AuthenticatedSidebar';
import AdminNavbar from './AdminNavbar';
import AdminSidebar from './AdminSidebar';
import ScrollToTop from '../ScrollToTop';

const AuthenticatedLayout: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    // Use different localStorage keys for user and admin sidebars
    const storageKey = user?.role === 'admin' ? 'admin-sidebar-collapsed' : 'sidebar-collapsed';
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : false;
  });

  // Determine if this is an admin user accessing user routes
  const isAdminInUserRoute = user?.role?.toLowerCase() === 'admin';

  // Listen for sidebar state changes
  useEffect(() => {
    const handleStorageChange = () => {
      const storageKey = user?.role === 'admin' ? 'admin-sidebar-collapsed' : 'sidebar-collapsed';
      const saved = localStorage.getItem(storageKey);
      setSidebarCollapsed(saved ? JSON.parse(saved) : false);
    };

    // Listen for localStorage changes
    window.addEventListener('storage', handleStorageChange);
    
    // Also check periodically for changes (in case of same-tab updates)
    const interval = setInterval(handleStorageChange, 100);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [user?.role]);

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

  // Redirect admin users to admin area if they access regular user routes
  // BUT allow access to settings and credits pages for admins
  if (user?.role === 'admin' && window.location.pathname.startsWith('/app/')) {
    const allowedAdminPaths = ['/app/settings', '/app/credits'];
    const currentPath = window.location.pathname;
    
    // Only redirect if not accessing allowed paths
    if (!allowedAdminPaths.some(path => currentPath.startsWith(path))) {
      return <Navigate to="/admin" replace />;
    }
  }

  return (
    <div className="h-screen bg-wedding-ivory overflow-hidden">
      {/* Fixed Top Navbar - Use admin navbar for admin users */}
      {isAdminInUserRoute ? <AdminNavbar /> : <AuthenticatedNavbar />}
      
      {/* Content Area with Sidebar - Add top padding for fixed navbar */}
      <div className="flex h-full pt-[80px]">
        {/* Use admin sidebar for admin users */}
        {isAdminInUserRoute ? <AdminSidebar /> : <AuthenticatedSidebar />}
        <main className={`flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'md:ml-20' : 'md:ml-64'
        }`}>
          <ScrollToTop />
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AuthenticatedLayout;
