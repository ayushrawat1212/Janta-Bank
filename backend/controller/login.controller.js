// backend/controller/login.controller.js
require("dotenv").config();
const dbService = require("../services/db.service");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Customers = require("../model/customers.model");

const loginFunc = async (req, res, schema) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email & password required", isLoged: false });

    const user = await dbService.findOneRecord({ email: email.toLowerCase().trim() }, schema);
    if (!user) return res.status(401).json({ message: "Invalid credentials", isLoged: false });

    if (!await bcrypt.compare(password, user.password))
      return res.status(401).json({ message: "Invalid credentials", isLoged: false });

    if (!user.isActive)
      return res.status(403).json({ message: "Not an active user!", isLoged: false });

    const customerData = await Customers.findOne(
      { email: user.email.toLowerCase().trim() },
      { _id: 0, accountNo: 1 }
    );

    const payload = {
      ...user._doc,
      _id: user._id.toString(),
      ...(customerData && { accountNo: customerData.accountNo }),
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "3h" });

    res.status(200).json({
      message: "Login success",
      isLoged: true,
      token,
      userType: user.userType,
      user: payload,
    });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Internal server error", isLoged: false });
  }
};

module.exports = { loginFunc };
