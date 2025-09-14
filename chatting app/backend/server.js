const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Make io accessible to our router
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const messageRoutes = require('./routes/messages');
const chatRoutes = require('./routes/chats');
const mediaRoutes = require('./routes/media');
const notificationRoutes = require('./routes/notifications');
const settingsRoutes = require('./routes/settings');

// Import error handling middleware
const { errorHandler, notFound } = require('./utils/errorHandler');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/settings', settingsRoutes);

// Serve static files for media uploads (in development)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Socket.io connection handling
const activeUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Handle user authentication
  socket.on('authenticate', ({ userId }) => {
    socket.userId = userId;
    activeUsers.set(userId, socket.id);
    socket.broadcast.emit('user_online', userId);
    console.log(`User ${userId} authenticated`);
  });

  // Handle joining chat rooms
  socket.on('join_chat', (chatId) => {
    socket.join(chatId);
    console.log(`User ${socket.userId} joined chat ${chatId}`);
  });

  // Handle leaving chat rooms
  socket.on('leave_chat', (chatId) => {
    socket.leave(chatId);
    console.log(`User ${socket.userId} left chat ${chatId}`);
  });

  // Handle sending messages
  socket.on('send_message', (messageData) => {
    socket.to(messageData.chat).emit('receive_message', messageData);
  });

  // Handle typing indicators
  socket.on('typing', ({ chatId, isTyping }) => {
    socket.to(chatId).emit('typing', {
      userId: socket.userId,
      chatId,
      isTyping
    });
  });

  // Handle message read receipts
  socket.on('message_read', ({ messageId, chatId }) => {
    socket.to(chatId).emit('message_read_receipt', {
      messageId,
      readBy: socket.userId
    });
  });

  // Handle user status updates
  socket.on('set_online', () => {
    if (socket.userId) {
      activeUsers.set(socket.userId, socket.id);
      socket.broadcast.emit('user_online', socket.userId);
    }
  });

  socket.on('set_offline', () => {
    if (socket.userId) {
      activeUsers.delete(socket.userId);
      socket.broadcast.emit('user_offline', socket.userId);
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    if (socket.userId) {
      activeUsers.delete(socket.userId);
      socket.broadcast.emit('user_offline', socket.userId);
    }
  });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});