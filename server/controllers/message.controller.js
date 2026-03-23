const Message = require("../models/message");

async function getMessages(req, res) {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.id;

    const messages = await Message.find({
      $or: [
        { senderId: currentUserId, receiverId: userId },
        { senderId: userId, receiverId: currentUserId },
      ],
    }).sort({ createdAt: 1 });

    return res.status(200).json({ success: true, data: messages });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

async function sendMessage(req, res) {
  try {
    const { receiverId, text, postShare } = req.body;
    const senderId = req.user.id;

    // Allow either text or postShare — one must be present
    if (!receiverId) {
      return res.status(400).json({ message: "receiverId is required" });
    }
    if (!text && !postShare) {
      return res.status(400).json({ message: "text or postShare is required" });
    }

    const messageData = { senderId, receiverId };
    if (text)      messageData.text      = text;
    if (postShare) messageData.postShare = postShare;

    const message = new Message(messageData);
    await message.save();

    return res.status(201).json({ success: true, data: message });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = { getMessages, sendMessage };