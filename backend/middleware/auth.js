import jwt from "jsonwebtoken";

// Generic middleware with role check
export const auth = (role) => {
  return (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "No token provided" });

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Normalize user object
      req.user = {
        id: decoded.id || decoded._id,
        role: decoded.role,
      };

      if (role && decoded.role !== role) {
        return res.status(403).json({ message: "Access denied" });
      }

      next();
    } catch (err) {
      console.error("❌ Auth error:", err.message);
      res.status(401).json({ message: "Invalid or expired token" });
    }
  };
};

// ✅ Specific middlewares for convenience
export const protectStudent = auth("student");
export const protectTeacher = auth("teacher");
