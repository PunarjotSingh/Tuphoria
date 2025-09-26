import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import axios from "axios";

// ============================
// ✅ Axios instance (dynamic baseURL + token)
// ============================
const LOCAL_URL = "http://localhost:5000/api";
const PROD_URL = "https://educonnect-backend.com/api";

const API = axios.create({
  baseURL: window.location.hostname === "localhost" ? LOCAL_URL : PROD_URL,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default function TeacherDashboard() {
  const [selectedMenu, setSelectedMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [teacher, setTeacher] = useState(null);
  const [loadingTeacher, setLoadingTeacher] = useState(true);
  const [uploading, setUploading] = useState(false);

  // rate states
  const [rate, setRate] = useState(0);
  const [savingRate, setSavingRate] = useState(false);

  /* ==========================
     Fetch teacher profile
  ========================== */
  const fetchTeacher = async () => {
    try {
      const res = await API.get("/teachers/me");
      setTeacher(res.data);
      setRate(res.data.ratePerMinute || 0);
      localStorage.setItem("teacherProfile", JSON.stringify(res.data)); // save to localStorage
    } catch (err) {
      console.error("❌ Error fetching teacher profile:", err.response?.data || err.message);
    } finally {
      setLoadingTeacher(false);
    }
  };

  // Load teacher profile from localStorage first
  useEffect(() => {
    const savedProfile = localStorage.getItem("teacherProfile");
    if (savedProfile) {
      const data = JSON.parse(savedProfile);
      setTeacher(data);
      setRate(data.ratePerMinute || 0);
      setLoadingTeacher(false);
    } else if (localStorage.getItem("token")) {
      fetchTeacher();
    }
  }, []);

  /* ==========================
     Handle Profile Photo Upload
  ========================== */
  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profilePhoto", file);

    try {
      setUploading(true);
      const res = await API.post("/teachers/profilePhoto", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setTeacher((prev) => {
        const updated = {
          ...prev,
          profilePhotoURL: res.data.profilePhotoURL || prev.profilePhotoURL,
        };
        localStorage.setItem("teacherProfile", JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.error("❌ Error uploading profile photo:", err.response?.data || err.message);
    } finally {
      setUploading(false);
    }
  };

  /* ==========================
     Handle Rate Update
  ========================== */
  const updateRate = async () => {
    try {
      setSavingRate(true);
      const res = await API.put("/teachers/rate", { ratePerMinute: rate });

      setTeacher((prev) => {
        const updated = { ...prev, ratePerMinute: res.data.ratePerMinute };
        localStorage.setItem("teacherProfile", JSON.stringify(updated));
        return updated;
      });
    } catch (err) {
      console.error("❌ Error updating rate:", err.response?.data || err.message);
    } finally {
      setSavingRate(false);
    }
  };

  /* ==========================
     Sidebar Component
  ========================== */
  const TeacherSidebar = () => (
    <aside className="w-64 bg-blue-700 text-white flex flex-col items-center py-6 shadow-lg">
      <div className="relative">
        <img
          src={
            teacher?.profilePhotoURL ||
            `https://ui-avatars.com/api/?name=${teacher?.fullName || "Teacher"}&background=0D8ABC&color=fff`
          }
          alt="Profile"
          className="w-20 h-20 rounded-full mb-3 border-4 border-white shadow object-cover"
        />
        <label className="absolute bottom-0 right-0 bg-blue-500 p-1 rounded-full cursor-pointer">
          <input type="file" className="hidden" onChange={handlePhotoChange} />
          <span className="text-white text-xs">{uploading ? "..." : "✏️"}</span>
        </label>
      </div>

      <h3 className="text-lg font-semibold mb-6">
        {loadingTeacher ? "Loading..." : teacher?.fullName || "Unknown Teacher"}
      </h3>

      <nav className="space-y-3 w-full px-4">
        {["Dashboard", "Sessions", "Messages", "Earnings"].map((item) => (
          <button
            key={item}
            onClick={() => setSelectedMenu(item)}
            className={`w-full text-left px-3 py-2 rounded hover:bg-blue-600 transition ${
              selectedMenu === item ? "bg-blue-800" : ""
            }`}
          >
            {item}
          </button>
        ))}
      </nav>
    </aside>
  );

  /* ==========================
     Main Content
  ========================== */
  const renderContent = () => {
    if (!teacher && loadingTeacher) return <p>Loading profile...</p>;

    switch (selectedMenu) {
      case "Dashboard":
        return (
          <div className="bg-white p-6 rounded shadow space-y-4">
            <h2 className="text-xl font-bold mb-2">
              Welcome Back 👋 {teacher?.fullName?.split(" ")[0] || ""}
            </h2>
            <p className="text-gray-600">This is your teacher dashboard overview.</p>

            {/* Rate Section */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-semibold mb-2">Set Your Rate</h3>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="0"
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="border p-2 rounded w-32"
                />
                <span className="text-gray-700">₹ / minute</span>
                <button
                  onClick={updateRate}
                  disabled={savingRate}
                  className="px-4 py-2 bg-blue-700 text-white rounded hover:bg-blue-800 disabled:opacity-50"
                >
                  {savingRate ? "Saving..." : "Save"}
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Current Rate: <strong>₹{teacher?.ratePerMinute || 0}/min</strong>
              </p>
            </div>
          </div>
        );
      case "Sessions":
        return (
          <div className="bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4">My Sessions</h2>
            <p className="text-gray-500">📅 Sessions will be shown here.</p>
          </div>
        );
      case "Messages":
        return (
          <div className="bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4">Messages</h2>
            <p className="text-gray-500">💬 Your chats will appear here.</p>
          </div>
        );
      case "Earnings":
        return (
          <div className="bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold">Earnings</h2>
            <p className="text-gray-500">💰 Earnings summary will be here.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile toggle */}
      <div className="md:hidden absolute top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 bg-blue-700 text-white rounded"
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
        <TeacherSidebar />
      </div>

      {/* Main content */}
      <div className="flex-1 p-6">{renderContent()}</div>
    </div>
  );
}

