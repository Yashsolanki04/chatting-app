import { create } from 'zustand';
import axios from 'axios';
import { io } from 'socket.io-client';

export const useChatStore = create((set, get) => ({
  // State
  chats: [],
  selectedChat: null,
  messages: [],
  loading: false,
  error: null,
  socket: null,
  onlineUsers: [],
  typingUsers: {},
  unreadCounts: {},
  
  // Socket connection
  initializeSocket: () => {
    const socket = io(process.env.REACT_APP_SOCKET_ENDPOINT || '');
    set({ socket });
    
    // Set up socket event listeners
    socket.on('connect', () => {
      console.log('Socket connected');
      
      // Authenticate socket with user ID
      const { user } = require('./authStore').useAuthStore.getState();
      if (user) {
        socket.emit('authenticate', { userId: user._id });
        socket.emit('set_online');
      }
    });
    
    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });
    
    // Handle incoming messages
    socket.on('receive_message', (messageData) => {
      const { selectedChat, messages } = get();
      
      // If the message is for the currently selected chat, add it to messages
      if (selectedChat && selectedChat._id === messageData.chat) {
        set({ messages: [...messages, messageData] });
        
        // Mark message as delivered
        socket.emit('message_delivered', {
          messageId: messageData._id,
          chatId: messageData.chat
        });
      } else {
        // Update unread count for this chat
        set(state => ({
          unreadCounts: {
            ...state.unreadCounts,
            [messageData.chat]: (state.unreadCounts[messageData.chat] || 0) + 1
          }
        }));
      }
      
      // Update chat list to show latest message
      set(state => ({
        chats: state.chats.map(chat => 
          chat._id === messageData.chat 
            ? { ...chat, lastMessage: messageData } 
            : chat
        )
      }));
    });
    
    // Handle typing indicators
    socket.on('typing', ({ userId, chatId, isTyping }) => {
      if (isTyping) {
        set(state => ({
          typingUsers: {
            ...state.typingUsers,
            [chatId]: [...(state.typingUsers[chatId] || []), userId]
          }
        }));
      } else {
        set(state => ({
          typingUsers: {
            ...state.typingUsers,
            [chatId]: (state.typingUsers[chatId] || []).filter(id => id !== userId)
          }
        }));
      }
    });
    
    // Handle online status updates
    socket.on('user_online', (userId) => {
      set(state => ({
        onlineUsers: [...state.onlineUsers, userId]
      }));
    });
    
    socket.on('user_offline', (userId) => {
      set(state => ({
        onlineUsers: state.onlineUsers.filter(id => id !== userId)
      }));
    });
    
    // Handle read receipts
    socket.on('message_read_receipt', ({ messageId, readBy }) => {
      set(state => ({
        messages: state.messages.map(message => 
          message._id === messageId 
            ? { ...message, readBy: [...message.readBy, readBy] } 
            : message
        )
      }));
    });
    
    return () => {
      socket.disconnect();
    };
  },
  
  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },
  
  // Chat actions
  fetchChats: async () => {
    set({ loading: true });
    try {
      const { data } = await axios.get('/api/chats');
      set({ chats: data, loading: false });
      
      // Initialize unread counts
      const unreadCounts = {};
      data.forEach(chat => {
        unreadCounts[chat._id] = chat.unreadCount || 0;
      });
      set({ unreadCounts });
      
      return data;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch chats',
        loading: false
      });
      throw error;
    }
  },
  
  accessChat: async (userId) => {
    set({ loading: true });
    try {
      const { data } = await axios.post('/api/chats', { userId });
      
      // Add to chat list if not already present
      set(state => {
        const chatExists = state.chats.some(c => c._id === data._id);
        return {
          chats: chatExists ? state.chats : [data, ...state.chats],
          selectedChat: data,
          loading: false
        };
      });
      
      // Join chat room via socket
      const { socket } = get();
      if (socket) {
        socket.emit('join_chat', data._id);
      }
      
      return data;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to access chat',
        loading: false
      });
      throw error;
    }
  },
  
  createGroupChat: async (name, users) => {
    set({ loading: true });
    try {
      const { data } = await axios.post('/api/chats/group', { name, users });
      set(state => ({
        chats: [data, ...state.chats],
        loading: false
      }));
      return data;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to create group chat',
        loading: false
      });
      throw error;
    }
  },
  
  selectChat: (chat) => {
    const { socket } = get();
    const prevSelectedChat = get().selectedChat;
    
    // Leave previous chat room if exists
    if (prevSelectedChat && socket) {
      socket.emit('leave_chat', prevSelectedChat._id);
    }
    
    // Join new chat room
    if (chat && socket) {
      socket.emit('join_chat', chat._id);
      
      // Reset unread count for this chat
      set(state => ({
        unreadCounts: {
          ...state.unreadCounts,
          [chat._id]: 0
        }
      }));
    }
    
    set({ selectedChat: chat, messages: [] });
  },
  
  // Message actions
  fetchMessages: async (chatId) => {
    if (!chatId) return;
    
    set({ loading: true, messages: [] });
    try {
      const { data } = await axios.get(`/api/messages/${chatId}`);
      set({ messages: data, loading: false });
      
      // Mark messages as read
      const { socket } = get();
      if (socket) {
        data.forEach(message => {
          if (!message.readBy.includes(get().user?._id)) {
            socket.emit('message_read', {
              messageId: message._id,
              chatId
            });
          }
        });
      }
      
      return data;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to fetch messages',
        loading: false
      });
      throw error;
    }
  },
  
  sendMessage: async (content, chatId, contentType = 'text') => {
    if (!content || !chatId) return;
    
    const { socket } = get();
    
    try {
      const { data } = await axios.post('/api/messages', {
        content,
        chatId,
        contentType
      });
      
      // Update messages state
      set(state => ({
        messages: [...state.messages, data]
      }));
      
      // Update chat list to show latest message
      set(state => ({
        chats: state.chats.map(chat => 
          chat._id === chatId 
            ? { ...chat, lastMessage: data } 
            : chat
        )
      }));
      
      // Send message via socket
      if (socket) {
        socket.emit('send_message', data);
      }
      
      return data;
    } catch (error) {
      set({
        error: error.response?.data?.message || 'Failed to send message'
      });
      throw error;
    }
  },
  
  sendTypingStatus: (chatId, isTyping) => {
    const { socket } = get();
    if (socket) {
      socket.emit('typing', { chatId, isTyping });
    }
  },
  
  // Cleanup
  clearState: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
    }
    set({
      chats: [],
      selectedChat: null,
      messages: [],
      socket: null,
      onlineUsers: [],
      typingUsers: {},
      unreadCounts: {}
    });
  },
  
  clearError: () => set({ error: null })
}));