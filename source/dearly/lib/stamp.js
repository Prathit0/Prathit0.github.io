// A photo turned into an engraving: 44 lines of 64 steps, eight thicknesses. It is small enough to travel inside the link.
export const COLS = 64, LINES = 44;
export async function engrave(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; }), c = document.createElement('canvas'), W = COLS * 4, H = LINES * 4, r = 100 / 118;
    c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), w = Math.min(im.naturalWidth, im.naturalHeight * r), h = w / r;
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(im, (im.naturalWidth - w) / 2, Math.max(0, (im.naturalHeight - h) * 0.35), w, h, 0, 0, W, H);
    const p = x.getImageData(0, 0, W, H).data, v = new Float32Array(COLS * LINES);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 4; v[(j >> 2) * COLS + (i >> 2)] += (p[k] * 0.3 + p[k + 1] * 0.59 + p[k + 2] * 0.11) / 16; }
    const s = Float32Array.from(v).sort(), lo = s[Math.floor(s.length * 0.03)], hi = Math.max(lo + 12, s[Math.floor(s.length * 0.97)]);
    // A little local contrast, so a face keeps its eyes and mouth.
    const at = (j, i) => v[Math.min(LINES - 1, Math.max(0, j)) * COLS + Math.min(COLS - 1, Math.max(0, i))];
    let out = ''; for (let j = 0; j < LINES; j++) for (let i = 0; i < COLS; i++) { let near = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) near += at(j + a, i + b); const t = (at(j, i) + (at(j, i) - near / 25) * 0.9 - lo) / (hi - lo); out += Math.max(0, Math.min(7, Math.round((1 - Math.max(0, Math.min(1, t)) ** 0.85) * 7))); }
    return out;
  } finally { URL.revokeObjectURL(url); }
}
export function lines(b, W = 100, H = 118) {
  const dy = H / LINES, dx = W / (COLS - 1), f = (n) => n.toFixed(1); let d = '';
  for (let j = 0; j < LINES; j++) { const top = [], low = []; for (let i = 0; i < COLS; i++) { const y = (j + 0.5) * dy + Math.sin(i * 0.22 + j * 0.35) * 0.45, t = (+b[j * COLS + i] / 7) * dy * 0.5 + 0.12; top.push(`${f(i * dx)} ${f(y - t)}`); low.push(`${f(i * dx)} ${f(y + t)}`); } d += `M${top.join('L')}L${low.reverse().join('L')}z`; }
  return d;
}
const o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const petals = (x, y, r, n, w) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, c = Math.cos(a), s = Math.sin(a), q = (u, v) => `${(x + u * c - v * s).toFixed(1)} ${(y + u * s + v * c).toFixed(1)}`; return `M${q(0, 0)}Q${q(r * 0.55, -w)} ${q(r, 0)}Q${q(r * 0.55, w)} ${q(0, 0)}z`; }).join('');
// Six pictures for people who would rather not use a photo: [ground, [fill, path]…]
export const PICS = {
  kite: ['#fdf1c9', ['#cf2a27', 'M56 14L88 46 50 82 26 40z'], ['#f3b229', 'M56 14L50 82 26 40z'], ['#17457e', 'M55 14l1 0-5.500 68h-1zM26 39.500l62 6v1l-62-6z'], ['#cf2a27', 'M50 82l-7 9 10-1zM44 91q-14 10-26 5t-14 14l-1-1q0-14 15-16 12-1 25-3z']],
  diya: ['#2a1e5c', ['#f7a92b', 'M50 20c12 15 18 24 18 34a18 17 0 0 1-36 0c0-10 6-19 18-34z'], ['#fff1b8', 'M50 38c6 8 9 12 9 18a9 9 0 0 1-18 0c0-6 3-10 9-18z'], ['#c8452b', 'M12 70h76c-2 20-18 30-38 30S14 90 12 70z'], ['#f3b229', 'M12 70h76l-1 7H13zM30 84h5v5h-5zM48 88h5v5h-5zM66 84h5v5h-5z']],
  mango: ['#cfe9b8', ['#f0a31f', 'M60 24c22 4 32 24 26 46-6 24-30 34-50 24S14 62 24 48c8-11 20-9 26-14 4-3 5-8 10-10z'], ['#e06a22', 'M86 60c0 28-28 44-50 34 26 2 42-14 46-40 2-10 4-4 4 6z'], ['#1f6b34', 'M58 26q-2-12 4-18l4 2q-6 6-4 17zM64 16q16-14 30-4-14 12-30 4z']],
  moon: ['#17457e', ['#fdf1c9', 'M62 22a36 36 0 1 0 22 58 30 30 0 0 1-22-58z'], ['#f3b229', petals(78, 34, 9, 5, 3) + petals(24, 24, 6, 5, 2) + petals(88, 62, 5, 5, 2) + petals(18, 92, 7, 5, 2)]],
  auto: ['#f8c9a8', ['#f3b229', 'M22 42c4-14 12-18 26-18h22c8 0 11 6 12 18z'], ['#1f7a45', 'M16 42h68l4 24c1 8-2 14-8 14H20c-8 0-10-8-8-16z'], ['#fdf6e3', 'M30 46h18v16H26zM54 46h22l3 16H54z'], ['#1c1b1f', o(28, 84, 9) + o(72, 84, 9) + 'M8 96h84v2H8z'], ['#fdf6e3', o(28, 84, 3.5) + o(72, 84, 3.5)], ['#cf2a27', 'M82 66h7v5h-7z']],
  gulmohar: ['#bfe1f0', ['#cf2a27', petals(50, 52, 34, 5, 17)], ['#f3b229', petals(50, 52, 17, 5, 7) + o(50, 52, 6)], ['#1f6b34', 'M49 84q1 14-3 30h4q4-16 2-30zM50 100q16-10 26-4-10 12-26 4z']]
};
// The perforated edge.
export const EDGE = (() => { const w = 116, h = 134, r = 3.1, nx = 13, ny = 15, sx = w / nx, sy = h / ny; let d = `M0 0`; for (let i = 0; i < nx; i++) d += `h${(sx / 2 - r).toFixed(2)}a${r} ${r} 0 0 0 ${2 * r} 0h${(sx / 2 - r).toFixed(2)}`; for (let i = 0; i < ny; i++) d += `v${(sy / 2 - r).toFixed(2)}a${r} ${r} 0 0 0 0 ${2 * r}v${(sy / 2 - r).toFixed(2)}`; for (let i = 0; i < nx; i++) d += `h${(-sx / 2 + r).toFixed(2)}a${r} ${r} 0 0 0 ${-2 * r} 0h${(-sx / 2 + r).toFixed(2)}`; for (let i = 0; i < ny; i++) d += `v${(-sy / 2 + r).toFixed(2)}a${r} ${r} 0 0 0 0 ${-2 * r}v${(-sy / 2 + r).toFixed(2)}`; return d + 'z'; })();
