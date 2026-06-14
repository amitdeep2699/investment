const router = require("express").Router();
const { verifyTokenAndUser, verifyTokenAndAdmin } = require("./verifyToken");
const Orders = require("../models/orderModel");
const Invest = require("../models/investModel");
const User = require("../models/userModel");

// User: place an order
router.post("/create", verifyTokenAndUser, async (req, res) => {
  try {
    const { investId, numberOfCopies } = req.body;
    if (!investId || !numberOfCopies) {
      return res.status(400).json({ status: 400, msg: "Please provide investId and numberOfCopies" });
    }

    const invest = await Invest.findById(investId);
    if (!invest || invest.status !== "publish") {
      return res.status(404).json({ status: 404, msg: "Investment plan not found or not available" });
    }

    if (numberOfCopies < invest.minimumCopies) {
      return res.status(400).json({ status: 400, msg: `Minimum copies required: ${invest.minimumCopies}` });
    }

    const totalAmount = invest.eachPrice * numberOfCopies;
    const user = await User.findById(req.user.id);

    if (user.rechargeBalance < totalAmount) {
      return res.status(400).json({ status: 400, msg: "Insufficient balance" });
    }

    user.rechargeBalance -= totalAmount;
    await user.save();

    const order = new Orders({
      userId: req.user.id,
      investId,
      numberOfCopies,
      eachPrice: invest.eachPrice,
      dailyEarning: invest.dailyEarning * numberOfCopies,
      totalAmount,
      totalRevenue: invest.totalRevenue * numberOfCopies,
      durationDays: invest.numberOfDays,
    });

    await order.save();
    res.status(201).json({ status: 201, msg: "Order placed successfully", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// User: get own orders
router.get("/", verifyTokenAndUser, async (req, res) => {
  try {
    const orders = await Orders.find({ userId: req.user.id }).populate("investId", "name type");
    res.status(200).json({ status: 200, msg: "Orders fetched successfully", orders });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// User: get single order
router.get("/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const order = await Orders.findOne({ _id: req.params.id, userId: req.user.id }).populate("investId", "name type");
    if (!order) return res.status(404).json({ status: 404, msg: "Order not found" });
    res.status(200).json({ status: 200, msg: "Order fetched successfully", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// User: cancel an active order
router.delete("/cancel/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const order = await Orders.findOne({ _id: req.params.id, userId: req.user.id });
    if (!order) return res.status(404).json({ status: 404, msg: "Order not found" });
    if (order.status !== "active") {
      return res.status(400).json({ status: 400, msg: "Only active orders can be cancelled" });
    }

    order.status = "cancelled";
    await order.save();
    res.status(200).json({ status: 200, msg: "Order cancelled successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// Admin: get all orders
router.get("/admin/all", verifyTokenAndAdmin, async (req, res) => {
  try {
    const orders = await Orders.find()
      .populate("userId", "name mobile")
      .populate("investId", "name type");
    res.status(200).json({ status: 200, msg: "All orders fetched successfully", orders });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// Admin: update order status
router.put("/status/:id", verifyTokenAndAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["active", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({ status: 400, msg: "Invalid status value" });
    }

    const order = await Orders.findById(req.params.id);
    if (!order) return res.status(404).json({ status: 404, msg: "Order not found" });

    order.status = status;
    await order.save();
    res.status(200).json({ status: 200, msg: "Order status updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

module.exports = router;
