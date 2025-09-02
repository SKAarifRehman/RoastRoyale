const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  googleLogin,
} = require("../controllers/authController");

// Traditional Auth
router.post("/register", registerUser);
router.post("/login", loginUser);

// Google OAuth (Firebase token-based)
router.post("/google", googleLogin);

module.exports = router;
