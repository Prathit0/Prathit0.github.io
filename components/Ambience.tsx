import { useMemo } from 'react';
import { ThemeName } from '../lib/types';

function seeded(count: number) {
  let seed = 20260809;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({
      left: rnd() * 100,
      top: rnd() * 100,
      size: 1 + rnd() * 1.6,
      delay: rnd() * 4,
      duration: 3 + rnd() * 4,
      opacity: 0.25 + rnd() * 0.5
    });
  }
  return out;
}

export default function Ambience({ theme, pointer }: { theme: ThemeName; pointer: { x: number; y: number } }) {
  const stars = useMemo(() => seeded(54), []);

  if (theme === 'midnight') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          transform: 'translate(' + pointer.x + 'px,' + pointer.y + 'px)',
          transition: 'transform 700ms cubic-bezier(.2,.8,.3,1)'
        }}
      >
        {stars.map((s, i) => (
          <i
            key={i}
            className="absolute rounded-full bg-[#E8ECF5]"
            style={{
              left: s.left + '%',
              top: s.top + '%',
              width: s.size + 'px',
              height: s.size + 'px',
              opacity: s.opacity,
              animation: 'dearly-twinkle ' + s.duration + 's ' + s.delay + 's ease-in-out infinite'
            }}
          />
        ))}
      </div>
    );
  }

  if (theme === 'romantic') {
    const hearts = [
      { left: 18, delay: 0, duration: 15 },
      { left: 52, delay: 5.5, duration: 17 },
      { left: 80, delay: 10.5, duration: 14 }
    ];
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
        {hearts.map((h, i) => (
          <i
            key={i}
            className="absolute bg-[#A8324A]"
            style={{
              left: h.left + '%',
              bottom: '-40px',
              width: '13px',
              height: '13px',
              opacity: 0,
              clipPath:
                'path("M6.5 12.5C3 9.6 0 7.4 0 4.6 0 2.6 1.5 1 3.5 1c1.2 0 2.4.6 3 1.6C7.1 1.6 8.3 1 9.5 1 11.5 1 13 2.6 13 4.6c0 2.8-3 5-6.5 7.9Z")',
              animation: 'dearly-drift ' + h.duration + 's ' + h.delay + 's linear infinite'
            }}
          />
        ))}
      </div>
    );
  }

  if (theme === 'polaroid') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            'radial-gradient(120% 90% at 50% 8%, rgba(255,255,255,.30), transparent 62%), repeating-linear-gradient(94deg, rgba(0,0,0,.026) 0 1px, transparent 1px 7px)'
        }}
      />
    );
  }

  return null;
}
