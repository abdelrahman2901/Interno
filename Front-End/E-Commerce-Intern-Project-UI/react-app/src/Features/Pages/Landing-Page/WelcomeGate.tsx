import { Navigate } from "react-router-dom";
import LandingPage from "./LandingPage";
import { isOnboarded } from "../../../lib/onboarding";

/** `/` — first visit sees landing; returning users go straight to the shop. */
export default function WelcomeGate() {
  if (isOnboarded()) {
    return <Navigate to="/Home" replace />;
  }
  return <LandingPage />;
}
