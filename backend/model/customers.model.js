// backend/model/customers.model.js
const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    accountNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    fullname: {
      type: String,
      required: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    fatherName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      lowercase: true,
    },
    dob: {
      type: String,
      required: true,
    },
    gender: {
      type: String,
      required: true,
    },
    currency: {
      type: String,
      required: true,
    },

    key: String,

    // ✅ MUST MATCH FRONTEND FIELD NAMES
    customerProfile: {
      type: String,
      default: "bankImages/dummy.jpeg",
    },
    signature: {
      type: String,
      default: "bankImages/dummy.jpeg",
    },
    document: {
      type: String,
      default: "bankImages/dummy.jpeg",
    },

    finalBalance: {
      type: Number,
      default: 0,
    },

    address: {
      type: String,
      required: true,
    },

    userType: {
      type: String,
      default: "customer",
    },

    branch: {
      type: String,
      required: true,
    },

    createdBy: {
      type: String,
      required: true,
    },

    // ✅ Used for linking login user to customer
    customerLoginId: {
      type: String,
    },

    isActive: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);
