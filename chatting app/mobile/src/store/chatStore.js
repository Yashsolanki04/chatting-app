import { create } from 'zustand';
import io from 'socket.io-client';
import axios from 'axios';
import Config from 'react-native-config';
import Toast from 'react-native-toast-message';
import { useAuthStore } from './authStore';

const API_URL = Config.API_URL || 'http://localhost:5000/api';
const SOCKET_URL = Config.SOCKET_URL || 'http://localhost:5000';

const useChatStore = create((set, get) => ({
  socket: null,
  chats: [],
  currentChat: null,
  messages: [],
  onlineUsers: [],
  typingUsers: {},
  isLoading: false,
  error: null,

  // Initialize socket connection
  initializeSocket: () => {
    const { user } = useAuthStore.getState();
    if (!user) return;

    const socket = io(SOCKET_URL, {
      auth: {
        userId: user._id,
        username: user.username,
      },
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      set({ socket });
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socket.on('userOnline', (userId) => {
      set((state) => ({
        onlineUsers: [...new Set([...state.onlineUsers, userId])],
      }));
    });

    socket.on('userOffline', (userId) => {
      set((state) => ({
        onlineUsers: state.onlineUsers.filter(id => id !== userId),
      }));
    });

    socket.on('newMessage', (message) => {
      set((state) => {
        const currentChat = state.currentChat;
        if (currentChat && message.chat === currentChat._id) {
          return {
            messages: [...state.messages, message],
          };
        }
        return state;
      });

      // Show notification if not in current chat
      const currentChat = get().currentChat;
      if (!currentChat || message.chat !== currentChat._id) {
        Toast.show({
          type: 'info',
          text1: message.sender.username,
          text2: message.content,
          position: 'top',
        });
      }
    });

    socket.on('messageRead', ({ messageId, readBy }) => {
      set((state) => ({
        messages: state.messages.map(msg =>
          msg._id === messageId
            ? { ...msg, readBy: [...(msg.readBy || []), readBy] }
            : msg
        ),
      }));
    });

    socket.on('userTyping', ({ userId, chatId, isTyping }) => {
      set((state) => ({
        typingUsers: {
          ...state.typingUsers,
          [chatId]: isTyping
            ? [...new Set([...(state.typingUsers[chatId] || []), userId])]
            : (state.typingUsers[chatId] || []).filter(id => id !== userId),
        },
      }));
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
      Toast.show({
        type: 'error',
        text1: 'Connection Error',
        text2: 'Failed to connect to chat server',
      });
    });

    set({ socket });
  },

  // Disconnect socket
  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, onlineUsers: [], typingUsers: {} });
    }
  },

  // Fetch user chats
  fetchChats: async () => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await axios.get(`${API_URL}/chats`);
      set({ chats: response.data.chats, isLoading: false });
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch chats';
      set({ error: errorMessage, isLoading: false });
      
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage,
      });
    }
  },

  // Fetch messages for a chat
  fetchMessages: async (chatId) => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await axios.get(`${API_URL}/chats/${chatId}/messages`);
      set({ messages: response.data.messages, isLoading: false });
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch messages';
      set({ error: errorMessage, isLoading: false });
      
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage,
      });
    }
  },

  // Send message
  sendMessage: async (chatId, content, type = 'text', mediaUrl = null) => {
    try {
      const { socket } = get();
      const { user } = useAuthStore.getState();
      
      if (!socket || !user) return;

      const messageData = {
        chat: chatId,
        content,
        type,
        mediaUrl,
        sender: user._id,
      };

      // Optimistically add message to UI
      const tempMessage = {
        ...messageData,
        _id: Date.now().toString(),
        sender: user,
        createdAt: new Date().toISOString(),
        status: 'sending',
      };

      set((state) => ({
        messages: [...state.messages, tempMessage],
      }));

      // Send via socket
      socket.emit('sendMessage', messageData);

      // Also send via API for persistence
      const response = await axios.post(`${API_URL}/chats/${chatId}/messages`, {
        content,
        type,
        mediaUrl,
      });

      // Update message with server response
      set((state) => ({
        messages: state.messages.map(msg =>
          msg._id === tempMessage._id ? response.data.message : msg
        ),
      }));

    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to send message';
      
      // Remove failed message from UI
      set((state) => ({
        messages: state.messages.filter(msg => msg._id !== tempMessage._id),
      }));
      
      Toast.show({
        type: 'error',
        text1: 'Send Failed',
        text2: errorMessage,
      });
    }
  },

  // Create new chat
  createChat: async (participants, isGroup = false, name = '') => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await axios.post(`${API_URL}/chats`, {
        participants,
        isGroup,
        name,
      });

      const newChat = response.data.chat;
      
      set((state) => ({
        chats: [newChat, ...state.chats],
        isLoading: false,
      }));

      return { success: true, chat: newChat };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to create chat';
      set({ error: errorMessage, isLoading: false });
      
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage,
      });

      return { success: false, error: errorMessage };
    }
  },

  // Set current chat
  setCurrentChat: (chat) => {
    const { socket } = get();
    
    // Leave previous chat room
    const currentChat = get().currentChat;
    if (currentChat && socket) {
      socket.emit('leaveChat', currentChat._id);
    }

    // Join new chat room
    if (chat && socket) {
      socket.emit('joinChat', chat._id);
    }

    set({ currentChat: chat, messages: [] });
    
    if (chat) {
      get().fetchMessages(chat._id);
    }
  },

  // Send typing indicator
  sendTyping: (chatId, isTyping) => {
    const { socket } = get();
    const { user } = useAuthStore.getState();
    
    if (socket && user) {
      socket.emit('typing', {
        chatId,
        userId: user._id,
        isTyping,
      });
    }
  },

  // Mark message as read
  markMessageAsRead: (messageId) => {
    const { socket } = get();
    const { user } = useAuthStore.getState();
    
    if (socket && user) {
      socket.emit('markAsRead', {
        messageId,
        userId: user._id,
      });
    }
  },

  // Search chats
  searchChats: async (query) => {
    try {
      const response = await axios.get(`${API_URL}/chats/search?q=${query}`);
      return response.data.chats;
    } catch (error) {
      console.error('Search error:', error);
      return [];
    }
  },

  // Upload media
  uploadMedia: async (fileUri, type) => {
    try {
      const formData = new FormData();
      formData.append('media', {
        uri: fileUri,
        type: type.startsWith('image') ? 'image/jpeg' : 'video/mp4',
        name: `media_${Date.now()}.${type.startsWith('image') ? 'jpg' : 'mp4'}`,
      });

      const response = await axios.post(`${API_URL}/media/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return { success: true, url: response.data.url };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Upload failed';
      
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

  // Clear messages
  clearMessages: () => set({ messages: [] }),
}));

export { useChatStore };
