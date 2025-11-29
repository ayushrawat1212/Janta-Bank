const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema(
  {
    branchName: {
      type: String,
      required: true,
      trim: true,
      unique: true   // Recommended to avoid duplicates
    },
    key: {
      type: String,
      trim: true
    },
    branchAddress: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Branch', branchSchema);
