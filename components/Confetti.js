import { useEffect, useState } from 'react';

const COLORS = ['#F59E0B', '#8B5CF6', '#EF4444', '#22C55E', '#3B82F6', '#EC4899', '#E7F53E'];

// Pure-CSS falling confetti. Pieces are generated client-side only (after
// mount), so SSR markup stays deterministic.
export default function Confetti({ count }) {
  const [pieces, setPieces] = useState([]);

  useEffect(function () {
    const n = count || 90;
    const out = [];
    for (let i = 0; i < n; i++) {
      out.push({
        left: Math.random() * 100,
        size: 6 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        delay: Math.random() * 0.8,
        dur: 2.2 + Math.random() * 1.8,
        round: Math.random() > 0.5,
      });
    }
    setPieces(out);
  }, [count]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {pieces.map(function (p, i) {
        return (
          <span
            key={i}
            className="absolute block"
            style={{
              left: p.left + '%',
              top: '-12px',
              width: p.size + 'px',
              height: p.size * (p.round ? 1 : 0.5) + 'px',
              background: p.color,
              borderRadius: p.round ? '50%' : '2px',
              animation: 'maya-confetti ' + p.dur + 's linear ' + p.delay + 's forwards',
              opacity: 0,
            }}
          />
        );
      })}
    </div>
  );
}
