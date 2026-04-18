import React, { useState } from "react";
import axios from "axios";

import API_BASE_URL from "../config";
import PageHeader from "../components/PageHeader";
import ExplainBox from "../components/ExplainBox";
import FileUpload from "../components/FileUpload";
import ConfusionMatrix from "../components/ConfusionMatrix";
import AccuracyBadge from "../components/AccuracyBadge";

const API = `${API_BASE_URL}/api/knn`;

export default function KNNPage() {
  const [k, setK] = useState(5);
  const [testSize, setTestSize] = useState(0.2);
  const [file, setFile] = useState(null);
  const [targetCol, setTargetCol] = useState("target");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(0);

  const run = async (useUpload = false) => {
    setLoading(true); setError(null); setSelected(0);
    try {
      const fd = new FormData();
      fd.append("k", k); fd.append("test_size", testSize);
      let res;
      if (useUpload && file) { fd.append("file", file); fd.append("target_col", targetCol); res = await axios.post(`${API}/upload`, fd); }
      else { res = await axios.post(`${API}/sample`, fd); }
      setResult(res.data);
    } catch(e) { setError(e.response?.data?.error || e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="page-enter" style={{ maxWidth:1100, margin:"0 auto" }}>
      <PageHeader icon="📍" title="k-Nearest Neighbors" badge="Instance-Based"
        description="Classify a point by looking at its k closest training examples and taking a majority vote. No explicit model — just distance-based memory." />

      <div style={{ display:"grid", gridTemplateColumns:"280px 1fr", gap:"1.25rem" }}>
        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          <div className="glass" style={{ padding:"1.25rem" }}>
            <div className="section-title">Parameters</div>

            {[
              { label:"k (Neighbors)", val:k, set:setK, min:1, max:20, step:1, display:k, hint:"Odd values avoid ties. Small k = complex boundary." },
              { label:"Test Split", val:testSize, set:setTestSize, min:0.1, max:0.5, step:0.05, display:`${Math.round(testSize*100)}%`, hint:"Fraction reserved for testing." },
            ].map(({ label, val, set, min, max, step, display, hint }) => (
              <div key={label} style={{ marginBottom:"1rem" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                  <span style={{ fontSize:"0.8rem", color:"rgba(255,255,255,0.55)" }}>{label}</span>
                  <span style={{ fontSize:"0.8rem", fontFamily:"var(--font-mono)", color:"rgba(255,255,255,0.85)" }}>{display}</span>
                </div>
                <input type="range" min={min} max={max} step={step} value={val} onChange={e=>set(+e.target.value)} />
                <p style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.3)", marginTop:4 }}>{hint}</p>
              </div>
            ))}

            <button className="btn-glass btn-glass-primary" style={{ width:"100%" }}
              onClick={() => run(false)} disabled={loading}>
              {loading ? "Running…" : "▶ Run on Iris Dataset"}
            </button>
          </div>

          <div className="glass" style={{ padding:"1.25rem" }}>
            <div className="section-title">Upload CSV</div>
            <FileUpload onFile={setFile} />
            <div style={{ marginTop:"0.75rem", marginBottom:"0.75rem" }}>
              <label style={{ fontSize:"0.72rem", color:"rgba(255,255,255,0.4)", display:"block", marginBottom:4 }}>Target column</label>
              <input className="input-glass" value={targetCol} onChange={e=>setTargetCol(e.target.value)} />
            </div>
            <button className="btn-glass" style={{ width:"100%" }} onClick={() => run(true)} disabled={loading||!file}>
              {loading ? "Running…" : "▶ Run on Upload"}
            </button>
          </div>

          <ExplainBox>
            <p><strong>How it works:</strong> KNN finds the k training points with the smallest Euclidean distance to a new point. The most common class among those neighbors becomes the prediction.</p>
            <p>Features are <strong>StandardScaler</strong> normalized before distance computation so no single feature dominates due to scale.</p>
          </ExplainBox>
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          {error && <div className="error-box">⚠ {error}</div>}

          {result && (<>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.75rem" }}>
              <div className="glass stat-card"><span className="stat-label">Train Samples</span><span className="stat-value">{result.num_train}</span></div>
              <div className="glass stat-card"><span className="stat-label">k Value</span><span className="stat-value">{result.k}</span></div>
              <div className="glass stat-card" style={{ alignItems:"center" }}><AccuracyBadge accuracy={result.accuracy} /></div>
            </div>

            <div className="glass" style={{ padding:"1.25rem" }}>
              <ConfusionMatrix matrix={result.confusion_matrix} classes={result.classes} />
            </div>

            {/* Neighbor Explorer */}
            <div className="glass" style={{ padding:"1.25rem" }}>
              <div className="section-title">
                Neighbor Explorer
                <span style={{ fontWeight:400, color:"rgba(255,255,255,0.3)", marginLeft:6, textTransform:"none", letterSpacing:0 }}>— first 10 test samples</span>
              </div>

              {/* Sample selector buttons */}
              <div style={{ display:"flex", flexWrap:"wrap", gap:"0.4rem", marginBottom:"1rem" }}>
                {result.neighbors_info.map((info, i) => {
                  const correct = info.prediction === info.actual;
                  const isActive = selected === i;
                  return (
                    <button key={i} onClick={() => setSelected(i)}
                      style={{
                        width:36, height:36, borderRadius:10, fontSize:"0.75rem", fontWeight:700, cursor:"pointer",
                        border: isActive ? "1px solid rgba(167,139,250,0.6)" : correct ? "1px solid rgba(52,211,153,0.3)" : "1px solid rgba(239,68,68,0.3)",
                        background: isActive ? "rgba(124,58,237,0.35)" : correct ? "rgba(52,211,153,0.10)" : "rgba(239,68,68,0.10)",
                        color: isActive ? "#fff" : correct ? "rgba(134,239,172,0.85)" : "rgba(255,180,180,0.85)",
                        transition:"all 0.15s",
                      }}>
                      {i+1}
                    </button>
                  );
                })}
                <span style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.3)", alignSelf:"center", marginLeft:4 }}>🟢 Correct &nbsp;🔴 Wrong</span>
              </div>

              {/* Selected sample */}
              {(() => {
                const info = result.neighbors_info[selected];
                if (!info) return null;
                const correct = info.prediction === info.actual;
                return (
                  <div style={{ display:"flex", flexDirection:"column", gap:"0.65rem" }}>
                    <div className="glass-inset" style={{ padding:"0.85rem" }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"0.5rem" }}>
                        <span style={{ fontSize:"0.7rem", color:"rgba(255,255,255,0.35)" }}>Test Sample #{selected+1}</span>
                        <div style={{ display:"flex", gap:"0.4rem" }}>
                          <span className="tag" style={{ background: correct?"rgba(52,211,153,0.12)":"rgba(239,68,68,0.10)", borderColor: correct?"rgba(52,211,153,0.28)":"rgba(248,113,113,0.25)", color: correct?"rgba(134,239,172,0.9)":"rgba(255,180,180,0.9)", border:"1px solid" }}>
                            Predicted: {info.prediction}
                          </span>
                          <span className="tag">Actual: {info.actual}</span>
                        </div>
                      </div>
                      <div style={{ display:"flex", flexWrap:"wrap", gap:"0.75rem" }}>
                        {Object.entries(info.test_sample).map(([f,v])=>(
                          <span key={f} style={{ fontSize:"0.72rem" }}>
                            <span style={{ color:"rgba(255,255,255,0.35)" }}>{f}:</span>
                            <span style={{ color:"rgba(255,255,255,0.8)", marginLeft:3, fontFamily:"var(--font-mono)" }}>{v}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <p style={{ fontSize:"0.7rem", color:"rgba(255,255,255,0.35)" }}>Its {result.k} nearest neighbors:</p>
                    <div style={{ display:"flex", flexDirection:"column", gap:"0.4rem" }}>
                      {info.neighbors.map((nb, ni) => (
                        <div key={ni} className="glass-inset" style={{ display:"flex", alignItems:"center", gap:"0.6rem", padding:"0.55rem 0.75rem" }}>
                          <div style={{ width:24, height:24, borderRadius:"50%", background:"rgba(124,58,237,0.2)", border:"1px solid rgba(167,139,250,0.25)",
                            display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontSize:"0.7rem", fontWeight:700, color:"rgba(196,181,253,0.85)" }}>
                            {ni+1}
                          </div>
                          <div style={{ flex:1, display:"flex", flexWrap:"wrap", gap:"0.5rem" }}>
                            {Object.entries(nb.features).map(([f,v])=>(
                              <span key={f} style={{ fontSize:"0.7rem", color:"rgba(255,255,255,0.5)" }}>
                                <span style={{ color:"rgba(255,255,255,0.3)" }}>{f}:</span> {v}
                              </span>
                            ))}
                          </div>
                          <span className="tag" style={{ flexShrink:0 }}>{nb.label}</span>
                          <span style={{ fontFamily:"var(--font-mono)", fontSize:"0.68rem", color:"rgba(255,255,255,0.3)", flexShrink:0 }}>d={nb.distance}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </>)}

          {!result && !loading && (
            <div className="glass loading-box">
              <span style={{ fontSize:"3rem" }}>📍</span>
              <p style={{ fontSize:"0.82rem", color:"rgba(255,255,255,0.4)", textAlign:"center" }}>
                Click <strong style={{ color:"rgba(255,255,255,0.7)" }}>Run on Iris Dataset</strong> to classify samples and explore their nearest neighbors.
              </p>
            </div>
          )}
          {loading && <div className="glass loading-box"><div className="spinner"/><span className="loading-text">Computing nearest neighbors…</span></div>}
        </div>
      </div>
    </div>
  );
}
