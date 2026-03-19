const Post = require("../models/post");

// 2. CREATE A POST
async function createPost(req, res) {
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
}

// 3. GET ALL POSTS (This is the new route for your Home Feed!)
async function getPosts(req, res) {
  try {
    // .find() grabs everything, .sort({ createdAt: -1 }) puts the newest posts at the very top!
    const posts = await Post.find().sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function likePost(req, res) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    if (post.likes?.includes(userId)) {
      post.likes = post.likes.filter((id) => String(id) !== String(userId));
      await post.save();
      return res.status(200).json({ message: "Post unliked" });
    }

    post.likes = [...(post.likes || []), userId];
    await post.save();
    return res.status(200).json({ message: "Post liked" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

async function commentPost(req, res) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const text = req.body?.text;
    post.comments = [
      ...(post.comments || []),
      { userId: String(userId), text: text, createdAt: new Date() },
    ];

    await post.save();
    return res.status(200).json(post);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = { createPost, getPosts, likePost, commentPost };

