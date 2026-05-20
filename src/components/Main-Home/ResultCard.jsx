import React from "react";

/** Convert basic markdown to HTML */
function mdToHtml(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h2>$1</h2>")
    .replace(/^[-*] (.+)$/gm, "<li>$1</li>")
    .replace(/(<li>.*?<\/li>\n?)+/gs, (m) => `<ul>${m}</ul>`)
    .split("\n")
    .map((l) => (l.startsWith("<") || l.trim() === "" ? l : `<p>${l}</p>`))
    .join("\n");
}

export default function ResultCard({ plan, onSave, onReset }) {
  return (
    <div className="ap-result">
      <div className="ap-result-header">
        <div className="ap-result-icon">🏛</div>
        <p className="ap-result-title">AI Architectural Insights</p>
      </div>

      <div
        className="ap-result-body"
        dangerouslySetInnerHTML={{ __html: mdToHtml(plan) }}
      />

      <div className="ap-result-actions">
        <button className="ap-save-btn" onClick={onSave}>
          ↓ Download Recommendation
        </button>
        <button className="ap-new-btn" onClick={onReset}>
          ← Start New Plan
        </button>
      </div>
    </div>
  );
}
