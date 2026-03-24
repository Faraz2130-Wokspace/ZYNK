const User = require("../models/user");
const Post = require("../models/post");
const { successResponse, errorResponse } = require("../utils/apiResponse");
// TEMPORARILY DISABLED TO PREVENT CRASH
// const { createNotification } = require("./notification.controller");

async function getAllUsers(req, res) {
  try {
    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 })
      .limit(50);
    return successResponse(res, users);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function getUserById(req, res) {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    const response = {
      _id:            user._id,
      username:       user.username,
      email:          user.email,
      bio:            user.bio || "",
      profilePic:     user.profilePic || "",
      profilePicture: user.profilePic || "",
      followers:      user.followers || [],
      following:      user.following || [],
      createdAt:      user.createdAt,
    };
    return successResponse(res, response);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function updateUser(req, res) {
  try {
    const { id } = req.params;

    if (String(req.user.id) !== String(id)) {
      return res.status(403).json({ message: "You can only update your own profile" });
    }

    const { password, ...bodyData } = req.body;
    const updateData = { ...bodyData };

    if (req.file) {
      updateData.profilePic = req.file.filename;
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "User not found" });

    const response = {
      _id:            updatedUser._id,
      username:       updatedUser.username,
      email:          updatedUser.email,
      bio:            updatedUser.bio || "",
      profilePic:     updatedUser.profilePic || "",
      profilePicture: updatedUser.profilePic || "",
      followers:      updatedUser.followers || [],
      following:      updatedUser.following || [],
      createdAt:      updatedUser.createdAt,
    };

    return successResponse(res, response);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function followUser(req, res) {
  try {
    const { id }        = req.params;
    const currentUserId = req.user.id;

    if (String(id) === String(currentUserId)) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    const userToFollow = await User.findById(id);
    const currentUser  = await User.findById(currentUserId);

    if (!userToFollow || !currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isFollowing = userToFollow.followers.map(String).includes(String(currentUserId));

    if (isFollowing) {
      await User.findByIdAndUpdate(id,            { $pull: { followers: String(currentUserId) } });
      await User.findByIdAndUpdate(currentUserId, { $pull: { following: String(id) } });
      return successResponse(res, { message: "User unfollowed", following: false });
    }

    await User.findByIdAndUpdate(id,            { $push: { followers: String(currentUserId) } });
    await User.findByIdAndUpdate(currentUserId, { $push: { following: String(id) } });

    // TEMPORARILY DISABLED TO PREVENT CRASH
    // await createNotification({
    //   recipient: String(id),
    //   sender:    String(currentUserId),
    //   type:      "follow",
    //   message:   "started following you",
    // });

    return successResponse(res, { message: "User followed", following: true });
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function searchUsers(req, res) {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ message: "Search query is required" });
    const users = await User.find({ username: { $regex: q, $options: "i" } })
      .select("-password")
      .limit(20);
    return successResponse(res, users);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function getNetworkActivity(req, res) {
  try {
    const currentUser = await User.findById(req.user.id).select("following");
    if (!currentUser) return errorResponse(res, "User not found", 404);

    const followingIds = currentUser.following || [];
    if (followingIds.length === 0) return successResponse(res, []);

    const posts = await Post.find({ userId: { $in: followingIds } })
      .sort({ createdAt: -1 })
      .limit(10);

    const userIds = [...new Set(posts.map(p => p.userId))];
    const users   = await User.find({ _id: { $in: userIds } }).select("username profilePic");
    const userMap = {};
    users.forEach(u => { userMap[String(u._id)] = u; });

    const activity = posts.map(p => ({
      userId:     String(p.userId),
      username:   userMap[String(p.userId)]?.username || "Someone",
      profilePic: userMap[String(p.userId)]?.profilePic || "",
      action:     p.type === "reel" ? "posted a Reel"
                : p.type === "vlog" ? "posted a Vlog"
                : "posted",
      target:     p.caption ? p.caption.slice(0, 40) : "a new post",
      route:      p.type === "reel" ? "/reels"
                : p.type === "vlog" ? "/vlogs"
                : "/home",
      createdAt:  p.createdAt,
    }));

    return successResponse(res, activity);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  followUser,
  searchUsers,
  getNetworkActivity,
};