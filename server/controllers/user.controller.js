const User = require("../models/user");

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

    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = { getUserById };

