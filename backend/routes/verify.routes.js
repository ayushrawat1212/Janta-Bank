const express = require("express");
const router = express.Router();
const tokenService = require("../services/token.service");

router.get("/", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    // No token header
    if (!authHeader) {
      return res.status(401).json({
        message: "Authorization header missing!",
        isVerified: false,
      });
    }

    // Extract token
    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        message: "Token missing!",
        isVerified: false,
      });
    }

    // Verify token
    const verified = await tokenService.verifyToken(token);

    if (verified.isVerified) {
      return res.status(200).json({
        message: "Token verified!",
        isVerified: true,
        data: verified.data,
      });
    } else {
      return res.status(401).json({
        message: "Unauthorized user!",
        isVerified: false,
      });
    }
  } catch (error) {
    console.error("Verify route error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      isVerified: false,
      error: error.message,
    });
  }
});

module.exports = router;
