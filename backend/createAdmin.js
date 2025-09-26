
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import Teacher from "./models/Teacher.js";

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    const email = "admin@tuphoria.com";
    const existing = await Teacher.findOne({ email });
    if (existing) {
      console.log("Admin already exists!");
      return process.exit(0);
    }

    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    const admin = await Teacher.create({
      fullName: "Super Admin",
      email,
      phone: "9999999999",
      password: hashedPassword,
      role: "admin",
    });

    console.log("✅ Admin created successfully:", admin.email);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

createAdmin();
