//   import Student from "../models/Student.js";
//   import Teacher from "../models/Teacher.js";
//   import bcrypt from "bcryptjs";
//   import jwt from "jsonwebtoken";

//   // Student Signup
//   export const registerStudent = async (req, res) => {
//     try {
//       const { email, password } = req.body;

//       const exists = await Student.findOne({ email });
//       if (exists) return res.status(400).json({ message: "Student already exists" });

//       const hashedPassword = await bcrypt.hash(password, 10);
//       const student = await Student.create({ ...req.body, password: hashedPassword });

//       res.status(201).json({ message: "Student registered successfully", student });
//     } catch (error) {
//       res.status(500).json({ message: error.message });
//     }
//   };

//   // Teacher Signup
//   export const registerTeacher = async (req, res) => {
//     try {
//       const { email, password } = req.body;

//       const exists = await Teacher.findOne({ email });
//       if (exists) return res.status(400).json({ message: "Teacher already exists" });

//       const hashedPassword = await bcrypt.hash(password, 10);
//       const teacher = await Teacher.create({ ...req.body, password: hashedPassword });

//       res.status(201).json({ message: "Teacher registered successfully", teacher });
//     } catch (error) {
//       res.status(500).json({ message: error.message });
//     }
//   };

//   // Signin (both student & teacher)
//   export const signin = async (req, res) => {
//     try {
//       const { email, password, role } = req.body;
//       const Model = role === "teacher" ? Teacher : Student;

//       const user = await Model.findOne({ email });
//       if (!user) return res.status(400).json({ message: "Invalid credentials" });

//       const match = await bcrypt.compare(password, user.password);
//       if (!match) return res.status(400).json({ message: "Invalid credentials" });

//       const token = jwt.sign({ id: user._id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });

//       res.json({ token, user });
//     } catch (error) {
//       res.status(500).json({ message: error.message });
//     }
//   };

// //admindashboard

import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// =====================
// Student Signup
// =====================
export const registerStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    const exists = await Student.findOne({ email });
    if (exists) return res.status(400).json({ message: "Student already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const student = await Student.create({ ...req.body, password: hashedPassword });

    const s = student.toObject();
    delete s.password;

    res.status(201).json({ message: "Student registered successfully", student: s });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// =====================
// Teacher Signup
// =====================
export const registerTeacher = async (req, res) => {
  try {
    const { email, password } = req.body;

    const exists = await Teacher.findOne({ email });
    if (exists) return res.status(400).json({ message: "Teacher already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const teacher = await Teacher.create({ ...req.body, password: hashedPassword });

    const t = teacher.toObject();
    delete t.password;

    res.status(201).json({ message: "Teacher registered successfully", teacher: t });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// =====================
// Signin (Admin + Teacher + Student)
// =====================
export const signin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // --- Hardcoded Admin ---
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
        user: { id: "admin123", email, role: "admin" }
      });
    }

    // --- Teacher or Student ---
    let user = await Teacher.findOne({ email });
    let role = "teacher";

    if (!user) {
      user = await Student.findOne({ email });
      role = "student";
    }

    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "7d" }
    );

    const u = user.toObject();
    delete u.password;

    res.json({
      message: "Login successful",
      token,
      role,
      user: u
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
