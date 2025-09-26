// Auth.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import api from "../api";


export default function Auth() {
  const [mode, setMode] = useState("signin");
  const [role, setRole] = useState("student"); // only used for signup toggle
  const [step, setStep] = useState(1);
  const [termsAccepted, setTermsAccepted] = useState(false); // ✅ track terms
  const navigate = useNavigate();

  const [studentData, setStudentData] = useState({
    fullName: "",
    email: "",
    dob: "",
    gender: "",
    phone: "",
    city: "",
    state: "",
    country: "",
    subjects: [],
    grade: "",
    modeOfLearning: "",
    password: "",
    confirmPassword: ""
  });

  const [teacherData, setTeacherData] = useState({
    fullName: "",
    email: "",
    phone: "",
    profilePhoto: null,
    country: "",
    city: "",
    state: "",
    highestQualification: "",
    university: "",
    degreeCertificate: null,
    subjects: [],
    yearsOfExperience: "",
    bio: "",
    resume: null,
    panCardNumber: "",
    aadharCardNumber: "",
    bankName: "",
    ifscCode: "",
    accountNumber: "",
    password: "",
    confirmPassword: ""
  });

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: (custom = 0) => ({
      opacity: 1,
      y: 0,
      transition: { delay: custom * 0.2, duration: 0.5 },
    }),
  };

  const progressPercentage = (step / 5) * 100;

  const handleChange = (e, form = "student") => {
    const { name, value, type, checked, files } = e.target;
    const setter = form === "teacher" ? setTeacherData : setStudentData;
    const stateRef = form === "teacher" ? teacherData : studentData;

    if (type === "checkbox") {
      const current = stateRef.subjects || [];
      if (checked) setter(prev => ({ ...prev, subjects: [...current, value] }));
      else setter(prev => ({ ...prev, subjects: current.filter(s => s !== value) }));
      return;
    }

    if (type === "file") {
      setter(prev => ({ ...prev, [name]: files[0] }));
      return;
    }

    setter(prev => ({ ...prev, [name]: value }));
  };

  // ✅ helper: calculate age
  const calculateAge = (dob) => {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // Student validation
  const validateStudentData = () => {
    const requiredFields = [
      "fullName", "email", "dob", "gender", "phone", "city", "state",
      "country", "subjects", "grade", "modeOfLearning", "password", "confirmPassword"
    ];
    for (let field of requiredFields) {
      if (!studentData[field] || (Array.isArray(studentData[field]) && studentData[field].length === 0)) {
        alert(`Please fill the ${field} field.`);
        return false;
      }
    }

    // ✅ age check
    if (studentData.dob) {
      const age = calculateAge(studentData.dob);
      if (age < 18) {
        alert("You are under 18. Please sign up using your parent/guardian’s details.");
        return false;
      }
    }

    if (studentData.password !== studentData.confirmPassword) {
      alert("Passwords do not match.");
      return false;
    }
    return true;
  };

  // Teacher validation (full)
  const validateTeacherData = () => {
    const requiredFields = [
      "fullName", "email", "phone", "profilePhoto", "country", "city", "state",
      "highestQualification", "university", "subjects",
      "yearsOfExperience", "bio", "resume",
      "panCardNumber", "aadharCardNumber", "bankName", "ifscCode", "accountNumber",
      "password", "confirmPassword"
    ];

    for (let field of requiredFields) {
      const value = teacherData[field];
      if (!value || (Array.isArray(value) && value.length === 0)) {
        alert(`Please fill or upload the ${field} field.`);
        return false;
      }
    }

    if (teacherData.password !== teacherData.confirmPassword) {
      alert("Passwords do not match.");
      return false;
    }

    return true;
  };

  // Teacher step-by-step validation
  const validateTeacherStep = () => {
    const stepFields = {
      1: ["fullName", "email", "phone", "country", "city", "state", "profilePhoto"],
      2: ["highestQualification", "university"],
      3: ["subjects"],
      4: ["yearsOfExperience", "bio", "resume"],
      5: ["panCardNumber", "aadharCardNumber", "bankName", "ifscCode", "accountNumber", "password", "confirmPassword"]
    };

    for (let field of stepFields[step]) {
      const value = teacherData[field];
      if (!value || (Array.isArray(value) && value.length === 0)) {
        alert(`Please fill or upload the ${field} before proceeding.`);
        return false;
      }
    }

    if (step === 5 && teacherData.password !== teacherData.confirmPassword) {
      alert("Passwords do not match.");
      return false;
    }

    return true;
  };

  // Signup
  const handleSignup = async (e) => {
    e.preventDefault();

    // ✅ check terms
    if (!termsAccepted) {
      alert("You must accept Terms & Privacy Policy to continue.");
      return;
    }

    try {
      if (role === "student") {
        if (!validateStudentData()) return;
      await api.post("/students/signup", studentData);
      } else {
        if (!validateTeacherData()) return;

        const formData = new FormData();
        Object.keys(teacherData).forEach((key) => {
          const val = teacherData[key];
          if (Array.isArray(val)) {
            formData.append(key, JSON.stringify(val));
          } else if (val instanceof File) {
            formData.append(key, val);
          } else {
            formData.append(key, val ?? "");
          }
        });

       await api.post("/teachers/signup", formData);
      }

      alert(`${role} — within 3 working days your application status will be updated.`);
      setMode("signin");
      setStep(1);
      setTermsAccepted(false);

    } catch (error) {
      console.error(error.response?.data || error.message);
      alert(error.response?.data?.message || "Signup failed");
    }
  };

  const handleNextStep = () => {
    if (validateTeacherStep()) setStep(prev => prev + 1);
  };

 // Signin
const handleSignin = async (e) => {
  e.preventDefault();

  try {
    const email = e.target.email.value.trim();   // trim spaces
    const password = e.target.password.value;

    // ----- Call backend signin -----
    const res = await api.post("/signin", { email, password });

    const { token, role, user } = res.data;

    // ----- Store token & role -----
    if (token) localStorage.setItem("token", token);
    localStorage.setItem("role", role);

    // ----- Redirect based on role -----
    if (role === "admin") {
      navigate("/admin-dashboard", { state: { userRole: "admin" } });
    } else if (role === "teacher") {
      localStorage.setItem("teacherId", user._id);
      navigate("/teacher-dashboard", { state: { userRole: "teacher" } });
    } else if (role === "student") {
      localStorage.setItem("studentId", user._id);
      navigate("/student-dashboard", { state: { userRole: "student" } });
      // Optional: dispatch auth state change event
      window.dispatchEvent(new Event("authStateChanged"));
    } else {
      alert("Signed in but unknown role. Contact admin.");
    }

  } catch (error) {
    console.error(error.response?.data || error.message);

    // Show backend error message if available
    const message = error.response?.data?.message || "Signin failed";
    alert(message);
  }
};


 return (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-100 relative px-4 overflow-hidden">
    <div className="absolute inset-0 -z-10">
      <div className="absolute top-10 left-10 w-24 h-24 bg-blue-200 rounded-full opacity-30 blur-2xl animate-pulse" />
      <div className="absolute top-1/2 right-10 w-32 h-32 bg-purple-300 rounded-full opacity-20 blur-2xl animate-pulse" />
      <div className="absolute bottom-10 left-1/2 w-20 h-20 bg-pink-300 rounded-full opacity-30 blur-2xl animate-bounce" />
    </div>

    <motion.div
      className="w-full max-w-md bg-white p-6 rounded-2xl shadow-2xl border border-blue-100"
      initial="hidden"
      animate="visible"
      variants={fadeIn}
    >
      <motion.div custom={0} variants={fadeIn}>
        {mode === "signin" ? (
          <>
            {/* --- Signin Form --- */}
            <h2 className="text-2xl font-bold text-center mb-2 text-blue-700">Welcome Back</h2>
            <p className="text-center text-sm text-gray-500 mb-6">Sign in to your account</p>
            <form className="space-y-4" onSubmit={handleSignin}>
              <input type="email" name="email" placeholder="Enter your email" className="w-full p-2 border rounded-md" required />
              <input type="password" name="password" placeholder="Enter your password" className="w-full p-2 border rounded-md" required />
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-md transition">
                Sign In
              </motion.button>
              <p className="text-center text-sm mt-3">
                Don't have an account?{" "}
                <button type="button" onClick={() => setMode("signup")} className="text-blue-600 hover:underline">
                  Sign up
                </button>
              </p>
            </form>
          </>
        ) : (
          <>
            {/* --- Signup Section --- */}
            <h2 className="text-xl font-bold text-center mb-2 text-purple-700">
              Join Thousands of {role === "student" ? "Students" : "Teachers"} Worldwide
            </h2>

            {/* Toggle Student/Teacher */}
            <div className="flex justify-center mb-4 space-x-2">
              <button type="button"
                className={`px-3 py-1 rounded-full border ${role === "student" ? "bg-blue-500 text-white" : "bg-white text-gray-700"}`}
                onClick={() => { setRole("student"); setStep(1); setTermsAccepted(false); }}>
                Student
              </button>
              <button type="button"
                className={`px-3 py-1 rounded-full border ${role === "teacher" ? "bg-blue-500 text-white" : "bg-white text-gray-700"}`}
                onClick={() => { setRole("teacher"); setStep(1); setTermsAccepted(false); }}>
                Teacher
              </button>
            </div>

            {/* Perks */}
            <ul className="text-sm text-gray-600 mb-4 list-disc pl-5">
              {role === "student" ? (
                <>
                  <li>Browse all teachers</li>
                  <li>Pay only for what you use</li>
                  <li>Track sessions & progress</li>
                </>
              ) : (
                <>
                  <li>Earn on your schedule</li>
                  <li>Set your own hourly rate</li>
                  <li>Build a global student base</li>
                </>
              )}
            </ul>

            {/* --- Student Signup Form --- */}
            {role === "student" && (
              <form className="space-y-3" onSubmit={handleSignup}>
               
                  <input name="fullName" placeholder="Full Name *" className="w-full p-2 border rounded-md"
                    onChange={(e) => handleChange(e, "student")} required />
                  <input name="email" type="email" placeholder="Email *" className="w-full p-2 border rounded-md"
                    onChange={(e) => handleChange(e, "student")} required />
                  <input name="dob" type="date" placeholder="Date of Birth *" className="w-full p-2 border rounded-md"
                    onChange={(e) => handleChange(e, "student")} required />
                  <select name="gender" className="w-full p-2 border rounded-md"
                    onChange={(e) => handleChange(e, "student")} required>
                    <option value="">Gender *</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                  <input name="phone" type="tel" placeholder="Phone Number *" className="w-full p-2 border rounded-md"
                    onChange={(e) => handleChange(e, "student")} required />
                  <input name="city" placeholder="City/Town/Village *" className="w-full p-2 border rounded-md"
                    onChange={(e) => handleChange(e, "student")} required />
                 <select
  name="state"
  className="w-full p-2 border rounded-md"
  onChange={(e) => handleChange(e, "student")}
  required
>
  <option value="">State/Province *</option>
  <option>Andhra Pradesh</option>
  <option>Arunachal Pradesh</option>
  <option>Assam</option>
  <option>Bihar</option>
  <option>Chhattisgarh</option>
  <option>Goa</option>
  <option>Gujarat</option>
  <option>Haryana</option>
  <option>Himachal Pradesh</option>
  <option>Jharkhand</option>
  <option>Karnataka</option>
  <option>Kerala</option>
  <option>Madhya Pradesh</option>
  <option>Maharashtra</option>
  <option>Manipur</option>
  <option>Meghalaya</option>
  <option>Mizoram</option>
  <option>Nagaland</option>
  <option>Odisha</option>
  <option>Punjab</option>
  <option>Rajasthan</option>
  <option>Sikkim</option>
  <option>Tamil Nadu</option>
  <option>Telangana</option>
  <option>Tripura</option>
  <option>Uttar Pradesh</option>
  <option>Uttarakhand</option>
  <option>West Bengal</option>
  <option>Andaman and Nicobar Islands</option>
  <option>Chandigarh</option>
  <option>Dadra and Nagar Haveli and Daman and Diu</option>
  <option>Delhi</option>
  <option>Ladakh</option>
  <option>Lakshadweep</option>
  <option>Puducherry</option>
</select>
                  <select name="country" className="w-full p-2 border rounded-md"
                    onChange={(e) => handleChange(e, "student")} required>
                    <option value="">Country *</option>
                    <option>India</option>
                    <option>Other</option>
                  </select>

<select
  name="subjects"
  onChange={(e) => handleChange(e, "student")}
  className="border rounded px-3 py-2 w-full text-sm"
>
  <option value="">Subjects Interested</option>
  {[
    // 7th - 12th
    "Science", "Math", "Social Studies", "English", "Arts", "Commerce",
    // Undergraduate
    "Computer Science", "Physics", "Chemistry", "Mathematics", "Economics", "Commerce", "Arts",
    // Postgraduate
    "MSc Physics", "MSc Chemistry", "MBA", "MA Economics", "MCom", "Others"
  ].map((subj) => (
    <option key={subj} value={subj}>
      {subj}
    </option>
  ))}
</select>


                  <select name="grade" className="w-full p-2 border rounded-md"
                    onChange={(e) => handleChange(e, "student")} required>
                    <option value="">Current Grade *</option>
                    <option>7-10 class</option>
                    <option>11-12 class</option>
                    <option>Undergraduate</option>
                    <option>Postgraduate</option>
                  </select>

                  <select name="modeOfLearning" className="w-full p-2 border rounded-md"
                    onChange={(e) => handleChange(e, "student")} required>
                    <option value="">Preferred Mode of Learning *</option>
                    <option>1 on 1 video call</option>
                    <option>Chat</option>
                    <option>Both</option>
                  </select>

                  <input name="password" type="password" placeholder="Create Password *" className="w-full p-2 border rounded-md"
                    onChange={(e) => handleChange(e, "student")} required />
                  <input name="confirmPassword" type="password" placeholder="Confirm Password *" className="w-full p-2 border rounded-md"
                    onChange={(e) => handleChange(e, "student")} required />

               {/* Terms Checkbox */}
                <label className="flex items-center space-x-2 text-sm">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="accent-blue-500"
                  />
                  <span>
                    I agree to the <a href="/TermsOfService" className="text-blue-600 underline">Terms</a> and{" "}
                    <a href="/PrivacyPolicy" className="text-blue-600 underline">Privacy Policy</a> *
                  </span>
                </label>

                {/* Disabled until accepted */}
                <motion.button
                  whileHover={termsAccepted ? { scale: 1.05 } : {}}
                  whileTap={termsAccepted ? { scale: 0.95 } : {}}
                  disabled={!termsAccepted}
                  className={`w-full py-2 rounded-md text-white transition 
                    ${termsAccepted ? "bg-blue-500 hover:bg-blue-600" : "bg-gray-300 cursor-not-allowed"}`}
                  type="submit"
                >
                  Sign Up
                </motion.button>
              </form>
            )}

            {/* --- Teacher Signup Form (multi-step) --- */}
            {role === "teacher" && (
              <form onSubmit={handleSignup}>
                  {/* Progress Bar */}
                  <div className="w-full h-2 bg-gray-200 rounded-full mb-4 overflow-hidden">
                    <div className="h-full bg-blue-500 transition-all" style={{ width: `${progressPercentage}%` }} />
                  </div>

                  {/* Step indicators */}
                  <div className="flex justify-between mb-2 text-xs text-gray-500">
                    {["Basic", "Edu", "Subjects", "Exp", "Bank"].map((label, i) => (
                      <div key={i} className={`w-6 h-6 flex items-center justify-center rounded-full text-white text-xs font-bold ${i + 1 <= step ? "bg-blue-500" : "bg-gray-300"}`}>
                        {i + 1}
                      </div>
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      transition={{ duration: 0.35 }}
                      className="space-y-3"
                    >
                      {/* Step 1 - Basic Info */}
                      {step === 1 && (
                        <>
                          <h3 className="text-sm font-semibold mb-1">Step 1: Basic Info</h3>
                          <input name="fullName" placeholder="Full Name" className="w-full p-2 border rounded-md"
                            onChange={(e) => handleChange(e, "teacher")} required />
                          <input name="email" type="email" placeholder="Email" className="w-full p-2 border rounded-md"
                            onChange={(e) => handleChange(e, "teacher")} required />
                          <input name="phone" placeholder="Phone Number" className="w-full p-2 border rounded-md"
                            onChange={(e) => handleChange(e, "teacher")} />
                          <label className="text-sm text-gray-600">Upload your profile photo</label>
                          <input name="profilePhoto" type="file" accept="image/*" className="w-full p-2 border rounded-md"
                            onChange={(e) => handleChange(e, "teacher")} />
                          <input name="country" placeholder="Country" className="w-full p-2 border rounded-md"
                            onChange={(e) => handleChange(e, "teacher")} />
                          <input name="city" placeholder="City/Town/Village" className="w-full p-2 border rounded-md"
                            onChange={(e) => handleChange(e, "teacher")} />
                         <select
  name="state"
  className="w-full p-2 border rounded-md"
  onChange={(e) => handleChange(e, "teacher")}
  required
>
  <option value="">State/Province *</option>
  <option>Andhra Pradesh</option>
  <option>Arunachal Pradesh</option>
  <option>Assam</option>
  <option>Bihar</option>
  <option>Chhattisgarh</option>
  <option>Goa</option>
  <option>Gujarat</option>
  <option>Haryana</option>
  <option>Himachal Pradesh</option>
  <option>Jharkhand</option>
  <option>Karnataka</option>
  <option>Kerala</option>
  <option>Madhya Pradesh</option>
  <option>Maharashtra</option>
  <option>Manipur</option>
  <option>Meghalaya</option>
  <option>Mizoram</option>
  <option>Nagaland</option>
  <option>Odisha</option>
  <option>Punjab</option>
  <option>Rajasthan</option>
  <option>Sikkim</option>
  <option>Tamil Nadu</option>
  <option>Telangana</option>
  <option>Tripura</option>
  <option>Uttar Pradesh</option>
  <option>Uttarakhand</option>
  <option>West Bengal</option>
  <option>Andaman and Nicobar Islands</option>
  <option>Chandigarh</option>
  <option>Dadra and Nagar Haveli and Daman and Diu</option>
  <option>Delhi</option>
  <option>Ladakh</option>
  <option>Lakshadweep</option>
  <option>Puducherry</option>
</select>

                        </>
                      )}

                      {/* Step 2 - Education */}
                      {step === 2 && (
                        <>
                          <h3 className="text-sm font-semibold mb-1">Step 2: Education</h3>
                          <input name="highestQualification" placeholder="Highest Qualification" className="w-full p-2 border rounded-md"
                            onChange={(e) => handleChange(e, "teacher")} />
                          <input name="university" placeholder="University / College" className="w-full p-2 border rounded-md"
                            onChange={(e) => handleChange(e, "teacher")} />
                          <label className="text-sm text-gray-600">Upload degree certificate (Optional)</label>
                          <input name="degreeCertificate" type="file" accept=".pdf,image/*" className="w-full p-2 border rounded-md"
                            onChange={(e) => handleChange(e, "teacher")} />
                        </>
                      )}

                     {/* Step 3 - Subjects */}
{step === 3 && (
  <>
    <h3 className="text-sm font-semibold mb-1">Step 3: Subjects</h3>
    <select
      name="subjects"
      onChange={(e) => handleChange(e, "teacher")}
      className="border rounded px-3 py-2 w-full text-sm"
    >
      <option value="">Select Subject</option>
      {[
        // 7th - 12th
        "Science", "Math", "Social Studies", "English", "Arts", "Commerce",
        // Undergraduate
        "Computer Science", "Physics", "Chemistry", "Mathematics", "Economics", "Commerce", "Arts",
        // Postgraduate
        "MSc Physics", "MSc Chemistry", "MBA", "MA Economics", "MCom", "Others"
      ].map((subj) => (
        <option key={subj} value={subj}>
          {subj}
        </option>
      ))}
    </select>
  </>
)}


                      {/* Step 4 - Experience */}
                      {step === 4 && (
                        <>
                          <h3 className="text-sm font-semibold mb-1">Step 4: Experience</h3>
                          <select name="yearsOfExperience" className="w-full p-2 border rounded-md"
                            onChange={(e) => handleChange(e, "teacher")}>
                            <option value="">Years of Experience</option>
                            {[...Array(21)].map((_, i) => (
                              <option key={i} value={i}>{i} {i === 1 ? "year" : "years"}</option>
                            ))}
                          </select>
                          <textarea name="bio" placeholder="Bio" className="w-full p-2 border rounded-md" rows="3"
                            onChange={(e) => handleChange(e, "teacher")} />
                          <label className="text-sm text-gray-600">Upload your resume</label>
                          <input name="resume" type="file" accept=".pdf,.doc,.docx" className="w-full p-2 border rounded-md"
                            onChange={(e) => handleChange(e, "teacher")} />
                        </>
                      )}

                 {/* Step 5 - Payment & Submit */}
{step === 5 && (
  <>
    <h3 className="text-sm font-semibold mb-1">Step 5: Payment Details</h3>
    <input name="panCardNumber" placeholder="PAN Card Number" className="w-full p-2 border rounded-md"
      onChange={(e) => handleChange(e, "teacher")} />
    <input name="aadharCardNumber" placeholder="Aadhar Card Number" className="w-full p-2 border rounded-md"
      onChange={(e) => handleChange(e, "teacher")} />
    <input name="bankName" placeholder="Bank Name" className="w-full p-2 border rounded-md"
      onChange={(e) => handleChange(e, "teacher")} />
    <input name="ifscCode" placeholder="IFSC Code" className="w-full p-2 border rounded-md"
      onChange={(e) => handleChange(e, "teacher")} />
    <input name="accountNumber" placeholder="Account Number" className="w-full p-2 border rounded-md"
      onChange={(e) => handleChange(e, "teacher")} />

    <input name="password" type="password" placeholder="Create Password" className="w-full p-2 border rounded-md"
      onChange={(e) => handleChange(e, "teacher")} required />
    <input name="confirmPassword" type="password" placeholder="Confirm Password" className="w-full p-2 border rounded-md"
      onChange={(e) => handleChange(e, "teacher")} required />

    {/* ✅ Terms & Privacy Checkbox */}
    <label className="flex items-center space-x-2 text-sm mt-2">
      <input
        type="checkbox"
        checked={termsAccepted}
        onChange={(e) => setTermsAccepted(e.target.checked)}
        className="accent-blue-500"
      />
      <span>
        I agree to the <a href="/TermsOfService" className="text-blue-600 underline">Terms</a> and{" "}
        <a href="/PrivacyPolicy" className="text-blue-600 underline">Privacy Policy</a> *
      </span>
    </label>

    {/* ✅ Disabled until accepted */}
    <motion.button
      whileHover={termsAccepted ? { scale: 1.05 } : {}}
      whileTap={termsAccepted ? { scale: 0.95 } : {}}
      disabled={!termsAccepted}
      className={`w-full py-2 rounded-md mt-3 text-white transition 
        ${termsAccepted ? "bg-blue-500 hover:bg-blue-600" : "bg-gray-300 cursor-not-allowed"}`}
      type="submit"
    >
      Submit & Create Teacher Account
    </motion.button>
  </>
)}
</motion.div>
</AnimatePresence>

{/* Navigation (Back/Next) */}
<div className="flex justify-between mt-4">
  {step > 1 ? (
    <button type="button" onClick={() => setStep(prev => prev - 1)} className="text-gray-600 hover:underline">
      ← Back
    </button>
  ) : <div />}

  {step < 5 && (
    <button type="button" onClick={handleNextStep}
      className="ml-auto bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md">
      Next →
    </button>
  )}
</div>
</form>
)}

<p className="text-center text-sm mt-4">
  Already have an account?{" "}
  <button type="button" onClick={() => setMode("signin")} className="text-blue-600 hover:underline">
    Sign in
  </button>
</p>

            </>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

