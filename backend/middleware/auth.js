import jwt from "jsonwebtoken";

// Accepts "Authorization: <token>" (original format) or "Authorization: Bearer <token>".
export const protect = (req, res, next) => {
  const token = req.header("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error: "Access Denied" });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(400).json({ error: "Invalid Token" });
  }
};
