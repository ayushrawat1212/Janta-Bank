// backend/routes/login.routes.js
const express = require("express");
const router = express.Router();

// import the login function from your auth controller
const authController = require('../controller/login.controller');

// import the User model (schema) to pass into the controller
const UserSchema = require("../model/users.model");

// POST /api/login
router.post("/", (req, res) => {
  // call your controller with req, res and the User schema
  authController.loginFunc(req, res, UserSchema);
});

module.exports = router;
