import { useEffect, useMemo, useRef, useState } from 'react';
import { project, lngToTileX, latToTileY, offsetMeters } from '../lib/geo';

// The signature element: a REAL street map of the delivery address, with the
// rider moving along a route toward it.
//
// Tiles are OpenStreetMap raster tiles — real roads, real metro-city streets,
// no API key and no account needed. The rider's position comes from order
// progress (which is derived from timestamps), so it is always correct after a
// refresh. He advances convincingly and stalls at 95% until "Delivered".
// He is not coming.

const TILE = 256;
const Z = 15; // street level: individual roads are labelled

export default function TrackingMap({ lat, lng, progress, delivered, height }) {
  const pathRef = useRef(null);
  const [pos, setPos] = useState(null);
  const [w, setW] = useState(360);
  const boxRef = useRef(null);
  const H = height || 260;

  useEffect(function () {
    function measure() {
      if (boxRef.current) setW(boxRef.current.clientWidth || 360);
    }
    measure();
    window.addEventListener('resize', measure);
    return function () { window.removeEventListener('resize', measure); };
  }, []);

  // Place the pickup store at a fixed spot inside the viewport (lower-left) by
  // converting that pixel offset back into metres, so the store, the route and
  // the rider are always visible whatever the map size.
  const store = useMemo(function () {
    const metresPerPx = (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, Z);
    const dxPx = 0.19 * w - w / 2;
    const dyPx = 0.8 * H - H / 2;
    return offsetMeters(lat, lng, -dyPx * metresPerPx, dxPx * metresPerPx);
  }, [lat, lng, w, H]);

  const dest = project(lat, lng, lat, lng, Z, w, H, TILE);
  const src = project(store.lat, store.lng, lat, lng, Z, w, H, TILE);

  // A curved route between store and home so it reads like real navigation.
  const midX = (src.x + dest.x) / 2 + (dest.y - src.y) * 0.28;
  const midY = (src.y + dest.y) / 2 - (dest.x - src.x) * 0.28;
  const d = 'M' + src.x + ',' + src.y + ' Q' + midX + ',' + midY + ' ' + dest.x + ',' + dest.y;

  useEffect(function () {
    const p = pathRef.current;
    if (!p) return;
    const len = p.getTotalLength();
    if (!len) return;
    const capped = delivered ? 1 : Math.min(progress, 0.95);
    const pt = p.getPointAtLength(len * capped);
    setPos({ x: pt.x, y: pt.y });
  }, [progress, delivered, d, w, H]);

  // Enough tiles to cover the viewport, centred on the delivery address.
  const tiles = useMemo(function () {
    const cxT = lngToTileX(lng, Z);
    const cyT = latToTileY(lat, Z);
    const originX = w / 2 - (cxT - Math.floor(cxT)) * TILE;
    const originY = H / 2 - (cyT - Math.floor(cyT)) * TILE;
    const cols = Math.ceil(w / TILE) + 2;
    const rows = Math.ceil(H / TILE) + 2;
    const out = [];
    for (let i = -1; i < cols; i++) {
      for (let j = -1; j < rows; j++) {
        const x = Math.floor(cxT) + i;
        const y = Math.floor(cyT) + j;
        const max = Math.pow(2, Z);
        if (y < 0 || y >= max) continue;
        out.push({
          key: i + '_' + j,
          url: 'https://tile.openstreetmap.org/' + Z + '/' + ((x % max) + max) % max + '/' + y + '.png',
          left: originX + i * TILE,
          top: originY + j * TILE,
        });
      }
    }
    return out;
  }, [lat, lng, w, H]);

  return (
    <div
      ref={boxRef}
      className="relative overflow-hidden rounded-2xl bg-[#e8e3dc]"
      style={{ height: H }}
      role="img"
      aria-label="Live delivery tracking map"
    >
      {tiles.map(function (t) {
        return (
          <img
            key={t.key}
            src={t.url}
            alt=""
            width={TILE}
            height={TILE}
            loading="lazy"
            className="absolute select-none"
            style={{ left: t.left, top: t.top }}
          />
        );
      })}

      <svg className="absolute inset-0" width={w} height={H}>
        {/* route casing + line */}
        <path d={d} fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" opacity="0.9" />
        <path
          ref={pathRef}
          d={d}
          fill="none"
          stroke="#7C3AED"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="9 7"
          className="maya-route"
        />

        {/* pickup store */}
        <circle cx={src.x} cy={src.y} r="11" fill="#fff" stroke="#7C3AED" strokeWidth="2" />
        <text x={src.x} y={src.y + 5} textAnchor="middle" fontSize="13">🏪</text>

        {/* destination */}
        <circle cx={dest.x} cy={dest.y} r="14" fill="#7C3AED" opacity="0.2">
          <animate attributeName="r" values="11;19;11" dur="1.8s" repeatCount="indefinite" />
        </circle>
        <circle cx={dest.x} cy={dest.y} r="12" fill="#fff" stroke="#7C3AED" strokeWidth="2" />
        <text x={dest.x} y={dest.y + 5} textAnchor="middle" fontSize="14">
          {delivered ? '🎉' : '🏠'}
        </text>

        {/* rider */}
        {pos && (
          <g style={{ transition: 'transform 1s linear' }} transform={'translate(' + pos.x + ',' + pos.y + ')'}>
            <ellipse cx="0" cy="9" rx="10" ry="3" fill="#000" opacity="0.18" />
            <circle cx="0" cy="-2" r="13" fill="#fff" opacity="0.92" />
            <text x="0" y="4" textAnchor="middle" fontSize="17">🛵</text>
          </g>
        )}
      </svg>

      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-0 right-0 bg-white/80 px-1.5 py-0.5 text-[9px] text-gray-600"
      >
        © OpenStreetMap contributors
      </a>
    </div>
  );
}
