// model/branding.model.js
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const brandingSchema = new Schema({
    bankName: { type: String, required: true },
    bankTagline: { type: String },
    bankLogo: { type: String, default: "bankImages/dummy.jpg" },
    bankAccountNo: { type: String },
    bankAccountTransactionId: { type: String },
    bankAddress: { type: String },
    bankLinkedin: { type: String },
    bankTwitter: { type: String },
    bankFacebook: { type: String },
    bankDesc: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('branding', brandingSchema);
