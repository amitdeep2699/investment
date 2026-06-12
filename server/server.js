const express = require("express");
const multer = require("multer");
const path = require("path");

const { default: mongoose } = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const user_router = require("./routes/user");
const bankDetailsRouter = require("./routes/bankDetails");
const blogRouter = require("./routes/blog");
const withdrawRouter = require("./routes/withdraw");
const rechargeRouter = require("./routes/recharge");
const investRouter = require("./routes/invest");
const orderRouter = require("./routes/order");
const jwt = require('jsonwebtoken');


const {
  MONGO_URL,
  API_PORT,
} = process.env;
const app = express();

// Set static folder
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
//
app.use(cors());

app.use(express.json());
app.use("/user", user_router);
app.use("/bankDetails", bankDetailsRouter);
app.use("/blog", blogRouter);
app.use("/withdraw", withdrawRouter);
app.use("/recharge", rechargeRouter);
app.use("/invest", investRouter);
app.use("/order", orderRouter);


mongoose
  .connect(MONGO_URL)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    process.exit(1); // Exit the process with an error code of 1 (indicating an error)
  });


  const storage = multer.diskStorage({
  destination: "./uploads/",
  filename: function (req, file, cb) {
    cb(
      null,
      file.fieldname + "-" + Date.now() + path.extname(file.originalname)
    );
  },
});

// Initialize upload
const upload = multer({
  storage: storage,
  limits: { fileSize: 2000000 }, // 2MB file size limit
  fileFilter: function (req, file, cb) {
    cb(null, true);
  },
}).single("myFile");



app.post("/upload", (req, res) => {
  upload(req, res, (err) => {
    if (err) {
      res.status(400).json({ msg: err });
    } else {
      if (req.file == undefined) {
        res.status(400).json({ msg: "Error: No File Selected!" });
      } else {
        const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${
          req.file.filename
        }`;
        res.status(200).json({
          msg: "File Uploaded!",
          fileUrl: fileUrl,
        });
      }
    }
  });
});

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(API_PORT, () => {
  console.log(`Server is running on port ${API_PORT}`);
  // sendMailService();
});
