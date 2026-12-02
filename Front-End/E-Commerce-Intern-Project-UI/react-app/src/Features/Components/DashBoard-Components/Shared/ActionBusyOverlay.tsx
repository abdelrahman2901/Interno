import "./ActionBusyOverlay.css";

type Props = {
  show: boolean;
  label?: string;
};

/** Full-section overlay while a dashboard API request is in flight. */
export default function ActionBusyOverlay({
  show,
  label = "Processing…",
}: Props) {
  if (!show) return null;
  return (
    <div className="action-busy-overlay" role="status" aria-live="polite">
      <div className="action-busy-card">
        <span className="action-busy-spinner" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  );
}
