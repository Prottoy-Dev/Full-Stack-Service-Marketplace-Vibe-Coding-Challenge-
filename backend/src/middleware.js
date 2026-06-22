import { verifyToken } from "./auth.js";

/**
 * Verifies the JWT on the request and attaches the decoded user to
 * req.user. Every protected route relies on this running first.
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Missing authentication token." });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

/**
 * Role-based access control. Use after requireAuth.
 * Example: router.post('/services', requireAuth, requireRole('vendor'), handler)
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated." });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `This action requires one of these roles: ${allowedRoles.join(", ")}. Your role: ${req.user.role}.`,
      });
    }
    next();
  };
}
