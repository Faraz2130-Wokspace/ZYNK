const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  recipient: { type: String, required: true },
  sender:    { type: String, required: true },
  type:      { type: String, enum: ["like","follow","comment","message"], required: true },
  postId:    { type: String, default: null },
  read:      { type: Boolean, default: false },
  message:   { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("Notification", notificationSchema);