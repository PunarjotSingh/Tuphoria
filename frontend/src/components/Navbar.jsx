import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, LogOut, User } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [userName, setUserName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const toggleMenu = () => setIsOpen(prev => !prev);

  // Check auth status function
  const checkAuthStatus = async () => {
    setIsLoading(true);
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (token && role) {
      setIsAuthenticated(true);
      setUserRole(role);

      try {
        const API = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
        const res = await fetch(`${API}/${role === 'student' ? 'students' : 'teachers'}/me`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUserName(data.fullName || (role === 'student' ? 'Student' : 'Teacher'));
        } else {
          setUserName(role === 'student' ? 'Student' : 'Teacher');
        }
      } catch {
        setUserName(role === 'student' ? 'Student' : 'Teacher');
      }
    } else {
      setIsAuthenticated(false);
      setUserRole(null);
      setUserName('');
    }

    setIsLoading(false);
  };

  // Run on mount and when auth changes
  useEffect(() => {
    checkAuthStatus();

    window.addEventListener('storage', checkAuthStatus);
    window.addEventListener('authStateChanged', checkAuthStatus);

    return () => {
      window.removeEventListener('storage', checkAuthStatus);
      window.removeEventListener('authStateChanged', checkAuthStatus);
    };
  }, []);

  // Sign out function
  const handleSignOut = () => {
    if (!window.confirm('Are you sure you want to sign out?')) return;

    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('studentId');
    localStorage.removeItem('teacherId');

    window.dispatchEvent(new Event('authStateChanged'));

    setIsAuthenticated(false);
    setUserRole(null);
    setUserName('');
    setIsOpen(false);

    navigate('/');
  };

  const getDashboardLink = () => {
    if (userRole === 'student') return '/student-dashboard';
    if (userRole === 'teacher') return '/teacher-dashboard';
    return '/';
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-blue-700">📘 Tuphoria</Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-6">
          <Link to="/how-it-works" className="hover:text-blue-600">How It Works</Link>
          <Link to="/pricing" className="hover:text-blue-600">Pricing</Link>
          <Link to="/about" className="hover:text-blue-600">About</Link>
          <Link to="/Contact" className="hover:text-blue-600">Contact</Link>
        </div>

        {/* Desktop Auth */}
        <div className="hidden md:flex items-center space-x-4">
          {isLoading ? (
            <div className="text-sm text-gray-500">Loading...</div>
          ) : isAuthenticated ? (
            <>
              <div className="flex items-center space-x-2 text-sm text-gray-700">
                <User size={16} />
                <span>{userName}</span>
              </div>
              <Link to={getDashboardLink()} className="text-sm hover:text-blue-600">Dashboard</Link>
              <button 
                onClick={handleSignOut}
                className="flex items-center space-x-1 text-sm text-red-600 hover:text-red-700"
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <Link to="/auth">
              <button className="bg-blue-600 text-white px-4 py-1 rounded text-sm hover:bg-blue-700">Sign In</button>
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <div className="md:hidden">
          <button onClick={toggleMenu} aria-label="Toggle Menu">
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="md:hidden bg-white border-t border-gray-200 mt-4 shadow-inner rounded-md px-4 py-6 space-y-4"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Link to="/how-it-works" onClick={toggleMenu} className="block text-gray-700 hover:text-blue-600">How It Works</Link>
            <Link to="/pricing" onClick={toggleMenu} className="block text-gray-700 hover:text-blue-600">Pricing</Link>
            <Link to="/about" onClick={toggleMenu} className="block text-gray-700 hover:text-blue-600">About</Link>
            <Link to="/Contact" onClick={toggleMenu} className="block text-gray-700 hover:text-blue-600">Contact</Link>

            <hr />

            {isLoading ? (
              <div className="text-sm text-gray-500">Loading...</div>
            ) : isAuthenticated ? (
              <>
                <div className="flex items-center space-x-2 text-sm text-gray-700">
                  <User size={16} />
                  <span>{userName}</span>
                </div>
                <Link to={getDashboardLink()} onClick={toggleMenu} className="block text-sm text-gray-700 hover:text-blue-600">Dashboard</Link>
                <button 
                  onClick={() => { handleSignOut(); toggleMenu(); }}
                  className="w-full flex items-center justify-center space-x-1 text-sm text-red-600 hover:text-red-700"
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link to="/auth" onClick={toggleMenu}>
                <button className="w-full bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">Sign In</button>
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
