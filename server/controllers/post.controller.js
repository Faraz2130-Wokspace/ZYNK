const Post = require("../models/post");
const fs = require("fs");
const path = require("path");
const { successResponse, errorResponse } = require("../utils/apiResponse");

// 2. CREATE A POST
async function createPost(req, res) {
  try {
    const newPost = new Post({
      type: req.body.type,
      caption: req.body.caption,
      media: req.file ? req.file.filename : "",
    });

    const savedPost = await newPost.save();
    return successResponse(res, savedPost);
    console.log("📸 Post successfully saved to MongoDB!");
  } catch (err) {
    return errorResponse(res, err?.message || "Server Error", 500);
    console.log("Error saving post:", err);
  }
}

// 3. GET ALL POSTS (This is the new route for your Home Feed!)
async function getPosts(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const userId = req.query.userId;

    const filter = userId ? { userId } : {};

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments(filter),
    ]);

    return successResponse(res, {
      posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPosts: total,
        hasMore: page < Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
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
      return successResponse(res, { message: "Post unliked" });
    }

    post.likes = [...(post.likes || []), userId];
    await post.save();
    return successResponse(res, { message: "Post liked" });
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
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
    return successResponse(res, post);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function deletePost(req, res) {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Only the post owner can delete it
    if (post.userId !== req.user.id) {
      return res.status(403).json({
        message: "You can only delete your own posts",
      });
    }

    // Delete the associated media file from disk if it exists
    const mediaRelativePath = post.mediaUrl || (post.media ? path.join("images", post.media) : "");
    if (mediaRelativePath) {
      const filePath = path.join(__dirname, "..", "public", mediaRelativePath);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Post.findByIdAndDelete(req.params.id);
    return successResponse(res, { message: "Post deleted successfully" });
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function searchPosts(req, res) {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({
        message: "Search query is required",
      });
    }

    const posts = await Post.find({
      $or: [
        { caption: { $regex: q, $options: "i" } },
        { type: { $regex: q, $options: "i" } },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(20);

    return res.status(200).json({ success: true, data: posts });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = { createPost, getPosts, likePost, commentPost, deletePost, searchPosts };

