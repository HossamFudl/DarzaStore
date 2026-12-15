import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Container, Skeleton } from "./ui.jsx";

const Loading = () => (
  <Container className="py-16">
    <Skeleton className="h-8 w-48" />
    <Skeleton className="mt-6 h-64 w-full" />
  </Container>
);

// Needs a login. After logging in the person comes back to where they were.
export function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}

// Only for the ADMIN role. Everyone else is sent away.
export function RequireAdmin() {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}
