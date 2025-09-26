import express from "express";
import multer from "multer";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Teacher from "../models/Teacher.js";
import Student from "../models/Student.js";

const router = express.Router();

// =====================
// Multer setup
// =====================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

// =====================
// Upload Profile Photo
// =====================
router.post("/upload", upload.single("profilePhoto"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  res.json({ filePath: `/uploads/${req.file.filename}` });
});

// =====================
// Teacher Signup
// =====================
router.post("/teacher/signup", upload.single("profilePhoto"), async (req, res) => {
  try {
    const { email, password } = req.body;

    const exists = await Teacher.findOne({ email });
    if (exists) return res.status(400).json({ message: "Teacher already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const teacher = new Teacher({
      ...req.body,
      password: hashedPassword,
      profilePhoto: req.file ? `/uploads/${req.file.filename}` : "",
    });

    await teacher.save();

    const t = teacher.toObject();
    delete t.password;

    res.status(201).json({ message: "Teacher registered successfully", teacher: t });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// =====================
// Student Signup
// =====================
router.post("/students/signup",  async (req, res) => {
  try {
    const { email, password } = req.body;

    const exists = await Student.findOne({ email });
    if (exists) return res.status(400).json({ message: "Student already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const student = new Student({
      ...req.body,
      password: hashedPassword,
      
    });

    await student.save();

    const s = student.toObject();
    delete s.password;

    res.status(201).json({ message: "Student registered successfully", student: s });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// =====================
// Common Signin (Admin + Teacher + Student)
// =====================
router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    // ----- Admin Check -----
    if (email === "admin@tuphoria" && password === "321@tuphoria") {
      const token = jwt.sign(
        { id: "admin123", role: "admin", email },
        process.env.JWT_SECRET || "secret123",
        { expiresIn: "7d" }
      );

      return res.json({
        message: "Admin login successful",
        token,
        role: "admin",
        user: { id: "admin123", email, role: "admin" },
      });
    }

    // ----- Teacher or Student -----
    let user = await Teacher.findOne({ email });
    let role = "teacher";

    if (!user) {
      user = await Student.findOne({ email });
      role = "student";
    }

    if (!user) return res.status(400).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid email or password" });

    const token = jwt.sign(
      { id: user._id, role },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "7d" }
    );

    // Construct profile photo URL (absolute path for frontend use)
    const profilePhotoURL = user.profilePhoto
      ? `${process.env.API_URL || "http://localhost:5000"}${user.profilePhoto}`
      : null;

    const u = user.toObject();
    delete u.password;

    res.json({
      message: "Login successful",
      token,
      role,
      user: { ...u, profilePhotoURL },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
