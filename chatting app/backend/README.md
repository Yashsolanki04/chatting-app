# Chat Application Backend

This is the backend server for a WhatsApp-like chat application with real-time messaging capabilities.

## Features

- User authentication (register, login, token refresh)
- User profile management
- One-on-one and group chat functionality
- Real-time messaging with Socket.io
- Media file uploads and sharing
- Message status tracking (sent, delivered, read)
- User online/offline status
- Typing indicators
- End-to-end encryption support
- Notifications system
- User settings and preferences

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- Socket.io for real-time communication
- JWT for authentication
- Multer for file uploads
- Bcrypt for password hashing

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh-token` - Refresh access token

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/search` - Search users
- `POST /api/users/contacts` - Add user to contacts
- `DELETE /api/users/contacts/:id` - Remove user from contacts
- `GET /api/users/contacts` - Get user contacts
- `POST /api/users/block/:id` - Block a user
- `POST /api/users/unblock/:id` - Unblock a user
- `GET /api/users/blocked` - Get blocked users
- `PUT /api/users/status` - Update online status

### Chats

- `POST /api/chats` - Access or create one-on-one chat
- `GET /api/chats` - Get all chats for a user
- `POST /api/chats/group` - Create a group chat
- `PUT /api/chats/group/:id` - Rename a group chat
- `PUT /api/chats/group/:id/add` - Add users to group
- `PUT /api/chats/group/:id/remove` - Remove users from group
- `PUT /api/chats/group/:id/leave` - Leave group chat
- `PUT /api/chats/:id/archive` - Archive a chat
- `PUT /api/chats/:id/unarchive` - Unarchive a chat

### Messages

- `POST /api/messages` - Send a new message
- `GET /api/messages/:chatId` - Get all messages in a chat
- `PUT /api/messages/:id/read` - Mark message as read
- `DELETE /api/messages/:id` - Delete a message
- `POST /api/messages/:id/forward` - Forward a message
- `POST /api/messages/:id/reply` - Reply to a message
- `POST /api/messages/:id/reaction` - Add reaction to a message
- `DELETE /api/messages/:id/reaction` - Remove reaction from a message

### Media

- `POST /api/media/upload` - Upload media file
- `GET /api/media/:id` - Get media by ID
- `DELETE /api/media/:id` - Delete media
- `PUT /api/media/:id` - Update media metadata

### Notifications

- `POST /api/notifications` - Create a notification
- `GET /api/notifications` - Get all notifications for user
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all notifications as read
- `DELETE /api/notifications/:id` - Delete a notification
- `DELETE /api/notifications` - Delete all notifications
- `GET /api/notifications/unread-count` - Get unread notification count

### User Settings

- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update user settings
- `PUT /api/settings/notifications` - Update notification settings
- `PUT /api/settings/privacy` - Update privacy settings
- `PUT /api/settings/theme` - Update theme settings
- `PUT /api/settings/language` - Update language setting

## Socket.io Events

### Client to Server

- `authenticate` - Authenticate socket connection
- `join_chat` - Join a chat room
- `leave_chat` - Leave a chat room
- `send_message` - Send a message
- `message_read` - Mark message as read
- `typing` - User typing indicator
- `set_online` - Set user as online
- `set_offline` - Set user as offline
- `update_last_seen` - Update user's last seen timestamp

### Server to Client

- `user_online` - User came online
- `user_offline` - User went offline
- `receive_message` - New message received
- `message_sent` - Message sent confirmation
- `new_message_notification` - Notification for new message
- `message_read_receipt` - Message read receipt
- `typing` - User typing indicator
- `user_last_seen` - User's last seen update

## Setup and Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Create a `.env` file based on `.env.example`
4. Start the server: `npm start` or `npm run dev` for development

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/chat-app
JWT_SECRET=your_jwt_secret_key
CLIENT_URL=http://localhost:3000
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760
```

## License

MIT