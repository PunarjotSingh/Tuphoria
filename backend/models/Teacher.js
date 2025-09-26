import mongoose from "mongoose";

const teacherSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    phone: { type: String, required: true },

    profilePhoto: { type: String, default: "" }, // stored path
    degreeCertificate: { type: String, default: "" }, // stored path
    resume: { type: String, default: "" }, // stored path

    country: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },

    highestQualification: { type: String, default: "" },
    university: { type: String, default: "" },
    subjects: { type: [String], default: [] },
    yearsOfExperience: { type: Number, default: 0 },
    bio: { type: String, default: "" },

    panCardNumber: { type: String, default: "" },
    aadharCardNumber: { type: String, default: "" },
    bankName: { type: String, default: "" },
    ifscCode: { type: String, default: "" },
    accountNumber: { type: String, default: "" },

    password: { type: String, required: true },

    ratePerMinute: { type: Number, default: 0 }, // teacher's rate per minute
    status: { type: String, enum: ["online", "offline"], default: "offline" }, // online/offline
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ============================
// 🔗 Virtuals: Full public URLs
// ============================
teacherSchema.virtual("profilePhotoURL").get(function () {
  if (!this.profilePhoto) return null;
  return `${process.env.API_URL || "http://localhost:5000"}${this.profilePhoto}`;
});

teacherSchema.virtual("degreeCertificateURL").get(function () {
  if (!this.degreeCertificate) return null;
  return `${process.env.API_URL || "http://localhost:5000"}${this.degreeCertificate}`;
});

teacherSchema.virtual("resumeURL").get(function () {
  if (!this.resume) return null;
  return `${process.env.API_URL || "http://localhost:5000"}${this.resume}`;
});

export default mongoose.models.Teacher || mongoose.model("Teacher", teacherSchema);
