import React, { useState } from "react";
import axios from "axios";

import API_BASE_URL from "../config";
import PageHeader from "../components/PageHeader";
import ExplainBox from "../components/ExplainBox";
import FileUpload from "../components/FileUpload";
import ConfusionMatrix from "../components/ConfusionMatrix";
import AccuracyBadge from "../components/AccuracyBadge";

const API = `${API_BASE_URL}/api/naive-bayes`;

export default function NaiveBayesPage() {
  const [testSize, setTestSize] = useState(0.2);
  const [file, setFile] = useState(null);
  const [targetCol, setTargetCol] = useState("target");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = async (useUpload = false) => {
    setLoading(true); setError(null);
    try {
      const fd = new FormData();
      fd.append("test_size", testSize);
      let res;
      if (useUpload && file) { fd.append("file", file); fd.append("target_col", targetCol); res = await axios.post(`${API}/upload`, fd); }
      else { res = await axios.post(`${API}/sample`, fd); }
      setResult(res.data);
    } catch(e) { setError(e.response?.data?.error || e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="page-enter" style={{ maxWidth:1100, margin:"0 auto" }}>
      <PageHeader icon="📊" title="Naive Bayes Classifier" badge="Probabilistic"
        description="A probabilistic classifier based on Bayes' theorem. Assumes feature independence — surprisingly powerful for its simplicity." />

      <div style={{ display:"grid", gridTemplateColumns:"280px 1fr", gap:"1.25rem" }}>

        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          <div className="glass" style={{ padding:"1.25rem" }}>
            <div className="section-title">Parameters</div>
            <div style={{ marginBottom:"1.25rem" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                <span style={{ fontSize:"0.8rem", color:"rgba(255,255,255,0.55)" }}>Test Split</span>
                <span style={{ fontSize:"0.8rem", fontFamily:"var(--font-mono)", color:"rgba(255,255,255,0.85)" }}>{Math.round(testSize*100)}%</span>
              </div>
              <input type="range" min="0.1" max="0.5" step="0.05" value={testSize}
                onChange={e => setTestSize(+e.target.value)} />
              <p style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.3)", marginTop:4 }}>Default sample: Iris dataset (150 flowers, 3 species).</p>
            </div>
            <button className="btn-glass btn-glass-primary" style={{ width:"100%" }}
              onClick={() => run(false)} disabled={loading}>
              {loading ? "Running…" : "▶ Run on Iris Dataset"}
            </button>
          </div>

          <div className="glass" style={{ padding:"1.25rem" }}>
            <div className="section-title">Upload CSV</div>
            <FileUpload onFile={setFile} />
            <div style={{ marginTop:"0.75rem", marginBottom:"0.75rem" }}>
              <label style={{ fontSize:"0.72rem", color:"rgba(255,255,255,0.4)", display:"block", marginBottom:4 }}>Target column name</label>
              <input className="input-glass" value={targetCol} onChange={e => setTargetCol(e.target.value)} placeholder="e.g. label, class, target" />
            </div>
            <button className="btn-glass" style={{ width:"100%" }} onClick={() => run(true)} disabled={loading||!file}>
              {loading ? "Running…" : "▶ Run on Upload"}
            </button>
          </div>

          <ExplainBox>
            <p><strong>How it works:</strong> For each class, Naive Bayes computes the probability a data point belongs to it given all features. It assumes every feature is independent — often false, but works well in practice.</p>
            <p><strong>Gaussian NB</strong> assumes numeric features follow a normal distribution within each class.</p>
          </ExplainBox>
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          {error && <div className="error-box">⚠ {error}</div>}

          {result && (<>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"0.75rem" }}>
              <div className="glass stat-card"><span className="stat-label">Training</span><span className="stat-value">{result.num_train}</span></div>
              <div className="glass stat-card"><span className="stat-label">Test</span><span className="stat-value">{result.num_test}</span></div>
              <div className="glass stat-card"><span className="stat-label">Accuracy</span><AccuracyBadge accuracy={result.accuracy} /></div>
            </div>

            <div className="glass" style={{ padding:"1.25rem" }}>
              <ConfusionMatrix matrix={result.confusion_matrix} classes={result.classes} />
            </div>

            <div className="glass" style={{ padding:"1.25rem" }}>
              <div className="section-title">Per-Class Metrics</div>
              <table className="glass-table">
                <thead><tr>{["Class","Precision","Recall","F1-Score","Support"].map(h=><th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {result.classes.map(cls => {
                    const m = result.classification_report[cls];
                    if (!m) return null;
                    return (
                      <tr key={cls}>
                        <td style={{ fontWeight:600, color:"rgba(167,139,250,0.85)" }}>{cls}</td>
                        <td style={{ fontFamily:"var(--font-mono)" }}>{(m.precision*100).toFixed(1)}%</td>
                        <td style={{ fontFamily:"var(--font-mono)" }}>{(m.recall*100).toFixed(1)}%</td>
                        <td style={{ fontFamily:"var(--font-mono)" }}>{(m["f1-score"]*100).toFixed(1)}%</td>
                        <td style={{ fontFamily:"var(--font-mono)", color:"rgba(255,255,255,0.4)" }}>{m.support}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="glass" style={{ padding:"1.25rem" }}>
              <div className="section-title">Sample Predictions (first 20 test rows)</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:"0.4rem" }}>
                {result.predictions.map((pred, i) => (
                  <span key={i} title={`Actual: ${result.class_labels[result.actuals[i]]}`}
                    className={`pred-badge ${pred === result.actuals[i] ? "correct" : "wrong"}`}>
                    {result.class_labels[pred]}
                  </span>
                ))}
              </div>
              <p style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.3)", marginTop:"0.5rem" }}>🟢 Correct &nbsp;|&nbsp; 🔴 Wrong (hover for actual)</p>
            </div>
          </>)}

          {!result && !loading && (
            <div className="glass loading-box">
              <span style={{ fontSize:"3rem" }}>📊</span>
              <p style={{ fontSize:"0.82rem", color:"rgba(255,255,255,0.4)", textAlign:"center" }}>
                Click <strong style={{ color:"rgba(255,255,255,0.7)" }}>Run on Iris Dataset</strong> to classify 150 flower samples into 3 species.
              </p>
            </div>
          )}
          {loading && <div className="glass loading-box"><div className="spinner"/><span className="loading-text">Training Gaussian Naive Bayes…</span></div>}
        </div>
      </div>
    </div>
  );
}
