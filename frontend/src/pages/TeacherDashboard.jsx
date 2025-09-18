import { useState, useEffect, useRef } from "react";
import { Menu, X } from "lucide-react";
import axios from "axios";
import { io } from "socket.io-client";

export default function TeacherDashboard() {
  const [selectedTeacherMenu, setSelectedTeacherMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [teacher, setTeacher] = useState(null);
  const [loadingTeacher, setLoadingTeacher] = useState(true);

  const [sessions, setSessions] = useState([]);
  const [messages, setMessages] = useState([]);
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] });
  const [earnings, setEarnings] = useState({ total: 0, withdrawn: 0 });

  const [selectedChatStudent, setSelectedChatStudent] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");

  const API = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");

  // ✅ socket reference
  const socketRef = useRef(null);

  // 👉 prevent stale closures
  const selectedChatStudentRef = useRef(selectedChatStudent);
  useEffect(() => {
    selectedChatStudentRef.current = selectedChatStudent;
  }, [selectedChatStudent]);

  const openChatRef = useRef(() => {});
  useEffect(() => {
    openChatRef.current = openChat;
  });

 // ============================
// Socket.IO setup
// ============================
useEffect(() => {
  if (!token || !teacher?._id) return;

  socketRef.current = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 2000,
  });

  socketRef.current.on("connect", () => {
    console.log("✅ Teacher socket connected", socketRef.current.id);
    socketRef.current.emit("join", { userId: teacher._id, role: "teacher" });
  });

  // 🔥 FIXED: always keep sessions as array
  socketRef.current.on("teacher:sessions:update", (session) => {
    setSessions((prev) => {
      if (!Array.isArray(prev)) prev = [];
      const exists = prev.find((s) => s._id === session._id);
      if (exists) {
        return prev.map((s) => (s._id === session._id ? session : s));
      }
      return [session, ...prev];
    });
  });

  socketRef.current.on("teacher:sessions:new", (session) =>
    setSessions((prev) => [session, ...(Array.isArray(prev) ? prev : [])])
  );

  socketRef.current.on("teacher:wallet:update", (data) => setWallet(data));
  socketRef.current.on("teacher:earnings:update", (data) => setEarnings(data));

    // ✅ unified realtime message listener
    socketRef.current.on("chat:message:new", ({ studentId: sid, teacherId: tid, message }) => {
      console.log("📩 New message received:", message);

      if (String(tid) !== String(teacher?._id)) return;

      // ✅ If chat with this student is open, append
      // Inside socket.on("chat:message:new")
if (
  selectedChatStudentRef.current &&
  String(sid) === String(selectedChatStudentRef.current._id)
) {
  setChatMessages((prev) => {
    const exists = prev.find((m) => m._id === message._id);
    if (exists) return prev; // 👈 skip duplicate
    return [...prev, message];
  });
}


      // ✅ Update sidebar list
      setMessages((prev) => {
        const exists = prev.find((m) => String(m.student?._id) === String(sid));
        if (exists) {
          return prev.map((m) =>
            String(m.student?._id) === String(sid)
              ? { ...m, lastMessage: message.text, lastAt: message.createdAt || new Date() }
              : m
          );
        } else {
          return [
            {
              _id: sid,
              student: { _id: sid, fullName: "New Student" },
              lastMessage: message.text,
              lastAt: message.createdAt || new Date(),
            },
            ...prev,
          ];
        }
      });

      // ✅ Auto-open chat if not open already
      if (!selectedChatStudentRef.current || String(selectedChatStudentRef.current._id) !== String(sid)) {
        setSelectedTeacherMenu("Messages");
        setSelectedChatStudent({ _id: sid, fullName: "Student" });
        openChatRef.current({ _id: sid, fullName: "Student" });
      }
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [SOCKET_URL, token, teacher?._id]);

  // ============================
  // Fetch teacher profile
  // ============================
  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const res = await axios.get(`${API}/teachers/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTeacher(res.data);
      } catch (err) {
        console.error("❌ Error fetching teacher profile:", err);
      } finally {
        setLoadingTeacher(false);
      }
    };
    fetchTeacher();
  }, [API, token]);

  // ============================
  // Fetch Data based on menu
  // ============================
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (selectedTeacherMenu === "Sessions") {
          const res = await axios.get(`${API}/teachers/sessions`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setSessions(res.data);
        } else if (selectedTeacherMenu === "Messages") {
          const res = await axios.get(`${API}/teachers/messages`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setMessages(res.data);
        } else if (selectedTeacherMenu === "Dashboard") {
          const res = await axios.get(`${API}/teachers/wallet`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setWallet(res.data || { balance: 0, transactions: [] });
        } else if (selectedTeacherMenu === "Earnings") {
          const res = await axios.get(`${API}/teachers/earnings`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setEarnings(res.data || { total: 0, withdrawn: 0 });
        }
      } catch (err) {
        console.error("❌ Error fetching data:", err);
      }
    };
    fetchData();
  }, [selectedTeacherMenu, API, token]);

  // ============================
  // Status Toggle
  // ============================
  const toggleStatus = async () => {
    try {
      const newStatus = teacher?.status === "online" ? "offline" : "online";
      const res = await axios.post(
        `${API}/teachers/toggle-status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTeacher((prev) => ({ ...prev, status: res.data.status }));
    } catch (err) {
      console.error("❌ Error toggling status:", err);
      alert("Failed to update status");
    }
  };

  // ============================
  // Session Actions
  // ============================
  const handleAccept = async (sessionId) => {
    try {
      const res = await axios.post(
        `${API}/teachers/sessions/${sessionId}/accept`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const acceptedSession = res.data.session;
      setSessions((prev) =>
        prev.map((s) => (s._id === sessionId ? acceptedSession : s))
      );
      setTeacher((prev) => ({ ...prev, status: "busy" }));

      const studentId =
        typeof acceptedSession.studentId === "string"
          ? acceptedSession.studentId
          : acceptedSession.studentId?._id;

      if (studentId && teacher?._id) {
        setSelectedTeacherMenu("Messages");
        setSelectedChatStudent({
          _id: studentId,
          fullName: acceptedSession.studentId?.fullName || "Student",
        });

        const chatRes = await axios.get(
          `${API}/teachers/messages/${studentId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setChatMessages(chatRes.data || []);

        socketRef.current?.emit("joinChat", {
          studentId,
          teacherId: teacher._id,
        });

        console.log("✅ Joined chat room after accepting session:", {
          studentId,
          teacherId: teacher._id,
        });
      }
    } catch (err) {
      console.error("❌ Error accepting session:", err);
      alert("Failed to accept session");
    }
  };

  const handleDecline = async (sessionId) => {
    try {
      const res = await axios.post(
        `${API}/teachers/sessions/${sessionId}/decline`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSessions((prev) =>
        prev.map((s) => (s._id === sessionId ? res.data.session : s))
      );
    } catch (err) {
      console.error("❌ Error declining session:", err);
      alert("Failed to decline session");
    }
  };

  const handleComplete = async (sessionId) => {
    try {
      const res = await axios.post(
        `${API}/teachers/sessions/${sessionId}/complete`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSessions((prev) =>
        prev.map((s) => (s._id === sessionId ? res.data.session : s))
      );
      setTeacher((prev) => ({ ...prev, status: "online" }));
    } catch (err) {
      console.error("❌ Error completing session:", err);
      alert("Failed to complete session");
    }
  };
  //File upload handler//
const handleFileUpload = async (file) => {
  if (!file || !selectedChatStudent) return;

  try {
    // Step 1: Upload file to backend
    const formData = new FormData();
    formData.append("file", file);

    const res = await axios.post(
      `${API}/teachers/messages/${selectedChatStudent._id}/upload`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    const uploadedMessage = res.data; // { _id, fileUrl, fileType, sender }
    
    // Step 2: Emit via socket
    socketRef.current?.emit("sendMessage", {
      studentId: selectedChatStudent._id,
      teacherId: teacher._id,
      message: uploadedMessage,
    });

    // Step 3: Show in chat instantly
    setChatMessages((prev) => [...prev, uploadedMessage]);
  } catch (err) {
    console.error("❌ File upload error:", err.message);
    alert("File upload failed");
  }
};

  // ============================
  // Chat Functions
  // ============================
  const openChat = async (student) => {
    setSelectedChatStudent(student);
    try {
      const studentId = student._id;
      const res = await axios.get(`${API}/teachers/messages/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setChatMessages(res.data || []);

      if (teacher?._id && studentId) {
        socketRef.current?.emit("joinChat", {
          studentId,
          teacherId: teacher._id,
        });
      }
    } catch (err) {
      console.error("❌ Error loading chat:", err.message);
      setChatMessages([]);
    }
  };

  const sendMessage = async () => {
    if (!chatInput.trim() || !selectedChatStudent) return;
    try {
      const msg = { text: chatInput, sender: "teacher" };
      const res = await axios.post(
        `${API}/teachers/messages/${selectedChatStudent._id}`,
        msg,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // ✅ Emit to socket
      socketRef.current?.emit("sendMessage", {
        studentId: selectedChatStudent._id,
        teacherId: teacher._id,
        message: res.data,
      });

      // ✅ Show instantly on teacher screen
      setChatMessages((prev) => [...prev, res.data]);
      setChatInput("");

      console.log("✅ Sent message:", {
        studentId: selectedChatStudent._id,
        teacherId: teacher._id,
        message: res.data,
      });
    } catch (err) {
      console.error("❌ Error sending message:", err.message);
    }
  };



  // ============================
  // Sidebar
  // ============================
   const TeacherSidebar = () => (
    <aside className="w-64 bg-blue-700 text-white flex flex-col items-center py-6 shadow-lg">
      <img
        src={
          teacher?.profilePhoto
            ? `${API}${teacher.profilePhoto}`
            : "https://ui-avatars.com/api/?name=Teacher&background=0D8ABC&color=fff"
        }
        alt="Profile"
        className="w-20 h-20 rounded-full mb-3 border-4 border-white shadow"
      />
      <h3 className="text-lg font-semibold mb-6">
        {loadingTeacher ? "Loading..." : teacher?.fullName || "Unknown Teacher"}
      </h3>
      <div className="bg-white text-blue-700 px-4 py-2 rounded-full mb-4 font-bold shadow">
        ₹{wallet.balance}
      </div>
      <nav className="space-y-3 w-full px-4">
        {["Dashboard", "Sessions", "Messages", "Earnings"].map((item) => (
          <button
            key={item}
            onClick={() => setSelectedTeacherMenu(item)}
            className={`w-full text-left px-3 py-2 rounded hover:bg-blue-600 transition ${
              selectedTeacherMenu === item ? "bg-blue-800" : ""
            }`}
          >
            {item}
          </button>
        ))}
      </nav>
    </aside>
  );


  // ============================
  // Main Content
  // ============================
  return (
    <div className="flex min-h-screen">
      {/* Mobile Toggle */}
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

      {/* Main Content */}
      <div className="flex-1 p-6 bg-gray-50">
        {/* Dashboard */}
        {selectedTeacherMenu === "Dashboard" && (
          <div className="bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4">
              Welcome Back 👋 {teacher?.fullName?.split(" ")[0] || ""}
            </h2>

            {/* ✅ Status Toggle */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold">
                Current Status:{" "}
                <span
                  className={`px-3 py-1 rounded-full font-semibold shadow text-sm ${
                    teacher?.status === "online"
                      ? "bg-green-100 text-green-700 border border-green-300"
                      : teacher?.status === "busy"
                      ? "bg-red-100 text-red-700 border border-red-300"
                      : "bg-gray-200 text-gray-700 border border-gray-300"
                  }`}
                >
                  {teacher?.status?.toUpperCase()}
                </span>
              </span>

              <button
                onClick={toggleStatus}
                className={`px-4 py-2 rounded font-semibold ${
                  teacher?.status === "online"
                    ? "bg-red-500 hover:bg-red-600 text-white"
                    : "bg-green-500 hover:bg-green-600 text-white"
                }`}
              >
                {teacher?.status === "online" ? "Go Offline" : "Go Online"}
              </button>
            </div>

            <p className="text-gray-600">
              Students will see you as{" "}
              <strong>
                {teacher?.status === "online"
                  ? "🟢 Online"
                  : teacher?.status === "busy"
                  ? "🔴 Busy"
                  : "⚪ Offline"}
              </strong>
              .
            </p>
          </div>
        )}

        {/* Sessions */}
       {selectedTeacherMenu === "Sessions" && (
  <div className="bg-white p-6 rounded shadow">
    <h2 className="text-xl font-bold mb-4">My Sessions</h2>
    {!Array.isArray(sessions) || sessions.length === 0 ? (
      <p>No sessions yet.</p>
    ) : (
      <ul className="space-y-4">
        {sessions.map((s) => (
          <li key={s._id} className="border p-4 rounded shadow bg-gray-50">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold">{s.studentId?.fullName}</p>
                <p className="text-gray-600 text-sm">{s.subject}</p>
                <p className="text-gray-800 italic mt-2">
                  “{s.doubt || "No doubt provided"}”
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Mode: <span className="font-medium">{s.mode?.toUpperCase()}</span>
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(s.date).toLocaleString()} | {s.startTime} - {s.endTime}
                </p>
              </div>

              {/* Actions */}
              {s.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAccept(s._id)}
                    className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleDecline(s._id)}
                    className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded"
                  >
                    Decline
                  </button>
                </div>
              )}

              {s.status === "accepted" && (
                <button
                  onClick={() => handleComplete(s._id)}
                  className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded"
                >
                  Mark Complete
                </button>
              )}

              {["declined", "completed"].includes(s.status) && (
                <span
                  className={`px-2 py-1 rounded text-sm ${
                    s.status === "completed"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {s.status.toUpperCase()}
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    )}
  </div>
)}


      {/* Messages */}
{selectedTeacherMenu === "Messages" && (
  <div className="flex gap-6 h-[500px] bg-white p-6 rounded shadow">
    {/* Left panel */}
    <div className="w-1/3 border-r pr-3">
      <h3 className="font-semibold mb-3">Your Students</h3>
      {messages.length === 0 ? (
        <p className="text-gray-500">📭 No messages yet.</p>
      ) : (
        <ul className="space-y-2">
          {messages.map((m) => (
            <li
              key={m._id}
              onClick={() => openChat(m.student)}
              className={`p-2 rounded cursor-pointer ${
                selectedChatStudent?._id === m.student?._id
                  ? "bg-blue-100 font-semibold"
                  : "hover:bg-gray-100"
              }`}
            >
              {m.student?.fullName}
              <div className="text-xs text-gray-500">
                {m.lastMessage || ""}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>

    {/* Right panel */}
    <div className="flex-1 flex flex-col">
      {!selectedChatStudent ? (
        <p className="text-gray-500">👈 Select a student to start chatting</p>
      ) : (
        <>
          {/* ✅ Chat Messages */}
          <div
            id="chatWindow"
            className="flex-1 overflow-y-auto border rounded p-3 space-y-2"
          >
            {chatMessages.map((msg, idx) => (
  <div
    key={msg._id || idx}
    className={`p-2 rounded max-w-xs break-words ${
      msg.sender === "teacher"
        ? "bg-blue-500 text-white ml-auto"
        : "bg-gray-200 text-black"
    }`}
  >
    {/* Text Message */}
    {msg.text && <p>{msg.text}</p>}

    {/* File Message */}
   {/* File Message */}
{msg.fileUrl && (
  <>
    {msg.fileType?.startsWith("image/") ? (
      // ✅ WhatsApp-style Image Preview
      <img
        src={`http://localhost:5000${msg.fileUrl}`}
        alt={msg.fileName || "uploaded"}
        className="mt-2 rounded max-h-60 max-w-[250px] object-cover cursor-pointer"
        onClick={() => window.open(`http://localhost:5000${msg.fileUrl}`, "_blank")}
      />
    ) : (
      // ✅ PDF/Other → Auto-download
      <a
        href={`http://localhost:5000${msg.fileUrl}`}
        download={msg.fileName || "document"}
        className="mt-2 inline-block bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
      >
        📄 Download {msg.fileName || "Document"}
      </a>
    )}
  </>
)}

  </div>
))}


            {/* 👇 Invisible marker for auto-scroll */}
            <div id="scrollAnchor"></div>
          </div>

          {/* ✅ Input Box with Enter key support */}
          <div className="flex mt-2 items-center">
  {/* File Upload */}
  <label className="cursor-pointer px-3 py-2 bg-gray-200 rounded mr-2">
    📎
    <input
      type="file"
      className="hidden"
      onChange={(e) => handleFileUpload(e.target.files[0])}
    />
  </label>

  {/* Text Input */}
  <input
    type="text"
    value={chatInput}
    onChange={(e) => setChatInput(e.target.value)}
    onKeyDown={(e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sendMessage();
      }
    }}
    placeholder="Type a message..."
    className="flex-1 border p-2 rounded"
  />

  {/* Send Button */}
  <button
    onClick={sendMessage}
    className="ml-2 px-4 py-2 bg-blue-600 text-white rounded"
  >
    Send
  </button>
</div>

        </>
      )}
    </div>
  </div>
)}


        {/* Earnings */}
        {selectedTeacherMenu === "Earnings" && (
          <div className="bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4">Earnings</h2>
            <p>Total Earned: ₹{earnings.total}</p>
            <p>Withdrawn: ₹{earnings.withdrawn}</p>
            <p>Available: ₹{earnings.total - earnings.withdrawn}</p>
          </div>
        )}
      </div>
    </div>
  );
}
