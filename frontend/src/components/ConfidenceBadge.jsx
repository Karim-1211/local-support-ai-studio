function getConfidenceLabel(value) {
  if (value >= 0.7) {
    return "High";
  }

  if (value >= 0.5) {
    return "Medium";
  }

  return "Low";
}

export default function ConfidenceBadge({ value }) {
  const percentage = Math.round((value || 0) * 100);
  const label = getConfidenceLabel(value || 0);

  return (
    <span
      className={`confidence-badge confidence-badge--${label.toLowerCase()}`}
      title={`Retrieval confidence: ${percentage}%`}
    >
      {label} confidence · {percentage}%
    </span>
  );
}
