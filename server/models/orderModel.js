const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
{
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  investId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Invest",
    required: true,
  },

  // Number of copies user bought
  numberOfCopies: {
    type: Number,
    required: true,
    min: 1,
  },

  // Price per copy at purchase time
  eachPrice: {
    type: Number,
    required: true,
  },

  // Daily earning per copy
  dailyEarning: {
    type: Number,
    required: true,
  },

  // Total invested amount
  totalAmount: {
    type: Number,
    required: true,
  },

  // Total earning expected (optional but useful)
  totalRevenue: {
    type: Number,
  },

  // How many days plan runs
  durationDays: {
    type: Number,
  },

  // Track how many days completed
  completedDays: {
    type: Number,
    default: 0,
  },

  // Total earned so far
  totalEarned: {
    type: Number,
    default: 0,
  },

  // Order status
  status: {
    type: String,
    enum: ["active", "completed", "cancelled"],
    default: "active",
  },

  // Last income credited date
  lastPayoutDate: {
    type: Date,
  },

  // Purchase date
  date: {
    type: Date,
    default: Date.now,
  },

},
{ timestamps: true }
);

module.exports = mongoose.model("Orders", orderSchema);