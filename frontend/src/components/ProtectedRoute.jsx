import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Guards a route on two levels:
 *   1. Authentication — must have a valid, still-logged-in user.
 *   2. Authorization — if `roles` is given, the user's role must be in it.
 *
 * This is a UX convenience, not the real security boundary — the backend
 * independently enforces the same rules via requireAuth/requireRole on
 * every API call, so even if someone bypassed this component (e.g. by
 * editing client-side state), the API itself would still reject the
 * request. Client-side protection alone is never sufficient.
 */
export function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();

  if (loading) return <p style={{ padding: 24 }}>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}
