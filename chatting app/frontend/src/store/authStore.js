import { create } from 'zustand';
import axios from 'axios';

export const useAuthStore = create((set, get) => ({
  // State
  user: null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,
  error: null,
  darkMode: localStorage.getItem('darkMode') === 'true' || false,
  
  // Actions
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await axios.post('/api/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        loading: false
      });
      return data;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Login failed',
        loading: false
      });
      throw error;
    }
  },
  
  register: async (userData) => {
    set({ loading: true, error: null });
    try {
      const { data } = await axios.post('/api/auth/register', userData);
      localStorage.setItem('token', data.token);
      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        loading: false
      });
      return data;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Registration failed',
        loading: false
      });
      throw error;
    }
  },
  
  logout: async () => {
    set({ loading: true });
    try {
      await axios.post('/api/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false
      });
    }
  },
  
  loadUser: async () => {
    const token = get().token;
    if (!token) return;
    
    set({ loading: true });
    try {
      // Set default auth header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      const { data } = await axios.get('/api/auth/profile');
      set({
        user: data,
        isAuthenticated: true,
        loading: false
      });
    } catch (error) {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: error.response?.data?.message || 'Authentication failed'
      });
    }
  },
  
  updateProfile: async (userData) => {
    set({ loading: true, error: null });
    try {
      const { data } = await axios.put('/api/auth/profile', userData);
      set({
        user: data,
        loading: false
      });
      return data;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Profile update failed',
        loading: false
      });
      throw error;
    }
  },
  
  toggleDarkMode: () => {
    const newDarkMode = !get().darkMode;
    localStorage.setItem('darkMode', String(newDarkMode));
    set({ darkMode: newDarkMode });
  },
  
  clearError: () => set({ error: null })
}));

// Set up axios interceptor for authentication
axios.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// Handle token expiration
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401 && useAuthStore.getState().isAuthenticated) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);