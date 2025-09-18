import React, { useState } from "react";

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
    profilePhotoUrl: "", // URL after upload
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

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const uploadImage = async (file) => {
    const formDataUpload = new FormData();
    formDataUpload.append("profilePhoto", file);

    const res = await fetch("http://localhost:5000/api/upload", {
      method: "POST",
      body: formDataUpload,
    });

    const data = await res.json();
    return data.filePath; // URL from backend
  };

  const nextStep = async () => {
    if (step === 2 && formData.profilePhoto) {
      // Upload image when step 2 is done
      const url = await uploadImage(formData.profilePhoto);
      setFormData((prev) => ({
        ...prev,
        profilePhotoUrl: url,
      }));
    }
    setStep((prev) => prev + 1);
  };

  const prevStep = () => setStep((prev) => prev - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:5000/api/auth/teacher-signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      alert("Teacher account created!");
    } else {
      alert("Error creating account");
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      <h2>Teacher Signup — Step {step}</h2>
      <form onSubmit={handleSubmit}>
        {step === 1 && (
          <>
            <input name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleChange} required />
            <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
            <input name="phone" type="tel" placeholder="Phone Number" value={formData.phone} onChange={handleChange} required />
            <input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
            <input name="confirmPassword" type="password" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleChange} required />
          </>
        )}

        {step === 2 && (
          <>
            <input name="dob" type="date" value={formData.dob} onChange={handleChange} required />
            <select name="gender" value={formData.gender} onChange={handleChange} required>
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} required />
            <input name="city" placeholder="City" value={formData.city} onChange={handleChange} required />
            <input name="state" placeholder="State" value={formData.state} onChange={handleChange} required />
            <input name="pincode" placeholder="PIN Code" value={formData.pincode} onChange={handleChange} required />
            <input name="profilePhoto" type="file" accept="image/*" onChange={handleChange} />
            {formData.profilePhotoUrl && (
              <img
                src={`http://localhost:5000${formData.profilePhotoUrl}`}
                alt="Preview"
                style={{ width: "100px", marginTop: "10px" }}
              />
            )}
          </>
        )}

        {step === 3 && (
          <>
            <input name="qualification" placeholder="Highest Qualification" value={formData.qualification} onChange={handleChange} required />
            <input name="specialization" placeholder="Specialization / Subject" value={formData.specialization} onChange={handleChange} required />
            <input name="university" placeholder="University / College" value={formData.university} onChange={handleChange} required />
            <input name="graduationYear" type="number" placeholder="Graduation Year" value={formData.graduationYear} onChange={handleChange} required />
          </>
        )}

        {step === 4 && (
          <>
            <input name="experienceYears" type="number" placeholder="Years of Experience" value={formData.experienceYears} onChange={handleChange} required />
            <input name="institutions" placeholder="Previous Institutions" value={formData.institutions} onChange={handleChange} />
            <input name="skills" placeholder="Skills / Subjects Taught" value={formData.skills} onChange={handleChange} required />
          </>
        )}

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

        {step === 6 && (
          <>
            <h3>Review Your Details</h3>
            <pre>{JSON.stringify(formData, null, 2)}</pre>
          </>
        )}

        <div style={{ marginTop: "20px" }}>
          {step > 1 && <button type="button" onClick={prevStep}>Back</button>}
          {step < 6 && <button type="button" onClick={nextStep}>Next</button>}
          {step === 6 && <button type="submit">Submit</button>}
        </div>
      </form>
    </div>
  );
};

export default TeacherSignup;
