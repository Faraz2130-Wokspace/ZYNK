const express = require('express');
const cors = require('cors');
const path = require('path'); // ADDED THIS: To handle file paths
require('dotenv').config(); 

// Import the Routes
const authRoute = require('./routes/auth');
const postRoute = require('./routes/posts'); 
const userRoute = require("./routes/users");
const { connectDB } = require("./config/db");
const { errorHandler } = require("./middleware/error.middleware");
const { healthCheck } = require("./utils/healthcheck");

const app = express();

// Middleware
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

// Test Route
app.get('/', (req, res) => {
  res.send('Zynk Server is Flying! 🚀');
});

connectDB();

app.use(errorHandler);

const PORT = 5001; 
app.listen(PORT, () => {
  console.log(`Server is awake and listening on http://localhost:${PORT}`);
});