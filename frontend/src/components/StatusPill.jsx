export default function StatusPill({ label, status }) {
  const isAvailable = status === "available" || status === "ok";

  return (
    <span
      className={`status-pill ${
        isAvailable ? "status-pill--available" : "status-pill--unavailable"
      }`}
      title={`${label}: ${status || "unknown"}`}
    >
      <span className="status-pill__dot" />
      {label}
    </span>
  );
}
