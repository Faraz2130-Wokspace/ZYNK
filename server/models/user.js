const mongoose = require('mongoose');

// This is the blueprint for a ZYNK user
const UserSchema = new mongoose.Schema({
  username: { 
    type: String, 
    required: true, 
    unique: true // No two people can have the same username
  },
  email: { 
    type: String, 
    required: true, 
    unique: true // No two people can use the same email
  },
  password: { 
    type: String, 
    required: true 
  },
  profilePic: { 
    type: String, 
    default: "" // They get a blank picture when they first join
  },
  followers: {
    type: [String],
    default: [],
  },
  following: {
    type: [String],
    default: [],
  }
}, { timestamps: true }); // This automatically records exactly when they joined ZYNK

// Export this blueprint so the rest of the server can use it
module.exports = mongoose.model('User', UserSchema);