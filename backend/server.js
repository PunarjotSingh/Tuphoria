import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import fs from "fs";
import { Server } from "socket.io";
import connectDB from "./config/db.js";

// ============================
// 📂 Import Routes
// ============================
import authRoutes from "./routes/authRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";

// ============================
// 📌 Setup __dirname in ES modules
// ============================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================
// ⚡ Express + HTTP + Socket.io
// ============================
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

// Make io available globally in controllers
app.set("io", io);
app.use((req, res, next) => {
  req.io = io;
  next();
});

// ============================
// 📂 Ensure uploads folder exists
// ============================
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// ============================
// 📂 Multer Config (File Uploads)
// ============================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

// ============================
// 📤 Upload Routes (ProfilePhoto, Resume, Certificates)
// ============================
app.post("/api/upload/profilePhoto", upload.single("profilePhoto"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  res.json({ filePath: `/uploads/${req.file.filename}` });
});

app.post("/api/upload/resume", upload.single("resume"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  res.json({ filePath: `/uploads/${req.file.filename}` });
});

app.post("/api/upload/degreeCertificate", upload.single("degreeCertificate"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  res.json({ filePath: `/uploads/${req.file.filename}` });
});

// ============================
// 🛠 Middlewares
// ============================
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve uploaded files
app.use("/uploads", express.static(uploadsDir));

// ============================
// 🚏 API Routes
// ============================
app.use("/api", authRoutes);
app.use("/api", teacherRoutes);
app.use("/api", studentRoutes);

// ============================
// 💬 Socket.io Events
// ============================

// Optional: check token from frontend
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) console.warn("⚠️ No token provided in socket auth");
  next();
});

// ============================
// 🌐 Error Handlers
// ============================
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err.stack);
  res.status(500).json({ message: "Internal Server Error" });
});

// ============================
// 🚀 Start Server
// ============================
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT} (API at /api)`);
  });
});
