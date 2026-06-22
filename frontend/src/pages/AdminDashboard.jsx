import { useState, useEffect } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.getAdminOverview(token).then(setStats);
    api.getAdminUsers(token).then((d) => setUsers(d.users));
  }, [token]);

  return (
    <div>
      <h2>Admin dashboard</h2>

      {stats && (
        <div className="stats-grid">
          <div className="stat-box"><div className="stat-num">{stats.total_users}</div><div>Total users</div></div>
          <div className="stat-box"><div className="stat-num">{stats.total_vendors}</div><div>Vendors</div></div>
          <div className="stat-box"><div className="stat-num">{stats.total_end_users}</div><div>Customers</div></div>
          <div className="stat-box"><div className="stat-num">{stats.total_services}</div><div>Services listed</div></div>
          <div className="stat-box"><div className="stat-num">{stats.total_orders}</div><div>Total orders</div></div>
          <div className="stat-box"><div className="stat-num">৳{stats.revenue}</div><div>Revenue (paid only)</div></div>
        </div>
      )}

      <h3 style={{ marginTop: 32 }}>All users</h3>
      <table className="data-table">
        <thead>
          <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td><span className={`role-tag ${u.role}`}>{u.role}</span></td>
              <td>{u.created_at}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
