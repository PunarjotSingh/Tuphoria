import React, { useState } from "react";
import axios from "axios";

// ==========================
// API Setup
// ==========================
const LOCAL_API = "http://localhost:5000/api";
const PROD_API = "https://educonnect-backend.com/api";
const API = window.location.hostname === "localhost" ? LOCAL_API : PROD_API;

const TeacherSignup = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    dob: "",
    gender: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    profilePhoto: null, // File object
    profilePhotoURL: "", // URL after upload
    qualification: "",
    specialization: "",
    university: "",
    graduationYear: "",
    experienceYears: "",
    institutions: "",
    skills: "",
    availability: "",
    preferredLevels: "",
    teachingMode: "",
  });

  // ==========================
  // Input Change Handler
  // ==========================
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // ==========================
  // Upload Profile Photo
  // ==========================
  const uploadPhoto = async (file) => {
    const data = new FormData();
    data.append("profilePhoto", file);

    const res = await axios.post(`${API}/teachers/profilePhoto`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return res.data.filePath; // backend returns file path
  };

  // ==========================
  // Step Navigation
  // ==========================
  const nextStep = async () => {
    if (step === 2 && formData.profilePhoto) {
      const uploadedURL = await uploadPhoto(formData.profilePhoto);
      setFormData((prev) => ({ ...prev, profilePhotoURL: uploadedURL }));
    }
    setStep((prev) => prev + 1);
  };

  const prevStep = () => setStep((prev) => prev - 1);

  // ==========================
  // Submit Signup
  // ==========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      return alert("Passwords do not match!");
    }

    const payload = {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      dob: formData.dob,
      gender: formData.gender,
      city: formData.city,
      state: formData.state,
      profilePhoto: formData.profilePhotoURL,
      highestQualification: formData.qualification,
      university: formData.university,
      specialization: formData.specialization,
      graduationYear: formData.graduationYear,
      yearsOfExperience: formData.experienceYears,
      institutions: formData.institutions,
      subjects: formData.skills.split(",").map((s) => s.trim()),
      availability: formData.availability,
      preferredLevels: formData.preferredLevels,
      teachingMode: formData.teachingMode,
    };

    try {
      const res = await axios.post(`${API}/teachers/signup`, payload);
      if (res.status === 201) alert("✅ Teacher registered successfully!");
    } catch (err) {
      console.error("❌ Signup error:", err);
      alert(err.response?.data?.message || "Error creating account");
    }
  };

  return (
    <div className="max-w-xl mx-auto p-4">
      <h2 className="text-xl font-bold mb-4">Teacher Signup — Step {step}</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Step 1: Basic Info */}
        {step === 1 && (
          <>
            <input name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleChange} required />
            <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
            <input name="phone" type="tel" placeholder="Phone Number" value={formData.phone} onChange={handleChange} required />
            <input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
            <input name="confirmPassword" type="password" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleChange} required />
          </>
        )}

        {/* Step 2: Personal Info + Profile Photo */}
        {step === 2 && (
          <>
            <input name="dob" type="date" value={formData.dob} onChange={handleChange} required />
            <select name="gender" value={formData.gender} onChange={handleChange} required>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <input name="city" placeholder="City" value={formData.city} onChange={handleChange} required />
            <input name="state" placeholder="State" value={formData.state} onChange={handleChange} required />
            <input name="profilePhoto" type="file" accept="image/*" onChange={handleChange} />
            {formData.profilePhotoURL && (
              <img
                src={`${API.replace("/api", "")}${formData.profilePhotoURL}`}
                alt="Preview"
                className="w-24 mt-2 rounded"
              />
            )}
          </>
        )}

        {/* Step 3: Education */}
        {step === 3 && (
          <>
            <input name="qualification" placeholder="Highest Qualification" value={formData.qualification} onChange={handleChange} required />
            <input name="specialization" placeholder="Specialization / Subject" value={formData.specialization} onChange={handleChange} required />
            <input name="university" placeholder="University / College" value={formData.university} onChange={handleChange} required />
            <input name="graduationYear" type="number" placeholder="Graduation Year" value={formData.graduationYear} onChange={handleChange} required />
          </>
        )}

        {/* Step 4: Experience */}
        {step === 4 && (
          <>
            <input name="experienceYears" type="number" placeholder="Years of Experience" value={formData.experienceYears} onChange={handleChange} required />
            <input name="institutions" placeholder="Previous Institutions" value={formData.institutions} onChange={handleChange} />
            <input name="skills" placeholder="Skills / Subjects Taught (comma-separated)" value={formData.skills} onChange={handleChange} required />
          </>
        )}

        {/* Step 5: Availability */}
        {step === 5 && (
          <>
            <input name="availability" placeholder="Available Days & Times" value={formData.availability} onChange={handleChange} required />
            <input name="preferredLevels" placeholder="Preferred Class Levels" value={formData.preferredLevels} onChange={handleChange} required />
            <select name="teachingMode" value={formData.teachingMode} onChange={handleChange} required>
              <option value="">Mode of Teaching</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Both">Both</option>
            </select>
          </>
        )}

        {/* Step 6: Review */}
        {step === 6 && (
          <>
            <h3 className="font-semibold mb-2">Review Your Details</h3>
            <pre className="bg-gray-100 p-2 rounded">{JSON.stringify(formData, null, 2)}</pre>
          </>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-2 mt-4">
          {step > 1 && <button type="button" onClick={prevStep} className="px-3 py-1 bg-gray-300 rounded">Back</button>}
          {step < 6 && <button type="button" onClick={nextStep} className="px-3 py-1 bg-blue-600 text-white rounded">Next</button>}
          {step === 6 && <button type="submit" className="px-3 py-1 bg-green-600 text-white rounded">Submit</button>}
        </div>
      </form>
    </div>
  );
};

export default TeacherSignup;

