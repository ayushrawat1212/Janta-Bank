// routes/branch.routes.js
const express = require("express");
const router = express.Router();
const controller = require("../controller/controller");
const currencySchema = require("../model/currency.model");

// Get all branches
router.get("/", (req, res) => {
  controller.getData(req, res, currencySchema);
});

// Create new branch
router.post("/", (req, res) => {
  controller.createData(req, res, currencySchema);
});

// Update branch
router.put("/:id", (req, res) => {
  controller.updateData(req, res, currencySchema);
});

// Delete branch
router.delete("/:id", (req, res) => {
  controller.deleteData(req, res, currencySchema);
});

module.exports = router;
