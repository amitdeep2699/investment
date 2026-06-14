const router = require("express").Router();
const { verifyTokenAndUser, verifyTokenAndAdmin } = require("./verifyToken");
const Withdraw = require("../models/WithdrawModel");
const BankDetails = require("../models/bankDetailsModel");

// create withdraw request for current user
router.post("/create", verifyTokenAndUser, async (req, res) => {
  try {
    const { bankId, amount } = req.body;
    if (!bankId || !amount) {
      return res.status(400).json({ status: 400, msg: "Please provide bankId and amount" });
    }

    const bank = await BankDetails.findOne({ _id: bankId, userId: req.user.id });
    if (!bank) {
      return res.status(404).json({ status: 404, msg: "Bank account not found for this user" });
    }

    const withdraw = new Withdraw({
      bankId,
      userId: req.user.id,
      amount,
      status: "pending",
    });

    await withdraw.save();
    res.status(201).json({ status: 201, msg: "Withdraw request created successfully", withdraw });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// get all withdraws for current user
router.get("/", verifyTokenAndUser, async (req, res) => {
  try {
    const withdraws = await Withdraw.find({ userId: req.user.id }).populate("bankId");
    res.status(200).json({ status: 200, msg: "Withdraws fetched successfully", withdraws });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// get withdraw request by id for current user
router.get("/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const withdraw = await Withdraw.findOne({ _id: req.params.id, userId: req.user.id }).populate("bankId");
    if (!withdraw) {
      return res.status(404).json({ status: 404, msg: "Withdraw request not found" });
    }
    res.status(200).json({ status: 200, msg: "Withdraw fetched successfully", withdraw });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// update withdraw request for current user
router.put("/update/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const { amount, bankId } = req.body;
    const withdraw = await Withdraw.findOne({ _id: req.params.id, userId: req.user.id });
    if (!withdraw) {
      return res.status(404).json({ status: 404, msg: "Withdraw request not found" });
    }

    if (bankId) {
      const bank = await BankDetails.findOne({ _id: bankId, userId: req.user.id });
      if (!bank) {
        return res.status(404).json({ status: 404, msg: "Bank account not found for this user" });
      }
      withdraw.bankId = bankId;
    }
    if (typeof amount !== "undefined") withdraw.amount = amount;
    await withdraw.save();

    res.status(200).json({ status: 200, msg: "Withdraw request updated successfully", withdraw });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// cancel withdraw request for current user
router.delete("/delete/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const withdraw = await Withdraw.findOne({ _id: req.params.id, userId: req.user.id });
    if (!withdraw) {
      return res.status(404).json({ status: 404, msg: "Withdraw request not found" });
    }
    await withdraw.remove();
    res.status(200).json({ status: 200, msg: "Withdraw request deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// admin: get all withdraws
router.get("/all", verifyTokenAndAdmin, async (req, res) => {
  try {
    const withdraws = await Withdraw.find().populate("bankId");
    res.status(200).json({ status: 200, msg: "All withdraws fetched successfully", withdraws });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// admin: update withdraw status
router.put("/status/:id", verifyTokenAndAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["success", "failed", "pending"].includes(status)) {
      return res.status(400).json({ status: 400, msg: "Invalid status value" });
    }
    const withdraw = await Withdraw.findById(req.params.id);
    if (!withdraw) {
      return res.status(404).json({ status: 404, msg: "Withdraw request not found" });
    }
    withdraw.status = status;
    await withdraw.save();
    res.status(200).json({ status: 200, msg: "Withdraw status updated successfully", withdraw });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

module.exports = router;
