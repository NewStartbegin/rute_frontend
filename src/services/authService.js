import api from './api';

export const authService = {
  register: (name, email, password, phone = null) =>
    api.post('/auth/register', { name, email, password, phone }),

  login: (email, password) =>
    api.post('/auth/login', { email, password }),

  getCurrentUser: () =>
    api.get('/auth/me'),

  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },

  getToken: () => localStorage.getItem('authToken'),

  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => !!localStorage.getItem('authToken'),

  isAdmin: () => {
    const user = authService.getUser();
    return user && user.role === 'admin';
  }
};
