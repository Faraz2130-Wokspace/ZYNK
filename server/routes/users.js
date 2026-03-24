const router         = require("express").Router();
const multer         = require("multer");
const path           = require("path");
const userController = require("../controllers/user.controller");
const { verifyToken } = require("../middleware/auth.middleware");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../public/images"));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + "_profilepic" + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
});

// ORDER MATTERS — specific routes before /:id
router.get("/",                  userController.getAllUsers);
router.get("/search",            userController.searchUsers);
router.get("/network-activity",  verifyToken, userController.getNetworkActivity);
router.get("/:id",               userController.getUserById);
router.put("/:id",               verifyToken, upload.single("profilePic"), userController.updateUser);
router.put("/:id/follow",        verifyToken, userController.followUser);

module.exports = router;