
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

app.use(express.json());
app.use("/uploads", express.static(uploadDir));

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("video/")) {
      cb(null, true);
    } else {
      cb(new Error("File harus berupa video"));
    }
  }
});

app.get("/", (req, res) => {
  res.json({
    status: "online",
    message: "TikTok Downloader Backend"
  });
});

app.post("/api/upload", upload.single("video"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      error: "Video tidak ditemukan"
    });
  }

  res.json({
    status: "success",
    filename: req.file.filename,
    preview: "/uploads/" + req.file.filename,
    download: "/api/download/" + req.file.filename
  });
});

app.get("/api/download/:filename", (req, res) => {
  const filename = path.basename(req.params.filename);
  const filePath = path.join(uploadDir, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      error: "Video tidak ditemukan"
    });
  }

  res.download(filePath);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("Server berjalan di port " + PORT);
});
