const router = require("express").Router();
const { getNotifications, markAllRead } = require("../controllers/notification.controller");
const { verifyToken } = require("../middleware/auth.middleware");

router.get("/",         verifyToken, getNotifications);
router.put("/read-all", verifyToken, markAllRead);

module.exports = router;