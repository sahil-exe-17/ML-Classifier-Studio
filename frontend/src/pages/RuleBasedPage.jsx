import React, { useState } from "react";
import axios from "axios";

import API_BASE_URL from "../config";
import PageHeader from "../components/PageHeader";
import ExplainBox from "../components/ExplainBox";

const API = `${API_BASE_URL}/api/rule-based`;
const OPS = ["==","!=",">",">=","<","<="];
const EMPTY_RULE = () => ({ conditions:[{ field:"", op:"==", value:"" }], label:"" });

const LABEL_COLORS = {
  Approved: { background:"rgba(52,211,153,0.12)", borderColor:"rgba(52,211,153,0.28)", color:"rgba(134,239,172,0.9)" },
  Denied:   { background:"rgba(239,68,68,0.10)", borderColor:"rgba(248,113,113,0.25)", color:"rgba(255,180,180,0.9)" },
  Review:   { background:"rgba(251,191,36,0.10)", borderColor:"rgba(251,191,36,0.25)", color:"rgba(253,230,138,0.9)" },
};
const getLabelStyle = (lbl) => LABEL_COLORS[lbl] || { background:"rgba(167,139,250,0.10)", borderColor:"rgba(167,139,250,0.25)", color:"rgba(196,181,253,0.9)" };

