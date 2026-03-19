const mongoose = require("mongoose");

function connectDB() {
  // Database Connection
  console.log("Checking for database link...");
  return mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB is successfully connected! 🗄️"))
    .catch((err) => console.log("Database connection error:", err));
}

module.exports = { connectDB };

