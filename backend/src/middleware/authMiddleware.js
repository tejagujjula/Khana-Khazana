import jwt from "jsonwebtoken";
import { config } from "../config/index.js";

/**
 * Requires a valid JWT in `Authorization: Bearer <token>`.
 * Sets `req.user` to `{ id, role }` from the payload (`sub` → `id`).
 */
export function authenticate(req, res, next) {
  if (!config.jwtSecret) {
    console.error("JWT_SECRET is not configured");
    return res.status(500).json({
      message: "Server authentication is not configured.",
    });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({
      message: "Unauthorized. No authentication token provided.",
    });
  }

  const [scheme, token] = authHeader.split(/\s+/);
  if (!scheme || scheme.toLowerCase() !== "bearer" || !token) {
    return res.status(401).json({
      message:
        "Unauthorized. Use Authorization header: Bearer <token>.",
    });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);

    req.user = {
      id: decoded.sub,
      role: decoded.role,
    };

    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Unauthorized. Token has expired. Please log in again.",
      });
    }

    return res.status(401).json({
      message: "Unauthorized. Invalid or malformed token.",
    });
  }
}
