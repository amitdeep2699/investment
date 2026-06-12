const mongoose = require("mongoose");

const rechargeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    channel: {
        type: String,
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

module.exports = mongoose.model("Recharge", rechargeSchema);
