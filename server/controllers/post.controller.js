const Post = require("../models/post");
const User = require("../models/user");
const { successResponse, errorResponse } = require("../utils/apiResponse");
const { createNotification } = require("./notification.controller");

// ── Helper: attach user info to an array of posts ──
// This is what makes posts show the real poster's name/avatar
async function populateUsers(posts) {
  if (!posts.length) return posts;

  // Collect all unique userIds from posts
  const userIds = [...new Set(posts.map(p => String(p.userId)).filter(Boolean))];

  // Fetch all those users in ONE query — no N+1
  const users = await User.find({ _id: { $in: userIds } }).select("_id username email profilePic bio");

  // Build a fast lookup map
  const userMap = {};
  users.forEach(u => { userMap[String(u._id)] = u; });

  // Attach user object to each post
  return posts.map(p => {
    const postObj = p.toObject ? p.toObject() : { ...p };
    const user = userMap[String(postObj.userId)];
    postObj.user = user
      ? {
          _id:        user._id,
          username:   user.username,
          email:      user.email,
          profilePic: user.profilePic || "",
          bio:        user.bio || "",
        }
      : null;
    return postObj;
  });
}

async function createPost(req, res) {
  try {
    const { type, caption } = req.body;
    const media = req.file ? req.file.filename : null;

    const post = new Post({
      userId:  req.user.id,
      type:    type || "post",
      caption: caption || "",
      media,
      likes:    [],
      comments: [],
    });

    const saved = await post.save();

    // Return the post with user data attached
    const [populated] = await populateUsers([saved]);
    return successResponse(res, populated);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function getPosts(req, res) {
  try {
    const { userId, page = 1, limit = 20 } = req.query;
    const query = userId ? { userId } : {};

    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // ── KEY FIX: attach real user data to every post ──
    const populated = await populateUsers(posts);

    return successResponse(res, { posts: populated, page: Number(page), limit: Number(limit) });
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function likePost(req, res) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = String(req.user.id);
    const likes  = post.likes.map(String);
    const idx    = likes.indexOf(userId);

    if (idx > -1) {
      post.likes.splice(idx, 1);
    } else {
      post.likes.push(userId);
      // Fire notification only on like, not unlike
      createNotification({
        recipient: String(post.userId),
        sender:    userId,
        type:      "like",
        postId:    String(post._id),
        message:   "liked your post",
      });
    }

    await post.save();
    return successResponse(res, { likes: post.likes, likesCount: post.likes.length });
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function commentPost(req, res) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    // Fetch commenter's info to embed in comment
    const commenter = await User.findById(req.user.id).select("username profilePic");

    post.comments.push({
      userId:    req.user.id,
      text:      req.body.text,
      createdAt: new Date(),
      user: commenter
        ? { username: commenter.username, profilePic: commenter.profilePic || "" }
        : null,
    });

    await post.save();
    createNotification({
      recipient: String(post.userId),
      sender:    String(req.user.id),
      type:      "comment",
      postId:    String(post._id),
      message:   "commented on your post",
    });

    // Return the full updated post with user populated
    const [populated] = await populateUsers([post]);
    return successResponse(res, populated);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function deletePost(req, res) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (String(post.userId) !== String(req.user.id)) {
      return res.status(403).json({ message: "You can only delete your own posts" });
    }

    await Post.findByIdAndDelete(req.params.id);
    return successResponse(res, { message: "Post deleted" });
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function searchPosts(req, res) {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: "Search query required" });

    const posts = await Post.find({
      $or: [
        { caption: { $regex: q, $options: "i" } },
        { type:    { $regex: q, $options: "i" } },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(20);

    const populated = await populateUsers(posts);
    return successResponse(res, populated);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

module.exports = { createPost, getPosts, likePost, commentPost, deletePost, searchPosts };