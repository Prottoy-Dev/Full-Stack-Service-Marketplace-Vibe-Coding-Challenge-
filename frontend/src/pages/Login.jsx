import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await api.login({ email, password });
      login(data.token, data.user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card narrow">
      <h2>Log in</h2>
      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="error">{error}</p>}
        <button type="submit">Log in</button>
      </form>
      <p className="muted">No account? <Link to="/register">Register here</Link></p>

      <div className="demo-accounts">
        <p><b>Demo accounts (seeded automatically):</b></p>
        <ul>
          <li>Admin: admin@marketplace.test / admin123</li>
          <li>Vendor: vendor@marketplace.test / vendor123</li>
          <li>End-user: customer@marketplace.test / customer123</li>
        </ul>
      </div>
    </div>
  );
}
