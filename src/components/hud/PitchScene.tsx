/** Decorative floodlit pitch in perspective, pure SVG + CSS (no image weight). */
export function PitchScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 360" className={className} aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="ps-flood" cx="50%" cy="0%" r="80%">
          <stop offset="0" stopColor="#3ad4ff" stopOpacity=".22" />
          <stop offset=".6" stopColor="#3ad4ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ps-grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#063d2a" />
          <stop offset="1" stopColor="#021a12" />
        </linearGradient>
        <linearGradient id="ps-line" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#00e58f" stopOpacity=".25" />
          <stop offset="1" stopColor="#00e58f" stopOpacity=".9" />
        </linearGradient>
        <filter id="ps-glow"><feGaussianBlur stdDeviation="2.2" /></filter>
      </defs>
      <rect width="600" height="360" fill="#07090d" />
      <rect width="600" height="360" fill="url(#ps-flood)" />
      {/* pitch trapezoid */}
      <path d="M170 120 H430 L590 360 H10 Z" fill="url(#ps-grass)" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${170 + i * 43.3} 120 H${170 + (i + 0.5) * 43.3} L${10 + (i + 0.5) * 96.7} 360 H${10 + i * 96.7} Z`} fill="#fff" opacity=".025" />
      ))}
      <g fill="none" stroke="url(#ps-line)" strokeWidth="1.6">
        <path d="M170 120 H430 L590 360 H10 Z" />
        <path d="M95 232 H505" />
        <ellipse cx="300" cy="232" rx="78" ry="26" />
        <path d="M245 120 V138 H355 V120" />
        <path d="M200 360 L215 300 H385 L400 360" />
      </g>
      <g filter="url(#ps-glow)" opacity=".7" fill="none" stroke="#00e58f" strokeWidth="1.2">
        <path d="M95 232 H505" />
        <ellipse cx="300" cy="232" rx="78" ry="26" />
      </g>
      {/* floodlight towers */}
      {[60, 540].map((x) => (
        <g key={x}>
          <path d={`M${x} 120 L${x - 6} 10 H${x + 6} Z`} fill="#0e131b" />
          <rect x={x - 18} y="4" width="36" height="12" rx="2" fill="#f4f6fa" opacity=".9" />
          <rect x={x - 18} y="4" width="36" height="12" rx="2" fill="#3ad4ff" filter="url(#ps-glow)" opacity=".8" />
        </g>
      ))}
      {/* ball with trajectory arc */}
      <path d="M180 300 Q300 150 410 205" fill="none" stroke="#ff2d55" strokeWidth="1.5" strokeDasharray="4 6" opacity=".8" />
      <circle cx="410" cy="205" r="6" fill="#f4f6fa" />
      <circle cx="410" cy="205" r="12" fill="#ff2d55" opacity=".25" filter="url(#ps-glow)" />
    </svg>
  );
}
