import express from "express";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import Ebook from "../models/Ebook.js";
import Order from "../models/Order.js";

const router = express.Router();

// Middleware for verifying admin token
function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Token missing" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

/* ✅ GET admin profile */
router.get("/profile", auth, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select("-password");
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    res.json(admin);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* ✅ GET all ebooks (admin view) */
router.get("/ebooks", auth, async (req, res) => {
  try {
    const ebooks = await Ebook.find().sort({ createdAt: -1 });
    res.json(ebooks);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch ebooks" });
  }
});

/* ✅ GET all orders (admin view) */
router.get("/orders", auth, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("ebookId", "title price")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

/* ✅ GET order by ID */
router.get("/order/:id", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "ebookId",
      "title price"
    );
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch order" });
  }
});

export default router;
