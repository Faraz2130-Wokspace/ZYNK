const router = require("express").Router();
const multer = require("multer");
const postController = require("../controllers/post.controller");
const { verifyToken } = require("../middleware/auth.middleware");
const { uploadLimiter } = require("../middleware/rateLimit.middleware");

// 1. Tell Multer where to save the images and how to name them
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/images"); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname); 
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "video/mp4",
    "video/quicktime",
    "video/webm",
    "video/mov",   // Added for iOS compatibility
    "video/x-m4v", // Added for iOS compatibility
    "audio/mpeg",
    "audio/wav",
    "audio/ogg",
  ];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only images, videos, and audio files are allowed"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB max limit
  },
});

// 2. CREATE A POST
router.post("/", uploadLimiter, verifyToken, upload.single("media"), postController.createPost);

// 3. GET ALL POSTS (This is the new route for your Home Feed!)
router.get("/", postController.getPosts);
router.get("/search", postController.searchPosts);
router.put("/like/:id", verifyToken, postController.likePost);
router.post("/comment/:id", verifyToken, postController.commentPost);
router.delete("/:id", verifyToken, postController.deletePost);

router.use((err, req, res, next) => {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      message: "File too large. Maximum size is 500MB",
    });
  }
  if (err.message && err.message.includes("Invalid file type")) {
    return res.status(400).json({ message: err.message });
  }
  next(err);
});

module.exports = router;