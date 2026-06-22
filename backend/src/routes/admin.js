import { Router } from "express";
import { db } from "../db.js";
import { requireAuth, requireRole } from "../middleware.js";

const router = Router();

router.get("/users", requireAuth, requireRole("admin"), (req, res) => {
  const users = db
    .prepare("SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC")
    .all();
  res.json({ users });
});

router.get("/overview", requireAuth, requireRole("admin"), (req, res) => {
  const counts = {
    total_users: db.prepare("SELECT COUNT(*) AS c FROM users").get().c,
    total_vendors: db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'vendor'").get().c,
    total_end_users: db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'end_user'").get().c,
    total_services: db.prepare("SELECT COUNT(*) AS c FROM services").get().c,
    total_orders: db.prepare("SELECT COUNT(*) AS c FROM orders").get().c,
    total_paid_orders: db.prepare("SELECT COUNT(*) AS c FROM orders WHERE status = 'paid'").get().c,
    revenue: db.prepare("SELECT COALESCE(SUM(amount), 0) AS s FROM orders WHERE status = 'paid'").get().s,
  };
  res.json(counts);
});

export default router;
