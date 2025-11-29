// backend/routes/customers.routes.js
const express = require('express');
const router = express.Router();
const controller = require('../controller/controller');
const Customer = require('../model/customers.model');
const { verifyToken } = require("../middlewares/middleware");

// Get all customers
router.get('/', verifyToken, (req, res) => {
  controller.getData(req, res, Customer);
});

// Create new customer
router.post('/', (req, res) => {
  controller.createData(req, res, Customer);
});

// Update customer
router.put('/:id', (req, res) => {
  controller.updateData(req, res, Customer);
});

// Delete customer
router.delete('/:id', (req, res) => {
  controller.deleteData(req, res, Customer);
});

module.exports = router;
