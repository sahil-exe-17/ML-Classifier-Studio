import React, { useState } from "react";
import axios from "axios";

import API_BASE_URL from "../config";
import PageHeader from "../components/PageHeader";
import ExplainBox from "../components/ExplainBox";
import FileUpload from "../components/FileUpload";
import ConfusionMatrix from "../components/ConfusionMatrix";
import AccuracyBadge from "../components/AccuracyBadge";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const API = `${API_BASE_URL}/api/decision-tree`;
const COLORS = ["rgba(167,139,250,0.85)","rgba(96,165,250,0.85)","rgba(52,211,153,0.85)","rgba(251,191,36,0.85)","rgba(248,113,113,0.85)"];

function TreeNode({ node, depth = 0 }) {
  const [collapsed, setCollapsed] = useState(depth > 2);
  if (!node) return null;
  const isLeaf = node.type === "leaf";

  return (
    <div style={{ marginLeft: depth * 18 }}>
      {isLeaf ? (
        <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", padding:"3px 0" }}>
          <span style={{ fontSize:"0.7rem", color:"rgba(52,211,153,0.8)", fontFamily:"var(--font-mono)" }}>▶ Leaf</span>
          <span className="tag" style={{ background:"rgba(52,211,153,0.12)", borderColor:"rgba(52,211,153,0.25)", color:"rgba(134,239,172,0.9)" }}>{node.class}</span>
          <span style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.3)" }}>({node.samples} samples)</span>
        </div>
      ) : (
        <div>
          <button onClick={() => setCollapsed(c=>!c)}
            style={{ display:"flex", alignItems:"center", gap:"0.4rem", background:"none", border:"none", cursor:"pointer",
              color:"rgba(255,255,255,0.7)", padding:"3px 6px", borderRadius:6, width:"100%", textAlign:"left",
              fontSize:"0.75rem", fontFamily:"var(--font-mono)" }}>
            <span style={{ color:"rgba(251,191,36,0.8)", fontSize:"0.7rem" }}>{collapsed?"▶":"▼"}</span>
            <span style={{ color:"rgba(167,139,250,0.9)" }}>{node.feature}</span>
            <span style={{ color:"rgba(255,255,255,0.4)" }}> ≤ </span>
            <span style={{ color:"rgba(255,255,255,0.85)" }}>{node.threshold}</span>
            <span style={{ color:"rgba(255,255,255,0.25)", marginLeft:4 }}>({node.samples})</span>
          </button>
          {!collapsed && (
            <div style={{ borderLeft:"1px solid rgba(255,255,255,0.08)", marginLeft:10, paddingLeft:8, marginTop:2 }}>
              <div style={{ fontSize:"0.65rem", color:"rgba(255,255,255,0.25)", marginBottom:2, marginLeft:2 }}>True (≤)</div>
              <TreeNode node={node.left} depth={depth+1} />
              <div style={{ fontSize:"0.65rem", color:"rgba(255,255,255,0.25)", marginTop:6, marginBottom:2, marginLeft:2 }}>False (&gt;)</div>
              <TreeNode node={node.right} depth={depth+1} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const TooltipStyle = { background:"rgba(10,10,30,0.85)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, fontSize:"0.75rem" };

export default function DecisionTreePage() {
  const [testSize, setTestSize] = useState(0.2);
  const [maxDepth, setMaxDepth] = useState(4);
  const [file, setFile] = useState(null);
  const [targetCol, setTargetCol] = useState("target");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const run = async (useUpload = false) => {
    setLoading(true); setError(null);
    try {
      const fd = new FormData();
      fd.append("test_size", testSize); fd.append("max_depth", maxDepth);
      let res;
      if (useUpload && file) { fd.append("file", file); fd.append("target_col", targetCol); res = await axios.post(`${API}/upload`, fd); }
      else { res = await axios.post(`${API}/sample`, fd); }
      setResult(res.data);
    } catch(e) { setError(e.response?.data?.error || e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="page-enter" style={{ maxWidth:1100, margin:"0 auto" }}>
      <PageHeader icon="🌳" title="Decision Tree Classifier" badge="Supervised"
        description="A tree-structured model that splits data on the most informative feature. Highly interpretable with interactive visualization." />

      <div style={{ display:"grid", gridTemplateColumns:"280px 1fr", gap:"1.25rem" }}>
        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          <div className="glass" style={{ padding:"1.25rem" }}>
            <div className="section-title">Parameters</div>

            {[
              { label:"Max Depth", val:maxDepth, set:setMaxDepth, min:0, max:10, step:1,
                display: maxDepth===0?"Unlimited":maxDepth, hint:"0 = unlimited depth. Deeper trees may overfit." },
              { label:"Test Split", val:testSize, set:setTestSize, min:0.1, max:0.5, step:0.05,
                display:`${Math.round(testSize*100)}%`, hint:"Fraction reserved for testing." },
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
            <p><strong>How it works:</strong> At each node the tree picks the feature that best splits data (using Gini impurity). Records ≤ threshold go left; the rest go right — repeated until leaves are pure or max depth is hit.</p>
            <p><strong>Feature importance</strong> shows how much each feature contributed to splits.</p>
          </ExplainBox>
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          {error && <div className="error-box">⚠ {error}</div>}

          {result && (<>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"0.75rem" }}>
              {[
                { label:"Train", value:result.num_train },
                { label:"Test", value:result.num_test },
                { label:"Depth / Leaves", value:`${result.max_depth} / ${result.num_leaves}` },
              ].map(s=>(
                <div key={s.label} className="glass stat-card">
                  <span className="stat-label">{s.label}</span>
                  <span className="stat-value" style={{ fontSize:"1.3rem" }}>{s.value}</span>
                </div>
              ))}
              <div className="glass stat-card" style={{ alignItems:"center", justifyContent:"center" }}>
                <AccuracyBadge accuracy={result.accuracy} />
              </div>
            </div>

            <div className="glass" style={{ padding:"1.25rem" }}>
              <div className="section-title">Feature Importance</div>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={result.feature_importances} layout="vertical" margin={{ left:10, right:24 }}>
                  <XAxis type="number" domain={[0,1]} tick={{ fontSize:10, fill:"rgba(255,255,255,0.3)" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="feature" tick={{ fontSize:10, fill:"rgba(255,255,255,0.5)" }} width={140} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TooltipStyle} formatter={v=>[(v*100).toFixed(1)+"%"]} />
                  <Bar dataKey="importance" radius={[0,6,6,0]} maxBarSize={18}>
                    {result.feature_importances.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="glass" style={{ padding:"1.25rem" }}>
              <ConfusionMatrix matrix={result.confusion_matrix} classes={result.classes} />
            </div>

            <div className="glass" style={{ padding:"1.25rem" }}>
              <div className="section-title">
                Decision Tree Structure
                <span style={{ fontWeight:400, color:"rgba(255,255,255,0.3)", marginLeft:6, textTransform:"none", letterSpacing:0 }}>
                  — click nodes to expand / collapse
                </span>
              </div>
              <div className="glass-inset" style={{ padding:"1rem", overflow:"auto", maxHeight:320 }}>
                <TreeNode node={result.tree_json} depth={0} />
              </div>
            </div>
          </>)}

          {!result && !loading && (
            <div className="glass loading-box">
              <span style={{ fontSize:"3rem" }}>🌳</span>
              <p style={{ fontSize:"0.82rem", color:"rgba(255,255,255,0.4)", textAlign:"center" }}>
                Click <strong style={{ color:"rgba(255,255,255,0.7)" }}>Run on Iris Dataset</strong> to train and visualize a decision tree.
              </p>
            </div>
          )}
          {loading && <div className="glass loading-box"><div className="spinner"/><span className="loading-text">Growing the decision tree…</span></div>}
        </div>
      </div>
    </div>
  );
}
