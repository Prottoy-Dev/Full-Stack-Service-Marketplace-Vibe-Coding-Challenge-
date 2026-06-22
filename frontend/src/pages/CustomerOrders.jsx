import { useState, useEffect } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export function CustomerOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.getMyOrders(token).then((d) => setOrders(d.orders));
  }, [token]);

  return (
    <div>
      <h2>My orders</h2>
      {orders.length === 0 ? (
        <p className="muted">No orders yet — book a service from the catalog.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr><th>Service</th><th>Vendor</th><th>Amount</th><th>Status</th><th>Date</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.service_title}</td>
                <td>{o.vendor_name}</td>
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
