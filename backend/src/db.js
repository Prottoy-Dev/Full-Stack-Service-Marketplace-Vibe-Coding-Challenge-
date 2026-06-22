import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "..", "marketplace.db");

export const db = new DatabaseSync(DB_PATH);

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'vendor', 'end_user')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vendor_id INTEGER NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      description TEXT,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      end_user_id INTEGER NOT NULL REFERENCES users(id),
      service_id INTEGER NOT NULL REFERENCES services(id),
      vendor_id INTEGER NOT NULL REFERENCES users(id),
      amount REAL NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('paid', 'failed')),
      payment_ref TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed one of each role on first run, so the demo video can log in as
  // all three roles immediately without a manual signup flow for admin.
  const existingAdmin = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get("admin@marketplace.test");

  if (!existingAdmin) {
    const insertUser = db.prepare(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)"
    );
    const hash = (pw) => bcrypt.hashSync(pw, 10);

    insertUser.run("Admin User", "admin@marketplace.test", hash("admin123"), "admin");
    const vendorResult = insertUser.run(
      "Riya's Repairs", "vendor@marketplace.test", hash("vendor123"), "vendor"
    );
    insertUser.run("Test Customer", "customer@marketplace.test", hash("customer123"), "end_user");

    const vendorId = vendorResult.lastInsertRowid;
    const insertService = db.prepare(
      "INSERT INTO services (vendor_id, title, description, category, price) VALUES (?, ?, ?, ?, ?)"
    );
    insertService.run(vendorId, "AC Repair & Servicing", "Full diagnostic and repair for split and window ACs.", "Home Repair", 1500);
    insertService.run(vendorId, "Deep House Cleaning", "4-hour full home deep clean, 2-person team.", "Cleaning", 2500);
    insertService.run(vendorId, "Electrician Visit", "General electrical troubleshooting and fixture installation.", "Home Repair", 800);

    console.log("Seeded demo accounts:");
    console.log("  Admin:    admin@marketplace.test / admin123");
    console.log("  Vendor:   vendor@marketplace.test / vendor123");
    console.log("  End-user: customer@marketplace.test / customer123");
  }
}
