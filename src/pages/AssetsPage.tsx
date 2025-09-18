import React from 'react';
import EnhancedAssetManager from '../components/EnhancedAssetManager';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

const AssetsPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <EnhancedAssetManager userId={user?.id} />
  );
};

export default AssetsPage;
