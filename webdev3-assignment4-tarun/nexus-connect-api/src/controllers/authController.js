const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const domainEmitter = require("../events/domainEmitter");

const registerUser = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide username, email, and password"
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const duplicate = await User.findOne({ email: cleanEmail });
    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const userRole = role === "admin" ? "admin" : "member";

    const createdUser = await User.create({
      username: username.trim(),
      email: cleanEmail,
      passwordHash,
      role: userRole
    });

    domainEmitter.emit("auth:registered", {
      username: createdUser.username,
      email: createdUser.email,
      role: createdUser.role
    });

    return res.status(201).json({
      success: true,
      message: "Account registered successfully",
      user: {
        id: createdUser._id.toString(),
        username: createdUser.username,
        email: createdUser.email,
        role: createdUser.role
      }
    });
  } catch (error) {
    console.error("[AuthController:registerUser]", error.message);
    return res.status(500).json({ success: false, message: "Server error during registration" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        username: user.username,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "2h" }
    );

    domainEmitter.emit("auth:authenticated", {
      username: user.username,
      userId: user._id.toString()
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id.toString(),
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    console.error("[AuthController:loginUser]", error.message);
    return res.status(500).json({ success: false, message: "Server error during login" });
  }
};

const getCurrentProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ success: false, message: "User profile not found" });
    }
    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("[AuthController:getCurrentProfile]", error.message);
    return res.status(500).json({ success: false, message: "Server error fetching profile" });
  }
};

module.exports = { registerUser, loginUser, getCurrentProfile };
