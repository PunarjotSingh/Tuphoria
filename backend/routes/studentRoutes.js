import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

import Student from "../models/Student.js";
import { protectStudent } from "../middleware/auth.js";

const r = Router();

/* ============================
   📂 Multer Config (File Uploads)
============================ */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

/* ============================
   📌 Student Signup (Public)
============================ */
r.post("/students/signup", async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    const exist = await Student.findOne({ email });
    if (exist) return res.status(400).json({ message: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const student = new Student({ ...req.body, password: hashed });
    await student.save();

    const token = jwt.sign(
      { id: student._id, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Student registered successfully",
      role: "student",
      token,
      student: {
        _id: student._id,
        email: student.email,
        fullName: student.fullName,
      },
    });
  } catch (error) {
    console.error("❌ Signup error:", error);
    res.status(500).json({ message: "Error registering student" });
  }
});

/* ============================
   📌 Student Signin (Public)
============================ */
r.post("/students/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const ok = await bcrypt.compare(password, student.password);
    if (!ok) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: student._id, role: "student" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Signin successful",
      role: "student",
      token,
      student: {
        _id: student._id,
        email: student.email,
        fullName: student.fullName,
      },
    });
  } catch (error) {
    console.error("❌ Signin error:", error);
    res.status(500).json({ message: "Error signing in" });
  }
});

/* ============================
   📌 Student Profile
============================ */
r.get("/students/me", protectStudent, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select("-password");
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) {
    console.error("❌ Get profile error:", error);
    res.status(500).json({ message: "Error fetching profile" });
  }
});


export default r;
