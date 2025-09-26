import React, { useEffect, useState } from "react";
import api from "../api"; // axios instance

export default function AdminDashboard() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const token = localStorage.getItem("token"); // admin token
        const res = await api.get("/teachers", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTeachers(res.data.teachers || []);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || "Failed to fetch teachers");
      } finally {
        setLoading(false);
      }
    };
    fetchTeachers();
  }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-2 text-gray-800">Admin Dashboard</h1>
      <p className="mb-6 text-gray-600">
        Welcome, Admin! 🎉 Here are all registered teachers.
      </p>

      {loading && <p className="text-gray-500">Loading teachers...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && (
        <div className="overflow-x-auto">
          {teachers.length === 0 ? (
            <p className="text-gray-500 mt-4 text-center">No teachers found.</p>
          ) : (
            <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Phone</th>
                  <th className="px-4 py-3 text-left">PAN</th>
                  <th className="px-4 py-3 text-left">Aadhar</th>
                  <th className="px-4 py-3 text-left">Bank</th>
                  <th className="px-4 py-3 text-left">IFSC</th>
                  <th className="px-4 py-3 text-left">Account No.</th>
                  <th className="px-4 py-3 text-left">Rate (₹/min)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {teachers.map((t) => (
                  <tr
                    key={t._id}
                    className="hover:bg-gray-100 transition-colors duration-200"
                  >
                    <td className="px-4 py-3 font-medium text-gray-800">
                      {t.fullName}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{t.phone}</td>
                    <td className="px-4 py-3 text-gray-600">{t.panCardNumber}</td>
                    <td className="px-4 py-3 text-gray-600">{t.aadharCardNumber}</td>
                    <td className="px-4 py-3 text-gray-600">{t.bankName}</td>
                    <td className="px-4 py-3 text-gray-600">{t.ifscCode}</td>
                    <td className="px-4 py-3 text-gray-600">{t.accountNumber}</td>
                    <td className="px-4 py-3 text-gray-600">
                      ₹{t.ratePerMinute || 0}/min
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

