const User = require("../model/UserModel");
const jwt = require("jsonwebtoken");

const getToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return req.cookies.token;
};

module.exports.authenticateToken = (req, res, next) => {
  const token = getToken(req);
  if (!token) {
    return res.status(401).json({ status: false, message: "Authentication required" });
  }

  jwt.verify(token, process.env.TOKEN_KEY, async (err, data) => {
    if (err) {
      return res.status(401).json({ status: false, message: "Token expired or invalid" });
    }
    try {
      const user = await User.findById(data.id).select("-password");
      if (!user) {
        return res.status(401).json({ status: false, message: "User not found" });
      }
      req.user = user;
      next();
    } catch (error) {
      return res.status(500).json({ status: false, message: "Authentication failed" });
    }
  });
};

module.exports.userVerification = (req, res) => {
  const token = getToken(req);
  if (!token) {
    return res.json({ status: false });
  }

  jwt.verify(token, process.env.TOKEN_KEY, async (err, data) => {
    if (err) {
      return res.json({ status: false });
    }
    try {
      const user = await User.findById(data.id);
      if (user) {
        return res.json({ status: true, user: user.username });
      }
      return res.json({ status: false });
    } catch (error) {
      return res.json({ status: false });
    }
  });
};
