import { Router } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import Teacher from "../models/Teacher.js";
import { auth, protectTeacher, protectAdmin } from "../middleware/auth.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const router = Router();

// ============================
// 📂 Multer Config
// ============================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "../uploads")),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`;
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

// ============================
// 📌 Teacher Signup (Public)
// ============================
router.post(
  "/teachers/signup",
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "degreeCertificate", maxCount: 1 },
    { name: "resume", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const {
        fullName, email, phone, country, city, state,
        highestQualification, university, subjects,
        yearsOfExperience, bio, panCardNumber,
        aadharCardNumber, bankName, ifscCode,
        accountNumber, password, ratePerMinute
      } = req.body;

      if (!/^\S+@\S+\.\S+$/.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
      }

      const existing = await Teacher.findOne({ email });
      if (existing) return res.status(400).json({ message: "Email already exists" });

      const hashedPassword = await bcrypt.hash(password, 10);

      const processedSubjects = Array.isArray(subjects)
        ? subjects
        : subjects
        ? subjects.split(",").map(s => s.trim())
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
        profilePhoto: req.files?.profilePhoto ? `/uploads/${req.files.profilePhoto[0].filename}` : null,
        degreeCertificate: req.files?.degreeCertificate ? `/uploads/${req.files.degreeCertificate[0].filename}` : null,
        resume: req.files?.resume ? `/uploads/${req.files.resume[0].filename}` : null,
        status: "offline",
        ratePerMinute: ratePerMinute ? Number(ratePerMinute) : 0,
      });

      await teacher.save();

      const teacherObj = teacher.toObject();
      teacherObj.password = undefined;
      teacherObj.profilePhotoURL = teacher.profilePhotoURL;

      res.status(201).json({ message: "✅ Teacher registered successfully", teacher: teacherObj });
    } catch (error) {
      console.error("❌ Teacher signup error:", error);
      res.status(500).json({ message: "Server Error", error: error.message });
    }
  }
);

// ============================
// 📌 Teacher Signin (Public)
// ============================
router.post("/teachers/signin", async (req, res) => {
  try {
    const { email, password } = req.body;
    const teacher = await Teacher.findOne({ email });
    if (!teacher) return res.status(400).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, teacher.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid email or password" });

    const token = jwt.sign(
      { id: teacher._id, role: "teacher" },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "7d" }
    );

    const t = teacher.toObject();
    t.password = undefined;
    t.profilePhotoURL = teacher.profilePhotoURL;

    res.json({ message: "Signin successful", role: "teacher", token, teacher: t });
  } catch (error) {
    console.error("❌ Teacher signin error:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});

// ============================
// 📌 Teacher Profile (Protected)
// ============================
router.get("/teachers/me", protectTeacher, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.user.id).select("-password");
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    const t = teacher.toObject();
    t.profilePhotoURL = teacher.profilePhotoURL;
    res.json(t);
  } catch (err) {
    console.error("❌ Fetch teacher error:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// ============================
// 📌 Update Profile Photo (Protected)
// ============================
router.post(
  "/teachers/profilePhoto",
  protectTeacher,
  upload.single("profilePhoto"),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: "No file uploaded" });

      const teacher = await Teacher.findById(req.user.id);
      if (!teacher) return res.status(404).json({ message: "Teacher not found" });

      teacher.profilePhoto = `/uploads/${req.file.filename}`;
      await teacher.save();

      res.json({ message: "Profile photo updated", profilePhotoURL: teacher.profilePhotoURL });
    } catch (err) {
      console.error("❌ Update profile photo error:", err);
      res.status(500).json({ message: "Server Error", error: err.message });
    }
  }
);

// ============================
// 📌 GET TEACHERS FOR STUDENTS (Public)
// ============================
router.get("/teachers/public", async (req, res) => {
  try {
    const teachers = await Teacher.find({}, {
      fullName: 1,
      subjects: 1,
      ratePerMinute: 1
    });

    res.json({ teachers });
  } catch (err) {
    console.error("❌ Fetch teachers (student) error:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// ============================
// 📌 ADMIN: Get All Teachers (Full Details)
// ============================
router.get("/teachers", protectAdmin, async (req, res) => {
  try {
    const teachers = await Teacher.find({}, {
      fullName: 1,
      ratePerMinute: 1,
      phone: 1,
      panCardNumber: 1,
      aadharCardNumber: 1,
      bankName: 1,
      ifscCode: 1,
      accountNumber: 1
    });

    res.json({ teachers });
  } catch (err) {
    console.error("❌ Admin fetch teachers error:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// ============================
// 📌 Update Teacher Rate (Protected)
// ============================
router.put("/teachers/rate", protectTeacher, async (req, res) => {
  try {
    const { ratePerMinute } = req.body;
    if (ratePerMinute == null || ratePerMinute < 0) {
      return res.status(400).json({ message: "Invalid rate" });
    }

    const teacher = await Teacher.findByIdAndUpdate(
      req.user.id,
      { ratePerMinute },
      { new: true }
    ).select("-password");

    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    res.json({ message: "Rate updated", ratePerMinute: teacher.ratePerMinute });
  } catch (err) {
    console.error("❌ Update rate error:", err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

export default router;
