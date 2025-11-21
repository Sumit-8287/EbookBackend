import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    razorpayOrderId: String,
    paymentId: String,
    amount: Number,
    currency: { type: String, default: "INR" },
    status: { type: String, default: "CREATED" },
    ebookId: { type: mongoose.Schema.Types.ObjectId, ref: "Ebook" },
    buyerContact: String,
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
