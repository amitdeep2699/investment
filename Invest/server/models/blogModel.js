const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: "userType",
    },
    userType: {
        type: String,
        enum: ["User", "Admin"],
        required: true,
    },
    mobile: {
        type: String,
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    uploads: {
        type: [String],
        default: [],
    },
    amountOptional: {
        type: Number,
        default: 0,
    },
    status: {
        type: String,
        default: "draft",
    },
    date: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model("Blog", blogSchema);
