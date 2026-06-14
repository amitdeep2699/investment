const router = require("express").Router();
const { verifyTokenAndUser } = require("./verifyToken");
const BankDetails = require("../models/bankDetailsModel");

// create bank details for current user
router.post("/create", verifyTokenAndUser, async (req, res) => {
  try {
    const { bankName, accountName, accountNumber, ifscCode, transactionPassword } = req.body;
    if (!bankName || !accountName || !accountNumber || !ifscCode || !transactionPassword) {
      return res.status(400).json({ status: 400, msg: "Please enter all fields" });
    }

    const newBank = new BankDetails({
      userId: req.user.id,
      bankName,
      accountName,
      accountNumber,
      ifscCode,
      transactionPassword,
      isSelected: false,
    });

    await newBank.save();
    res.status(201).json({ status: 201, msg: "Bank details added successfully", bankDetails: newBank });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// get all bank details for current user
router.get("/", verifyTokenAndUser, async (req, res) => {
  try {
    const banks = await BankDetails.find({ userId: req.user.id });
    res.status(200).json({ status: 200, msg: "Bank details fetched successfully", banks });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// get selected bank details for current user
router.get("/selected", verifyTokenAndUser, async (req, res) => {
  try {
    const selectedBank = await BankDetails.findOne({ userId: req.user.id, isSelected: true });
    res.status(200).json({ status: 200, msg: "Selected bank fetched successfully", selectedBank });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// get bank details by id for current user
router.get("/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const bank = await BankDetails.findOne({ _id: req.params.id, userId: req.user.id });
    if (!bank) {
      return res.status(404).json({ status: 404, msg: "Bank details not found" });
    }
    res.status(200).json({ status: 200, msg: "Bank details fetched successfully", bank });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// update bank details for current user
router.put("/update/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const { bankName, accountName, accountNumber, ifscCode, transactionPassword } = req.body;
    if (!bankName || !accountName || !accountNumber || !ifscCode || !transactionPassword) {
      return res.status(400).json({ status: 400, msg: "Please enter all fields" });
    }

    const bank = await BankDetails.findOne({ _id: req.params.id, userId: req.user.id });
    if (!bank) {
      return res.status(404).json({ status: 404, msg: "Bank details not found" });
    }

    bank.bankName = bankName;
    bank.accountName = accountName;
    bank.accountNumber = accountNumber;
    bank.ifscCode = ifscCode;
    bank.transactionPassword = transactionPassword;

    await bank.save();
    res.status(200).json({ status: 200, msg: "Bank details updated successfully", bank });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// select a bank details record for current user
router.put("/select/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const bank = await BankDetails.findOne({ _id: req.params.id, userId: req.user.id });
    if (!bank) {
      return res.status(404).json({ status: 404, msg: "Bank details not found" });
    }

    await BankDetails.updateMany({ userId: req.user.id }, { isSelected: false });
    bank.isSelected = true;
    await bank.save();

    res.status(200).json({ status: 200, msg: "Selected bank updated successfully", selectedBank: bank });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// delete bank details for current user
router.delete("/delete/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const bank = await BankDetails.findOne({ _id: req.params.id, userId: req.user.id });
    if (!bank) {
      return res.status(404).json({ status: 404, msg: "Bank details not found" });
    }

    await bank.remove();
    res.status(200).json({ status: 200, msg: "Bank details deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

module.exports = router;
