// QR codes made on the phone. Byte mode, any size up to version 40. Level M while the code stays small, level L when there is a lot to hold.
const PER = { L: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30], M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28] };
const NUM = { L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25], M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49] };
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 285; }
const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);
const FLIP = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => ((r * c) % 2) + ((r * c) % 3), (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2];
const raw = (v) => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return Math.floor(n / 8); };
const room = (v, l) => raw(v) - PER[l][v - 1] * NUM[l][v - 1];
const marks = (v) => { if (v === 1) return []; const n = Math.floor(v / 7) + 2, step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, out = [6]; for (let p = v * 4 + 10; out.length < n; p -= step) out.splice(1, 0, p); return out; };

export function qr(text, most = 40) {
  const data = [...new TextEncoder().encode(text)], need = (v) => data.length + (v < 10 ? 2 : 3), fit = (l) => { for (let v = 1; v <= most; v++) if (need(v) <= room(v, l)) return v; return 0; };
  let level = 'M', v = fit('M'); if (!v || v > 9) { const l = fit('L'); if (l) { v = l; level = 'L'; } } if (!v) return null;
  const ecn = PER[level][v - 1], blocks = NUM[level][v - 1], total = room(v, level), all = raw(v), n = 17 + 4 * v, b8 = (x) => x.toString(2).padStart(8, '0');
  let bits = '0100' + data.length.toString(2).padStart(v < 10 ? 8 : 16, '0') + data.map(b8).join(''); bits += '0'.repeat(Math.min(4, total * 8 - bits.length)); bits += '0'.repeat((8 - (bits.length % 8)) % 8);
  const cw = bits.match(/.{8}/g).map((x) => parseInt(x, 2)); for (let i = 0; cw.length < total; i++) cw.push(i % 2 ? 17 : 236);
  let gen = [1]; for (let i = 0; i < ecn; i++) { const g = Array(gen.length + 1).fill(0); gen.forEach((c, j) => { g[j] ^= c; g[j + 1] ^= mul(c, EXP[i]); }); gen = g; }
  const short = Math.floor(all / blocks) - ecn, long = all % blocks; let at = 0;
  const B = Array.from({ length: blocks }, (_, k) => { const s = short + (k < blocks - long ? 0 : 1), d = cw.slice(at, at += s), rem = d.concat(Array(ecn).fill(0)); d.forEach((_, i) => { const f = rem[i]; if (f) gen.forEach((c, j) => { rem[i + j] ^= mul(c, f); }); }); return [d, rem.slice(s)]; });
  const out = []; for (let i = 0; i <= short; i++) B.forEach(([d]) => { if (i < d.length) out.push(d[i]); }); for (let i = 0; i < ecn; i++) B.forEach(([, e]) => out.push(e[i]));
  const stream = out.map(b8).join('') + '0'.repeat(7), M = Array.from({ length: n }, () => Array(n).fill(null)), put = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) M[r][c] = x; };
  const finder = (r, c) => { for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const e = Math.max(Math.abs(i - 3), Math.abs(j - 3)); put(r + i, c + j, e !== 2 && e < 4 ? 1 : 0); } }; finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
  const A = marks(v), z = A[A.length - 1]; for (const y of A) for (const x of A) if (!((y === 6 && x === 6) || (y === 6 && x === z) || (y === z && x === 6))) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) put(y + i, x + j, Math.max(Math.abs(i), Math.abs(j)) !== 1 ? 1 : 0);
  for (let i = 8; i < n - 8; i++) { if (M[6][i] === null) M[6][i] = 1 - (i % 2); if (M[i][6] === null) M[i][6] = 1 - (i % 2); }
  if (v > 6) { let e = v << 12; for (let i = 17; i > 11; i--) if ((e >> i) & 1) e ^= 0x1f25 << (i - 12); const w = (v << 12) | e; for (let i = 0; i < 18; i++) { const b = (w >> i) & 1, r = Math.floor(i / 3), c = (i % 3) + n - 11; M[r][c] = b; M[c][r] = b; } }
  const fmt = (mask) => { const x = ((level === 'L' ? 1 : 0) << 3) | mask; let e = x << 10; for (let i = 14; i > 9; i--) if ((e >> i) & 1) e ^= 1335 << (i - 10); return ((x << 10) | e) ^ 21522; };
  const setFmt = (Q, f) => { for (let i = 0; i < 15; i++) { const b = (f >> i) & 1; if (i < 6) Q[i][8] = b; else if (i < 8) Q[i + 1][8] = b; else Q[n - 15 + i][8] = b; if (i < 8) Q[8][n - 1 - i] = b; else if (i < 9) Q[8][7] = b; else Q[8][14 - i] = b; } Q[n - 8][8] = 1; };
  setFmt(M, 0); const free = M.map((r) => r.map((x) => x === null));
  let k = 0, up = true; for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (const cc of [c, c - 1]) if (free[r][cc]) M[r][cc] = +stream[k++] || 0; } up = !up; }
  let best = null, low = Infinity;
  for (let m = 0; m < 8; m++) {
    const Q = M.map((r, i) => r.map((x, j) => (free[i][j] && !FLIP[m](i, j) ? x ^ 1 : x))); setFmt(Q, fmt(m)); let p = 0;
    for (const g of [Q, Q[0].map((_, j) => Q.map((r) => r[j]))]) for (const row of g) { let run = 1; for (let j = 1; j <= n; j++) { if (j < n && row[j] === row[j - 1]) run++; else { if (run > 4) p += run - 2; run = 1; } } const s = row.join(''); for (let j = s.indexOf('1011101'); j >= 0; j = s.indexOf('1011101', j + 1)) if (s.slice(Math.max(0, j - 4), j) === '0000' || s.slice(j + 7, j + 11) === '0000') p += 40; }
    for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) if (Q[i][j] === Q[i - 1][j] && Q[i][j] === Q[i][j - 1] && Q[i][j] === Q[i - 1][j - 1]) p += 3;
    p += Math.floor(Math.abs((Q.flat().reduce((a, b) => a + b, 0) / (n * n)) * 20 - 10)) * 10; if (p < low) { low = p; best = Q; }
  }
  return best;
}
// One path for the whole code, with the white border that scanners need.
export const qrPath = (m) => m.map((r, i) => r.map((x, j) => (x ? `M${j + 4} ${i + 4}h1v1h-1z` : '')).join('')).join('');
