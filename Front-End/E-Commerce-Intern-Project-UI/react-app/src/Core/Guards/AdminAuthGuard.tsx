import { Navigate } from "react-router-dom";
import { RolesEnum } from "../API/Interno-Microservice-Client/Interno-Microservice-Client";
import { useAuth } from "../Services/AuthServices/AuthProvider";

export default function AdminAuthGuard({
  children,
}: {
  children: JSX.Element;
}) {
  const { user, loading } = useAuth();

  // Wait for token → user load so a hard refresh does not bounce to Home
  if (loading) {
    return (
      <div
        style={{
          minHeight: "40vh",
          display: "grid",
          placeItems: "center",
          fontFamily: "Lato, sans-serif",
          color: "#5a5a5a",
        }}
      >
        Checking admin access…
      </div>
    );
  }

  if (!user?.roles?.includes(RolesEnum.Admin)) {
    return <Navigate to={"/Home"} replace />;
  }
  return children;
}
