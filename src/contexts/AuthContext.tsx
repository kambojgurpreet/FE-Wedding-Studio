import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../services/authService';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isEditor: boolean;
  login: (phone_number: string, otp_code: string) => Promise<void>;
  logout: () => void;
  sendOtp: (phone_number: string) => Promise<void>;
  resendOtp: (phone_number: string) => Promise<void>;
  switchRole: (newRole: 'user' | 'admin') => Promise<void>;
  updateProfile: (data: { 
    full_name?: string; 
    email?: string; 
    phone_number?: string; 
    preferences?: Record<string, any> 
  }) => Promise<void>;
  uploadProfileImage: (file: File) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing token on app load
    const savedToken = localStorage.getItem('wedding_studio_token');
    const savedUser = localStorage.getItem('wedding_studio_user');
    
    console.log('AuthContext initialization:', { 
      hasToken: !!savedToken, 
      hasUser: !!savedUser,
      tokenLength: savedToken?.length,
      userData: savedUser ? JSON.parse(savedUser) : null
    });
    
    if (savedToken && savedUser) {
      // Set the saved data first, then validate
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setToken(savedToken);
      authService.setToken(savedToken);
      console.log('Set user from localStorage:', userData);
      
      // Check if token is still valid or try to refresh
      const tryAuthRefresh = async () => {
        try {
          // Try to get current user info to validate token
          console.log('Validating token with /auth/me');
          const currentUser = await authService.getCurrentUser();
          console.log('Token validation successful, updating user data:', currentUser);
          setUser(currentUser);
        } catch (error: any) {
          console.log('Current user fetch failed, attempting token refresh:', error.message);
          // Token might be expired, try to refresh
          try {
            console.log('Attempting token refresh');
            const response = await authService.refreshToken();
            console.log('Token refresh successful:', response);
            setUser(response.user);
            setToken(response.access_token);
            localStorage.setItem('wedding_studio_token', response.access_token);
            localStorage.setItem('wedding_studio_user', JSON.stringify(response.user));
            authService.setToken(response.access_token);
          } catch (refreshError: any) {
            console.log('Token refresh failed, keeping saved data for now:', refreshError.message);
            // Don't immediately clear auth - keep the saved user data
            // Only clear if we get a 401 from an actual API call later
            console.log('User will remain logged in with cached data until next API call');
          }
        }
      };
      
      tryAuthRefresh();
    } else {
      console.log('No saved token or user data found');
    }
    
    setIsLoading(false);
  }, []);

  const login = async (phone_number: string, otp_code: string) => {
    try {
      const response = await authService.verifyOtp(phone_number, otp_code);
      
      setUser(response.user);
      setToken(response.access_token);
      
      // Save to localStorage
      localStorage.setItem('wedding_studio_token', response.access_token);
      localStorage.setItem('wedding_studio_user', JSON.stringify(response.user));
      
      authService.setToken(response.access_token);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('wedding_studio_token');
    localStorage.removeItem('wedding_studio_user');
    authService.setToken(null);
  };

  const sendOtp = async (phone_number: string) => {
    await authService.sendOtp(phone_number);
  };

  const resendOtp = async (phone_number: string) => {
    await authService.resendOtp(phone_number);
  };

  const switchRole = async (newRole: 'user' | 'admin') => {
    if (!user) {
      throw new Error('No user logged in');
    }
    
    try {
      // Use the role directly since backend expects lowercase
      const response = await authService.switchUserRole(user.id, newRole);
      
      console.log('Role switch response:', response);
      
      // If response contains new token and user data, update everything
      if (response.data?.access_token && response.data?.user) {
        setUser(response.data.user);
        setToken(response.data.access_token);
        
        // Update localStorage with new token and user data
        localStorage.setItem('wedding_studio_token', response.data.access_token);
        localStorage.setItem('wedding_studio_user', JSON.stringify(response.data.user));
        
        // Update auth service token
        authService.setToken(response.data.access_token);
        
        console.log('Role switched successfully with new token');
      } else {
        console.log('No token in response, using fallback method');
        // Fallback to old method if backend doesn't return new token
        const updatedUser = { ...user, role: newRole };
        setUser(updatedUser);
        localStorage.setItem('wedding_studio_user', JSON.stringify(updatedUser));
      }
      
    } catch (error) {
      console.error('Role switch error:', error);
      throw error;
    }
  };

  const updateProfile = async (data: { 
    full_name?: string; 
    email?: string; 
    phone_number?: string; 
    preferences?: Record<string, any> 
  }) => {
    if (!user) {
      throw new Error('No user logged in');
    }
    
    try {
      // Call the backend API to update profile
      const response = await authService.updateUserProfile(data);
      
      // Update the user object with the new data from response
      if (response.user) {
        const updatedUser = { ...user, ...response.user };
        setUser(updatedUser);
        
        // Update localStorage
        localStorage.setItem('wedding_studio_user', JSON.stringify(updatedUser));
      } else {
        // Fallback if response doesn't contain user object
        const updatedUser = { ...user, ...data };
        setUser(updatedUser);
        localStorage.setItem('wedding_studio_user', JSON.stringify(updatedUser));
      }
      
    } catch (error) {
      throw error;
    }
  };

  const uploadProfileImage = async (file: File) => {
    if (!user) {
      throw new Error('No user logged in');
    }
    
    try {
      // Call the backend API to upload profile image
      const response = await authService.uploadProfileImage(file);
      
      // Update the user object with the new profile image URL
      const updatedUser = { ...user, profile_image_url: response.profile_image_url };
      setUser(updatedUser);
      
      // Update localStorage
      localStorage.setItem('wedding_studio_user', JSON.stringify(updatedUser));
      
    } catch (error) {
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user && !!token,
    isAdmin: user?.role?.toLowerCase() === 'admin',
    isEditor: user?.role?.toLowerCase() === 'editor' || user?.role?.toLowerCase() === 'admin',
    login,
    logout,
    sendOtp,
    resendOtp,
    switchRole,
    updateProfile,
    uploadProfileImage,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext };

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
