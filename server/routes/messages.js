const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    senderId:   { type: String, required: true },
    receiverId: { type: String, required: true },
    text:       { type: String, default: "" },

    // Shared post card — populated when user shares a post to chat
    postShare: {
      postId:   { type: String },
      caption:  { type: String },
      mediaUrl: { type: String },
      type:     { type: String, enum: ["post", "reel", "vlog"] },
      username: { type: String },
      avatar:   { type: String },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);