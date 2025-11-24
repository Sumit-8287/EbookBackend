import mongoose from "mongoose";

const ebookSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    author: String,
    price: Number,
    coverUrl: String, // main cover photo (optional)
    pdfKey: String, // PDF file path or S3 key
    previewHtml: String, // optional preview text
    previewImages: [String], // 👈 multiple image URLs (array of strings)
  },
  { timestamps: true }
);

export default mongoose.model("Ebook", ebookSchema);
