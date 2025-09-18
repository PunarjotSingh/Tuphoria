import { Router } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Teacher from "../models/Teacher.js";
import { protectTeacher } from "../middleware/auth.js";

// ============================
// 📌 Setup __dirname in ES modules
// ============================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const r = Router();

// ============================
// 📂 Multer Config (File Uploads)
// ============================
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
   📌 Teacher Signup (Public)
============================ */
r.post(
  "/teachers/signup",
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "degreeCertificate", maxCount: 1 },
    { name: "resume", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const {
        fullName,
        email,
        phone,
        country,
        city,
        state,
        highestQualification,
        university,
        subjects,
        yearsOfExperience,
        bio,
        panCardNumber,
        aadharCardNumber,
        bankName,
        ifscCode,
        accountNumber,
        password,
      } = req.body;

      if (!/^\S+@\S+\.\S+$/.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
      }

      const existing = await Teacher.findOne({ email });
      if (existing) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const processedSubjects = Array.isArray(subjects)
        ? subjects
        : subjects
        ? subjects.split(",").map((s) => s.trim())
        : [];

      const teacher = new Teacher({
        fullName,
        email,
        phone,
        country,
        city,
        state,
        highestQualification,
        university,
        subjects: processedSubjects,
        yearsOfExperience,
        bio,
        panCardNumber,
        aadharCardNumber,
        bankName,
        ifscCode,
        accountNumber,
        password: hashedPassword,
        profilePhoto: req.files?.profilePhoto
          ? `/uploads/${req.files.profilePhoto[0].filename}`
          : null,
        degreeCertificate: req.files?.degreeCertificate
          ? `/uploads/${req.files.degreeCertificate[0].filename}`
          : null,
        resume: req.files?.resume
          ? `/uploads/${req.files.resume[0].filename}`
          : null,
        status: "offline", // ✅ default
      });

      await teacher.save();
      res.status(201).json({
        message: "✅ Teacher registered successfully",
        teacher: { ...teacher.toObject(), password: undefined },
      });
    } catch (error) {
      console.error("❌ Teacher signup error:", error);
      res.status(500).json({ message: "Server Error", error: error.message });
    }
  }
);

/* ============================
   📌 Teacher Profile (Protected)
============================ */
r.get("/teachers/me", protectTeacher, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.user.id).select("-password");
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }
    res.json(teacher);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});





/* ============================
   📌 Teacher Signin (Public)
============================ */
r.post("/teachers/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    const teacher = await Teacher.findOne({ email });
    if (!teacher) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, teacher.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: teacher._id, role: "teacher" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Signin successful",
      role: "teacher",
      token,
      teacher: {
        _id: teacher._id,
        email: teacher.email,
        fullName: teacher.fullName,
        status: teacher.status,
      },
    });
  } catch (error) {
    console.error("❌ Teacher signin error:", error);
    res.status(500).json({ message: "Error signing in" });
  }
});



export default r;
