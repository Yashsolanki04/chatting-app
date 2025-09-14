import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Config from 'react-native-config';
import Toast from 'react-native-toast-message';

const API_URL = Config.API_URL || 'http://localhost:5000/api';

const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  error: null,

  // Check authentication state on app start
  checkAuthState: async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userData = await AsyncStorage.getItem('user');
      
      if (token && userData) {
        const user = JSON.parse(userData);
        
        // Set axios default header
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        set({ user, token, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Auth check error:', error);
      set({ isLoading: false });
    }
  },

  // Login function
  login: async (email, password) => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });

      const { token, user } = response.data;

      // Store in AsyncStorage
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));

      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      set({ user, token, isLoading: false, error: null });

      Toast.show({
        type: 'success',
        text1: 'Welcome back!',
        text2: `Hello ${user.username}`,
      });

      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed';
      set({ error: errorMessage, isLoading: false });
      
      Toast.show({
        type: 'error',
        text1: 'Login Failed',
        text2: errorMessage,
      });

      return { success: false, error: errorMessage };
    }
  },

  // Register function
  register: async (username, email, password) => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await axios.post(`${API_URL}/auth/register`, {
        username,
        email,
        password,
      });

      const { token, user } = response.data;

      // Store in AsyncStorage
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));

      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      set({ user, token, isLoading: false, error: null });

      Toast.show({
        type: 'success',
        text1: 'Account Created!',
        text2: `Welcome ${user.username}`,
      });

      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed';
      set({ error: errorMessage, isLoading: false });
      
      Toast.show({
        type: 'error',
        text1: 'Registration Failed',
        text2: errorMessage,
      });

      return { success: false, error: errorMessage };
    }
  },

  // Logout function
  logout: async () => {
    try {
      // Remove from AsyncStorage
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');

      // Remove axios default header
      delete axios.defaults.headers.common['Authorization'];

      set({ user: null, token: null, error: null });

      Toast.show({
        type: 'info',
        text1: 'Logged Out',
        text2: 'See you later!',
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  // Update user profile
  updateProfile: async (profileData) => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await axios.put(`${API_URL}/auth/profile`, profileData);
      const updatedUser = response.data.user;

      // Update AsyncStorage
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));

      set({ user: updatedUser, isLoading: false });

      Toast.show({
        type: 'success',
        text1: 'Profile Updated',
        text2: 'Your profile has been updated successfully',
      });

      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Profile update failed';
      set({ error: errorMessage, isLoading: false });
      
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: errorMessage,
      });

      return { success: false, error: errorMessage };
    }
  },

  // Upload profile picture
  uploadProfilePicture: async (imageUri) => {
    try {
      set({ isLoading: true, error: null });

      const formData = new FormData();
      formData.append('profilePicture', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'profile.jpg',
      });

      const response = await axios.post(`${API_URL}/auth/upload-profile`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const updatedUser = response.data.user;

      // Update AsyncStorage
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));

      set({ user: updatedUser, isLoading: false });

      Toast.show({
        type: 'success',
        text1: 'Profile Picture Updated',
        text2: 'Your profile picture has been updated',
      });

      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Upload failed';
      set({ error: errorMessage, isLoading: false });
      
      Toast.show({
        type: 'error',
        text1: 'Upload Failed',
        text2: errorMessage,
      });

      return { success: false, error: errorMessage };
    }
  },

  // Clear error
  clearError: () => set({ error: null }),
}));

export { useAuthStore };
