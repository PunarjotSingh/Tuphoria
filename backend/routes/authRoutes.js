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
    const uniqueName = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, uniqueName);
  }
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
router.post("/teacher-signup", async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const teacher = new Teacher({ ...req.body, password: hashedPassword });
    await teacher.save();
    res.status(201).json({ message: "Teacher registered successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// =====================
// Student Signup
// =====================
router.post("/student-signup", async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const student = new Student({ ...req.body, password: hashedPassword });
    await student.save();
    res.status(201).json({ message: "Student registered successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// =====================
// Common Signin (Teachers + Students)
// =====================
router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Try teacher first
    let user = await Teacher.findOne({ email });
    let role = "teacher";

    // If not found, try student
    if (!user) {
      user = await Student.findOne({ email });
      role = "student";
    }

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // JWT token
    const token = jwt.sign(
      { id: user._id, role },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      role,
      user
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
