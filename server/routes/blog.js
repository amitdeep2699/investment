const router = require("express").Router();
const { verifyTokenAndUser, verifyTokenAndAdmin } = require("./verifyToken");
const Blog = require("../models/blogModel");

// create blog post for current user/admin
router.post("/create", verifyTokenAndUser, async (req, res) => {
  try {
    const { userId, userType, mobile, content, uploads, amountOptional, status } = req.body;
    if (!userId || !userType || !mobile || !content) {
      return res.status(400).json({ status: 400, msg: "Please enter all required fields" });
    }

    const blog = new Blog({
      userId,
      userType,
      mobile,
      content,
      uploads: Array.isArray(uploads) ? uploads : [],
      amountOptional: amountOptional || 0,
      status: status || "draft",
    });

    await blog.save();
    res.status(201).json({ status: 201, msg: "Blog created successfully", blog });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// get all blog posts for current user/admin
router.get("/", verifyTokenAndUser, async (req, res) => {
  try {
    const blogs = await Blog.find({ userId: req.user.id });
    res.status(200).json({ status: 200, msg: "Blogs fetched successfully", blogs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// get a blog post by id for current user/admin
router.get("/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const blog = await Blog.findOne({ _id: req.params.id, userId: req.user.id });
    if (!blog) {
      return res.status(404).json({ status: 404, msg: "Blog not found" });
    }
    res.status(200).json({ status: 200, msg: "Blog fetched successfully", blog });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// update a blog post for current user/admin
router.put("/update/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const { content, uploads, amountOptional, status, mobile } = req.body;
    const blog = await Blog.findOne({ _id: req.params.id, userId: req.user.id });
    if (!blog) {
      return res.status(404).json({ status: 404, msg: "Blog not found" });
    }
    if (content) blog.content = content;
    if (Array.isArray(uploads)) blog.uploads = uploads;
    if (typeof amountOptional !== "undefined") blog.amountOptional = amountOptional;
    if (status) blog.status = status;
    if (mobile) blog.mobile = mobile;

    await blog.save();
    res.status(200).json({ status: 200, msg: "Blog updated successfully", blog });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// delete a blog post for current user/admin
router.delete("/delete/:id", verifyTokenAndUser, async (req, res) => {
  try {
    const blog = await Blog.findOne({ _id: req.params.id, userId: req.user.id });
    if (!blog) {
      return res.status(404).json({ status: 404, msg: "Blog not found" });
    }
    await blog.remove();
    res.status(200).json({ status: 200, msg: "Blog deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

// get all blogs (admin only)
router.get("/all", verifyTokenAndAdmin, async (req, res) => {
  try {
    const blogs = await Blog.find();
    res.status(200).json({ status: 200, msg: "All blogs fetched successfully", blogs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 500, msg: "Internal server error" });
  }
});

module.exports = router;
