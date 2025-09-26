import jwt from "jsonwebtoken";

/**
 * Generic authentication middleware.
 * Verifies JWT token and enforces role-based access if specified.
 *
 * @param {"student"|"teacher"|"admin"|null} role - Required role, or null for any authenticated user.
 */
export const auth = (role = null) => {
  return (req, res, next) => {
    try {
      const header = req.headers.authorization;
      if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "No token provided" });
      }

      const token = header.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret123");

      // Attach user info to request
      req.user = {
        id: decoded.id || null,
        email: decoded.email || null,
        role: decoded.role || null,
      };

      // Role check (only if a role was passed)
      if (role && decoded.role !== role) {
        return res.status(403).json({ message: "Access denied: insufficient role" });
      }

      next();
    } catch (err) {
      console.error("❌ Auth error:", err.message);
      return res.status(401).json({ message: "Invalid or expired token" });
    }
  };
};

// ==========================
// Convenience middlewares
// ==========================
export const protectStudent = auth("student");
export const protectTeacher = auth("teacher");
export const protectAdmin   = auth("admin");
