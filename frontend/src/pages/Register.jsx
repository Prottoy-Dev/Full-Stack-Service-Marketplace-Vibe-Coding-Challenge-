import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "end_user" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await api.register(form);
      login(data.token, data.user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card narrow">
      <h2>Create an account</h2>
      <form onSubmit={handleSubmit}>
        <label>Name</label>
        <input value={form.name} onChange={(e) => update("name", e.target.value)} required />
        <label>Email</label>
        <input value={form.email} onChange={(e) => update("email", e.target.value)} required />
        <label>Password</label>
        <input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} required />
        <label>I am a...</label>
        <select value={form.role} onChange={(e) => update("role", e.target.value)}>
          <option value="end_user">Customer (book services)</option>
          <option value="vendor">Vendor (list services)</option>
        </select>
        <p className="muted small">
          Admin accounts aren't self-registerable — that's a deliberate RBAC choice, not a missing feature. See README.
        </p>
        {error && <p className="error">{error}</p>}
        <button type="submit">Create account</button>
      </form>
      <p className="muted">Already have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}
