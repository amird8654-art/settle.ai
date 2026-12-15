const multer = require("multer");
const path = require("path");
const fs = require("fs");
const dir = path.join(__dirname, "..", "uploads", "resumes");
fs.mkdirSync(dir, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, dir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname).toLowerCase()}`)
});
const allowed = new Set([".pdf", ".doc", ".docx"]);
module.exports = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => allowed.has(path.extname(file.originalname).toLowerCase())
    ? cb(null, true) : cb(new Error("Only PDF, DOC or DOCX resumes are allowed."))
});
