const router = require("express").Router();
const authController = require("../controllers/auth.controller");
const { check } = require("express-validator");
const { authLimiter } = require("../middleware/rateLimit.middleware");
const { verifyToken } = require("../middleware/auth.middleware");

const validateRegister = [
  check("username")
    .trim()
    .notEmpty().withMessage("Username is required")
    .isLength({ min: 3, max: 30 })
    .withMessage("Username must be 3-30 characters"),
  check("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format"),
  check("password")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];

const validateLogin = [
  check("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format"),
  check("password")
    .notEmpty().withMessage("Password is required"),
];

router.post("/register", authLimiter, validateRegister, authController.register);
router.post("/login", authLimiter, validateLogin, authController.login);
router.post("/logout", verifyToken, authController.logout);

module.exports = router;