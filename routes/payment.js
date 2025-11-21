import dotenv from "dotenv";
dotenv.config(); // <-- ensure env loads here also

import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import Order from "../models/Order.js";
import Ebook from "../models/Ebook.js";

const router = express.Router();
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// router.post("/create-order", async (req, res) => {
//   const { ebookId, buyerContact } = req.body;
//   const ebook = await Ebook.findById(ebookId);
//   if (!ebook) return res.status(404).json({ error: "Ebook not found" });

//   const amount = ebook.price * 100; // INR → paise
//   const order = await razorpay.orders.create({
//     amount,
//     currency: "INR",
//     receipt: `rcpt_${Date.now()}`,
//   });

//   const dbOrder = await Order.create({
//     razorpayOrderId: order.id,
//     ebookId,
//     amount,
//     buyerContact,
//   });

//   res.json({
//     orderId: order.id,
//     amount,
//     key: process.env.RAZORPAY_KEY_ID,
//     dbOrderId: dbOrder._id,
//   });
// });

router.post("/create-order", async (req, res) => {
  try {
    const { amount } = req.body;

    // simple test mode (bina ebook ID ke)
    const options = {
      amount: amount * 100, // in paise
      currency: "INR",
      receipt: `order_rcptid_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (err) {
    console.error("Razorpay order error:", err);
    res.status(500).json({ error: "Failed to create order" });
  }
});

router.post("/verify", async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  const hmac = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(razorpayOrderId + "|" + razorpayPaymentId)
    .digest("hex");

  if (hmac !== razorpaySignature)
    return res.status(400).json({ error: "Invalid signature" });

  await Order.findOneAndUpdate(
    { razorpayOrderId },
    { status: "PAID", paymentId: razorpayPaymentId }
  );

  res.json({ success: true });
});

export default router;
