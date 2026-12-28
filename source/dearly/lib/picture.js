import { INKS, say } from './letter';
// Draws one letter as a tall picture, for keeping.
const LOOK = { inland: ['#bfe1f0', '#8fbdd4'], card: ['#f3dfae', '#d8bd7c'], air: ['#ffffff', '#d9dde6'] };
export async function picture(l, p) {
  await Promise.all([document.fonts.load('44px Kalam', p.b + p.s + 'a'), document.fonts.load('30px "Tiro Devanagari Hindi"', 'a')]).catch(() => {});
  const W = 1080, M = 96, S = 66, c = document.createElement('canvas'), x = c.getContext('2d'), F = '44px Kalam, cursive', [bg, rule] = LOOK[l.k], out = [];
  x.font = F; const wrap = (t) => { for (const para of t.split('\n')) { let cur = ''; for (const w of para.split(/\s+/)) { const n = cur ? `${cur} ${w}` : w; if (x.measureText(n).width > W - 2 * M && cur) { out.push(cur); cur = w; } else cur = n; } out.push(cur); } };
  if (l.to) { out.push(`Dear ${l.to},`, ''); } wrap(p.b.trim()); if (p.s) { out.push(''); wrap(p.s); } if (l.from) out.push('', l.from);
  const top = 210, H = top + out.length * S + 130; c.width = W; c.height = H; x.fillStyle = bg; x.fillRect(0, 0, W, H);
  if (l.k === 'air') for (let i = -1; i < H / 60 + 1; i++) { x.fillStyle = i % 2 ? '#cf2a27' : '#17457e'; for (const a of [0, W - 26]) { x.beginPath(); x.moveTo(a, i * 60); x.lineTo(a + 26, i * 60 - 26); x.lineTo(a + 26, i * 60 + 10); x.lineTo(a, i * 60 + 36); x.fill(); } }
  x.fillStyle = '#17457e'; x.font = '30px "Tiro Devanagari Hindi", serif'; if (l.m) { x.textAlign = 'right'; x.fillText(say(l.m), W - M, 118); x.textAlign = 'left'; } if (p.t) x.fillText(`Open when ${p.t}`, M, 118);
  x.strokeStyle = rule; x.lineWidth = 2; for (let i = 0; i <= out.length; i++) { x.beginPath(); x.moveTo(M, top + i * S + 14); x.lineTo(W - M, top + i * S + 14); x.stroke(); }
  x.fillStyle = INKS[l.i][0]; x.font = F; out.forEach((t, i) => x.fillText(t, M, top + i * S)); return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
export function save(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); }
