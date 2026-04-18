import React, { useState } from "react";
import axios from "axios";

import API_BASE_URL from "../config";
import PageHeader from "../components/PageHeader";
import ExplainBox from "../components/ExplainBox";
import FileUpload from "../components/FileUpload";

const API = `${API_BASE_URL}/api/apriori`;

export default function AprioriPage() {
  const [minSupport, setMinSupport] = useState(0.3);
  const [minConfidence, setMinConfidence] = useState(0.6);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = async (useUpload = false) => {
    setLoading(true); setError(null);
    try {
      const fd = new FormData();
      fd.append("min_support", minSupport);
      fd.append("min_confidence", minConfidence);
      let res;
      if (useUpload && file) { fd.append("file", file); res = await axios.post(`${API}/upload`, fd); }
      else { res = await axios.post(`${API}/sample`, fd); }
      setResult(res.data);
    } catch (e) { setError(e.response?.data?.error || e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="page-enter" style={{ maxWidth: 1100, margin: "0 auto" }}>
      <PageHeader icon="🔗" title="Apriori Algorithm" badge="Association Rules"
        description="Discover frequent itemsets and association rules from transaction data — e.g. customers who buy milk also buy bread." />

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "1.25rem" }}>

        {/* ── Controls ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

          <div className="glass" style={{ padding: "1.25rem" }}>
            <div className="section-title">Parameters</div>

            <div style={{ marginBottom: "1.1rem" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                <span style={{ fontSize:"0.8rem", color:"rgba(255,255,255,0.55)" }}>Min Support</span>
                <span style={{ fontSize:"0.8rem", fontFamily:"var(--font-mono)", color:"rgba(255,255,255,0.85)" }}>{minSupport}</span>
              </div>
              <input type="range" min="0.05" max="0.9" step="0.05" value={minSupport}
                onChange={e => setMinSupport(+e.target.value)} />
              <p style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.3)", marginTop:4 }}>Min fraction of transactions an itemset must appear in.</p>
            </div>

            <div style={{ marginBottom: "1.25rem" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                <span style={{ fontSize:"0.8rem", color:"rgba(255,255,255,0.55)" }}>Min Confidence</span>
                <span style={{ fontSize:"0.8rem", fontFamily:"var(--font-mono)", color:"rgba(255,255,255,0.85)" }}>{minConfidence}</span>
              </div>
              <input type="range" min="0.1" max="1.0" step="0.05" value={minConfidence}
                onChange={e => setMinConfidence(+e.target.value)} />
              <p style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.3)", marginTop:4 }}>Min probability that the rule's consequent is true.</p>
            </div>

            <button className="btn-glass btn-glass-primary" style={{ width:"100%" }}
              onClick={() => run(false)} disabled={loading}>
              {loading ? "Running…" : "▶ Run on Sample Data"}
            </button>
          </div>

          <div className="glass" style={{ padding: "1.25rem" }}>
            <div className="section-title">Upload Transactions</div>
            <p style={{ fontSize:"0.7rem", color:"rgba(255,255,255,0.35)", marginBottom:"0.75rem", lineHeight:1.5 }}>
              One transaction per line, items comma-separated.<br/>
              e.g. <code style={{ color:"rgba(167,139,250,0.8)" }}>milk,bread,butter</code>
            </p>
            <FileUpload onFile={setFile} label="Upload .csv / .txt" />
            <button className="btn-glass" style={{ width:"100%", marginTop:"0.75rem" }}
              onClick={() => run(true)} disabled={loading || !file}>
              {loading ? "Running…" : "▶ Run on Uploaded File"}
            </button>
          </div>

          <ExplainBox>
            <p><strong>How it works:</strong> Apriori scans transactions to find item combinations that appear frequently (above min support). It then generates rules like "IF bread → THEN butter" keeping only those where the probability (confidence) meets the threshold.</p>
            <p><strong>Lift &gt; 1</strong> means items appear together more than by random chance — a strong association.</p>
          </ExplainBox>
        </div>

        {/* ── Results ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          {error && <div className="error-box">⚠ {error}</div>}

          {result && (<>
            {/* Stats */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.75rem" }}>
              {[
                { label:"Transactions", value: result.num_transactions },
                { label:"Frequent Itemsets", value: result.frequent_itemsets.length },
                { label:"Rules Generated", value: result.association_rules.length },
              ].map(s => (
                <div key={s.label} className="glass stat-card">
                  <span className="stat-label">{s.label}</span>
                  <span className="stat-value">{s.value}</span>
                </div>
              ))}
            </div>

            {/* Frequent itemsets */}
            <div className="glass" style={{ padding:"1.25rem" }}>
              <div className="section-title">Frequent Itemsets</div>
              {result.frequent_itemsets.length === 0
                ? <p style={{ fontSize:"0.8rem", color:"rgba(255,255,255,0.35)" }}>None at this support threshold — lower it and retry.</p>
                : <div style={{ display:"flex", flexDirection:"column", gap:"0.4rem", maxHeight:220, overflowY:"auto" }}>
                    {result.frequent_itemsets.map((item, i) => (
                      <div key={i} className="glass-inset" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"0.5rem 0.75rem" }}>
                        <div style={{ display:"flex", gap:"0.35rem", flexWrap:"wrap" }}>
                          {item.itemsets.map(it => <span key={it} className="tag">{it}</span>)}
                        </div>
                        <span style={{ fontFamily:"var(--font-mono)", fontSize:"0.7rem", color:"rgba(255,255,255,0.4)", marginLeft:"0.75rem", whiteSpace:"nowrap" }}>
                          sup: {(item.support*100).toFixed(1)}%
                        </span>
                      </div>
                    ))}
                  </div>
              }
            </div>

            {/* Association Rules */}
            <div className="glass" style={{ padding:"1.25rem" }}>
              <div className="section-title">Association Rules — sorted by Lift</div>
              {result.association_rules.length === 0
                ? <p style={{ fontSize:"0.8rem", color:"rgba(255,255,255,0.35)" }}>No rules at this confidence threshold.</p>
                : <div style={{ overflowX:"auto" }}>
                    <table className="glass-table">
                      <thead><tr>
                        {["IF (Antecedent)","THEN (Consequent)","Support","Confidence","Lift"].map(h =>
                          <th key={h}>{h}</th>)}
                      </tr></thead>
                      <tbody>
                        {result.association_rules.map((r, i) => (
                          <tr key={i}>
                            <td><div style={{ display:"flex", gap:"0.3rem", flexWrap:"wrap" }}>{r.antecedents.map(a=><span key={a} className="tag">{a}</span>)}</div></td>
                            <td><div style={{ display:"flex", gap:"0.3rem", flexWrap:"wrap" }}>{r.consequents.map(c=><span key={c} className="tag">{c}</span>)}</div></td>
                            <td style={{ fontFamily:"var(--font-mono)" }}>{(r.support*100).toFixed(1)}%</td>
                            <td style={{ fontFamily:"var(--font-mono)" }}>{(r.confidence*100).toFixed(1)}%</td>
                            <td style={{ fontFamily:"var(--font-mono)", fontWeight:700,
                              color: r.lift>1.2?"rgba(134,239,172,0.9)":r.lift<0.9?"rgba(248,113,113,0.8)":"rgba(255,255,255,0.7)" }}>
                              {r.lift.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
              }
            </div>
          </>)}

          {!result && !loading && (
            <div className="glass loading-box" style={{ gap:"0.75rem" }}>
              <span style={{ fontSize:"3rem" }}>🔗</span>
              <p style={{ fontSize:"0.82rem", color:"rgba(255,255,255,0.4)", textAlign:"center" }}>
                Click <strong style={{ color:"rgba(255,255,255,0.7)" }}>Run on Sample Data</strong> to mine association rules from grocery transactions.
              </p>
            </div>
          )}
          {loading && (
            <div className="glass loading-box">
              <div className="spinner" />
              <span className="loading-text">Mining frequent itemsets…</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
