# WhatsApp-like Chat Application

A full-stack real-time chat application built with React, Node.js, Express, MongoDB, and Socket.io. Features include one-on-one messaging, group chats, file sharing, user authentication, and real-time notifications.

## Features

### Core Features
- ✅ User authentication (register/login/logout)
- ✅ Real-time messaging with Socket.io
- ✅ One-on-one and group chat support
- ✅ File upload and media sharing
- ✅ Message status indicators (sent, delivered, read)
- ✅ User online/offline status
- ✅ Typing indicators
- ✅ Push notifications
- ✅ User settings and preferences
- ✅ Dark/Light theme support
- ✅ Responsive design for mobile and desktop

### Advanced Features
- ✅ Message search functionality
- ✅ User profile management
- ✅ Privacy settings
- ✅ Notification preferences
- ✅ Multi-language support
- ✅ Message reactions and replies
- ✅ Chat archiving
- ✅ User blocking/unblocking

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **Multer** - File upload handling
- **Bcrypt** - Password hashing

### Frontend
- **React** - UI library
- **Material-UI** - Component library
- **Zustand** - State management
- **Socket.io-client** - Real-time client
- **Axios** - HTTP client
- **React Router** - Navigation

## Project Structure

```
chatting-app/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── chatController.js
│   │   ├── mediaController.js
│   │   ├── messageController.js
│   │   ├── notificationController.js
│   │   ├── userController.js
│   │   └── userSettingsController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── Chat.js
│   │   ├── Media.js
│   │   ├── Message.js
│   │   ├── Notification.js
│   │   ├── User.js
│   │   └── UserSettings.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── chats.js
│   │   ├── media.js
│   │   ├── messages.js
│   │   ├── notifications.js
│   │   ├── settings.js
│   │   └── users.js
│   ├── uploads/
│   ├── utils/
│   │   └── errorHandler.js
│   ├── .env.example
│   ├── package.json
│   ├── README.md
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navigation.js
│   │   │   └── ProtectedRoute.js
│   │   ├── pages/
│   │   │   ├── Chat.js
│   │   │   ├── Login.js
│   │   │   ├── NotFound.js
│   │   │   ├── Profile.js
│   │   │   ├── Register.js
│   │   │   └── Settings.js
│   │   ├── store/
│   │   │   ├── authStore.js
│   │   │   └── chatStore.js
│   │   ├── theme/
│   │   │   └── ThemeProvider.js
│   │   ├── App.js
│   │   ├── index.css
│   │   ├── index.js
│   │   └── reportWebVitals.js
│   ├── .env.example
│   ├── package.json
│   └── README.md
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chatting-app/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/chat-app
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_EXPIRE=30d
   CLIENT_URL=http://localhost:3000
   UPLOAD_PATH=./uploads
   MAX_FILE_SIZE=10485760
   SOCKET_CORS_ORIGIN=http://localhost:3000
   ```

4. **Start MongoDB**
   ```bash
   # If using MongoDB locally
   mongod
   
   # Or if using MongoDB service
   sudo systemctl start mongod
   ```

5. **Start the backend server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd ../frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp src/.env.example .env
   ```
   
   Update the `.env` file:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_SOCKET_ENDPOINT=http://localhost:5000
   REACT_APP_NAME=Chat App
   REACT_APP_VERSION=1.0.0
   REACT_APP_MAX_FILE_SIZE=10485760
   REACT_APP_DEFAULT_THEME=light
   ```

4. **Start the frontend development server**
   ```bash
   npm start
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - Logout user

### Chat Endpoints
- `GET /api/chats` - Get user chats
- `POST /api/chats` - Create/access one-on-one chat
- `POST /api/chats/group` - Create group chat
- `PUT /api/chats/group/:id` - Update group chat
- `PUT /api/chats/:id/archive` - Archive chat

### Message Endpoints
- `GET /api/messages/:chatId` - Get chat messages
- `POST /api/messages` - Send message
- `PUT /api/messages/:id/read` - Mark message as read
- `DELETE /api/messages/:id` - Delete message

### User Endpoints
- `GET /api/users` - Get all users
- `GET /api/users/search` - Search users
- `POST /api/users/contacts` - Add contact
- `GET /api/users/contacts` - Get contacts

### Settings Endpoints
- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update user settings
- `PUT /api/settings/notifications` - Update notification settings

## Socket.io Events

### Client to Server
- `authenticate` - Authenticate socket connection
- `join_chat` - Join chat room
- `leave_chat` - Leave chat room
- `send_message` - Send message
- `typing` - Typing indicator
- `message_read` - Mark message as read

### Server to Client
- `receive_message` - New message received
- `user_online` - User came online
- `user_offline` - User went offline
- `typing` - Typing indicator
- `message_read_receipt` - Message read receipt

## Development

### Running in Development Mode

1. **Backend (with auto-reload)**
   ```bash
   cd backend
   npm run dev
   ```

2. **Frontend (with hot reload)**
   ```bash
   cd frontend
   npm start
   ```

### Testing
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Building for Production

1. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Start Backend in Production**
   ```bash
   cd backend
   NODE_ENV=production npm start
   ```

## Deployment

### Environment Variables for Production
Update your production environment with:
- `NODE_ENV=production`
- `MONGO_URI` - Your production MongoDB connection string
- `JWT_SECRET` - Strong secret key
- `CLIENT_URL` - Your frontend domain

### Docker Deployment (Optional)
```dockerfile
# Dockerfile example for backend
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support, please create an issue in the GitHub repository or contact the development team.

---

**Note**: This application is for educational purposes. For production use, implement additional security measures, error handling, and performance optimizations.
