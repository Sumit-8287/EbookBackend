import express from "express";
import multer from "multer";
import Ebook from "../models/Ebook.js";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";

const router = express.Router();

// 📁 Automatically create uploads folder (safe)
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log("✅ uploads folder created automatically");
} else {
  console.log("📁 uploads folder already exists");
}

// ⚙️ Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "_" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

// 🔐 Auth middleware
function auth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token" });
  const token = authHeader.split(" ")[1];
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

// ✅ Serve static files (images + PDFs)
router.use("/uploads", express.static(uploadDir));

// 🧾 Admin create ebook (with multiple images)
router.post(
  "/admin",
  auth,
  upload.fields([
    { name: "pdfFile", maxCount: 1 },
    { name: "images", maxCount: 5 },
  ]),
  async (req, res) => {
    try {
      const { title, description, price, author, previewHtml } = req.body;

      const pdfFile = req.files["pdfFile"]?.[0];
      if (!pdfFile)
        return res.status(400).json({ error: "PDF file is required" });

      const pdfPath = pdfFile.path;
      const imageFiles = req.files["images"] || [];
      const imagePaths = imageFiles.map((img) => img.path);

      const ebook = await Ebook.create({
        title,
        description,
        author,
        price,
        pdfKey: pdfPath,
        previewHtml,
        previewImages: imagePaths,
        coverUrl: imagePaths[0] || "",
      });

      res.json({ message: "✅ Ebook uploaded successfully", ebook });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Ebook create failed" });
    }
  }
);

// 📚 Public - get all ebooks (title, desc, price, preview)
router.get("/", async (req, res) => {
  try {
    const books = await Ebook.find().select(
      "title description price previewHtml coverUrl previewImages pdfKey"
    );
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch ebooks" });
  }
});

// 📘 Public - get single ebook by id
router.get("/:id", async (req, res) => {
  try {
    const book = await Ebook.findById(req.params.id);
    if (!book) return res.status(404).json({ error: "Not found" });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch ebook" });
  }
});

// 📥 Download (after payment)
router.get("/:id/download", async (req, res) => {
  try {
    const { id } = req.params;
    const ebook = await Ebook.findById(id);
    if (!ebook) return res.status(404).json({ error: "Ebook not found" });

    const filePath = ebook.pdfKey;
    if (!fs.existsSync(filePath))
      return res.status(404).json({ error: "File not found on server" });

    res.download(filePath);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Download failed" });
  }
});

// 🗑 Admin delete ebook (PDF + images + DB)
router.delete("/admin/:id", auth, async (req, res) => {
  try {
    const ebook = await Ebook.findById(req.params.id);
    if (!ebook) return res.status(404).json({ error: "Ebook not found" });

    // Delete PDF
    if (ebook.pdfKey && fs.existsSync(ebook.pdfKey))
      fs.unlinkSync(ebook.pdfKey);

    // Delete preview images
    if (ebook.previewImages?.length > 0) {
      ebook.previewImages.forEach((img) => {
        if (fs.existsSync(img)) fs.unlinkSync(img);
      });
    }

    await ebook.deleteOne();
    res.json({ message: "✅ Ebook deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete ebook" });
  }
});

export default router;
