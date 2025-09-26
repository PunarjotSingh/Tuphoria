import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// Components
import TeacherSignup from "./components/TeacherSignup";

// Pages
import Hero from "./pages/Hero";
import HowItWorks from "./pages/HowItWorks";
import Pricing from "./pages/Pricing";
import About from "./pages/About";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Contact from "./pages/Contact";

import Auth from "./pages/Auth";
import AdminDashboard from "./pages/AdminDashboard"; 
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";

function AppContent() {
  const location = useLocation();

  // Auth page pe Navbar & Footer hide karna
  const hideNavFooter = location.pathname === "/auth" || location.pathname === "/teacher-signup";

  return (
    <>
      {!hideNavFooter && <Navbar />}
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Hero />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/about" element={<About />} />
        <Route path="/privacypolicy" element={<PrivacyPolicy />} />
        <Route path="/termsofservice" element={<TermsOfService />} />
        <Route path="/contact" element={<Contact />} />

        {/* Auth & Signup */}
        <Route path="/auth" element={<Auth />} />
        <Route path="/teacher-signup" element={<TeacherSignup />} />

        {/* Dashboards */}
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
      </Routes>
      {!hideNavFooter && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
