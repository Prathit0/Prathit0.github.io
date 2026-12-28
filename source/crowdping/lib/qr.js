// QR codes made on the phone: byte mode, error level M, versions 1 to 9, up to 180 bytes.
// Each version: [error codewords per block, then data codewords in every block].
const V = [, [10, 16], [16, 28], [26, 44], [18, 32, 32], [24, 43, 43], [16, 27, 27, 27, 27], [18, 31, 31, 31, 31], [22, 38, 38, 39, 39], [22, 36, 36, 36, 37, 37]];
const AT = [, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46]]; // centres of the small squares
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 285; }
const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);
const FLIP = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => ((r * c) % 2) + ((r * c) % 3), (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2];

export function qr(text) {
  const data = [...new TextEncoder().encode(text)], room = (v) => V[v].slice(1).reduce((a, b) => a + b, 0);
  let v = 1; while (v < 10 && data.length + 2 > (V[v] ? room(v) : 0)) v++;
  if (v > 9) return null;
  const [ecn, ...sizes] = V[v], total = room(v), n = 17 + 4 * v, b8 = (x) => x.toString(2).padStart(8, '0');
  let bits = '0100' + b8(data.length) + data.map(b8).join(''); bits += '0'.repeat(Math.min(4, total * 8 - bits.length)); bits += '0'.repeat((8 - (bits.length % 8)) % 8);
  const cw = bits.match(/.{8}/g).map((x) => parseInt(x, 2)); for (let i = 0; cw.length < total; i++) cw.push(i % 2 ? 17 : 236);
  let gen = [1]; for (let i = 0; i < ecn; i++) { const g = Array(gen.length + 1).fill(0); gen.forEach((c, j) => { g[j] ^= c; g[j + 1] ^= mul(c, EXP[i]); }); gen = g; }
  let at = 0; const blocks = sizes.map((s) => { const d = cw.slice(at, at += s), rem = d.concat(Array(ecn).fill(0)); d.forEach((_, i) => { const f = rem[i]; if (f) gen.forEach((c, j) => { rem[i + j] ^= mul(c, f); }); }); return [d, rem.slice(s)]; });
  const out = []; for (let i = 0; i < Math.max(...sizes); i++) blocks.forEach(([d]) => { if (i < d.length) out.push(d[i]); }); for (let i = 0; i < ecn; i++) blocks.forEach(([, e]) => out.push(e[i]));
  const stream = out.map(b8).join('') + '0'.repeat(7);
  const M = Array.from({ length: n }, () => Array(n).fill(null)), put = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) M[r][c] = x; };
  const finder = (r, c) => { for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const e = Math.max(Math.abs(i - 3), Math.abs(j - 3)); put(r + i, c + j, e !== 2 && e < 4 ? 1 : 0); } };
  finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
  for (const y of AT[v]) for (const x of AT[v]) if (!((y === 6 && x === 6) || (y === 6 && x === n - 7) || (y === n - 7 && x === 6))) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) put(y + i, x + j, Math.max(Math.abs(i), Math.abs(j)) !== 1 ? 1 : 0);
  for (let i = 8; i < n - 8; i++) { if (M[6][i] === null) M[6][i] = 1 - (i % 2); if (M[i][6] === null) M[i][6] = 1 - (i % 2); }
  if (v > 6) { let e = v << 12; for (let i = 17; i > 11; i--) if ((e >> i) & 1) e ^= 0x1f25 << (i - 12); const w = (v << 12) | e; for (let i = 0; i < 18; i++) { const b = (w >> i) & 1, r = Math.floor(i / 3), c = (i % 3) + n - 11; M[r][c] = b; M[c][r] = b; } }
  const fmt = (mask) => { let e = mask << 10; for (let i = 14; i > 9; i--) if ((e >> i) & 1) e ^= 1335 << (i - 10); return ((mask << 10) | e) ^ 21522; }; // level M is 00
  const setFmt = (A, f) => { for (let i = 0; i < 15; i++) { const b = (f >> i) & 1; if (i < 6) A[i][8] = b; else if (i < 8) A[i + 1][8] = b; else A[n - 15 + i][8] = b; if (i < 8) A[8][n - 1 - i] = b; else if (i < 9) A[8][7] = b; else A[8][14 - i] = b; } A[n - 8][8] = 1; };
  setFmt(M, 0); const free = M.map((r) => r.map((x) => x === null));
  let k = 0, up = true; for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (const cc of [c, c - 1]) if (free[r][cc]) M[r][cc] = +stream[k++] || 0; } up = !up; }
  let best = null, low = 1e9;
  FLIP.forEach((f, m) => { const A = M.map((row, r) => row.map((x, c) => (free[r][c] && !f(r, c) ? 1 - x : x))); setFmt(A, fmt(m)); let s = 0;
    for (const L of [A, A[0].map((_, c) => A.map((r) => r[c]))]) for (const row of L) { let run = 1; for (let i = 1; i <= n; i++) { if (i < n && row[i] === row[i - 1]) run++; else { if (run > 4) s += run - 2; run = 1; } } s += (row.join('').match(/(?=10111010000|00001011101)/g) || []).length * 40; }
    for (let r = 1; r < n; r++) for (let c = 1; c < n; c++) if (A[r][c] === A[r - 1][c] && A[r][c] === A[r][c - 1] && A[r][c] === A[r - 1][c - 1]) s += 3;
    if (s < low) { low = s; best = A; } });
  return best;
}
