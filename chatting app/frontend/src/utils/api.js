import axios from 'axios';

// Create an axios instance with default config
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;
    
    // Handle token expiration
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Clear local storage and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Force page reload to reset app state
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateProfile: (formData) => api.put('/users/profile', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
};

// Chat API
export const chatAPI = {
  getChats: () => api.get('/chats'),
  createChat: (userId) => api.post('/chats', { userId }),
  getMessages: (chatId) => api.get(`/messages/${chatId}`),
  sendMessage: (chatId, content, contentType = 'text') => 
    api.post('/messages', { chatId, content, contentType }),
  uploadMedia: (formData) => api.post('/media/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  markAsRead: (chatId) => api.put(`/messages/read/${chatId}`)
};

// User API
export const userAPI = {
  searchUsers: (query) => api.get(`/users/search?q=${query}`),
  getUserProfile: (userId) => api.get(`/users/${userId}`)
};

// Notification API
export const notificationAPI = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (notificationId) => api.put(`/notifications/read/${notificationId}`),
  markAllAsRead: () => api.put('/notifications/read-all')
};

// Settings API
export const settingsAPI = {
  getSettings: () => api.get('/settings'),
  updateSettings: (settings) => api.put('/settings', settings)
};

export default api;