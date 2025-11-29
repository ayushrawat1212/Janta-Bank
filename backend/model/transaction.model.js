// backend/model/transaction.model.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const transactionSchema = new Schema(
  {
    transactionType: {
      type: String,
      enum: ["cr", "dr"],
      required: true,
    },
    transactionAmount: {
      type: Number,
      required: true,
      min: [0, "transactionAmount must be positive"],
    },
    reference: {
      type: String,
      trim: true,
    },
    currentBalance: {
      type: Number,
      required: true,
    },
    accountNo: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    key: {
      type: String,
      trim: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    branch: {
      type: String,
      index: true,
    },
    createdBy: String, // employee email
  },
  { timestamps: true }
);

// optional compound indexes could be added as needed
// transactionSchema.index({ branch: 1, transactionType: 1 });

module.exports = mongoose.model("Transaction", transactionSchema);
