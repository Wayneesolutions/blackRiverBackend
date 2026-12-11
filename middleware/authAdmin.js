import jwt from "jsonwebtoken";
import { getJwtSecret } from "../utils/jwtSecret.js";

// Middleware to protect routes
export const authAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ success: false, message: "No token, authorization denied" });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded; // attach admin info
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};
