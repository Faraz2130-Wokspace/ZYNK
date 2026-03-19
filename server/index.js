const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose'); 
const path = require('path'); // ADDED THIS: To handle file paths
require('dotenv').config(); 

// Import the Routes
const authRoute = require('./routes/auth');
const postRoute = require('./routes/posts'); 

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

// Database Connection
console.log("Checking for database link..."); 
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB is successfully connected! 🗄️'))
  .catch((err) => console.log('Database connection error:', err));

// Test Route
app.get('/', (req, res) => {
  res.send('Zynk Server is Flying! 🚀');
});

const PORT = 5001; 
app.listen(PORT, () => {
  console.log(`Server is awake and listening on http://localhost:${PORT}`);
});