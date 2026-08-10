import { Draft, wrapText } from './card';
import { VIBES } from './stocks';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = src;
  });
}

/**
 * The card as one square-ish picture, for the places that will not carry a
 * file. Measures the whole stack first, then sizes the canvas to fit and
 * flows every block in order — nothing is pinned to the bottom, so a short
 * card is a short image rather than a sheet with a hole in it.
 */
export async function buildImage(d: Draft): Promise<HTMLCanvasElement> {
  const v = VIBES[d.theme] || VIBES.sunset;
  const photo = d.photo && d.photo.indexOf('data:image/') === 0 ? d.photo : '';
  const W = 1080;
  const DISP = '"Bricolage Grotesque", system-ui, sans-serif';
  const BODY = '"Plus Jakarta Sans", system-ui, sans-serif';

  if (typeof document !== 'undefined' && document.fonts) {
    try { await document.fonts.ready; } catch { /* already resolved */ }
  }

  const img = photo ? await loadImage(photo) : null;

  const CM = 74, P = 62, R = 62;
  const IW = W - CM * 2 - P * 2;
  const m = document.createElement('canvas').getContext('2d')!;

  const hasPill = !!(d.recipient || '').trim();
  m.font = '700 30px ' + BODY;
  const pillTxt = 'for ' + (d.recipient || '');
  const pillW = hasPill ? m.measureText(pillTxt).width + 52 : 0;
  const signoff = [(d.sender || '').trim() ? '\u2014 ' + d.sender : '', (d.date || '').trim()].filter(Boolean);

  let ts = 78;
  m.font = '800 ' + ts + 'px ' + DISP;
  let tl = wrapText(m, d.title, IW);
  while (tl.length > 3 && ts > 46) { ts -= 6; m.font = '800 ' + ts + 'px ' + DISP; tl = wrapText(m, d.title, IW); }

  m.font = '600 30px ' + BODY;
  const sl = wrapText(m, d.subtitle, IW);

  const ps = img ? Math.min(IW, 420) : 0;

  m.font = '500 33px ' + BODY;
  let ml = wrapText(m, d.message, IW);
  const cap = img ? 5 : 12;
  if (ml.length > cap) {
    ml = ml.slice(0, cap);
    ml[ml.length - 1] = ml[ml.length - 1].replace(/[,.;:\s]+$/, '') + '…';
  }

  const hasHidden = !!(d.hidden || '').trim();
  m.font = '800 38px ' + DISP;
  const hl = hasHidden ? wrapText(m, d.hidden, IW - 70) : [];
  const bh = hasHidden ? Math.max(150, hl.length * 44 + 76) : 0;

  let contentH = hasPill ? 60 + 28 : 0;
  contentH += tl.length * (ts * 0.98) + 18;
  contentH += sl.length ? sl.length * 42 + 34 : 12;
  if (signoff.length) contentH += 34 + signoff.length * 34;
  if (img) contentH += ps + 26 + 42 + 46;
  if (ml.length) contentH += ml.length * 48 + 30;
  if (bh) contentH += bh;

  const H = Math.max(1080, Math.round(contentH + P * 2 + CM * 2));
  const CX = CM, CY = CM, CW = W - CM * 2, CH = H - CM * 2;
  const off = Math.max(0, Math.round((CH - P * 2 - contentH) / 2));

  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d')!;

  x.fillStyle = v.bg;
  x.fillRect(0, 0, W, H);
  const blob = (cx: number, cy: number, r: number, col: string) => {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col + '00');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  };
  blob(120, 90, 620, v.b1);
  blob(1020, H * 0.32, 560, v.b2);
  blob(240, H - 60, 560, v.b3);

  x.save();
  x.shadowColor = v.shade;
  x.shadowBlur = 60;
  x.shadowOffsetY = 26;
  x.fillStyle = v.surface;
  x.beginPath();
  x.roundRect(CX, CY, CW, CH, R);
  x.fill();
  x.restore();

  x.save();
  x.beginPath();
  x.roundRect(CX, CY, CW, CH, R);
  x.clip();

  const LX = CX + P;
  let y = CY + P + off;

  if (hasPill) {
    x.font = '700 30px ' + BODY;
    x.fillStyle = v.accent;
    x.beginPath();
    x.roundRect(LX, y, pillW, 60, 30);
    x.fill();
    x.fillStyle = v.onAccent;
    x.textBaseline = 'middle';
    x.fillText(pillTxt, LX + 26, y + 31);
    x.textBaseline = 'top';
    y += 88;
  }

  x.fillStyle = v.ink;
  x.font = '800 ' + ts + 'px ' + DISP;
  for (const l of tl) { x.fillText(l, LX, y); y += ts * 0.98; }
  y += 18;

  x.fillStyle = v.soft;
  x.font = '600 30px ' + BODY;
  for (const l of sl) { x.fillText(l, LX, y); y += 42; }
  y += sl.length ? 34 : 12;

  if (img) {
    const s = Math.min(img.width, img.height);
    x.save();
    x.beginPath();
    x.roundRect(LX, y, ps, ps, 34);
    x.clip();
    x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, LX, y, ps, ps);
    x.restore();
    y += ps + 26;
    x.fillStyle = v.ink;
    x.font = '700 32px ' + DISP;
    x.fillText(d.caption || '', LX, y);
    y += 42;
    x.fillStyle = v.soft;
    x.font = '600 25px ' + BODY;
    x.fillText(d.meta || '', LX, y);
    y += 46;
  }

  if (ml.length) {
    x.fillStyle = v.ink;
    x.font = '500 33px ' + BODY;
    for (const l of ml) { x.fillText(l, LX, y); y += 48; }
    y += 30;
  }

  if (bh) {
    const g = x.createLinearGradient(LX, y, LX + IW, y + bh);
    g.addColorStop(0, v.scratch1);
    g.addColorStop(1, v.scratch2);
    x.fillStyle = g;
    x.beginPath();
    x.roundRect(LX, y, IW, bh, 34);
    x.fill();
    x.fillStyle = '#ffffff';
    x.font = '800 38px ' + DISP;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let hy = y + bh / 2 - (hl.length - 1) * 22;
    for (const l of hl) { x.fillText(l, CX + CW / 2, hy); hy += 44; }
    x.textAlign = 'left';
    x.textBaseline = 'top';
    y += bh;
  }

  if (signoff.length) {
    y += 34;
    x.fillStyle = v.accent;
    x.font = '800 30px ' + DISP;
    x.fillText(signoff[0], LX, y);
    if (signoff[1]) {
      y += 34;
      x.fillStyle = v.soft;
      x.font = '600 24px ' + BODY;
      x.fillText(signoff[1], LX, y);
    }
  }

  x.restore();
  return cv;
}
