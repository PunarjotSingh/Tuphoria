import mongoose from "mongoose";
const teacherSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true }, // ✅ only one index
    phone: { type: String, required: true },
    profilePhoto: { type: String, default: "" },
    country: { type: String },
    city: { type: String },
    state: { type: String },

    highestQualification: { type: String },
    university: { type: String },
    degreeCertificate: { type: String, default: "" },
    subjects: { type: [String], default: [] },
    yearsOfExperience: { type: Number, default: 0 },
    bio: { type: String },
    resume: { type: String, default: "" },

    panCardNumber: { type: String },
    aadharCardNumber: { type: String },
    bankName: { type: String },
    ifscCode: { type: String },
    accountNumber: { type: String },

    status: { type: String, enum: ["online", "offline", "busy"], default: "offline" },

    password: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Teacher || mongoose.model("Teacher", teacherSchema);
