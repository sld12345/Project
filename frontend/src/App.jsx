import { useState } from "react";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [mask, setMask] = useState(null);
  const [loading, setLoading] = useState(false);

  const predict = async () => {
    if (!file) {
      alert("Please upload an MRI image");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("mri", file);

    try {
      const res = await fetch("http://localhost:5000/api/predict", {
        method: "POST",
        body: formData
      });

      const data = await res.json();
      setMask(`data:image/png;base64,${data.mask}`);
    } catch (err) {
      alert("Prediction failed");
    }

    setLoading(false);
  };

  return (
    <div className="app-container">
      <div className="card">
        <h2>Brain Tumor Segmentation</h2>

        <p className="subtitle">
          Upload a brain MRI (FLAIR slice) to generate tumor mask
        </p>

        <input
          type="file"
          accept="image/*"
          onChange={e => setFile(e.target.files[0])}
        />

        <button onClick={predict} disabled={loading}>
          {loading ? "Analyzing..." : "Generate Mask"}
        </button>

        {mask && (
          <div className="result-box">
            <p>Predicted Tumor Mask</p>
            <img
              src={mask}
              alt="Tumor Mask"
              style={{ width: "220px", marginTop: "10px" }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
