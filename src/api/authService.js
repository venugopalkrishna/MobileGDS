import axiosClient from './axiosClient';

export const authService = {
  // Login with username, password, and optional second password
  async login(username, password, secondPassword = null) {
    try {
      const response = await axiosClient.post('/api/auth/login', {
        username,
        password,
        secondPassword: secondPassword || null,
      });

      const { accessToken, refreshToken, user } = response.data;
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('authUser', JSON.stringify(user));
      localStorage.setItem('dataSource', 'api');

      return { success: true, user, isMock: false };
    } catch (err) {
      if (!err.response || err.code === 'ERR_NETWORK') {
        console.warn('Backend API unreachable. Falling back to simulated login credentials.');
        
        // Mock user fallback
        if (
          (username === 'admin' && password === 'admin123' && (!secondPassword || secondPassword === '1234')) ||
          (username === 'manager' && password === 'manager123') ||
          (username === 'cashier' && password === 'cashier123')
        ) {
          const mockUser = {
            userId: 1,
            username: username,
            role: username === 'cashier' ? 'Cashier' : username === 'manager' ? 'Manager' : 'Admin',
          };
          const mockToken = 'mock-jwt-token-' + Date.now();
          localStorage.setItem('accessToken', mockToken);
          localStorage.setItem('refreshToken', 'mock-refresh-token-' + Date.now());
          localStorage.setItem('authUser', JSON.stringify(mockUser));
          localStorage.setItem('dataSource', 'mock');

          return { success: true, user: mockUser, isMock: true };
        } else {
          throw new Error('Invalid credentials. (Hint: Use admin / admin123 with 2nd password: 1234)');
        }
      }

      const message = err.response?.data?.error || err.response?.data?.message || 'Login failed';
      throw new Error(message);
    }
  },

  // Register
  async register(username, password, secondPassword = null, role = 'User') {
    try {
      const response = await axiosClient.post('/api/auth/register', {
        username,
        password,
        secondPassword: secondPassword || null,
        role,
      });
      return response.data;
    } catch (err) {
      if (!err.response || err.code === 'ERR_NETWORK') {
        return {
          userId: 999,
          username,
          message: 'User registered in demo simulation mode.',
        };
      }
      throw new Error(err.response?.data?.error || 'Registration failed');
    }
  },

  // Logout / Revoke
  async logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken && !refreshToken.startsWith('mock-')) {
      try {
        await axiosClient.post('/api/auth/revoke', { refreshToken });
      } catch (e) {
        console.warn('Could not revoke token on backend:', e);
      }
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('authUser');
  },

  // Health check
  async checkHealth() {
    try {
      const res = await axiosClient.get('/health', { timeout: 3000 });
      return { online: true, ...res.data };
    } catch (e) {
      return { online: false, error: e.message };
    }
  },

  getCurrentUser() {
    try {
      const userStr = localStorage.getItem('authUser');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  isAuthenticated() {
    return !!localStorage.getItem('accessToken');
  },
};
