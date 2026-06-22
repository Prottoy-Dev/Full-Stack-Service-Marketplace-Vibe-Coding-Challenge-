import { Router } from "express";
import { db } from "../db.js";
import { requireAuth, requireRole } from "../middleware.js";
import { processMockPayment } from "../payment.js";

const router = Router();

// Checkout — end_user only. Books a service, runs it through the mock
// sandbox payment gateway, and records the resulting order either way
// (paid or failed), so both outcomes are visible in order history.
router.post("/", requireAuth, requireRole("end_user"), (req, res) => {
  const { service_id, card_number } = req.body;

  const service = db.prepare("SELECT * FROM services WHERE id = ?").get(service_id);
  if (!service) {
    return res.status(404).json({ error: "Service not found." });
  }

  const payment = processMockPayment({
    cardNumber: card_number || "4242424242424242",
    amount: service.price,
  });

  const result = db
    .prepare(
      "INSERT INTO orders (end_user_id, service_id, vendor_id, amount, status, payment_ref) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(req.user.id, service.id, service.vendor_id, service.price, payment.status, payment.paymentRef);

  res.status(payment.success ? 201 : 402).json({
    order_id: result.lastInsertRowid,
    ...payment,
  });
});

// End-user's own order history
router.get("/mine", requireAuth, requireRole("end_user"), (req, res) => {
  const orders = db
    .prepare(
      `SELECT orders.*, services.title AS service_title, users.name AS vendor_name
       FROM orders
       JOIN services ON orders.service_id = services.id
       JOIN users ON orders.vendor_id = users.id
       WHERE orders.end_user_id = ?
       ORDER BY orders.created_at DESC`
    )
    .all(req.user.id);
  res.json({ orders });
});

// Vendor's received jobs
router.get("/received", requireAuth, requireRole("vendor"), (req, res) => {
  const orders = db
    .prepare(
      `SELECT orders.*, services.title AS service_title, users.name AS customer_name
       FROM orders
       JOIN services ON orders.service_id = services.id
       JOIN users ON orders.end_user_id = users.id
       WHERE orders.vendor_id = ?
       ORDER BY orders.created_at DESC`
    )
    .all(req.user.id);
  res.json({ orders });
});

export default router;
