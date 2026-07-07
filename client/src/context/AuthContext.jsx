import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sync session on initial load
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');

      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          // Refresh user profile details from server
          const profileData = await api.get('/auth/profile');
          if (profileData.success) {
            setUser(profileData.data);
            localStorage.setItem('user', JSON.stringify(profileData.data));
          }
        } catch (error) {
          console.error("Token sync verification failed:", error);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      setLoading(true);
      const res = await api.post('/auth/login', { email, password });
      if (res.success && res.data.token) {
        localStorage.setItem('token', res.data.token);
        // Exclude token from saved user object
        const { token, ...userData } = res.data;
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return { success: true };
      }
      return { success: false, message: 'Invalid response format' };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Login failed',
        errors: error.errors,
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const res = await api.post('/auth/register', userData);
      if (res.success && res.data.token) {
        localStorage.setItem('token', res.data.token);
        const { token, ...data } = res.data;
        setUser(data);
        localStorage.setItem('user', JSON.stringify(data));
        return { success: true };
      }
      return { success: false, message: 'Invalid response format' };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Registration failed',
        errors: error.errors,
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await api.put('/auth/profile', profileData);
      if (res.success) {
        setUser(res.data);
        localStorage.setItem('user', JSON.stringify(res.data));
        return { success: true };
      }
      return { success: false, message: res.message || 'Profile update failed' };
    } catch (error) {
      return { success: false, message: error.message || 'Profile update failed' };
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
