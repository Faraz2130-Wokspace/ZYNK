const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    senderId:   { type: String, required: true },
    receiverId: { type: String, required: true },
    text:       { type: String, default: "" },

    // YouTube Media attachments (Reels, Vlogs, Music)
    media:      { type: Object, default: null },

    // Shared post card — populated when user shares a post/reel to chat
    postShare: {
      postId:   { type: String },
      caption:  { type: String },
      mediaUrl: { type: String },
      type:     { type: String, enum: ["post", "reel", "vlog"] },
      username: { type: String },
      avatar:   { type: String },
    },
    
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);