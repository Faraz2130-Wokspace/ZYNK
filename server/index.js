const express = require('express');
const cors = require('cors');
const http = require("http");
const morgan = require("morgan");
const path = require('path');
require('dotenv').config();

const isDev = process.env.NODE_ENV !== "production";

const authRoute    = require('./routes/auth');
const postRoute    = require('./routes/posts');
const userRoute    = require("./routes/users");
const messageRoute = require("./routes/messages");
const { connectDB }       = require("./config/db");
const { healthCheck }     = require("./utils/healthcheck");
const { generalLimiter }  = require("./middleware/rateLimit.middleware");
const { initSocket }      = require("./socket/socket");
const notificationRoutes = require("./routes/notifications");

const app = express();

// ── 1. CORS MUST BE FIRST ─────────────────────────────────────────────────
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

// ── 2. Body size limits ───────────────────────────────────────────────────
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ limit: "500mb", extended: true }));

// ── Logging ───────────────────────────────────────────────────────────────
if (isDev) {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// ── 3. Rate Limiter (Safe to put here now) ────────────────────────────────
app.use(generalLimiter);

// ── Static files ──────────────────────────────────────────────────────────
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// ── Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoute);
app.use('/api/posts',    postRoute);
app.use('/api/users',    userRoute);
app.use('/api/messages', messageRoute);
app.get('/api/health',   healthCheck);
app.use("/api/notifications", notificationRoutes);

app.get('/', (req, res) => {
  res.send('Zynk Server is Flying! 🚀');
});

// ... Keep the rest of your 404 handlers, DB, and Server code exactly the same ...

// ── 404 handler ───────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ── DB ────────────────────────────────────────────────────────────────────
connectDB();

// ── Error handler ─────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(isDev && { stack: err.stack }),
  });
});

// ── Server ────────────────────────────────────────────────────────────────
const server = http.createServer(app);
initSocket(server);

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});