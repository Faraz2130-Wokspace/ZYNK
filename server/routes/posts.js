const router = require("express").Router();
const Post = require("../models/Post");
const multer = require("multer");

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
router.post("/", upload.single("media"), async (req, res) => {
  try {
    const newPost = new Post({
      type: req.body.type,
      caption: req.body.caption,
      media: req.file ? req.file.filename : "", 
    });

    const savedPost = await newPost.save();
    res.status(200).json(savedPost);
    console.log("📸 Post successfully saved to MongoDB!");

  } catch (err) {
    res.status(500).json(err);
    console.log("Error saving post:", err);
  }
});

// 3. GET ALL POSTS (This is the new route for your Home Feed!)
router.get("/", async (req, res) => {
  try {
    // .find() grabs everything, .sort({ createdAt: -1 }) puts the newest posts at the very top!
    const posts = await Post.find().sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;