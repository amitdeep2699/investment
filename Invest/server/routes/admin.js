const router = require("express").Router();
const {
  generateOrderID,
  generateEnquieryID,
  generateProposalID,
} = require("../lib/ammo");
const jwt = require("jsonwebtoken");
const Admin = require("../models/admin");
const SHA256 = require("crypto-js/sha256");
const Supplier = require("../models/supplier");
const Customer = require("../models/customer");
const BussinessInfo = require("../models/bussinessInfo");
const RasieTicket = require("../models/raiseTicket");
const AdminBussinessInfo = require("../models/adminBussinessInfo");
const CustomerInvoice = require("../models/customerInvoice");
const Orders = require("../models/orders");
const { verifyTokenAndAdmin } = require("./verifyToken");
const AdminSupportInfo = require("../models/adminSupportInfo");

// admin register"

// admin login

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res
        .status(401)
        .json({ status_code: 400, message: "Invalid email or password" });
    }
    const hashedPassword = SHA256(password).toString();
    if (admin.password !== hashedPassword) {
      return res
        .status(401)
        .json({ status_code: 401, message: "Invalid email or password" });
    }
    const access_token = jwt.sign(
      {
        id: admin._id,
        name: admin.name,
        type: "admin",
        email: admin.email,
      },
      process.env.JWT_SK,
      {
        expiresIn: "3d",
      }
    );

    res.status(200).json({
      status_code: 200,
      message: "Supplier logged in successfully",
      access_token,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});

// me data
router.get("/me", verifyTokenAndAdmin, async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id);
    res.status(200).json({
      status_code: 200,
      message: "Admin fetched successfully",
      admin,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});

