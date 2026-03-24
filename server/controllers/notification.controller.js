const Notification = require("../models/notification");
const User         = require("../models/user");
const { successResponse, errorResponse } = require("../utils/apiResponse");

async function getNotifications(req, res) {
  try {
    const userId = req.user.id;
    const notifications = await Notification.find({ recipient: userId })
      .sort({ createdAt: -1 })
      .limit(30);

    const senderIds = [...new Set(notifications.map(n => n.sender))];
    const senders   = await User.find({ _id: { $in: senderIds } }).select("username profilePic");
    const senderMap = {};
    senders.forEach(s => { senderMap[String(s._id)] = s; });

    const enriched = notifications.map(n => ({
      _id:       n._id,
      type:      n.type,
      message:   n.message,
      postId:    n.postId,
      read:      n.read,
      createdAt: n.createdAt,
      sender: {
        _id:        n.sender,
        username:   senderMap[n.sender]?.username || "Someone",
        profilePic: senderMap[n.sender]?.profilePic || "",
      },
    }));

    return successResponse(res, enriched);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function markAllRead(req, res) {
  try {
    await Notification.updateMany(
      { recipient: req.user.id },
      { $set: { read: true } }
    );
    return successResponse(res, { message: "All marked as read" });
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

// Internal helper — called from other controllers
async function createNotification({ recipient, sender, type, postId, message }) {
  try {
    if (String(recipient) === String(sender)) return;
    await Notification.create({ recipient, sender, type, postId: postId || null, message });
  } catch {}
}

module.exports = { getNotifications, markAllRead, createNotification };