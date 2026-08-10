import { Draft, serialOf } from './card';
import { STOCKS } from './stocks';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; }
    else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = src;
  });
}

function rgba(hex: string, a: number): string {
  return 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',' + a + ')';
}

/**
 * The whole card drawn onto one tall image — for the places that will not
 * carry a file. The withheld line is shown outright: a picture has nothing
 * to rub clear, and pretending otherwise would just hide it forever.
 */
export async function buildImage(d: Draft): Promise<HTMLCanvasElement> {
  const th = STOCKS[d.theme] || STOCKS.paper;
  const photo = d.photo && d.photo.indexOf('data:image/') === 0 ? d.photo : '';
  const W = 1080, M = 96, CW = W - M * 2;
  const COND = '"Barlow Condensed", system-ui, sans-serif';
  const BODY = 'Barlow, system-ui, sans-serif';

  if (typeof document !== 'undefined' && document.fonts) {
    try { await document.fonts.ready; } catch { /* fonts already resolved */ }
  }

  const img = photo ? await loadImage(photo) : null;
  const meas = document.createElement('canvas').getContext('2d')!;
  const PH = img ? 620 : 0;

  meas.font = '600 78px ' + COND;
  const titleLines = wrap(meas, d.title, CW);
  meas.font = '400 30px ' + BODY;
  const subLines = wrap(meas, d.subtitle, CW);
  meas.font = '400 31px ' + BODY;
  const msgLines = wrap(meas, d.message, CW);
  meas.font = '600 44px ' + COND;
  const hidLines = (d.hidden || '').trim() ? wrap(meas, d.hidden, CW - 96) : [];

  let H = M + 34 + 26;
  H += titleLines.length * 84 + 30 + 34;
  H += subLines.length * 44 + (img ? 54 : 44);
  if (img) H += PH + 22 + 34 + 28 + 40;
  H += msgLines.length * 48 + 48;
  if (hidLines.length) H += 40 + hidLines.length * 52 + 48 + 48;
  H += 2 + 30 + 26 + M;

  const needed = Math.round(H);
  H = Math.max(1350, needed);
  const off = Math.max(0, Math.round((H - needed) / 2));

  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d')!;

  x.fillStyle = th.bg;
  x.fillRect(0, 0, W, H);

  x.strokeStyle = th.divider;
  x.lineWidth = 1;
  for (let g = 68; g < W; g += 68) { x.beginPath(); x.moveTo(g + 0.5, 0); x.lineTo(g + 0.5, H); x.stroke(); }
  for (let g = 68; g < H; g += 68) { x.beginPath(); x.moveTo(0, g + 0.5); x.lineTo(W, g + 0.5); x.stroke(); }

  const mark = (mx: number, my: number) => {
    x.strokeStyle = th.text;
    x.globalAlpha = 0.55;
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(mx - 14, my); x.lineTo(mx + 14, my);
    x.moveTo(mx, my - 14); x.lineTo(mx, my + 14);
    x.stroke();
    x.globalAlpha = 1;
  };
  const F = 56;
  mark(F, F); mark(W - F, F); mark(F, H - F); mark(W - F, H - F);

  const space = (v: string) => { try { (x as any).letterSpacing = v; } catch { /* older engines */ } };

  space('3px');
  x.fillStyle = th.kicker;
  x.font = '500 21px ' + BODY;
  x.textBaseline = 'top';
  x.fillText(('Issued to ' + (d.recipient || '')).toUpperCase(), M, M + off);
  space('0px');

  let y = M + off + 34 + 26;
  x.fillStyle = th.text;
  x.font = '600 78px ' + COND;
  for (const l of titleLines) { x.fillText(l, M, y); y += 84; }

  y += 30;
  x.fillStyle = th.accent;
  x.fillRect(M, y, 88, 2);
  y += 34;

  x.fillStyle = rgba(th.text, 0.62);
  x.font = '400 30px ' + BODY;
  for (const l of subLines) { x.fillText(l, M, y); y += 44; }
  y += img ? 54 : 44;

  if (img) {
    const px = M + (CW - PH) / 2;
    const s = Math.min(img.width, img.height);
    x.save();
    x.beginPath(); x.rect(px, y, PH, PH); x.clip();
    x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, px, y, PH, PH);
    x.globalCompositeOperation = 'saturation';
    x.fillStyle = '#808080'; x.fillRect(px, y, PH, PH);
    x.globalCompositeOperation = 'color';
    x.fillStyle = th.accent; x.fillRect(px, y, PH, PH);
    x.globalCompositeOperation = 'source-over';
    x.restore();
    x.strokeStyle = th.divider; x.lineWidth = 2;
    x.strokeRect(px - 14.5, y - 14.5, PH + 29, PH + 29);
    y += PH + 22;
    x.fillStyle = th.text;
    x.font = '400 27px ' + BODY;
    x.fillText(d.caption || '', M, y);
    y += 34;
    space('3px');
    x.fillStyle = th.kicker;
    x.font = '500 19px ' + BODY;
    x.fillText(String(d.meta || '').toUpperCase(), M, y);
    space('0px');
    y += 28 + 40;
  }

  x.fillStyle = th.text;
  x.font = '400 31px ' + BODY;
  for (const l of msgLines) { x.fillText(l, M, y); y += 48; }
  y += 48;

  if (hidLines.length) {
    const bh = 40 + hidLines.length * 52 + 48;
    x.strokeStyle = th.divider; x.lineWidth = 2;
    x.strokeRect(M + 0.5, y + 0.5, CW, bh);
    space('3px');
    x.fillStyle = th.kicker;
    x.font = '500 19px ' + BODY;
    x.fillText('WITHHELD', M + 34, y + 26);
    space('0px');
    x.fillStyle = th.text;
    x.font = '600 44px ' + COND;
    let hy = y + 62;
    for (const l of hidLines) { x.fillText(l, M + 34, hy); hy += 52; }
    y += bh + 48;
  }

  x.fillStyle = th.divider;
  x.fillRect(M, y, CW, 2);
  y += 30;
  space('3px');
  x.font = '500 19px ' + BODY;
  x.fillStyle = th.kicker;
  x.fillText(serialOf(d), M, y);
  x.textAlign = 'right';
  x.fillText('DRAWN FOR ONE PERSON', W - M, y);
  x.textAlign = 'left';
  space('0px');

  return cv;
}
