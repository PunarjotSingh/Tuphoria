import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Student Signup
export const registerStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    const exists = await Student.findOne({ email });
    if (exists) return res.status(400).json({ message: "Student already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const student = await Student.create({ ...req.body, password: hashedPassword });

    res.status(201).json({ message: "Student registered successfully", student });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Teacher Signup
export const registerTeacher = async (req, res) => {
  try {
    const { email, password } = req.body;

    const exists = await Teacher.findOne({ email });
    if (exists) return res.status(400).json({ message: "Teacher already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const teacher = await Teacher.create({ ...req.body, password: hashedPassword });

    res.status(201).json({ message: "Teacher registered successfully", teacher });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Signin (both student & teacher)
export const signin = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const Model = role === "teacher" ? Teacher : Student;

    const user = await Model.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ token, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
