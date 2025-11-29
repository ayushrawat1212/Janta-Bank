// backend/routes/findByAccount.routes.js
const express = require("express");
const router = express.Router();
const controller = require("../controller/controller");
const customerSchema = require("../model/customers.model");

// ✅ Find customer by account number + branch
router.post("/", (req, res) => {
  controller.findByAccountNo(req, res, customerSchema);
});

module.exports = router;
