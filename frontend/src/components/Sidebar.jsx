import { NavLink } from "react-router-dom";

const NAV = [
  { path: "/apriori",       label: "Apriori",            icon: "🔗", badge: "Association" },
  { path: "/naive-bayes",   label: "Naive Bayes",         icon: "📊", badge: "Probabilistic" },
  { path: "/rule-based",    label: "Rule-Based",          icon: "📋", badge: "IF-THEN" },
  { path: "/decision-tree", label: "Decision Tree",       icon: "🌳", badge: "Supervised" },
  { path: "/knn",           label: "k-Nearest Neighbors", icon: "📍", badge: "Instance" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div className="logo-icon">🧠</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "rgba(255,255,255,0.9)", lineHeight: 1.2 }}>
              ML Classifier
            </div>
            <div style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.35)", lineHeight: 1.3 }}>
              Studio
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "0.5rem 0" }}>
        <div className="nav-section-label">Algorithms</div>
        {NAV.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            <span className="nav-badge">{item.badge}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer - Shoreline Studios Branding */}
      <div style={{ padding: "1.5rem 1rem", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="shoreline-branding">
          <div className="shoreline-logo-svg">
            {/* Recreating the AI core logo from image */}
            <svg viewBox="0 0 100 100" width="48" height="48" fill="none" style={{ margin: "0 auto" }}>
              <circle cx="50" cy="50" r="1.5" fill="white" className="animate-pulse" />
              <g className="animate-spin-slow">
                <circle cx="50" cy="50" r="28" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
                <circle cx="50" cy="50" r="18" stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => {
                  const rad = (deg * Math.PI) / 180;
                  return (
                    <circle 
                      key={deg} 
                      cx={50 + 28 * Math.cos(rad)} 
                      cy={50 + 28 * Math.sin(rad)} 
                      r="1.5" 
                      fill="rgba(255,255,255,0.4)" 
                    />
                  );
                })}
              </g>
              {/* Intelligent wave */}
              <path 
                d="M20 75 Q 35 65, 50 75 T 80 75" 
                stroke="white" 
                strokeWidth="0.5" 
                strokeOpacity="0.4"
                className="animate-pulse"
              />
            </svg>
          </div>
          
          <div style={{ textAlign: "center", marginTop: "0.75rem" }}>
            <div style={{ 
              fontSize: "0.65rem", 
              color: "rgba(255,255,255,0.3)", 
              textTransform: "uppercase", 
              letterSpacing: "0.1em",
              marginBottom: "2px"
            }}>
              Made by
            </div>
            <div style={{ 
              fontSize: "0.8rem", 
              fontWeight: 700, 
              color: "white", 
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              fontFamily: "'Playfair Display', serif" // Serif font as in image
            }}>
              Shoreline
            </div>
            <div style={{ 
              fontSize: "0.5rem", 
              color: "rgba(255,255,255,0.4)", 
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              marginTop: "-1px"
            }}>
              Studios
            </div>
            
            <div style={{ 
              marginTop: "8px",
              padding: "4px 8px",
              background: "rgba(255,255,255,0.03)",
              borderRadius: "4px",
              fontSize: "0.45rem",
              color: "rgba(255,255,255,0.25)",
              letterSpacing: "0.05em",
              whiteSpace: "nowrap"
            }}>
              INTELLIGENT SYSTEMS · AI STUDIO
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
