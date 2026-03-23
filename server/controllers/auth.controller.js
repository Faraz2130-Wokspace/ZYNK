const User = require("../models/user");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { validationResult } = require("express-validator");
const { successResponse, errorResponse } = require("../utils/apiResponse");

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input));
  return buf
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function signJwtHS256(payload, secret, options = {}) {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const body = {
    ...payload,
    ...(options.expiresIn ? { exp: now + options.expiresIn } : {}),
    iat: now,
  };
  const encodedHeader  = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(body));
  const signingInput   = `${encodedHeader}.${encodedPayload}`;
  const signature = crypto
    .createHmac("sha256", secret)
    .update(signingInput)
    .digest();
  return `${signingInput}.${base64UrlEncode(signature)}`;
}

// ── Helper: build the full user object we send back to frontend ──
// This is used by BOTH register and login so they always return identical shape
function buildUserResponse(user, token) {
  return {
    _id:            user._id,
    id:             user._id,          // some frontend checks use .id
    username:       user.username,
    email:          user.email,
    bio:            user.bio || "",
    profilePic:     user.profilePic || "",
    profilePicture: user.profilePic || "",
    followers:      user.followers || [],
    following:      user.following || [],
    createdAt:      user.createdAt,
    token,
  };
}

// REGISTER
async function register(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Validation failed", errors: errors.array() });
    }

    const salt           = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);

    const newUser = new User({
      username: req.body.username,
      email:    req.body.email,
      password: hashedPassword,
    });

    const user = await newUser.save();

    // ── FIX: Register now returns a token + full user so frontend can
    //         auto-login after registration if needed ──
    const token = signJwtHS256(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: 60 * 60 * 24 * 7 }
    );

    return successResponse(res, buildUserResponse(user, token));
  } catch (err) {
    return errorResponse(res, err?.message || "Server Error", 500);
  }
}

// LOGIN
async function login(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Validation failed", errors: errors.array() });
    }

    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Server configuration error" });
    }

    const token = signJwtHS256(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: 60 * 60 * 24 * 7 }
    );

    // ── FIX: Return COMPLETE user object including followers/following/bio/profilePic ──
    // Previously only returned _id, username, email, token, profilePicture
    // Missing fields caused Profile to show "Unknown" and 0 followers on own account
    return successResponse(res, buildUserResponse(user, token));
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

async function logout(req, res) {
  try {
    return successResponse(res, { message: "Logged out successfully" });
  } catch (error) {
    return errorResponse(res, error?.message || "Server Error", 500);
  }
}

module.exports = { register, login, logout };