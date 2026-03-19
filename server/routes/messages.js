const router = require("express").Router();
const { verifyToken } = require("../middleware/auth.middleware");
const messageController = require("../controllers/message.controller");

router.get("/:userId", verifyToken, messageController.getMessages);
router.post("/", verifyToken, messageController.sendMessage);

module.exports = router;

