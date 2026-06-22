import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <Link to="/" className="brand">ServiceHub</Link>
      <div className="nav-links">
        <Link to="/">Browse</Link>
        {!user && <Link to="/login">Login</Link>}
        {!user && <Link to="/register">Register</Link>}
        {user?.role === "end_user" && <Link to="/my-orders">My Orders</Link>}
        {user?.role === "vendor" && <Link to="/vendor">Vendor Dashboard</Link>}
        {user?.role === "admin" && <Link to="/admin">Admin Dashboard</Link>}
        {user && (
          <>
            <span className="role-badge">{user.name} ({user.role})</span>
            <button
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
