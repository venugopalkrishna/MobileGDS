import React, { createContext, useContext, useState } from 'react';
import { authService } from '../api/authService';
import { toast } from '@/components/ui/sonner';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(authService.getCurrentUser());
  const [isAuthenticated, setIsAuthenticated] = useState(authService.isAuthenticated());
  const [isMockMode] = useState(true);
  const [loading] = useState(false);
  const [apiHealth] = useState({ online: false, checking: false, mode: 'local' });

  localStorage.setItem('dataSource', 'mock');

  const login = async (username, password, secondPassword) => {
    try {
      const result = await authService.login(username, password, secondPassword);
      setUser(result.user);
      setIsAuthenticated(true);
      toast.success(`Welcome back, ${result.user.username}! (${result.user.role})`);
      return result;
    } catch (err) {
      toast.error(err.message || 'Login failed');
      throw err;
    }
  };

  const register = async (username, password, secondPassword, role) => {
    try {
      const result = await authService.register(username, password, secondPassword, role);
      toast.success('Registration successful! Please login.');
      return result;
    } catch (err) {
      toast.error(err.message || 'Registration failed');
      throw err;
    }
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    toast.info('You have logged out');
  };

  const toggleDataSource = () => {
    toast.info('Running in standalone Local Storage mode (no backend API).');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isMockMode,
        apiHealth,
        loading,
        login,
        register,
        logout,
        toggleDataSource,
      }}
    >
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
