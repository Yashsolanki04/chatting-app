# Chat Application Frontend

## Overview

This is the frontend for a real-time chat application built with React. It provides a modern, responsive user interface for messaging, user management, and settings configuration.

## Features

- **User Authentication**: Secure login and registration system
- **Real-time Messaging**: Instant message delivery using Socket.io
- **User Profiles**: View and edit user profiles with avatar uploads
- **Chat Management**: Create, view, and manage individual and group chats
- **Media Sharing**: Send and receive images and files
- **Notifications**: Real-time notifications for new messages and events
- **User Settings**: Customize notification, privacy, and appearance settings
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Tech Stack

- **React**: Frontend library for building user interfaces
- **React Router**: For navigation and routing
- **Material-UI**: Component library for consistent design
- **Zustand**: State management
- **Socket.io-client**: Real-time communication
- **Axios**: HTTP client for API requests

## Project Structure

```
src/
├── components/         # Reusable UI components
├── pages/              # Page components
├── store/              # State management
├── theme/              # Theme configuration
├── utils/              # Utility functions
├── App.js              # Main application component
└── index.js            # Entry point
```

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- npm or yarn

### Installation

1. Clone the repository
2. Navigate to the frontend directory:
   ```
   cd chatting\ app/frontend
   ```
3. Install dependencies:
   ```
   npm install
   ```
   or
   ```
   yarn install
   ```

### Running the Development Server

```
npm start
```
or
```
yarn start
```

The application will be available at http://localhost:3000

### Building for Production

```
npm run build
```
or
```
yarn build
```

## Configuration

The application uses a proxy to connect to the backend API. This is configured in the `package.json` file:

```json
"proxy": "http://localhost:5000"
```

If your backend is running on a different port or host, update this value accordingly.

## Authentication

The application uses JWT (JSON Web Tokens) for authentication. Tokens are stored in local storage and included in API requests via axios interceptors.

## State Management

State is managed using Zustand, with separate stores for:

- **Auth**: User authentication and profile
- **Chat**: Messages, conversations, and real-time updates

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

This project is licensed under the MIT License.