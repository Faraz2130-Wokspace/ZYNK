const User = require("../models/user");
const { successResponse, errorResponse } = require("../utils/apiResponse");

async function getUserById(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const response = {
      _id: user._id,
      username: user.username,
      email: user.email,
      profilePicture: user.profilePic,
    };

    if (typeof user.bio !== "undefined") {
      response.bio = user.bio;
    }

    return successResponse(res, response);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function updateUser(req, res) {
  try {
    const { id } = req.params;

    // Only allow the user to update their own profile
    if (req.user.id !== id) {
      return res.status(403).json({
        message: "You can only update your own profile",
      });
    }

    // Never allow password update through this endpoint
    const { password, ...updateData } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return successResponse(res, updatedUser);
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function followUser(req, res) {
  try {
    const { id } = req.params; // user to follow
    const currentUserId = req.user.id;

    if (id === currentUserId) {
      return res.status(400).json({
        message: "You cannot follow yourself",
      });
    }

    const userToFollow = await User.findById(id);
    const currentUser = await User.findById(currentUserId);

    if (!userToFollow || !currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isFollowing = userToFollow.followers.includes(currentUserId);

    if (isFollowing) {
      // Unfollow
      await User.findByIdAndUpdate(id, {
        $pull: { followers: currentUserId },
      });
      await User.findByIdAndUpdate(currentUserId, {
        $pull: { following: id },
      });
      return successResponse(res, { message: "User unfollowed", following: false });
    }

    // Follow
    await User.findByIdAndUpdate(id, {
      $push: { followers: currentUserId },
    });
    await User.findByIdAndUpdate(currentUserId, {
      $push: { following: id },
    });
    return successResponse(res, { message: "User followed", following: true });
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function searchUsers(req, res) {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({
        message: "Search query is required",
      });
    }

    const users = await User.find({
      username: { $regex: q, $options: "i" },
    })
      .select("-password")
      .limit(20);

    return res.status(200).json({ success: true, data: users });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = { getUserById, updateUser, followUser, searchUsers };

