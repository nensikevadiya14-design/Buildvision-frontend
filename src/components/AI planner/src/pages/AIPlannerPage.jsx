import React, { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaCloudUploadAlt, FaMagic, FaSpinner } from "react-icons/fa";

import { generatePlan } from "../services/groqService";
import FloorPreview from "../components/FloorPreview";
import ResultCard from "../components/ResultCard";
import "../styles/AIPlannerPage.css";

// ── Extra spaces options ──────────────────────────────────────
const EXTRA_SPACES = [
  "walk-in closet",
  "laundry room",
  "storage room",
  "utility room",
  "home office",
  "garage",
  "pantry",
  "combined living-dining",
  "balcony",
  "mudroom",
  "gym",
  "study room",
];

// ─────────────────────────────────────────────────────────────
export default function AIPlannerPage() {
  const navigate = useNavigate();
  const fileRef = useRef();

  // ── Form state ──
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(1);
  const [kitchenType, setKitchenType] = useState("Open");
  const [selectedSpaces, setSelectedSpaces] = useState(["home office"]);
  const [area, setArea] = useState(860);

  // ── Upload state ──
  const [imageFile, setImageFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);

  // ── AI state ──
  const [generating, setGenerating] = useState(false);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");

  // ── Handlers ──
  const toggleSpace = useCallback(
    (s) =>
      setSelectedSpaces((prev) =>
        prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
      ),
    []
  );

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImgPreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = (e) => {
    e.stopPropagation();
    setImageFile(null);
    setImgPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setPlan(null);
    setError("");

    try {
      const result = await generatePlan({
        bedrooms,
        bathrooms,
        kitchenType,
        area,
        extraSpaces: selectedSpaces,
        imageFile,
      });
      setPlan(result);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.message ||
        "Failed to generate plan. Please try again.";
      setError(msg);
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = () => {
    if (!plan) return;
    const blob = new Blob([plan], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `floor-plan-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleReset = () => {
    setPlan(null);
    setError("");
  };

  // ── Badge text ──
  const badgeText = plan ? "✓ Plan Ready" : generating ? "Processing…" : "Awaiting Input";
  const badgeClass = `ap-status-badge${plan ? " ready" : generating ? " processing" : ""}`;

  // ─────────────────────────────────────────
  return (
    <div className="ap-shell">

      {/* ── Top Nav ── */}
      <nav className="ap-nav">
        <span className="ap-logo">Arch<span>AI</span></span>
        <span className="ap-nav-tag">Powered by Groq · llama-3.3-70b-versatile</span>
        <button className="ap-back" onClick={() => navigate("/mainhome")}>
          ← Back to Home
        </button>
      </nav>

      <div className="ap-card">

        {/* ════════════ LEFT PANEL ════════════ */}
        <div className="ap-left">
          <p className="ap-panel-title">Design Your<br />Ideal Space</p>
          <p className="ap-panel-sub">Configure your floor plan requirements below</p>

          {/* ── Step 1 — Rooms ── */}
          <div className="ap-step-block">
            <p className="ap-step-label">Step 01</p>
            <p className="ap-step-title">Room Configuration</p>

            <div className="ap-counter-row">
              <span className="ap-c-label">Bedrooms</span>
              <div className="ap-ctrl">
                <button className="ap-cnt-btn" onClick={() => setBedrooms((b) => Math.max(0, b - 1))}>−</button>
                <span className="ap-cnt-val">{bedrooms}</span>
                <button className="ap-cnt-btn" onClick={() => setBedrooms((b) => b + 1)}>+</button>
              </div>
            </div>

            <div className="ap-counter-row">
              <span className="ap-c-label">Bathrooms</span>
              <div className="ap-ctrl">
                <button className="ap-cnt-btn" onClick={() => setBathrooms((b) => Math.max(0, b - 1))}>−</button>
                <span className="ap-cnt-val">{bathrooms}</span>
                <button className="ap-cnt-btn" onClick={() => setBathrooms((b) => b + 1)}>+</button>
              </div>
            </div>

            <div className="ap-counter-row" style={{ border: "none", paddingTop: 14 }}>
              <span className="ap-c-label">Kitchen</span>
              <div className="ap-radio-row">
                {["Open", "Closed", "Semi-Open"].map((k) => (
                  <button
                    key={k}
                    className={`ap-pill${kitchenType === k ? " on" : ""}`}
                    onClick={() => setKitchenType(k)}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ap-divider" />

          {/* ── Step 2 — Upload ── */}
          <div className="ap-step-block">
            <p className="ap-step-label">Step 02</p>
            <p className="ap-step-title">Upload Blueprint (optional)</p>

            <div style={{ position: "relative" }}>
              <div
                className="ap-upload-zone"
                onClick={() => fileRef.current?.click()}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: "none" }}
                />

                {imgPreview ? (
                  <img src={imgPreview} alt="Blueprint preview" className="ap-img-preview" />
                ) : (
                  <>
                    <div className="ap-upload-icon">
                      <FaCloudUploadAlt size={18} />
                    </div>
                    <p className="ap-upload-txt">Drop sketch or blueprint</p>
                    <p className="ap-upload-hint">PNG · JPG · WebP · up to 10 MB</p>
                  </>
                )}
              </div>

              {imgPreview && (
                <button className="ap-remove-img" onClick={handleRemoveImage}>×</button>
              )}
            </div>
          </div>

          <div className="ap-divider" />

          {/* ── Step 3 — Extra Spaces ── */}
          <div className="ap-step-block">
            <p className="ap-step-label">Step 03</p>
            <p className="ap-step-title">Additional Spaces</p>
            <div className="ap-tags">
              {EXTRA_SPACES.map((s) => (
                <button
                  key={s}
                  className={`ap-tag${selectedSpaces.includes(s) ? " on" : ""}`}
                  onClick={() => toggleSpace(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="ap-divider" />

          {/* ── Step 4 — Area ── */}
          <div className="ap-step-block">
            <p className="ap-step-label">Step 04</p>
            <p className="ap-step-title">Total Floor Area</p>
            <div className="ap-area-wrap">
              <input
                type="number"
                value={area}
                min={100}
                onChange={(e) => setArea(e.target.value)}
              />
              <span className="ap-area-unit">ft²</span>
            </div>
          </div>

          {/* ── Error ── */}
          {error && <p className="ap-error">⚠ {error}</p>}

          {/* ── Generate Button ── */}
          <button
            className="ap-gen-btn"
            onClick={handleGenerate}
            disabled={generating}
          >
            {generating ? (
              <>
                <FaSpinner className="ap-spin" />
                Analyzing…
              </>
            ) : (
              <>
                <FaMagic />
                Generate AI Plan
              </>
            )}
          </button>
        </div>

        {/* ════════════ RIGHT PANEL ════════════ */}
        <div className="ap-right">

          {/* Header */}
          <div className="ap-right-header">
            <span className="ap-right-title">Architectural Preview</span>
            <span className={badgeClass}>{badgeText}</span>
          </div>

          {/* Spec chips (shown only when plan is ready) */}
          {plan && (
            <div className="ap-chips">
              <span className="ap-chip">🛏 {bedrooms} Bed</span>
              <span className="ap-chip">🚿 {bathrooms} Bath</span>
              <span className="ap-chip">🍳 {kitchenType}</span>
              <span className="ap-chip">📐 {parseInt(area).toLocaleString()} ft²</span>
              {selectedSpaces.slice(0, 3).map((s) => (
                <span key={s} className="ap-chip">{s}</span>
              ))}
              {selectedSpaces.length > 3 && (
                <span className="ap-chip">+{selectedSpaces.length - 3} more</span>
              )}
            </div>
          )}

          {/* Canvas */}
          <div className="ap-canvas">
            {generating ? (
              <div className="ap-loading">
                <div className="ap-pulse" />
                <p className="ap-loading-txt">Groq AI is analyzing your requirements…</p>
              </div>

            ) : plan ? (
              <ResultCard
                plan={plan}
                onSave={handleSave}
                onReset={handleReset}
              />

            ) : (
              <>
                <div className="ap-watermark">
                  <div className="ap-wm-big">AI</div>
                  <div className="ap-wm-small">Planner</div>
                </div>
                <div className="ap-fp-wrap">
                  <FloorPreview
                    bedrooms={bedrooms}
                    bathrooms={bathrooms}
                    kitchenType={kitchenType}
                  />
                </div>
                <p className="ap-hint">
                  Configure settings and click "Generate AI Plan" →
                </p>
              </>
            )}
          </div>
        </div>
        {/* ═══════════════════════════════════ */}

      </div>
    </div>
  );
}
