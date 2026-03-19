const router = require("express").Router();
const multer = require("multer");
const postController = require("../controllers/post.controller");
const { verifyToken } = require("../middleware/auth.middleware");

// 1. Tell Multer where to save the images and how to name them
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/images"); 
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname); 
  },
});

const upload = multer({ storage: storage });

// 2. CREATE A POST
router.post("/", verifyToken, upload.single("media"), postController.createPost);

// 3. GET ALL POSTS (This is the new route for your Home Feed!)
router.get("/", postController.getPosts);

router.put("/like/:id", verifyToken, postController.likePost);

router.post("/comment/:id", verifyToken, postController.commentPost);

module.exports = router;