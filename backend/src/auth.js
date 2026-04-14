import jwt from "jsonwebtoken";
import { env } from "./config.js";
import { HttpError } from "./http.js";
import { cacheGet } from "./cache.js";

export function signToken(payload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "6h" });
}

export async function requireAuth(req, _res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.toLowerCase().startsWith("bearer ")) {
    return next(new HttpError(401, "UNAUTHORIZED", "Missing token"));
  }

  const token = auth.slice("Bearer ".length).trim();
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    
    if (decoded.role === "USER" && decoded.sessionId) {
      const activeSessionId = await cacheGet(`session_${decoded.sub}`);
      // If there's an active session in cache and it doesn't match this token, invalidate
      if (activeSessionId && activeSessionId !== decoded.sessionId) {
        return next(new HttpError(401, "UNAUTHORIZED", "Logged out from another device"));
      }
    }
    
    req.user = decoded;
    return next();
  } catch {
    return next(new HttpError(401, "UNAUTHORIZED", "Invalid or expired token"));
  }
}

export function requireRole(allowed) {
  return (req, _res, next) => {
    const user = req.user;
    if (!user) return next(new HttpError(401, "UNAUTHORIZED", "Missing token"));
    if (!allowed.includes(user.role)) return next(new HttpError(403, "FORBIDDEN", "Forbidden"));
    return next();
  };
}

