import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../api/authService';
import { message } from 'antd';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(authService.getCurrentUser());
  const [isAuthenticated, setIsAuthenticated] = useState(authService.isAuthenticated());
  const [isMockMode, setIsMockMode] = useState(localStorage.getItem('dataSource') === 'mock');
  const [loading, setLoading] = useState(true);
  const [apiHealth, setApiHealth] = useState({ online: false, checking: true });

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const health = await authService.checkHealth();
        setApiHealth({ ...health, checking: false });
        if (health.online) {
          setIsMockMode(false);
          localStorage.setItem('dataSource', 'api');
        } else {
          setIsMockMode(true);
          localStorage.setItem('dataSource', 'mock');
        }
      } catch {
        setApiHealth({ online: false, checking: false });
        setIsMockMode(true);
      } finally {
        setLoading(false);
      }
    };
    checkStatus();
  }, []);

  const login = async (username, password, secondPassword) => {
    try {
      const result = await authService.login(username, password, secondPassword);
      setUser(result.user);
      setIsAuthenticated(true);
      setIsMockMode(result.isMock);
      message.success(`Welcome back, ${result.user.username}! (${result.user.role})`);
      return result;
    } catch (err) {
      message.error(err.message || 'Login failed');
      throw err;
    }
  };

  const register = async (username, password, secondPassword, role) => {
    try {
      const result = await authService.register(username, password, secondPassword, role);
      message.success('Registration successful! Please login.');
      return result;
    } catch (err) {
      message.error(err.message || 'Registration failed');
      throw err;
    }
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    message.info('You have logged out');
  };

  const toggleDataSource = () => {
    const newMode = !isMockMode;
    setIsMockMode(newMode);
    localStorage.setItem('dataSource', newMode ? 'mock' : 'api');
    message.info(newMode ? 'Switched to Offline/Mock Data Mode' : 'Switched to Live .NET 9 API Mode');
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
