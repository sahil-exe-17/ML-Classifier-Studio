export default function ExplainBox({ children }) {
  return (
    <div className="explain-box">
      <div style={{ display: "flex", gap: "0.6rem" }}>
        <span style={{ fontSize: "1.1rem", flexShrink: 0 }}>💡</span>
        <div>{children}</div>
      </div>
    </div>
  );
}
