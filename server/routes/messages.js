const express = require("express");
const router = express.Router();
const Message = require("../models/Message");

// ── 1. GET CHAT HISTORY ──
router.get("/:receiverId", async (req, res) => {
  try {
    const myId = req.user ? req.user._id : req.query.senderId; 
    const receiverId = req.params.receiverId;

    if (!myId) return res.status(401).json({ success: false, message: "Missing senderId" });

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: receiverId },
        { senderId: receiverId, receiverId: myId },
      ],
    }).sort({ createdAt: 1 }); 

    res.status(200).json(messages);
  } catch (error) {
    console.error("GET Messages Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

// ── 2. GET SIDEBAR CONVERSATIONS (The Sorting Engine) ──
router.get("/conversations/list", async (req, res) => {
  try {
    const myId = req.user ? req.user._id : req.query.senderId;
    if (!myId) return res.status(401).json({ success: false, message: "Unauthorized" });

    // Find ALL messages involving the current user, sorted newest first
    const messages = await Message.find({
      $or: [{ senderId: myId }, { receiverId: myId }]
    }).sort({ createdAt: -1 });

    const conversationsMap = new Map();

    messages.forEach(msg => {
      // Figure out who the "other" person in the chat is
      const otherUserId = String(msg.senderId) === String(myId) ? String(msg.receiverId) : String(msg.senderId);
      
      if (!conversationsMap.has(otherUserId)) {
        conversationsMap.set(otherUserId, {
          lastMessage: msg,
          unreadCount: (String(msg.receiverId) === String(myId) && !msg.read) ? 1 : 0
        });
      } else {
        // If conversation exists in map, just add to unread count if applicable
        if (String(msg.receiverId) === String(myId) && !msg.read) {
          const conv = conversationsMap.get(otherUserId);
          conv.unreadCount += 1;
          conversationsMap.set(otherUserId, conv);
        }
      }
    });

    const conversations = Array.from(conversationsMap, ([userId, data]) => ({
      userId,
      lastMessage: data.lastMessage,
      unreadCount: data.unreadCount
    }));

    res.status(200).json(conversations);
  } catch (error) {
    console.error("Conversations Error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

// ── 3. SEND A MESSAGE ──
router.post("/send/:receiverId", async (req, res) => {
  try {
    const myId = req.user ? req.user._id : req.body.senderId;
    const receiverId = req.params.receiverId;

    const { text, media, voice, replyTo } = req.body;

    const newMessage = new Message({
      senderId: myId,
      receiverId,
      text: text || "",
      media: media || null,
      voice: voice || null,
      replyTo: replyTo || null,
      reactions: [],
      read: false
    });

    await newMessage.save();
    res.status(201).json(newMessage);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error sending message" });
  }
});

// ── 4. MARK MESSAGES AS READ (For the Unread Badge) ──
router.put("/mark-read/:senderId", async (req, res) => {
  try {
    const myId = req.user ? req.user._id : req.body.receiverId;
    const senderId = req.params.senderId;

    await Message.updateMany(
      { senderId: senderId, receiverId: myId, read: false },
      { $set: { read: true } }
    );

    res.status(200).json({ success: true, message: "Messages marked read" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

// ── 5. DELETE MESSAGE ──
router.delete("/:id", async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

module.exports = router;