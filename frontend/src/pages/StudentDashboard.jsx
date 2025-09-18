import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import axios from "axios";
import { Menu, X } from "lucide-react";
import { io } from "socket.io-client";

export default function StudentDashboard() {
  /* =========================
     UI / Menu States
  ========================== */
  const [selectedMenu, setSelectedMenu] = useState("Find Teachers");
  const [selectedSubject] = useState("");
  const [searchName, setSearchName] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* =========================
     Data States
  ========================== */
  const [student, setStudent] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [messages, setMessages] = useState([]);
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] });


  /* =========================
     Chat States
  ========================== */
  const [selectedChatTeacher, setSelectedChatTeacher] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const joinedChatsRef = useRef(new Set());

  /* =========================
     Notification State
  ========================== */
  const [notification, setNotification] = useState("");

  /* =========================
     Config
  ========================== */
  const API = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || "http://localhost:5000";
  const token = localStorage.getItem("token");
  const studentId = localStorage.getItem("studentId");

  // axios instance with auth header
  const authAxios = useMemo(() => {
    return axios.create({
      baseURL: API,
      headers: { Authorization: `Bearer ${token}` },
    });
  }, [API, token]);

  // socket reference
  const socketRef = useRef(null);

  /* =========================
     Fetch APIs
  ========================== */
  const fetchStudent = useCallback(async () => {
    if (!studentId) return;
    try {
      const res = await authAxios.get(`/students/me`);
      setStudent(res.data);
    } catch (err) {
      console.error("❌ Error fetching student:", err.message);
    }
  }, [authAxios, studentId]);

  const fetchTeachers = useCallback(async () => {
    try {
      const res = await authAxios.get(`/teachers`, {
        params: {
          subject: selectedSubject || undefined,
          name: searchName || undefined,
        },
      });
      setTeachers(res.data);
    } catch (err) {
      console.error("❌ Error fetching teachers:", err.message);
    }
  }, [authAxios, selectedSubject, searchName]);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await authAxios.get(`/students/sessions`);
      setSessions(res.data);
    } catch (err) {
      console.error("❌ Error fetching sessions:", err.message);
    }
  }, [authAxios]);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await authAxios.get(`/students/messages`);
      setMessages(res.data);
    } catch (err) {
      console.error("❌ Error fetching messages:", err.message);
    }
  }, [authAxios]);

  const fetchWallet = useCallback(async () => {
    try {
      const res = await authAxios.get(`/students/wallet`);
      setWallet(res.data);
    } catch (err) {
      console.error("❌ Error fetching wallet:", err.message);
    }
  }, [authAxios]);


