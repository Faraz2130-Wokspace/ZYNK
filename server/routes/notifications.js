const router = require("express").Router();
// TEMPORARILY DISABLED TO PREVENT CRASH
// const { getNotifications, markAllRead } = require("../controllers/notification.controller");
const { verifyToken } = require("../middleware/auth.middleware");

// Dummy handlers to prevent frontend from crashing while we test uploads
const dummyGetNotifications = (req, res) => res.json({ success: true, data: [] });
const dummyMarkAllRead      = (req, res) => res.json({ success: true, message: "Marked read" });

router.get("/",        verifyToken, dummyGetNotifications);
router.put("/read-all", verifyToken, dummyMarkAllRead);

module.exports = router;