import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { LoadingSpinner } from "./LoadingSpinner";

export function ProtectedRoute({ children, roles = [] }) {
  const location = useLocation();
  const { initialized, isAuthenticated, user } = useSelector((state) => state.auth);

  if (!initialized) return <LoadingSpinner />;
  if (!isAuthenticated) {
    const next = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to={`/auth?next=${encodeURIComponent(next)}`} replace />;
  }
  if (roles.length && !roles.includes(user?.role)) return <Navigate to="/profile" replace />;
  return children;
}
