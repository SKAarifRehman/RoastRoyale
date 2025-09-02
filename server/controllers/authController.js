const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const admin = require("../config/firebase");

// Utility: Generate JWT
const generateToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

/**
 * @desc Register user via email/password
 */
exports.registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });

    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email },
      token: generateToken({ id: user._id }),
    });
  } catch (err) {
    res.status(500).json({ msg: "Registration failed", error: err.message });
  }
};

/**
 * @desc Login user via email/password
 */
exports.loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    res.status(200).json({
      user: { id: user._id, name: user.name, email: user.email },
      token: generateToken({ id: user._id }),
    });
  } catch (err) {
    res.status(500).json({ msg: "Login failed", error: err.message });
  }
};

/**
 * @desc Login/Register user via Google OAuth (Firebase)
 */
exports.googleLogin = async (req, res) => {
  const { token } = req.body;

  try {
    // Decode the Firebase token
    const decoded = await admin.auth().verifyIdToken(token);
    const { uid, name, email, picture } = decoded;

    // Look for existing user or create one
    let user = await User.findOne({ uid });
    if (!user) {
      user = await User.create({
        uid,
        name: name || "Anonymous",
        email: email || "",
        avatar: picture || "",
      });
    }

    // Generate JWT based on UID
    const jwtToken = generateToken({ uid: user.uid });

    res.status(200).json({
      success: true,
      token: jwtToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    res.status(401).json({
      success: false,
      message: "Invalid Google token",
      error: err.message,
    });
  }
};
