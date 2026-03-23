const router = require("express").Router();
const userController = require("../controllers/user.controller");
const { verifyToken } = require("../middleware/auth.middleware");

router.get("/", userController.getAllUsers);          // NEW
router.get("/search", userController.searchUsers);
router.get("/:id", userController.getUserById);
router.put("/:id", verifyToken, userController.updateUser);
router.put("/:id/follow", verifyToken, userController.followUser);

module.exports = router;