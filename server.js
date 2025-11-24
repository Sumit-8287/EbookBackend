import dotenv from "dotenv";
dotenv.config();
console.log("🔑 Razorpay Key ID:", process.env.RAZORPAY_KEY_ID);

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bodyParser from "body-parser";
import adminRoutes from "./routes/admin.js";

import authRoutes from "./routes/auth.js";
import ebookRoutes from "./routes/ebooks.js";
import paymentRoutes from "./routes/payment.js";

const app = express();
// app.use(cors());
app.use(
  cors({
    origin: "https://publishebook.netlify.app/",
    methods: "GET,POST,PUT,DELETE",
    credentials: true,
  })
);
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.log("❌ Mongo error:", err));

app.use("/auth", authRoutes);
app.use("/ebooks", ebookRoutes);
app.use("/payment", paymentRoutes);
app.use("/admin", adminRoutes);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`🚀 Server running on ${port}`));
