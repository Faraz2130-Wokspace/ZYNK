const User = require("../models/user");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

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

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(body));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const signature = crypto
    .createHmac("sha256", secret)
    .update(signingInput)
    .digest();

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

// REGISTER ROUTE
async function register(req, res) {
  try {
    // 1. Scramble the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);

    // 2. Create the new user
    const newUser = new User({
      username: req.body.username,
      email: req.body.email,
      password: hashedPassword,
    });

    // 3. Save to MongoDB
    const user = await newUser.save();
    res.status(200).json(user);
    console.log("New user joined ZYNK! 🚀");
  } catch (err) {
    res.status(500).json(err);
    console.log("Registration error:", err);
  }
}

// LOGIN ROUTE
async function login(req, res) {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(req.body.password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "JWT_SECRET is not set" });
    }

    const token = signJwtHS256(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: 60 * 60 * 24 * 7 } // 7d
    );

    return res.status(200).json({
      _id: user._id,
      username: user.username,
      email: user.email,
      token: token,
      profilePicture: user.profilePic,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = { register, login };