//update me data
router.put("/me", verifyTokenAndAdmin, async (req, res) => {
  try {
    const admin = await Admin.findByIdAndUpdate(req.user.id, req.body, {
      new: true,
    });
    res.status(200).json({
      status_code: 200,
      message: "Admin updated successfully",
      admin,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});

// add admin bussiness information
router.post("/bussiness-info", verifyTokenAndAdmin, async (req, res) => {});

// admin change password by checking current password

router.put("/change-password", verifyTokenAndAdmin, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  try {
    const admin = await Admin.findById(req.user.id);
    const hashedPassword = SHA256(currentPassword).toString();
    if (admin.password !== hashedPassword) {
      return res
        .status(401)
        .json({ status_code: 401, message: "Invalid current password" });
    }
    admin.password = SHA256(newPassword).toString();
    await admin.save();
    res
      .status(200)
      .json({ status_code: 200, message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});

// list suppliers from Supplier collection
router.get("/suppliers", verifyTokenAndAdmin, async (req, res) => {
  try {
    const suppliers = await Supplier.find();
    const AllData = await Promise.all(
      suppliers.map(async (item) => {
        const businessInfo = await BussinessInfo.find({
          supplierId: item?._id,
        });
        return { ...item.toObject(), businessInfo }; // Convert item to object if necessary
      })
    );
    res.status(200).json({
      status_code: 200,
      message: "Suppliers fetched successfully",
      suppliers: AllData,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});

// list customers from Customer collection
router.get("/customers", verifyTokenAndAdmin, async (req, res) => {
  try {
    const customers = await Customer.find();
    res.status(200).json({
      status_code: 200,
      message: "Customers fetched successfully",
      customers,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});

//RasieTicket crud

router.get("/raiseTicket/list", verifyTokenAndAdmin, async (req, res) => {
  try {
    const raiseTicket = await RasieTicket.find();
    res.status(200).json({
      status_code: 200,
      message: "RaiseTicket fetched successfully",
      raiseTicket,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});
router.post("/raiseTicket/add", verifyTokenAndAdmin, async (req, res) => {
  try {
    const raiseTicket = await RasieTicket.create(req.body);
    res.status(200).json({
      status_code: 200,
      message: "RaiseTicket created successfully",
      raiseTicket,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});
router.delete("/raiseTicket/:id", verifyTokenAndAdmin, async (req, res) => {
  try {
    const raiseTicket = await RasieTicket.findByIdAndDelete(req.params.id);
    res.status(200).json({
      status_code: 200,
      message: "RaiseTicket deleted successfully",
      raiseTicket,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});
router.put("/raiseTicket/:id", verifyTokenAndAdmin, async (req, res) => {
  try {
    const raiseTicket = await RasieTicket.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json({
      status_code: 200,
      message: "RaiseTicket updated successfully",
      raiseTicket,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});
router.get("/raiseTicket/:id", verifyTokenAndAdmin, async (req, res) => {
  try {
    const raiseTicket = await RasieTicket.findById(req.params.id);
    res.status(200).json({
      status_code: 200,
      message: "RaiseTicket fetched successfully",
      raiseTicket,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});

// create customer account
router.post("/registerCustomer", async (req, res) => {
  const customerExist = await Customer.findOne({ email: req.body.email });
  if (customerExist) {
    return res.status(400).json({
      message: "Email already exists",
      status_code: 400,
    });
  }
  const newCustomer = new Customer({
    name: req.body.name,
    email: req.body.email,
    password: SHA256(req.body.password).toString(),
    mobile: req.body.mobile,
    address: req.body.address,
    pin: req.body.pin,
  });
  newCustomer
    .save()
    .then((newCustomer) => {
      res.status(200).json({
        message: "Customer registered successfully",
        newCustomer,
        status_code: 200,
      });
    })
    .catch((err) => {
      res.status(500).json({
        message: "Error registering Customer",
        error: err,
        status_code: 500,
      });
    });
});
// update account
router.put("/updateCustomer/:id", async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.status(200).json({
      message: "Customer updated successfully",
      customer,
      status_code: 200,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating Customer",
      error: error.message,
      status_code: 500,
    });
  }
});

//create supplier account
router.post("/registerSupplier", async (req, res) => {
  try {
    const supplierExist = await Supplier.findOne({ email: req.body.email });
    if (supplierExist) {
      return res.status(400).json({
        message: "Email already exists",
        status_code: 400,
      });
    }
    const supplier = new Supplier({
      first_name: req.body.first_name,
      last_name: req.body.last_name,
      email: req.body.email,
      mobile: req.body.mobile,
      password: SHA256(req.body.password),
    });
    const savedSupplier = await supplier.save();
    res.status(200).json({
      message: "Supplier registered successfully",
      supplier: savedSupplier,
      status_code: 200,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error registering supplier and business info",
      error: err.message,
      status_code: 500,
    });
  }
});
// update supplier
router.put("/updateSupplier/:id", async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.status(200).json({
      message: "Supplier updated successfully",
      supplier,
      status_code: 200,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error updating Supplier",
      error: error.message,
      status_code: 500,
    });
  }
});

// add admin bussiness information AdminBussinessInfo

router.post("/bussinessInfo", verifyTokenAndAdmin, async (req, res) => {
  try {
    const adminBussinessInfo = await AdminBussinessInfo.create({
      ...req.body,
      adminId: req.user.id,
    });
    res.status(200).json({
      status_code: 200,
      message: "BussinessInfo created successfully",
      adminBussinessInfo,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});
//update bussiness info
router.put("/bussinessInfo/:id", verifyTokenAndAdmin, async (req, res) => {
  try {
    const adminBussinessInfo = await AdminBussinessInfo.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json({
      status_code: 200,
      message: "BussinessInfo updated successfully",
      adminBussinessInfo,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});

// get bussiness information
router.get("/bussiness-info", verifyTokenAndAdmin, async (req, res) => {
  try {
    const adminBussinessInfo = await AdminBussinessInfo.find();
    res.status(200).json({
      status_code: 200,
      message: "BussinessInfo fetched successfully",
      adminBussinessInfo,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});

//add admin support information
router.post("/supportInfo", verifyTokenAndAdmin, async (req, res) => {
  try {
    const adminSupportInfo = await AdminSupportInfo.create({
      ...req.body,
      adminId: req.user.id,
    });
    res.status(200).json({
      status_code: 200,
      message: "SupportInfo created successfully",
      adminSupportInfo,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});
//update admin support information
router.put("/supportInfo/:id", verifyTokenAndAdmin, async (req, res) => {
  try {
    const adminSupportInfo = await AdminSupportInfo.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json({
      status_code: 200,
      message: "SupportInfo updated successfully",
      adminSupportInfo,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});
//get support information
router.get("/support-info", verifyTokenAndAdmin, async (req, res) => {
  try {
    const adminSupportInfo = await AdminSupportInfo.find();
    res.status(200).json({
      status_code: 200,
      message: "SupportInfo fetched successfully",
      adminSupportInfo,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});

//get all customer invoice
router.get("/customerInvoice", verifyTokenAndAdmin, async (req, res) => {
  try {
    const customerInvoice = await CustomerInvoice.find();
    const AllData = await Promise.all(
      customerInvoice.map(async (item) => {
        const orderDetails = await Orders.findById(item?.orderId);
        return { ...item.toObject(), orderDetails }; // Convert item to object if necessary
      })
    );
    res.status(200).json({
      status_code: 200,
      message: "CustomerInvoice fetched successfully",
      AllData,
    });
  } catch (error) {
    res.status(500).json({ status_code: 500, message: error.message });
  }
});

module.exports = router;
