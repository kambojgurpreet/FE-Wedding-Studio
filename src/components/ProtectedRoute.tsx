import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'user' | 'admin' | 'editor';
  fallbackPath?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole = 'user',
  fallbackPath = '/login'
}) => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rose-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={fallbackPath} replace />;
  }

  // Check role requirements
  if (requiredRole === 'admin' && user?.role?.toLowerCase() !== 'admin') {
    return <Navigate to="/app/dashboard" replace />;
  }

  if (requiredRole === 'editor' && !['admin', 'editor'].includes(user?.role?.toLowerCase() || '')) {
    return <Navigate to="/app/dashboard" replace />;
  }

  // For user routes, allow both user and admin roles (admin has all user permissions)
  if (requiredRole === 'user' && !['user', 'admin'].includes(user?.role?.toLowerCase() || '')) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
