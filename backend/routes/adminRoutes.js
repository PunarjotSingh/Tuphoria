import express from "express";
import Teacher from "../models/Teacher.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

// ============================
// 📌 Admin Dashboard
// ============================
router.get("/dashboard", protectAdmin, (req, res) => {
  res.json({ 
    message: "Welcome Admin!", 
    user: req.user 
  });
});

// ============================
// 📌 Get Admin Profile
// ============================
router.get("/me", protectAdmin, (req, res) => {
  res.json({
    id: "admin123",
    fullName: "Super Admin",
    email: "admin@tuphoria",
    role: "admin"
  });
});

// ============================
// 📌 Get All Teachers
// ============================
router.get("/teachers", protectAdmin, async (req, res) => {
  try {
    const teachers = await Teacher.find(
      {},
      {
        fullName: 1,
        email: 1,
        phone: 1,
        panCardNumber: 1,
        aadharCardNumber: 1,
        bankName: 1,
        ifscCode: 1,
        accountNumber: 1,
        ratePerMinute: 1, // ✅ include rate
      }
    );

    res.json({ teachers });
  } catch (err) {
    console.error("❌ Admin fetch teachers error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
