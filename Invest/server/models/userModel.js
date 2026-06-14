const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true,
    },
    mobile: {
        type: String,
        required: true,
        unique: true,
    },
    refCode: {
        type: String,
    },
    productIncome: {
        type: Number,
        default: 0,
    },
    rechargeBalance: {
        type: Number,
        default: 0,
    },
    withdrawBalance: {
        type: Number,
        default: 0,
    },
    myReferralCode: {
        type: String,
        default: () => `REF${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    },
    profile: {
        type: String,
    },
}, { timestamps: true });
module.exports = mongoose.model("User", userSchema);

