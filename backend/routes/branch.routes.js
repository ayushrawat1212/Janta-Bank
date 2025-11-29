// routes/branch.routes.js
const express = require("express");
const router = express.Router();
const controller = require("../controller/controller");
const branchSchema = require("../model/branch.model");

// Get all branches
router.get("/", (req, res) => {
  controller.getData(req, res, branchSchema);
});

// Create new branch
router.post("/", (req, res) => {
  controller.createData(req, res, branchSchema);
});

// Update branch
router.put("/:id", (req, res) => {
  controller.updateData(req, res, branchSchema);
});

// Delete branch
router.delete("/:id", (req, res) => {
  controller.deleteData(req, res, branchSchema);
});

module.exports = router;
