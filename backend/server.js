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
  // 📌 Setup __dirname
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
  // 📂 Multer Config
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
  // 📤 DRY Upload Route
  // ============================
  const uploadSingle = (fieldName) => 
    upload.single(fieldName);

  // Helper to generate full URL
  const getFileURL = (filename) => {
    const base = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`;
    return { filePath: `/uploads/${filename}`, url: `${base}/uploads/${filename}` };
  };

  // Generic upload route
  app.post("/api/upload/:type", (req, res, next) => {
    const { type } = req.params;
    const validTypes = ["profilePhoto", "resume", "degreeCertificate"];
    if (!validTypes.includes(type)) return res.status(400).json({ message: "Invalid upload type" });

    uploadSingle(type)(req, res, (err) => {
      if (err) return next(err);
      if (!req.file) return res.status(400).json({ message: "No file uploaded" });
      res.json(getFileURL(req.file.filename));
    });
  });

  // ============================
  // 🛠 Middlewares
  // ============================
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:3000", credentials: true }));
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // Serve uploaded files publicly
  app.use("/uploads", express.static(uploadsDir));

  // ============================
  // 📂 Import Routes
  // ============================
  import authRoutes from "./routes/authRoutes.js";
  import teacherRoutes from "./routes/teacherRoutes.js";
  import studentRoutes from "./routes/studentRoutes.js";
  import adminRoutes from "./routes/adminRoutes.js";

  // ============================
  // 🚏 API Routes
  // ============================
  app.use("/api", authRoutes);
  app.use("/api", teacherRoutes);
  app.use("/api", studentRoutes);
  app.use("/api/admin", adminRoutes);


  // ============================
  // 💬 Socket.io optional token check
  // ============================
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
    res.status(500).json({ message: err.message || "Internal Server Error" });
  });

  // ============================
  // 🚀 Start Server
  // ============================
  const PORT = process.env.PORT || 5000;
  connectDB().then(() => {
    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT} (API at /api)`);
    });
  });
