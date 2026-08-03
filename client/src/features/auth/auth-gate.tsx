import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader } from "../../components/ui/loader";
import { useAuth } from "./auth-context";

export function AuthGate() {
  const { isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <Loader label="Preparing workspace" />
      </main>
    );
  }

  if (!user) {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  return <Outlet />;
}
