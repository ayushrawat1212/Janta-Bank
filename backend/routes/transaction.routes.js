// backend/routes/transaction.routes.js
const express = require("express");
const router = express.Router();
const controller = require("../controller/controller");
const transactionSchema = require("../model/transaction.model");
const { verifyToken, isAdmin, isAdminEmployee, isAdminEmployeeCustomer } = require("../middlewares/middleware");


// Get all transactions
router.get("/", (req, res) => {
  controller.getData(req, res, transactionSchema);
});

// Summary (e.g. /api/transaction/summary?branch=xyz)
router.get("/summary", verifyToken, isAdminEmployeeCustomer, (req, res) => {
  controller.getTransactionSummary(req, res, transactionSchema);
});

router.get("/pagination", verifyToken, isAdminEmployeeCustomer, (req, res) => {
  controller.getPaginatedTransactions(req, res, transactionSchema);
});

// Create new transaction
router.post("/", verifyToken, isAdminEmployee, (req, res) => {
  controller.createData(req, res, transactionSchema);
});

//filter 
router.post("/filter", (req, res) => {
  controller.filterData(req, res, transactionSchema);
});

// Update transaction
router.put("/:id", (req, res) => {
  controller.updateData(req, res, transactionSchema);
});

// Delete transaction
router.delete("/:id", (req, res) => {
  controller.deleteData(req, res, transactionSchema);
});

module.exports = router;
