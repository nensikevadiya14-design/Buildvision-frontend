import React from "react";

/**
 * Live floor plan SVG preview — updates reactively as user changes settings
 */
export default function FloorPreview({ bedrooms, bathrooms, kitchenType }) {
  const beds = Math.min(bedrooms, 3);
  const bedW = beds > 0 ? Math.floor(210 / beds) : 70;

  return (
    <svg
      width="340"
      height="280"
      viewBox="0 0 340 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: "drop-shadow(0 8px 28px rgba(0,0,0,.1))" }}
    >
      {/* ── Outer shell ── */}
      <rect x="10" y="10" width="320" height="260" rx="4"
        stroke="#d8d4ce" strokeWidth="2" fill="#fff" />

      {/* ── Living Room ── */}
      <rect x="10" y="10" width="180" height="130"
        stroke="#ebe7e2" strokeWidth="1" fill="#faf8f5" />
      <text x="100" y="72" textAnchor="middle" fontSize="10"
        fill="#c9bfb0" fontFamily="Cormorant Garamond, serif" fontStyle="italic">
        Living Room
      </text>
      {/* sofa hint */}
      <rect x="40" y="88" width="60" height="18" rx="4" fill="#ede9e3" />
      <rect x="110" y="88" width="18" height="30" rx="3" fill="#ede9e3" />

      {/* ── Kitchen ── */}
      <rect x="190" y="10" width="140" height="130"
        stroke="#ebe7e2" strokeWidth="1" fill="#f5f8f5" />
      <text x="260" y="65" textAnchor="middle" fontSize="10"
        fill="#b0c0b0" fontFamily="Cormorant Garamond, serif" fontStyle="italic">
        {kitchenType}
      </text>
      <text x="260" y="79" textAnchor="middle" fontSize="9"
        fill="#c9bfb0" fontFamily="Outfit, sans-serif">
        Kitchen
      </text>
      {/* counter hint */}
      <rect x="198" y="18" width="124" height="14" rx="2" fill="#e8ece8" />

      {/* ── Bedrooms ── */}
      {Array.from({ length: beds }).map((_, i) => (
        <g key={i}>
          <rect x={10 + i * bedW} y="140" width={bedW - 2} height="90"
            stroke="#ebe7e2" strokeWidth="1" fill="#faf8f5" />
          <text
            x={10 + i * bedW + (bedW - 2) / 2}
            y="183"
            textAnchor="middle"
            fontSize="9"
            fill="#c9bfb0"
            fontFamily="Cormorant Garamond, serif"
            fontStyle="italic"
          >
            Bed {i + 1}
          </text>
          {/* bed icon */}
          <rect x={18 + i * bedW} y="195" width={bedW - 20} height="26"
            rx="3" fill="#ede9e3" />
          <rect x={18 + i * bedW} y="195" width={(bedW - 20) * 0.35} height="11"
            rx="2" fill="#e4ddd4" />
        </g>
      ))}

      {/* ── Bathrooms ── */}
      {Array.from({ length: Math.min(bathrooms, 2) }).map((_, i) => (
        <g key={i}>
          <rect
            x={10 + beds * bedW + i * 56}
            y="140"
            width="54"
            height="90"
            stroke="#ebe7e2"
            strokeWidth="1"
            fill="#f0f4f8"
          />
          <text
            x={37 + beds * bedW + i * 56}
            y="183"
            textAnchor="middle"
            fontSize="8"
            fill="#b0bac4"
            fontFamily="Outfit, sans-serif"
          >
            Bath {i + 1}
          </text>
          {/* tub hint */}
          <rect x={16 + beds * bedW + i * 56} y="196"
            width="30" height="22" rx="10" fill="#dce6ee" />
        </g>
      ))}

      {/* ── Scale bar ── */}
      <line x1="30" y1="258" x2="310" y2="258" stroke="#e8e4de" strokeWidth="1" />
      <line x1="30" y1="253" x2="30" y2="258" stroke="#e8e4de" strokeWidth="1" />
      <line x1="310" y1="253" x2="310" y2="258" stroke="#e8e4de" strokeWidth="1" />
      <text x="170" y="272" textAnchor="middle" fontSize="8.5"
        fill="#d4cec6" fontFamily="Outfit, sans-serif" letterSpacing="1">
        FLOOR PLAN PREVIEW
      </text>
    </svg>
  );
}
