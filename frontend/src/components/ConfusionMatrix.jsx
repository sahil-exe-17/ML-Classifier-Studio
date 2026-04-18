export default function ConfusionMatrix({ matrix, classes }) {
  if (!matrix || !classes) return null;
  return (
    <div>
      <div className="cm-title">Confusion Matrix</div>
      <div style={{ overflowX: "auto" }}>
        <table className="cm-table">
          <thead>
            <tr>
              <th className="cm-header" style={{ textAlign: "right", paddingRight: "1rem", color: "rgba(255,255,255,0.25)", fontSize: "0.65rem" }}>
                Actual ↓ / Pred →
              </th>
              {classes.map((c) => (
                <th key={c} className="cm-header">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={i}>
                <td className="cm-row-label">{classes[i]}</td>
                {row.map((val, j) => (
                  <td
                    key={j}
                    className={`cm-cell ${i === j ? "hit" : val > 0 ? "miss" : ""}`}
                  >
                    {val}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.3)", marginTop: "0.5rem" }}>
        Diagonal = correct predictions &nbsp;|&nbsp; Off-diagonal = misclassifications
      </p>
    </div>
  );
}
