import Teacher from "../models/Teacher.js";

// Get all teachers (for admin dashboard)
export const getAllTeachers = async (req, res) => {
  try {
    // Only admins can access this route (middleware should handle)
    const teachers = await Teacher.find({ role: "teacher" }).select("-password"); // exclude passwords
    res.json({ teachers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
