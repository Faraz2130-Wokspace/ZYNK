# ZYNK Project Structure

## 📁 Project Organization

This document outlines the organized folder structure of the ZYNK project.

## 🗂️ Root Structure

```
ZYNK/
├── server/          # Backend server code
├── client/          # Frontend React application
├── README.md        # Project documentation
└── .gitignore       # Git ignore rules
```

## 🖥️ Server Structure (`/server`)

```
server/
├── server.js                    # Main server entry point
├── .env                         # Environment variables
├── config/                      # Configuration files
│   └── db.js                    # Database configuration
├── controllers/                 # Request handlers
│   ├── auth.controller.js
│   ├── user.controller.js
│   ├── post.controller.js
│   └── message.controller.js
├── routes/                      # API routes
│   ├── auth.routes.js
│   ├── user.routes.js
│   ├── post.routes.js
│   └── message.routes.js
├── models/                      # Database models
│   ├── User.model.js
│   ├── Post.model.js
│   └── Message.model.js
├── middleware/                  # Express middleware
├── services/                    # Business logic services
└── utils/                       # Utility functions
```

## 💻 Client Structure (`/client/src`)

```
client/src/
├── main.jsx                     # React entry point
├── App.jsx                      # Main App component
├── components/                  # Reusable UI components
│   ├── Navbar.jsx
│   ├── Sidebar.jsx
│   ├── PostCard.jsx
│   ├── CommentSection.jsx
│   ├── ChatList.jsx
│   ├── ChatWindow.jsx
│   ├── NotificationCard.jsx
│   └── Loader.jsx
├── pages/                       # Page components
│   ├── Home.jsx
│   ├── Profile.jsx
│   ├── Explore.jsx
│   ├── Messages.jsx
│   ├── Notifications.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   └── CreatePost.jsx
├── layouts/                     # Layout components
│   ├── AuthLayout.jsx
│   └── MainLayout.jsx
├── contexts/                    # React Context providers
│   ├── AuthContext.jsx
│   └── SocketContext.jsx
├── services/                    # API service functions
│   ├── api.js
│   ├── auth.service.js
│   ├── post.service.js
│   └── message.service.js
├── hooks/                       # Custom React hooks
├── routes/                      # Route configuration
├── utils/                       # Utility functions
└── assets/                      # Static assets (images, etc.)
```

## 📝 Organization Principles

### Server Organization:
- **Controllers**: Handle HTTP requests and responses
- **Routes**: Define API endpoints and route handlers
- **Models**: Database schema and model definitions
- **Config**: Configuration files (database, environment)
- **Middleware**: Express middleware functions
- **Services**: Business logic layer
- **Utils**: Helper functions

### Client Organization:
- **Components**: Reusable UI components
- **Pages**: Full page components (routes)
- **Layouts**: Layout wrappers for pages
- **Contexts**: React Context providers for state management
- **Services**: API communication layer
- **Hooks**: Custom React hooks
- **Utils**: Helper functions
- **Assets**: Static files (images, fonts, etc.)

## ✅ Benefits of This Structure

1. **Separation of Concerns**: Clear separation between frontend and backend
2. **Scalability**: Easy to add new features and modules
3. **Maintainability**: Easy to locate and update files
4. **Team Collaboration**: Clear structure for multiple developers
5. **Best Practices**: Follows industry-standard folder organization
