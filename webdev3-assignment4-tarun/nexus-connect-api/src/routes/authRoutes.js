const express = require("express");
const { registerUser, loginUser, getCurrentProfile } = require("../controllers/authController");
const { verifyToken } = require("../middleware/authGuard");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", verifyToken, getCurrentProfile);

module.exports = router;
