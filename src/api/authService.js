const LOCAL_USERS_KEY = 'nexmobile_local_users';

const DEFAULT_USERS = [
  {
    userId: 1,
    username: 'admin',
    password: 'admin123',
    secondPassword: '1234',
    role: 'Admin',
  },
  {
    userId: 2,
    username: 'manager',
    password: 'manager123',
    secondPassword: null,
    role: 'Manager',
  },
  {
    userId: 3,
    username: 'cashier',
    password: 'cashier123',
    secondPassword: null,
    role: 'Cashier',
  },
];

function getLocalUsers() {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    const customUsers = raw ? JSON.parse(raw) : [];
    return [...DEFAULT_USERS, ...customUsers];
  } catch {
    return DEFAULT_USERS;
  }
}

export const authService = {
  // Local login (no backend API required)
  async login(username, password, secondPassword = null) {
    const normalizedUser = (username || '').trim();
    const users = getLocalUsers();

    const matched = users.find(
      (u) =>
        u.username.toLowerCase() === normalizedUser.toLowerCase() &&
        u.password === password &&
        (!u.secondPassword || !secondPassword || u.secondPassword === secondPassword)
    );

    if (!matched) {
      throw new Error('Invalid credentials. (Hint: Use admin / admin123 with 2nd PIN: 1234)');
    }

    const sessionUser = {
      userId: matched.userId,
      username: matched.username,
      role: matched.role,
    };

    localStorage.setItem('accessToken', 'local-token-' + Date.now());
    localStorage.setItem('refreshToken', 'local-refresh-' + Date.now());
    localStorage.setItem('authUser', JSON.stringify(sessionUser));
    localStorage.setItem('dataSource', 'mock');

    return { success: true, user: sessionUser, isMock: true };
  },

  // Local user registration persisted in localStorage
  async register(username, password, secondPassword = null, role = 'User') {
    const normalizedUser = (username || '').trim();
    if (!normalizedUser || !password) {
      throw new Error('Username and password are required');
    }

    const users = getLocalUsers();
    if (users.some((u) => u.username.toLowerCase() === normalizedUser.toLowerCase())) {
      throw new Error('Username already exists');
    }

    const newUser = {
      userId: Date.now(),
      username: normalizedUser,
      password,
      secondPassword: secondPassword || null,
      role: role || 'User',
    };

    try {
      const raw = localStorage.getItem(LOCAL_USERS_KEY);
      const customUsers = raw ? JSON.parse(raw) : [];
      customUsers.push(newUser);
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(customUsers));
    } catch (e) {
      console.error('Failed to persist local user:', e);
    }

    return {
      userId: newUser.userId,
      username: newUser.username,
      role: newUser.role,
      message: 'User registered locally.',
    };
  },

  // Local logout
  async logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('authUser');
  },

  // Standalone local status (no network call)
  async checkHealth() {
    return { online: false, mode: 'local' };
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