export default function RuleBasedPage() {
  const [rules, setRules] = useState([]);
  const [defaultLabel, setDefaultLabel] = useState("Review");
  const [records, setRecords] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadSample = async () => {
    setLoading(true); setError(null);
    try {
      const res = await axios.get(`${API}/sample`);
      setResult(res.data);
      setRules(res.data.default_rules.map(r => ({ label:r.label, conditions:r.conditions })));
      setRecords(res.data.default_records);
    } catch(e) { setError(e.response?.data?.error || e.message); }
    finally { setLoading(false); }
  };

  const runCustom = async () => {
    setLoading(true); setError(null);
    try {
      const res = await axios.post(`${API}/run`, { rules, default_label:defaultLabel, records });
      setResult(res.data);
    } catch(e) { setError(e.response?.data?.error || e.message); }
    finally { setLoading(false); }
  };

  const addRule = () => setRules(p=>[...p, EMPTY_RULE()]);
  const removeRule = i => setRules(p=>p.filter((_,idx)=>idx!==i));
  const updateRule = (ri,f,v) => setRules(p=>p.map((r,i)=>i===ri?{...r,[f]:v}:r));
  const addCond = ri => setRules(p=>p.map((r,i)=>i===ri?{...r,conditions:[...r.conditions,{field:"",op:"==",value:""}]}:r));
  const updateCond = (ri,ci,f,v) => setRules(p=>p.map((r,i)=>i===ri?{...r,conditions:r.conditions.map((c,j)=>j===ci?{...c,[f]:v}:c)}:r));
  const removeCond = (ri,ci) => setRules(p=>p.map((r,i)=>i===ri?{...r,conditions:r.conditions.filter((_,j)=>j!==ci)}:r));

  const inputStyle = { fontSize:"0.75rem", padding:"0.3rem 0.6rem", flex:1, minWidth:70 };
  const selectStyle = { fontSize:"0.75rem", padding:"0.3rem 0.4rem", width:60 };

  return (
    <div className="page-enter" style={{ maxWidth:1100, margin:"0 auto" }}>
      <PageHeader icon="📋" title="Rule-Based Classifier" badge="Expert System"
        description="Define your own IF-THEN logic rules to classify records. Rules fire in order — first match wins." />

      <div style={{ display:"grid", gridTemplateColumns:"280px 1fr", gap:"1.25rem" }}>
        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          <div className="glass" style={{ padding:"1.25rem" }}>
            <div className="section-title">Quick Start</div>
            <p style={{ fontSize:"0.72rem", color:"rgba(255,255,255,0.35)", marginBottom:"0.75rem", lineHeight:1.55 }}>
              Load the sample loan-approval dataset with 4 pre-built rules.
            </p>
            <button className="btn-glass btn-glass-primary" style={{ width:"100%" }}
              onClick={loadSample} disabled={loading}>
              {loading ? "Loading…" : "▶ Load Loan Approval Sample"}
            </button>
          </div>

          <div className="glass" style={{ padding:"1.25rem" }}>
            <div className="section-title">Default Label</div>
            <input className="input-glass" value={defaultLabel}
              onChange={e=>setDefaultLabel(e.target.value)} placeholder="Label when no rule matches" />
            <p style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.3)", marginTop:6 }}>Applied when no rule fires.</p>
          </div>

          <ExplainBox>
            <p><strong>How it works:</strong> Each record is checked against every rule in order. The first rule whose <em>all</em> conditions are true assigns the label and stops. If no rule matches, the default label is applied.</p>
            <p>Unlike ML models, rules are <strong>fully transparent</strong> — you can read exactly why a record was classified.</p>
          </ExplainBox>
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          {error && <div className="error-box">⚠ {error}</div>}

          {/* Rule Builder */}
          <div className="glass" style={{ padding:"1.25rem" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1rem" }}>
              <div className="section-title" style={{ marginBottom:0 }}>IF-THEN Rules</div>
              <button className="btn-glass" style={{ padding:"4px 14px", fontSize:"0.75rem" }} onClick={addRule}>+ Add Rule</button>
            </div>

            {rules.length === 0 && (
              <p style={{ fontSize:"0.8rem", color:"rgba(255,255,255,0.3)", textAlign:"center", padding:"1.5rem 0" }}>
                No rules yet — load the sample or add a rule.
              </p>
            )}

            <div style={{ display:"flex", flexDirection:"column", gap:"0.75rem" }}>
              {rules.map((rule, ri) => (
                <div key={ri} className="glass-inset" style={{ padding:"0.85rem" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.5rem" }}>
                    <span style={{ fontSize:"0.65rem", color:"rgba(255,255,255,0.3)", textTransform:"uppercase", letterSpacing:"0.08em", fontWeight:600 }}>Rule {ri+1}</span>
                    <button onClick={()=>removeRule(ri)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:"0.7rem", color:"rgba(248,113,113,0.7)" }}>✕ Remove</button>
                  </div>

                  {rule.conditions.map((cond, ci) => (
                    <div key={ci} style={{ display:"flex", gap:"0.35rem", alignItems:"center", marginBottom:"0.4rem", flexWrap:"wrap" }}>
                      <span style={{ fontSize:"0.7rem", color:"rgba(255,255,255,0.3)", width:22, flexShrink:0 }}>{ci===0?"IF":"AND"}</span>
                      <input className="input-glass" style={inputStyle} placeholder="field" value={cond.field} onChange={e=>updateCond(ri,ci,"field",e.target.value)} />
                      <select className="input-glass" style={selectStyle} value={cond.op} onChange={e=>updateCond(ri,ci,"op",e.target.value)}>
                        {OPS.map(op=><option key={op} value={op}>{op}</option>)}
                      </select>
                      <input className="input-glass" style={inputStyle} placeholder="value" value={cond.value} onChange={e=>updateCond(ri,ci,"value",e.target.value)} />
                      {rule.conditions.length > 1 && (
                        <button onClick={()=>removeCond(ri,ci)} style={{ background:"none", border:"none", cursor:"pointer", color:"rgba(248,113,113,0.6)", fontSize:"0.75rem" }}>✕</button>
                      )}
                    </div>
                  ))}

                  <div style={{ display:"flex", alignItems:"center", gap:"0.5rem", marginTop:"0.5rem" }}>
                    <button onClick={()=>addCond(ri)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:"0.72rem", color:"rgba(167,139,250,0.7)" }}>+ AND condition</button>
                    <span style={{ flex:1 }} />
                    <span style={{ fontSize:"0.7rem", color:"rgba(255,255,255,0.35)" }}>THEN →</span>
                    <input className="input-glass" style={{ fontSize:"0.75rem", padding:"0.3rem 0.6rem", width:100 }}
                      placeholder="Label" value={rule.label} onChange={e=>updateRule(ri,"label",e.target.value)} />
                  </div>
                </div>
              ))}
            </div>

            {rules.length > 0 && (
              <button className="btn-glass btn-glass-primary" style={{ width:"100%", marginTop:"1rem" }}
                onClick={runCustom} disabled={loading}>
                {loading ? "Classifying…" : "▶ Classify Records"}
              </button>
            )}
          </div>

          {/* Results */}
          {result && (<>
            <div style={{ display:"grid", gridTemplateColumns:`repeat(${Math.min(Object.keys(result.summary).length+1,4)},1fr)`, gap:"0.75rem" }}>
              <div className="glass stat-card"><span className="stat-label">Total Records</span><span className="stat-value">{result.total}</span></div>
              {Object.entries(result.summary).map(([lbl,cnt])=>(
                <div key={lbl} className="glass stat-card"><span className="stat-label">{lbl}</span><span className="stat-value">{cnt}</span></div>
              ))}
            </div>

            <div className="glass" style={{ padding:"1.25rem" }}>
              <div className="section-title">Classification Results</div>
              <div style={{ display:"flex", flexDirection:"column", gap:"0.5rem", maxHeight:420, overflowY:"auto" }}>
                {result.results.map((r, i) => (
                  <div key={i} className="glass-inset" style={{ padding:"0.65rem 0.85rem" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:r.matched_rule?4:0 }}>
                      <div style={{ display:"flex", flexWrap:"wrap", gap:"0.6rem" }}>
                        {Object.entries(r.record).map(([k,v])=>(
                          <span key={k} style={{ fontSize:"0.72rem" }}>
                            <span style={{ color:"rgba(255,255,255,0.35)" }}>{k}:</span>
                            <span style={{ color:"rgba(255,255,255,0.75)", marginLeft:3, fontFamily:"var(--font-mono)" }}>{String(v)}</span>
                          </span>
                        ))}
                      </div>
                      <span className="tag" style={{ ...getLabelStyle(r.prediction), border:"1px solid", marginLeft:8, flexShrink:0, fontWeight:600 }}>
                        {r.prediction}
                      </span>
                    </div>
                    {r.matched_rule && (
                      <p style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.3)", marginTop:2 }}>
                        ↳ <span style={{ color:"rgba(167,139,250,0.7)" }}>{r.matched_rule.join(" AND ")}</span>
                      </p>
                    )}
                    {!r.matched_rule && (
                      <p style={{ fontSize:"0.68rem", color:"rgba(255,255,255,0.25)", marginTop:2 }}>↳ No rule matched — default label applied.</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>)}

          {!result && !loading && (
            <div className="glass loading-box">
              <span style={{ fontSize:"3rem" }}>📋</span>
              <p style={{ fontSize:"0.82rem", color:"rgba(255,255,255,0.4)", textAlign:"center" }}>
                Load the sample or build your own rules, then click <strong style={{ color:"rgba(255,255,255,0.7)" }}>Classify Records</strong>.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
