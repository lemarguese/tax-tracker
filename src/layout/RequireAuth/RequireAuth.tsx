import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth.ts";

// Wraps the private part of the app. Not signed in -> /login (remembering where they were going).
function RequireAuth ({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="route-loading" role="status">Loading…</div>;
  if (!user) return <Navigate to="/login" replace/>;
  return <>{children}</>;
}

export default RequireAuth;
