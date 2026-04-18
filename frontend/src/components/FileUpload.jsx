import { useState } from "react";

export default function FileUpload({ onFile, label = "Upload CSV" }) {
  const [fileName, setFileName] = useState(null);

  const handleChange = (e) => {
    const f = e.target.files[0];
    if (f) { setFileName(f.name); onFile(f); }
  };

  return (
    <label className="upload-zone">
      <span className="upload-icon">{fileName ? "📄" : "📂"}</span>
      <span className="upload-label">{fileName || label}</span>
      <span className="upload-hint">Click to choose a .csv file</span>
      <input type="file" accept=".csv,.txt" style={{ display: "none" }} onChange={handleChange} />
    </label>
  );
}
