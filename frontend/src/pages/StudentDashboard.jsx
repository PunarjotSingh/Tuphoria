import { useState, useEffect } from "react";
import axios from "axios";
import { Menu, X, Users, Calendar, MessageSquare, CreditCard } from "lucide-react";

// ============================
// ✅ Axios instance
// ============================
const LOCAL_URL = "http://localhost:5000/api";
const PROD_URL = "https://educonnect-backend.com/api";

const API = axios.create({
  baseURL: window.location.hostname === "localhost" ? LOCAL_URL : PROD_URL,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default function StudentDashboard() {
  const [selectedMenu, setSelectedMenu] = useState("Find Teachers");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [student, setStudent] = useState(null);
  const [loadingStudent, setLoadingStudent] = useState(true);
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);

  const token = localStorage.getItem("token");
  const studentId = localStorage.getItem("studentId");

  /* =========================
     Fetch Student Profile
  ========================== */
  useEffect(() => {
    if (!studentId || !token) return;
    const fetchStudent = async () => {
      try {
        const res = await API.get(`/students/me`);
        setStudent(res.data);
      } catch (err) {
        console.error("❌ Error fetching student:", err.response?.data || err.message);
      } finally {
        setLoadingStudent(false);
      }
    };
    fetchStudent();
  }, [studentId, token]);

  /* =========================
     Fetch Teachers (Public)
  ========================== */
  useEffect(() => {
    if (selectedMenu !== "Find Teachers") return;
    const fetchTeachers = async () => {
      try {
        const res = await API.get("/teachers/public");
        setTeachers(res.data.teachers || []);
      } catch (err) {
        console.error("❌ Error fetching teachers:", err.response?.data || err.message);
      } finally {
        setLoadingTeachers(false);
      }
    };
    fetchTeachers();
  }, [selectedMenu]);

  /* =========================
     Guard: Not logged in
  ========================== */
  if (!token || !studentId) {
    return (
      <div className="p-6 text-red-500 font-bold">
        ❌ You are not logged in. Please log in again.
      </div>
    );
  }

  /* =========================
     Sidebar Component
  ========================== */
  const menuItems = [
    { label: "Find Teachers", icon: <Users size={18} /> },
    { label: "My Sessions", icon: <Calendar size={18} /> },
    { label: "Messages", icon: <MessageSquare size={18} /> },
    { label: "Wallet", icon: <CreditCard size={18} /> },
  ];

  const StudentSidebar = () => (
    <aside className="w-64 bg-blue-600 text-white flex flex-col py-6 shadow-lg h-full">
      <div className="flex flex-col items-center mb-8">
        <h3 className="text-lg font-semibold mt-3">
          {loadingStudent ? "Loading..." : student?.fullName || "Student"}
        </h3>
      </div>

      <nav className="flex flex-col gap-2 px-4">
        {menuItems.map(({ label, icon }) => (
          <button
            key={label}
            onClick={() => {
              setSelectedMenu(label);
              setSidebarOpen(false);
            }}
            className={`flex items-center gap-3 p-2 rounded-lg w-full transition 
              ${selectedMenu === label ? "bg-white text-blue-600 font-bold" : "hover:bg-blue-500"}
            `}
          >
            {icon} {label}
          </button>
        ))}
      </nav>
    </aside>
  );

  /* =========================
     Render Main Content
  ========================== */
  const renderContent = () => {
    switch (selectedMenu) {
      case "Find Teachers":
        if (loadingTeachers)
          return <div className="text-gray-600 text-center mt-12">Loading teachers...</div>;
        if (!teachers.length)
          return <div className="text-gray-600 text-center mt-12">No teachers found.</div>;

        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {teachers.map((teacher) => (
              <div
                key={teacher._id}
                className="bg-white shadow-md rounded-xl p-6 flex flex-col justify-between hover:shadow-xl transition"
              >
                <div className="mb-4">
                  <h3 className="text-lg font-semibold">{teacher.fullName}</h3>
                  <p className="text-gray-500 text-sm">
                    Subjects: {teacher.subjects.join(", ")}
                  </p>
                </div>
                <p className="text-gray-700 font-semibold mb-4">
                  Rate: ₹{teacher.ratePerMinute}/min
                </p>
                <div className="flex gap-3">
                  <button className="flex-1 py-2 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg hover:from-blue-600 hover:to-blue-800 transition">
                    💬 Chat
                  </button>
                  <button className="flex-1 py-2 bg-gradient-to-r from-green-500 to-green-700 text-white rounded-lg hover:from-green-600 hover:to-green-800 transition">
                    📹 Video
                  </button>
                </div>
              </div>
            ))}
          </div>
        );

      case "My Sessions":
        return <div className="text-gray-500 mt-12 text-center text-lg">📅 Your sessions will appear here</div>;

      case "Messages":
        return <div className="text-gray-500 mt-12 text-center text-lg">💬 Your messages will appear here</div>;

      case "Wallet":
        return (
          <div className="mt-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">💳 Wallet</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {[5, 10, 20, 30, 60].map((time) => (
                <div
                  key={time}
                  className="bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-2xl p-6 flex flex-col items-center justify-between shadow-xl transform transition hover:scale-105"
                >
                  <div className="flex flex-col items-center">
                    <span className="text-4xl">⏱️</span>
                    <span className="text-2xl font-bold mt-2">{time} min</span>
                    <span className="text-sm mt-1 opacity-80">Session Time</span>
                  </div>
                  <button className="mt-4 w-full py-2 bg-white text-gray-800 font-semibold rounded-lg hover:bg-gray-200 transition flex items-center justify-center gap-2">
                    <span>💰</span> Recharge
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile Toggle */}
      <div className="md:hidden absolute top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 bg-blue-600 text-white rounded"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar */}
      <div
        className={`fixed md:static z-40 top-0 left-0 h-full transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } transition-transform md:translate-x-0`}
      >
        <StudentSidebar />
      </div>

      {/* Overlay for mobile when sidebar is open */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black opacity-30 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 p-6">{renderContent()}</div>
    </div>
  );
}

