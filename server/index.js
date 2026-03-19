const express = require('express');
const cors = require('cors');
const http = require("http");
const morgan = require("morgan");
const path = require('path'); // ADDED THIS: To handle file paths
require('dotenv').config(); 

const isDev = process.env.NODE_ENV !== "production";

// Import the Routes
const authRoute = require('./routes/auth');
const postRoute = require('./routes/posts'); 
const userRoute = require("./routes/users");
const messageRoute = require("./routes/messages");
const { connectDB } = require("./config/db");
const { healthCheck } = require("./utils/healthcheck");
const { generalLimiter } = require("./middleware/rateLimit.middleware");
const { initSocket } = require("./socket/socket");

const app = express();

// Log all requests in development
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// Middleware
app.use(generalLimiter); // apply globally before all routes
app.use(cors({
  origin: "http://localhost:5173", 
  credentials: true
}));
app.use(express.json()); 

// ADDED THIS: Serve images as static files so the browser can see them
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Routes
app.use('/api/auth', authRoute); 
app.use('/api/posts', postRoute); 
app.use("/api/users", userRoute);
app.get("/api/health", healthCheck);
app.use("/api/messages", messageRoute);

// Test Route
app.get('/', (req, res) => {
  res.send('Zynk Server is Flying! 🚀');
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

connectDB();

// Show detailed errors only in development
app.use((err, req, res, next) => {
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(isDev && { stack: err.stack }),
  });
});

const server = http.createServer(app);
initSocket(server);

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});