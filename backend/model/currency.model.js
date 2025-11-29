const mongoose = require('mongoose');

const currencySchema = new mongoose.Schema(
  {
    currencyName: {
      type: String,
      required: true,
      trim: true,
      unique: true, // prevent duplicate currency names
    },
    key: {
      type: String,
      trim: true,
    },
    currencyDescription: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// 🔥 Important: Use lowercase 'currency' so your API & model stay consistent
module.exports = mongoose.model('currency', currencySchema);
