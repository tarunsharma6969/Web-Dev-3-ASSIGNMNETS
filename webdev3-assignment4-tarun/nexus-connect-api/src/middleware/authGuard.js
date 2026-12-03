const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  let token = null;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  } else if (req.headers.cookie) {
    const cookieEntry = req.headers.cookie
      .split(";")
      .map((item) => item.trim())
      .find((item) => item.startsWith("token="));
    if (cookieEntry) {
      token = cookieEntry.split("=")[1];
    }
  }

  if (!token) {
    return res.status(403).json({
      success: false,
      message: "Access denied: authentication token missing"
    });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Authentication failed: token is invalid or expired"
    });
  }
};

const requireRole = (...permittedRoles) => {
  return (req, res, next) => {
    if (!req.user || !permittedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: insufficient role privileges"
      });
    }
    return next();
  };
};

module.exports = { verifyToken, requireRole };
