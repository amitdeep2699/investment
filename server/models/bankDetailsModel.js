const mongoose = require("mongoose");

const bankDetailsSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    bankName: {
        type: String,
        required: true,
    },
    accountName: {
        type: String,
        required: true,
    },
    accountNumber: {
        type: String,
        required: true,
    },
    ifscCode: {
        type: String,
        required: true,
    },
    transactionPassword: {
        type: String,
        required: true,
    },
    isSelected: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

module.exports = mongoose.model("BankDetails", bankDetailsSchema);
