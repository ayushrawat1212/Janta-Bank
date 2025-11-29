// backend/controller/controller.js
const dbService = require("../services/db.service");

/**
 * 1. GET ALL DATA (generic)
 */
const getData = async (req, res, schema) => {
  try {
    const data = await dbService.findAllRecord(schema);
    return res.status(200).json({
      message: "Data fetched successfully",
      success: true,
      data,
    });
  } catch (error) {
    console.error("getData error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
      error: error.message,
    });
  }
};

/**
 * 2. CREATE DATA (generic)
 */
const createData = async (req, res, schema) => {
  try {
    const data = req.body;
    const dbRes = await dbService.createNewRecord(data, schema);

    return res.status(200).json({
      message: "Data inserted successfully",
      success: true,
      data: dbRes,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(422).json({
        message: "Already exists",
        success: false,
        error,
      });
    }
    console.error("createData error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
      error: error.message,
    });
  }
};

// FILTER DATA
const filterData = async (req, res, schema) => {
  try {
    const { fromDate, toDate, accountNo, branch } = req.body;

    const startDate = new Date(fromDate);
    const endDate = new Date(toDate);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    const query = {
      branch,
      createdAt: {        // ✅ fixed: was createAt
        $gte: startDate,
        $lte: endDate,
      },
    };

    if (accountNo && accountNo !== "") {
      query.accountNo = accountNo;   // ✅ fixed: removed Number()
    }

    const result = await schema.find(query);
    return res.json(result);
  } catch (error) {
    console.error("filterData error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
      error: error.message,
    });
  }
};

/**
 * 3. UPDATE DATA (generic)
 */
const updateData = async (req, res, schema) => {
  try {
    const { id } = req.params;
    const dbRes = await dbService.updateRecord(id, req.body, schema);

    return res.status(200).json({
      message: "Data updated successfully",
      success: true,
      data: dbRes,
    });
  } catch (error) {
    console.error("updateData error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
      error: error.message,
    });
  }
};

/**
 * 4. DELETE DATA (generic)
 */
const deleteData = async (req, res, schema) => {
  try {
    const { id } = req.params;
    const dbRes = await dbService.deleteRecord(id, schema);

    return res.status(200).json({
      message: "Data deleted successfully",
      success: true,
      data: dbRes,
    });
  } catch (error) {
    console.error("deleteData error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
      error: error.message,
    });
  }
};

/**
 * 5. FIND BY ACCOUNT NO (generic helper used in your code)
 */
const findByAccountNo = async (req, res, schema) => {
  try {
    const query = req.body; // { accountNo, branch }
    const dbRes = await dbService.findOneRecord(query, schema);
    return res.status(200).json({
      message: "Record found!",
      success: true,
      data: dbRes,
    });
  } catch (err) {
    console.error("findByAccountNo error:", err);
    return res.status(500).json({
      message: "Internal server error!",
      success: false,
      error: err.message,
    });
  }
};

/**
 * 6. TRANSACTION SUMMARY
 */
const getTransactionSummary = async (req, res, schema) => {
  const { branch, accountNo } = req.query;

  const matchStage = {};
  if (branch) matchStage.branch = branch;
  if (accountNo) matchStage.accountNo = accountNo; // accountNo is String in your model

  try {
    const pipeline = [];

    if (Object.keys(matchStage).length > 0) {
      pipeline.push({ $match: matchStage });
    }

    pipeline.push(
      {
        $group: {
          _id: null,
          totalCredit: {
            $sum: {
              $cond: [{ $eq: ["$transactionType", "cr"] }, "$transactionAmount", 0],
            },
          },
          totalDebit: {
            $sum: {
              $cond: [{ $eq: ["$transactionType", "dr"] }, "$transactionAmount", 0],
            },
          },
          creditCount: {
            $sum: {
              $cond: [{ $eq: ["$transactionType", "cr"] }, 1, 0],
            },
          },
          debitCount: {
            $sum: {
              $cond: [{ $eq: ["$transactionType", "dr"] }, 1, 0],
            },
          },
          totalTransactions: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          totalCredit: 1,
          totalDebit: 1,
          creditCount: 1,
          debitCount: 1,
          totalTransactions: 1,
          balance: { $subtract: ["$totalCredit", "$totalDebit"] },
        },
      }
    );

    const summary = await schema.aggregate(pipeline);

    if (!summary || summary.length === 0) {
      return res.status(404).json({
        message: "No matching transactions found",
        success: false,
        data: null,
      });
    }

    return res.status(200).json({
      message: "Summary fetched successfully",
      success: true,
      data: summary[0],
    });
  } catch (error) {
    console.error("getTransactionSummary error:", error);
    return res.status(500).json({
      message: "Error calculating summary",
      success: false,
      error: error.message,
    });
  }
};

/**
 * 7. PAGINATED TRANSACTIONS
 *    - Used by TransactionTable component
 */
const getPaginatedTransactions = async (req, res, schema) => {
  try {
    const { accountNo, branch, page = 1, pageSize = 10 } = req.query;

    const filter = {};
    if (accountNo) filter.accountNo = accountNo;
    if (branch) filter.branch = branch;

    const pageNum = parseInt(page, 10);
    const limit = parseInt(pageSize, 10);
    const skip = (pageNum - 1) * limit;

    const [transactions, total] = await Promise.all([
      schema
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      schema.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: transactions,
      total,
      page: pageNum,
      pageSize: limit,
    });
  } catch (error) {
    console.error("getPaginatedTransactions error:", error);
    return res.status(500).json({
      message: "Error fetching transactions",
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  getData,
  createData,
  updateData,
  deleteData,
  findByAccountNo,
  getTransactionSummary,
  getPaginatedTransactions,
  filterData,
};
