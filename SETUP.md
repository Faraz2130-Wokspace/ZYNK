# ZYNK Setup Instructions

## Prerequisites

You need to install Node.js and MongoDB before running the application.

### 1. Install Node.js

**macOS:**
- Download from: https://nodejs.org/
- Or use Homebrew: `brew install node`

**Verify installation:**
```bash
node --version
npm --version
```

### 2. Install MongoDB

**macOS:**
- Download from: https://www.mongodb.com/try/download/community
- Or use Homebrew: `brew tap mongodb/brew && brew install mongodb-community`

**Start MongoDB:**
```bash
brew services start mongodb-community
# OR
mongod --config /usr/local/etc/mongod.conf
```

### 3. Install Dependencies

**Backend:**
```bash
cd server
npm install
```

**Frontend:**
```bash
cd client
npm install
```

### 4. Environment Setup

The server/.env file is already configured with default values:
- MONGO_URI=mongodb://127.0.0.1:27017
- MONGO_DB_NAME=zynk
- JWT_SECRET=supersecret_jwt_zynk_key
- PORT=5000
- CLIENT_ORIGIN=http://localhost:5173

### 5. Run the Application

**Terminal 1 - Start Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Start Frontend:**
```bash
cd client
npm run dev
```

### 6. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## Quick Start (After Prerequisites)

```bash
# Install backend dependencies
cd server && npm install

# Install frontend dependencies  
cd ../client && npm install

# Start MongoDB (if not running)
brew services start mongodb-community

# In separate terminals:
# Terminal 1:
cd server && npm run dev

# Terminal 2:
cd client && npm run dev
```

## Troubleshooting

- **MongoDB connection error**: Make sure MongoDB is running
- **Port already in use**: Change PORT in server/.env
- **npm command not found**: Install Node.js first
