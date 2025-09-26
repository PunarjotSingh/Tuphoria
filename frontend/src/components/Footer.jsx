import { Link, useLocation } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  const location = useLocation();

  // Agar URL me ye paths ho, footer ko hide kar dena
  const hideFooterRoutes = ["/teacher-dashboard", "/student-dashboard", "/admin-dashboard"];
  if (hideFooterRoutes.includes(location.pathname)) return null;

  return (
    <footer className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white px-6 py-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Logo & Description */}
        <div>
          <h2 className="text-2xl font-bold mb-3">📘 Tuphoria</h2>
          <p className="text-sm text-gray-100 leading-relaxed">
            Learn smarter, pay only for what you use.
            <br />
            Connect with expert tutors worldwide.
          </p>
        </div>

        {/* Platform Links */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Platform</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/how-it-works" className="hover:underline">
                How It Works
              </Link>
            </li>
            <li>
              <Link to="/pricing" className="hover:underline">
                Pricing
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:underline">
                About Us
              </Link>
            </li>
          </ul>
        </div>

        {/* Support Links */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Support</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/contact" className="hover:underline">
                Contact Us
              </Link>
            </li>
            <li>
              <Link to="/PrivacyPolicy" className="hover:underline">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/TermsOfService" className="hover:underline">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Contact</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-white" />
              <span>tuphoriainfo@gmail.com</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-white" />
              <span>+91 8169171706</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-white" />
              <span>67 B, Gopal Mansion, Guru Nanak Road, Bandra West Mumbai -400050</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Text */}
      <div className="text-center text-sm mt-10 text-gray-200 border-t border-blue-400 pt-6">
        © {new Date().getFullYear()} Tuphoria. All rights reserved.
      </div>
    </footer>
  );
}
