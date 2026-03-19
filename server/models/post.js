const mongoose = require("mongoose");

const PostSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      // We will require this later when we link users to posts!
    },
    type: {
      type: String,
      default: "post", // can be post, reel, or vlog
    },
    caption: {
      type: String,
      max: 500,
    },
    media: {
      type: String, // This will store the image/video link
    },
    likes: {
      type: Array,
      default: [],
    },
    comments: {
      type: [
        {
          userId: { type: String },
          text: { type: String },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", PostSchema);