export default function PageHeader({ icon, title, description, badge }) {
  return (
    <div className="page-header">
      <div className="page-icon">{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
          <h1 className="page-title">{title}</h1>
          {badge && <span className="page-badge">{badge}</span>}
        </div>
        <p className="page-desc">{description}</p>
      </div>
    </div>
  );
}
