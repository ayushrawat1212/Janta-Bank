require("dotenv").config();
const jwt = require("jsonwebtoken");

const verifyToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    return {
      message: "Token verified!",
      isVerified: true,
      data: decoded,
    };
  } catch (error) {
    return {
      message: "Invalid token!",
      isVerified: false,
      error: error.message,
    };
  }
};

module.exports = { verifyToken };