//Handle File upload in chat//
  const handleStudentFileUpload = async (file) => {
  if (!file || !selectedChatTeacher) return;

  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await axios.post(
      `${API}/students/messages/${selectedChatTeacher._id}/upload`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    const uploadedMessage = res.data; // { _id, fileUrl, fileType, fileName, sender }

    // ✅ Emit via socket
    socketRef.current?.emit("sendMessage", {
      studentId: student._id,
      teacherId: selectedChatTeacher._id,
      message: uploadedMessage,
    });

    // ✅ Show instantly
    setChatMessages((prev) => [...prev, uploadedMessage]);
  } catch (err) {
    console.error("❌ File upload error:", err.message);
    alert("File upload failed");
  }
};


  /* =========================
     Actions
  ========================== */
 
  const bookSession = useCallback(
    async (teacherId, mode) => {
      try {
        const subject = prompt("📘 Enter subject:");
        if (!subject) return;

        const doubt = prompt("✍️ Enter your doubt:");
        if (!doubt) return;

        const date = new Date();
        const startTime = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        const endTime = "Later";

        const res = await authAxios.post(`/students/sessions`, {
          teacherId,
          subject,
          doubt,
          date,
          startTime,
          endTime,
          mode,
        });

        alert("✅ Session request sent!");
        setSessions((prev) => [...prev, res.data.session]);
      } catch (err) {
        console.error("❌ Error booking session:", err.message);
        alert("Failed to send session request");
      }
    },
    [authAxios]
  );

  /* =========================
   Chat helpers
  ========================== */
  const openChat = useCallback(
    async (teacher) => {
      if (!teacher || !teacher._id) return;
      setSelectedChatTeacher(teacher);

      try {
        const res = await authAxios.get(`/students/messages/${teacher._id}`);
        setChatMessages(res.data || []);

        const chatId = `${studentId}_${teacher._id}`;
        if (!joinedChatsRef.current.has(chatId)) {
          socketRef.current?.emit("joinChat", {
            studentId,
            teacherId: teacher._id,
          });
          joinedChatsRef.current.add(chatId);
        }
      } catch (err) {
        console.error("❌ Error loading chat:", err.message);
        setChatMessages([]);
      }
    },
    [authAxios, studentId]
  );

  const sendMessage = async () => {
    if (!chatInput.trim() || !selectedChatTeacher) return;
    try {
      const msg = { text: chatInput, sender: "student" };
      const res = await axios.post(
        `${API}/students/messages/${selectedChatTeacher._id}`,
        msg,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      socketRef.current?.emit("sendMessage", {
        studentId: student._id,
        teacherId: selectedChatTeacher._id,
        message: res.data,
      });

      setChatMessages((prev) => [...prev, res.data]);
      setChatInput("");
    } catch (err) {
      console.error("❌ Error sending message:", err.message);
    }
  };

  /* =========================
   Realtime socket.io
  ========================== */
  const openChatRef = useRef(openChat);
  useEffect(() => {
    openChatRef.current = openChat;
  }, [openChat]);

  const selectedChatTeacherRef = useRef(selectedChatTeacher);
  useEffect(() => {
    selectedChatTeacherRef.current = selectedChatTeacher;
  }, [selectedChatTeacher]);

  useEffect(() => {
    if (!studentId || !token) return;

    fetchStudent();

    if (!socketRef.current) {
      const socket = io(SOCKET_URL, {
        auth: { token },
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 2000,
      });
      socketRef.current = socket;

      socket.on("connect", () => {
        console.log("✅ Connected to socket server as student:", studentId);
        socket.emit("join", { userId: studentId, role: "student" });
      });

     

      // 🔥 Session updates
      socket.on("student:sessions:update", (session) => {
        setSessions((prev) => {
          const exists = prev.find((s) => s._id === session._id);
          if (exists) {
            return prev.map((s) => (s._id === session._id ? session : s));
          }
          return [...prev, session];
        });

        if (session.status === "accepted") {
          setNotification("✅ Teacher accepted your request! Go to Messages.");
          if (session.teacherId?._id) {
            openChatRef.current(session.teacherId);
            setSelectedMenu("Messages");
          }
        }
      });

      // 🏦 Wallet realtime
      socket.on("student:wallet:update", (wallet) => {
        setWallet(wallet);
      });

      // 💬 Messages realtime
      socket.on("chat:message:new", ({ teacherId, studentId: sid, message }) => {
        if (String(sid) !== String(studentId)) return;
        if (message.sender === "student") return;

        if (
          selectedChatTeacherRef.current &&
          teacherId === selectedChatTeacherRef.current._id
        ) {
          setChatMessages((prev) => {
            if (prev.find((m) => m._id === message._id)) return prev;
            return [...prev, message];
          });
        }

        setMessages((prev) => {
          const exists = prev.find((m) => m.teacher?._id === teacherId);
          if (exists) {
            return prev.map((m) =>
              m.teacher?._id === teacherId
                ? {
                    ...m,
                    lastMessage: message.text,
                    lastAt: message.createdAt || new Date(),
                  }
                : m
            );
          } else {
            return [
              {
                _id: Date.now(),
                teacher: { _id: teacherId, fullName: "Your Teacher" },
                lastMessage: message.text,
                lastAt: message.createdAt || new Date(),
              },
              ...prev,
            ];
          }
        });
      });

      socket.on("disconnect", () => {
        console.warn("❌ Socket disconnected");
      });
    }
  }, [studentId, token, fetchStudent, SOCKET_URL]);

  /* =========================
     Menu-based fetch
  ========================== */
  useEffect(() => {
    if (!studentId || !token) return;

    switch (selectedMenu) {
      case "Find Teachers":
        fetchTeachers();
        break;
      case "My Sessions":
        fetchSessions();
        break;
      case "Messages":
        fetchMessages();
       
        break;
      case "Wallet":
        fetchWallet();
        break;
     
    
      default:
        break;
    }
  }, [
    selectedMenu,
    fetchTeachers,
    fetchSessions,
    fetchMessages,
    fetchWallet,
   
    studentId,
    token,
  ]);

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
  const StudentSidebar = () => (
    <aside className="w-64 bg-blue-600 text-white flex flex-col items-center py-6 shadow-lg">
      <h3 className="text-lg font-semibold mb-1">
        {student?.fullName || "Loading..."}
      </h3>
      <div className="bg-white text-blue-600 px-4 py-2 rounded-full mb-4 font-bold shadow">
        ₹{wallet.balance}
      </div>
      <nav className="space-y-3 text-sm w-full px-4">
        {[
          "Find Teachers",
          "My Sessions",
          "Messages",
          "Wallet",
        ].map((menu) => (
          <button
            key={menu}
            onClick={() => {
              setSelectedMenu(menu);
              setSidebarOpen(false);
              setSelectedChatTeacher(null);
              setChatMessages([]);
            }}
            className={`w-full text-left hover:text-yellow-200 transition ${
              selectedMenu === menu ? "font-bold underline" : ""
            }`}
          >
            {menu}
          </button>
        ))}
      </nav>
    </aside>
  );

  /* =========================
     UI Rendering
  ========================== */
  return (
    <div className="flex min-h-screen">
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

      {/* Main Content */}
      <div className="flex-1 p-6">
        {/* ✅ Notification Banner */}
      {notification && (
        <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded flex justify-between items-center">
          <span>{notification}</span>
          <button
            onClick={() => {
              setSelectedMenu("Messages");
              setNotification("");
            }}
            className="ml-4 px-3 py-1 bg-blue-600 text-white rounded"
          >
            Open
          </button>
        </div>
      )}
        {/* =========================
            FIND TEACHERS
        ========================== */}
        {selectedMenu === "Find Teachers" && (
          <>
            {/* Search + Filters */}
            <div className="flex items-center gap-3 mb-6 flex-wrap">
              <input
                type="text"
                placeholder="Search teachers or subjects..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="flex-1 border p-2 rounded"
              />
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                onClick={fetchTeachers}
              >
                Search
              </button>
            </div>

            {/* Teachers Grid */}
            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {teachers.map((t) => (
                <div
                  key={t._id}
                  className="border rounded-xl shadow hover:shadow-lg p-4 flex flex-col justify-between"
                >
                  <div className="flex items-center gap-3 mb-2">
                    {t.profilePhoto ? (
                      <img
                        src={t.profilePhoto}
                        alt={t.fullName}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center font-bold">
                        {t.fullName?.[0]}
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-lg">{t.fullName}</h3>
                      <p className="text-sm text-gray-500">
                        ⭐ {t.rating || 4.5} ({t.studentsCount || 0} students)
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-2">
                    {t.subjects?.map((s, i) => (
                      <span
                        key={i}
                        className="bg-gray-100 text-sm px-2 py-1 rounded-full"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <span className="text-blue-600 font-bold text-lg">
                      ₹{t.chatRate || 20}/min
                    </span>
                    <span
                      className={`flex items-center gap-1 text-sm ${
                        t.status === "online"
                          ? "text-green-600"
                          : t.status === "busy"
                          ? "text-yellow-600"
                          : "text-gray-500"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          t.status === "online"
                            ? "bg-green-600"
                            : t.status === "busy"
                            ? "bg-yellow-500"
                            : "bg-gray-400"
                        }`}
                      ></span>
                      {t.status === "online"
                        ? "Online"
                        : t.status === "busy"
                        ? "Busy"
                        : "Offline"}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      disabled={t.status !== "online"}
                      onClick={() => bookSession(t._id, "chat")}
                      className={`flex-1 px-3 py-2 rounded ${
                        t.status === "online"
                          ? "bg-green-600 text-white"
                          : "bg-gray-300 text-gray-600 cursor-not-allowed"
                      }`}
                    >
                      Start Chat
                    </button>

                    <button
                      disabled={t.status !== "online"}
                      onClick={() => bookSession(t._id, "video")}
                      className="px-3 py-2 bg-blue-600 text-white rounded"
                    >
                      🎥
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* =========================
            MY SESSIONS
        ========================== */}
        {selectedMenu === "My Sessions" && (
          <ul className="space-y-2">
            {sessions.map((s) => (
              <li key={s._id} className="border p-4 rounded shadow bg-gray-50">
                <p className="font-bold">{s.teacherId?.fullName}</p>
                <p className="text-gray-600 text-sm">{s.subject}</p>
                <p className="italic mt-2">“{s.doubt || "No doubt provided"}”</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(s.date).toLocaleString()}
                </p>

                {/* Simplified Status */}
                {s.status === "pending" && (
                  <span className="text-yellow-600 font-semibold">⏳ Waiting for teacher...</span>
                )}

                {s.status === "accepted" && (
                  <span className="text-green-600 font-semibold">💬 Chat Started</span>
                )}

                {s.status === "declined" && (
                  <span className="text-red-500 font-semibold">❌ Declined</span>
                )}

                {s.status === "completed" && (
                  <span className="text-blue-600 font-semibold">✅ Completed</span>
                )}
              </li>
            ))}
          </ul>
        )}

        {/* =========================
            MESSAGES
        ========================== */}
        {selectedMenu === "Messages" && (
          <div className="flex gap-6 h-[500px]">
            {/* Left: Teacher list */}
            <div className="w-1/3 border-r pr-3">
              <h3 className="font-semibold mb-3">Your Teachers</h3>
              {messages.length === 0 ? (
                <p className="text-gray-500">📭 No messages yet.</p>
              ) : (
                <ul className="space-y-2">
  {messages.map((m, i) => {
    if (!m.teacher) return null; // 👈 skip broken messages safely

    return (
      <li
        key={m._id || i}
        onClick={() => m.teacher && openChat(m.teacher)}
        className={`p-2 rounded cursor-pointer ${
          selectedChatTeacher?._id === m.teacher?._id
            ? "bg-blue-100 font-semibold"
            : "hover:bg-gray-100"
        }`}
      >
        <div className="flex justify-between">
          <span>{m.teacher?.fullName || "Unknown Teacher"}</span>
          {m.lastAt && (
            <span className="text-xs text-gray-400">
              {new Date(m.lastAt).toLocaleTimeString()}
            </span>
          )}
        </div>
        <p className="text-sm text-gray-600 truncate">
          {m.lastMessage || ""}
        </p>
      </li>
    );
  })}
</ul>

              )}
            </div>

            {/* Right: Chat window */}
            <div className="flex-1 flex flex-col">
              {!selectedChatTeacher ? (
                <p className="text-gray-500">
                  👈 Select a teacher to start chatting
                </p>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto border rounded p-3 space-y-2">
                   {chatMessages.map((msg, idx) => (
  <div
    key={msg._id || idx}
    className={`p-2 rounded max-w-xs break-words ${
      msg.sender === "student"
        ? "bg-green-500 text-white ml-auto"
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

                  </div>

                 <div className="flex mt-2 items-center">
  {/* File Upload */}
  <label className="cursor-pointer px-3 py-2 bg-gray-200 rounded mr-2">
    📎
    <input
      type="file"
      className="hidden"
      onChange={(e) => handleStudentFileUpload(e.target.files[0])}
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
    className="ml-2 px-4 py-2 bg-green-600 text-white rounded"
  >
    Send
  </button>
             </div>
               </>
               )}
               </div>
               </div>
               )}


         
        {/* =========================
            WALLET
        ========================== */}
        {selectedMenu === "Wallet" && (
          <div className="text-lg font-bold">Balance: ₹{wallet.balance}</div>
        )}
      </div>
    </div>
  );
}
