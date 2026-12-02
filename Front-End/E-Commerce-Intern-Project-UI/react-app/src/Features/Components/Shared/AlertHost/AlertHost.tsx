import { useAlertStore } from "../../../../Core/Global-State-Management/Zusstand/AlertStore/AlertStore";
import "./AlertHost.css";

export default function AlertHost() {
  const alerts = useAlertStore((s) => s.alerts);
  const dismiss = useAlertStore((s) => s.dismiss);

  if (alerts.length === 0) return null;

  return (
    <div className="alert-host" aria-live="polite">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`alert-toast alert-toast--${alert.tone}`}
          role="alert"
        >
          <span>{alert.message}</span>
          <button
            type="button"
            className="alert-toast-close"
            aria-label="Dismiss"
            onClick={() => dismiss(alert.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
