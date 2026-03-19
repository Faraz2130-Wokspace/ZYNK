const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// REGISTER ROUTE
router.post('/register', async (req, res) => {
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
});

module.exports = router;