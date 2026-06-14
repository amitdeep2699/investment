const router = require("express").Router();
const jwt = require("jsonwebtoken");
const SHA256 = require("crypto-js/sha256");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { verifyTokenAndUser } = require("./verifyToken");
const User = require("../models/userModel");

// Set up multer storage
const storage = multer.diskStorage({
  destination: "./uploads/",
  filename: function (req, file, cb) {
    cb(null, file.fieldname + "-" + Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5000000 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    // Check file type (optional)
    cb(null, true);
  },
});


//signup
router.post("/signup", async (req, res) => {
  try {
    const { name, password, mobile, refCode } = req.body;
    if (!name || !password) {
      return res.status(400).json({ status: 400, msg: "Please enter all fields" });
    }   
    const existingUser = await User.findOne({ mobile });
    if (existingUser) {
      return res.status(400).json({ status: 400, msg: "User already exists" });
    }   
    const hashedPassword = SHA256(password).toString();
    const user = new User({
      name,
      password: hashedPassword,
      mobile,
      refCode,
    });
    await user.save();
    res.status(201).json({ status: 201, msg: "User created successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

//login
router.post("/login", async (req, res) => {
    try {
        const { mobile, password } = req.body;
        if (!mobile || !password) {
            return res.status(400).json({ status: 400, msg: "Please enter all fields" });
        }
        const user = await User.findOne({ mobile });
        if (!user) {
            return res.status(400).json({ status: 400, msg: "User does not exist" });
        }   
        const hashedPassword = SHA256(password).toString();
        if (hashedPassword !== user.password) {
            return res.status(400).json({ status: 400,  msg: "Invalid credentials" });
        }
        const access_token = jwt.sign(
              {
                id: user._id,
                mobile: user.mobile,
                name: user.name,
                type: "user",
              },
              process.env.JWT_SK,
              {
                expiresIn: "3d",
              }
            );
        res.status(200).json({ status: 200, msg: "Login successful", access_token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
    }
});

//me data   
router.get("/me", verifyTokenAndUser, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ status: 404, msg: "User not found" });
        }
        res.status(200).json({ status: 200, msg: "User data fetched successfully", user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
        }
    });

//update profile
router.put("/updateProfile", verifyTokenAndUser, async (req, res) => {
    try {
        const { name, password } = req.body;
        const updateData = {};
        if (name) updateData.name = name;
        if (password) {
            updateData.password = SHA256(password).toString();
        }
        const user = await User.findByIdAndUpdate(req.user.id, updateData, { new: true }).select("-password");
        if (!user) {
            return res.status(404).json({ status: 404, msg: "User not found" });
        }
        res.status(200).json({ status: 200, msg: "Profile updated successfully", user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
    }
});

// update profile picture
router.put("/updateProfilePicture", verifyTokenAndUser, async (req, res) => {
    try {   
        const { profilePicture } = req.body;
        if (!profilePicture) {
            return res.status(400).json({ status: 400, msg: "Please provide a profile picture URL" });
        }
        const user = await User.findByIdAndUpdate(req.user.id, { profilePicture }, { new: true }).select("-password");
        if (!user) {
            return res.status(404).json({ status: 404, msg: "User not found" });
        }
        res.status(200).json({ status: 200, msg: "Profile picture updated successfully", user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
    }
});

// upload profile picture
router.post("/uploadProfilePicture", verifyTokenAndUser, upload.single("profilePicture"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ status: 400, msg: "No file uploaded" });
        }
        const oldPath = path.join(__dirname, "../uploads", req.file.filename);
        const newName = `${req.user.id}_${req.file.originalname}`;
        const newPath = path.join(__dirname, "../uploads", newName);
        fs.rename(oldPath, newPath, (err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ status: 500, msg: "Error renaming file" });
            }
            const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${newName}`;
            User.findByIdAndUpdate(req.user.id, { profilePicture: fileUrl }, { new: true }).select("-password").then((user) => {
                if (!user) {
                    return res.status(404).json({ status: 404, msg: "User not found" });
                }
                res.status(200).json({ status: 200, msg: "Profile picture uploaded successfully", user });
            }).catch((error) => {
                console.error(error);
                res.status(500).json({ status: 500, msg: "Internal server error" });
            });
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
    }
});

//update password
router.put("/updatePassword", verifyTokenAndUser, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        if (!oldPassword || !newPassword) {
            return res.status(400).json({ status: 400, msg: "Please enter all fields" });
        }
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ status: 404, msg: "User not found" });
        }
        const hashedOldPassword = SHA256(oldPassword).toString();
        if (hashedOldPassword !== user.password) {
            return res.status(400).json({ status: 400, msg: "Invalid old password" });
        }
        const hashedNewPassword = SHA256(newPassword).toString();
        user.password = hashedNewPassword;
        await user.save();
        res.status(200).json({ status: 200, msg: "Password updated successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 500, msg: "Internal server error" });
    }
});




module.exports = router;