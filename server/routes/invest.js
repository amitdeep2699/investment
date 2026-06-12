const router = require("express").Router();
const jwt = require("jsonwebtoken");
const SHA256 = require("crypto-js/sha256");
const { verifyTokenAndAdmin } = require("./verifyToken");
const Admin = require("../models/admin");
const Invest = require("../models/investModel");

//create invest
router.post("/create", verifyTokenAndAdmin, async (req, res) => {
    try {
        const { name, type, eachPrice, dailyEarning, minimumCopies, numberOfDays } = req.body;
        if (!name || !type || !eachPrice || !dailyEarning || !minimumCopies || !numberOfDays) {
            return res.status(400).json({ status: 400, msg: "Please enter all fields" });
        }
        const totalRevenue = Number(dailyEarning) * Number(numberOfDays);
        const invest = new Invest({
            userId: req.user.id,
            name,
            type,
            eachPrice,
            dailyEarning,
            minimumCopies,
            numberOfDays,
            totalRevenue,
        });
        await invest.save();
        res.status(201).json({ status: 201, msg: "Invest created successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
    }
});

//update invest
router.put("/update/:id", verifyTokenAndAdmin, async (req, res) => {
    try {   
        const invest = await Invest.findById(req.params.id);
        if (!invest) {
            return res.status(404).json({ status: 404, msg: "Invest not found" });
        }
        const { name, type, eachPrice, dailyEarning, minimumCopies, numberOfDays } = req.body;
        if (!name || !type || !eachPrice || !dailyEarning || !minimumCopies || !numberOfDays) {
            return res.status(400).json({ status: 400, msg: "Please enter all fields" });
        }
        const totalRevenue = Number(dailyEarning) * Number(numberOfDays);
        invest.name = name;
        invest.type = type;
        invest.eachPrice = eachPrice;
        invest.dailyEarning = dailyEarning;
        invest.minimumCopies = minimumCopies;
        invest.numberOfDays = numberOfDays;
        invest.totalRevenue = totalRevenue;
        await invest.save();
        res.status(200).json({ status: 200, msg: "Invest updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
    }
});

//delete invest
router.delete("/delete/:id", verifyTokenAndAdmin, async (req, res) => {
    try {
        const invest = await Invest.findById(req.params.id);
        if (!invest) {
            return res.status(404).json({ status: 404, msg: "Invest not found" });
        }
        await invest.remove();
        res.status(200).json({ status: 200, msg: "Invest deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
    }
});

// get all invests
router.get("/all", async (req, res) => {
    try {
        const invests = await Invest.find().populate("userId", "name mobile");
        res.status(200).json({ status: 200, msg: "Invests fetched successfully", invests });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
    }
});

// get invest by id
router.get("/:id", async (req, res) => {
    try {
        const invest = await Invest.findById(req.params.id).populate("userId", "name mobile");
        if (!invest) {
            return res.status(404).json({ status: 404, msg: "Invest not found" });
        }
        res.status(200).json({ status: 200, msg: "Invest fetched successfully", invest });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
    }
});

// change invest status
router.put("/status/:id", verifyTokenAndAdmin, async (req, res) => {
    try {
        const invest = await Invest.findById(req.params.id);
        if (!invest) {
            return res.status(404).json({ status: 404, msg: "Invest not found" });
        }
        invest.status = req.body.status;
        await invest.save();
        res.status(200).json({ status: 200, msg: "Invest status updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
    }
});



module.exports = router;