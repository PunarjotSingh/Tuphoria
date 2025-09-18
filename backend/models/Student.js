import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },

    email: {
      type: String,
      required: true,
      unique: true,  // ✅ keep unique here
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },

    dob: { type: String, trim: true },
    gender: { type: String, trim: true },

    phone: {
      type: String,
      trim: true,
      match: [/^\d{10}$/, "Please enter a valid 10-digit phone number"],
      unique: true, // ✅ add unique here if phone should be unique
    },

    city: { type: String, trim: true },
    state: { type: String, trim: true },
    country: { type: String, trim: true },

    subjects: [{ type: String, trim: true }],
    grade: { type: String, trim: true },
    modeOfLearning: { type: String, trim: true },

    password: { type: String, required: true },

    profilePhoto: { type: String, default: "" },
    status: { type: String, enum: ["online", "offline"], default: "offline" },


   
  },
  { timestamps: true }
);

export default mongoose.models.Student || mongoose.model("Student", studentSchema);
