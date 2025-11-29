const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
  {
    fullname: {
      type: String,
      required: true,
      trim: true
    },
    mobile: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      lowercase: true
    },
    password: {
      type: String,
      required: true
    },
    profile: {
      type: String,
      default: "bankImages/dummy.jpg"
    },
    key: {
      type: String,
      trim: true
    },
    address: {
      type: String,
      trim: true
    },
    branch: {
      type: String,
      trim: true
    },
    userType: {
      type: String,
      default: "employee",
      enum: ["admin", "employee", "customer"]  // OPTIONAL BEST PRACTICE
    },
    isActive: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// -------------- PASSWORD HASHING MIDDLEWARE -----------------
userSchema.pre("save", async function (next) {
  // Only hash the password if modified or new
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// ---------------- EXCLUDE PASSWORD IN RESPONSE ----------------
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model("User", userSchema);
