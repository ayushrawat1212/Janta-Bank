//backend/routes/users.routes.js
const express = require('express');
const router = express.Router();
const controller = require('../controller/controller');
const UserSchema = require('../model/users.model');
const { verifyToken, isAdmin } = require("../middlewares/middleware");

// Get all users
router.get('/', verifyToken, isAdmin, (req, res) => {
    controller.getData(req, res, UserSchema);
});

// Create new user
router.post('/', verifyToken, isAdmin, (req, res) => {
    controller.createData(req, res, UserSchema);
});

// Update user
router.put('/:id', verifyToken, isAdmin, (req, res) => {
    controller.updateData(req, res, UserSchema);
});

// Delete user
router.delete('/:id', verifyToken, isAdmin, (req, res) => {
    controller.deleteData(req, res, UserSchema);
});

module.exports = router;
