export default function AccuracyBadge({ accuracy }) {
  const cls = accuracy >= 90 ? "good" : accuracy >= 70 ? "ok" : "poor";
  return (
    <div className={`accuracy-badge ${cls}`}>
      <span className="accuracy-num">{accuracy}%</span>
      <span className="accuracy-unit">accuracy</span>
    </div>
  );
}
