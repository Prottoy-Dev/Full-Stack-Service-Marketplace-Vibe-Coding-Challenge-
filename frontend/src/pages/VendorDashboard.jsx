import { useState, useEffect } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export function VendorDashboard() {
  const { token } = useAuth();
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", category: "", price: "" });
  const [error, setError] = useState("");

  function refresh() {
    api.getMyServices(token).then((d) => setServices(d.services));
    api.getReceivedOrders(token).then((d) => setOrders(d.orders));
  }

  useEffect(refresh, [token]);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      await api.createService(token, { ...form, price: Number(form.price) });
      setForm({ title: "", description: "", category: "", price: "" });
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2>Vendor dashboard</h2>

      <div className="two-col">
        <div className="card">
          <h3>List a new service</h3>
          <form onSubmit={handleCreate}>
            <label>Title</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <label>Description</label>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <label>Category</label>
            <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
            <label>Price (৳)</label>
            <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            {error && <p className="error">{error}</p>}
            <button type="submit">Add service</button>
          </form>
        </div>

        <div className="card">
          <h3>My listed services ({services.length})</h3>
          {services.map((s) => (
            <div key={s.id} className="list-row">
              <b>{s.title}</b> — ৳{s.price} <span className="muted">({s.category})</span>
            </div>
          ))}
        </div>
      </div>

      <h3 style={{ marginTop: 32 }}>Received jobs ({orders.length})</h3>
      {orders.length === 0 ? (
        <p className="muted">No bookings yet.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr><th>Service</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.service_title}</td>
                <td>{o.customer_name}</td>
                <td>৳{o.amount}</td>
                <td><span className={`status-badge ${o.status}`}>{o.status}</span></td>
                <td>{o.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
