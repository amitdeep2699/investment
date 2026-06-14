const router = require("express").Router();
const { verifyTokenAndUser, verifyTokenAndAdmin } = require("./verifyToken");
const Recharge = require("../models/rechargeModel");

// Create recharge request for current user
router.post("/create", verifyTokenAndUser, async (req, res) => {
  try {
    const { amount, channel } = req.body;
    if (!amount || !channel) {
      return res.status(400).json({ status: 400, msg: "Please provide amount and channel" });
    }

    const recharge = new Recharge({
      userId: req.user.id,
      amount,
      channel,
      status: "pending",
    });

    await recharge.save();
    res.status(201).json({ status: 201, msg: "Recharge request created successfully", recharge });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// Get all recharge requests for current user
router.get("/", verifyTokenAndUser, async (req, res) => {
  try {
    const recharges = await Recharge.find({ userId: req.user.id });
    res.status(200).json({ status: 200, msg: "Recharges fetched successfully", recharges });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// Get recharge by id for current user
router.get("/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const recharge = await Recharge.findOne({ _id: req.params.id, userId: req.user.id });
    if (!recharge) {
      return res.status(404).json({ status: 404, msg: "Recharge not found" });
    }
    res.status(200).json({ status: 200, msg: "Recharge fetched successfully", recharge });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// Update recharge request for current user
router.put("/update/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const { amount, channel, status } = req.body;
    const recharge = await Recharge.findOne({ _id: req.params.id, userId: req.user.id });
    if (!recharge) {
      return res.status(404).json({ status: 404, msg: "Recharge not found" });
    }

    if (typeof amount !== "undefined") recharge.amount = amount;
    if (typeof channel !== "undefined") recharge.channel = channel;
    if (typeof status !== "undefined") recharge.status = status;
    await recharge.save();

    res.status(200).json({ status: 200, msg: "Recharge updated successfully", recharge });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// Delete recharge request for current user
router.delete("/delete/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const recharge = await Recharge.findOne({ _id: req.params.id, userId: req.user.id });
    if (!recharge) {
      return res.status(404).json({ status: 404, msg: "Recharge not found" });
    }
    await recharge.remove();
    res.status(200).json({ status: 200, msg: "Recharge deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// Admin: get all recharges
router.get("/all", verifyTokenAndAdmin, async (req, res) => {
  try {
    const recharges = await Recharge.find();
    res.status(200).json({ status: 200, msg: "All recharges fetched successfully", recharges });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

module.exports = router;
