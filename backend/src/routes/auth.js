import { Router } from "express";
import { db } from "../db.js";
import { hashPassword, verifyPassword, signToken } from "../auth.js";
import { requireAuth } from "../middleware.js";

const router = Router();

// Public registration is intentionally limited to vendor / end_user.
// Admin accounts are seeded at startup, not self-registerable — letting
// anyone grant themselves admin via a public endpoint would be a real
// RBAC vulnerability, not just a demo shortcut.
router.post("/register", (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "name, email, password, and role are required." });
  }
  if (!["vendor", "end_user"].includes(role)) {
    return res.status(400).json({ error: "role must be 'vendor' or 'end_user'." });
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const result = db
    .prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)")
    .run(name, email, hashPassword(password), role);

  const user = { id: result.lastInsertRowid, name, email, role };
  const token = signToken(user);
  res.status(201).json({ token, user });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

  if (!row || !verifyPassword(password, row.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const user = { id: row.id, name: row.name, email: row.email, role: row.role };
  const token = signToken(user);
  res.json({ token, user });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
