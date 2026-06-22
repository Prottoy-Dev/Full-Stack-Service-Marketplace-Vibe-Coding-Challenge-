import { Router } from "express";
import { db } from "../db.js";
import { requireAuth, requireRole } from "../middleware.js";

const router = Router();

// Public catalog — searchable, filterable by category. No auth required,
// since browsing the marketplace shouldn't require an account.
router.get("/", (req, res) => {
  const { search, category } = req.query;

  let query = `
    SELECT services.*, users.name AS vendor_name
    FROM services
    JOIN users ON services.vendor_id = users.id
    WHERE 1=1
  `;
  const params = [];

  if (category) {
    query += " AND services.category = ?";
    params.push(category);
  }
  if (search) {
    query += " AND (services.title LIKE ? OR services.description LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }

  query += " ORDER BY services.created_at DESC";

  const services = db.prepare(query).all(...params);
  res.json({ services });
});

router.get("/categories", (req, res) => {
  const rows = db.prepare("SELECT DISTINCT category FROM services ORDER BY category").all();
  res.json({ categories: rows.map((r) => r.category) });
});

// Vendor-only: their own listed services
router.get("/mine", requireAuth, requireRole("vendor"), (req, res) => {
  const services = db
    .prepare("SELECT * FROM services WHERE vendor_id = ? ORDER BY created_at DESC")
    .all(req.user.id);
  res.json({ services });
});

router.post("/", requireAuth, requireRole("vendor"), (req, res) => {
  const { title, description, category, price } = req.body;

  if (!title || !category || price == null) {
    return res.status(400).json({ error: "title, category, and price are required." });
  }

  const result = db
    .prepare(
      "INSERT INTO services (vendor_id, title, description, category, price) VALUES (?, ?, ?, ?, ?)"
    )
    .run(req.user.id, title, description || "", category, price);

  res.status(201).json({ id: result.lastInsertRowid });
});

router.put("/:id", requireAuth, requireRole("vendor"), (req, res) => {
  const service = db.prepare("SELECT * FROM services WHERE id = ?").get(req.params.id);

  if (!service) return res.status(404).json({ error: "Service not found." });
  if (service.vendor_id !== req.user.id) {
    return res.status(403).json({ error: "You can only edit your own services." });
  }

  const { title, description, category, price } = req.body;
  db.prepare(
    "UPDATE services SET title = ?, description = ?, category = ?, price = ? WHERE id = ?"
  ).run(
    title ?? service.title,
    description ?? service.description,
    category ?? service.category,
    price ?? service.price,
    req.params.id
  );

  res.json({ updated: true });
});

export default router;
