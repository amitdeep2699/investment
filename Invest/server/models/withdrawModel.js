const mongoose = require("mongoose");

const withdrawSchema = new mongoose.Schema({
    bankId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "BankDetails",
        required: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        enum: ["success", "failed", "pending"],
        default: "pending",
    },
    date: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model("Withdraw", withdrawSchema);
