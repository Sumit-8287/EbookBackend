import mongoose from "mongoose";

const ebookSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    author: String,
    price: Number,
    coverUrl: String,
    pdfKey: String, // file path or S3 key
    previewHtml: String,
  },
  { timestamps: true }
);

export default mongoose.model("Ebook", ebookSchema);
