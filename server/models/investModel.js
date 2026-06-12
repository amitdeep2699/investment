const mongoose = require("mongoose");

const investSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ["steady", "tier", "vip"],
        required: true,
    },
    eachPrice: {
        type: Number,
        required: true,
    },
    minimumCopies: {
        type: Number,
        required: true,
    },
    dailyEarning: {
        type: Number,
        required: true,
    },
    numberOfDays: {
        type: Number,
        required: true,
    },
    totalRevenue: {
        type: Number,
        required: true,
    },
    profileImage: {
        type: String,
    },
    status: {
        type: String,
        enum: ["publish", "draft"],
        default: "draft",
    },
});
module.exports = mongoose.model("Invest", investSchema);