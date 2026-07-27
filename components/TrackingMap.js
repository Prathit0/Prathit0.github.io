import { useEffect, useRef, useState } from 'react';

// The signature element: a stylized SVG city map with an animated rider.
// The rider's position is derived from order progress (0..1), which itself is
// derived from timestamps — so it's always correct after refresh or app close.
// He advances convincingly… and caps at 95% until "Delivered*". He is not coming.

export default function TrackingMap({ progress, delivered }) {
  const pathRef = useRef(null);
  const [pos, setPos] = useState(null);

  useEffect(function () {
    const p = pathRef.current;
    if (!p) return;
    const len = p.getTotalLength();
    const capped = delivered ? 1 : Math.min(progress, 0.95);
    const pt = p.getPointAtLength(len * capped);
    setPos({ x: pt.x, y: pt.y });
  }, [progress, delivered]);

  return (
    <svg viewBox="0 0 360 250" className="w-full rounded-2xl" role="img" aria-label="Live tracking map">
      {/* ground */}
      <rect x="0" y="0" width="360" height="250" fill="#EEF2ED" />

      {/* streets */}
      <g stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round">
        <line x1="0" y1="60" x2="360" y2="60" />
        <line x1="0" y1="130" x2="360" y2="130" />
        <line x1="0" y1="200" x2="360" y2="200" />
        <line x1="70" y1="0" x2="70" y2="250" />
        <line x1="180" y1="0" x2="180" y2="250" />
        <line x1="290" y1="0" x2="290" y2="250" />
      </g>

      {/* park + lake */}
      <rect x="195" y="145" width="80" height="42" rx="8" fill="#CBE5C6" />
      <text x="235" y="172" textAnchor="middle" fontSize="14">🌳</text>
      <ellipse cx="120" cy="35" rx="34" ry="16" fill="#C7DFF2" />

      {/* buildings */}
      <g fill="#DDD9EE">
        <rect x="12" y="80" width="42" height="34" rx="4" />
        <rect x="90" y="150" width="70" height="36" rx="4" />
        <rect x="205" y="76" width="60" height="38" rx="4" />
        <rect x="304" y="150" width="42" height="36" rx="4" />
        <rect x="304" y="76" width="42" height="38" rx="4" />
      </g>
      <text x="125" y="173" textAnchor="middle" fontSize="11" fill="#6B7280">Kalpana Ngr</text>

      {/* route */}
      <path
        ref={pathRef}
        d="M34,222 C60,180 100,215 130,175 S170,95 210,120 S280,90 322,52"
        fill="none"
        stroke="#8B5CF6"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="9 7"
        className="maya-route"
      />

      {/* store (start) and home (destination) */}
      <text x="34" y="232" textAnchor="middle" fontSize="20">🏪</text>
      <circle cx="322" cy="44" r="13" fill="#8B5CF6" opacity="0.18">
        <animate attributeName="r" values="10;16;10" dur="1.6s" repeatCount="indefinite" />
      </circle>
      <text x="322" y="50" textAnchor="middle" fontSize="20">{delivered ? '🎉' : '🏠'}</text>

      {/* rider */}
      {pos && (
        <g transform={'translate(' + pos.x + ',' + pos.y + ')'} style={{ transition: 'transform 1s linear' }}>
          <ellipse cx="0" cy="8" rx="9" ry="3" fill="#000" opacity="0.12" />
          <text x="0" y="6" textAnchor="middle" fontSize="20">🛵</text>
        </g>
      )}
    </svg>
  );
}
