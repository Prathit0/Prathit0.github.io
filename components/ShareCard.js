import { useEffect, useRef, useState } from 'react';
import { inr } from '../lib/catalog';

// Canvas-rendered share card (the growth loop): download as PNG, or share
// straight to WhatsApp/Instagram via the Web Share API where supported.

const W = 1080;
const H = 1350;

export default function ShareCard({ total, monthLabel, orderCount, name }) {
  const canvasRef = useRef(null);
  const [url, setUrl] = useState('');
  const [canShare, setCanShare] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  useEffect(function () {
    setCanShare(typeof navigator !== 'undefined' && !!navigator.canShare);
  }, []);

  useEffect(function () {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // background
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#2E1065');
    g.addColorStop(0.55, '#6D28D9');
    g.addColorStop(1, '#DB2777');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // soft blobs
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(880, 210, 250, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath();
    ctx.arc(170, 1120, 230, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';

    // brand
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '600 40px Outfit, Inter, sans-serif';
    ctx.fillText('M A Y A B A Z A A R', W / 2, 150);

    ctx.font = '500 34px Inter, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.fillText(monthLabel ? 'Saved in ' + monthLabel : 'Saved all time', W / 2, 350);

    // the number
    const amount = inr(total);
    ctx.fillStyle = '#FFFFFF';
    let size = 210;
    ctx.font = '900 ' + size + 'px Outfit, Inter, sans-serif';
    while (ctx.measureText(amount).width > W - 140 && size > 90) {
      size -= 10;
      ctx.font = '900 ' + size + 'px Outfit, Inter, sans-serif';
    }
    ctx.fillText(amount, W / 2, 510);

    ctx.font = '700 52px Outfit, Inter, sans-serif';
    ctx.fillStyle = '#E7F53E';
    ctx.fillText('saved by not shopping', W / 2, 600);

    // emoji row
    ctx.font = '86px serif';
    ctx.fillText('🛍️  🍽️  ⚡', W / 2, 730);

    // stat pills
    const pills = [
      [String(orderCount), 'fake orders'],
      ['₹0', 'actually spent'],
      ['0', 'items delivered'],
    ];
    const pw = 300;
    const gap = 24;
    const startX = (W - (pw * 3 + gap * 2)) / 2;
    for (let i = 0; i < pills.length; i++) {
      const x = startX + i * (pw + gap);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      const y = 800;
      const h = 170;
      const r = 34;
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + pw, y, x + pw, y + h, r);
      ctx.arcTo(x + pw, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + pw, y, r);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 62px Outfit, Inter, sans-serif';
      ctx.fillText(pills[i][0], x + pw / 2, y + 78);
      ctx.fillStyle = 'rgba(255,255,255,0.66)';
      ctx.font = '500 28px Inter, sans-serif';
      ctx.fillText(pills[i][1], x + pw / 2, y + 126);
    }

    // caption
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 44px Inter, sans-serif';
    ctx.fillText(
      name ? name + ' orders everything.' : 'I order everything.',
      W / 2,
      1090
    );
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.fillText('Nothing arrives. Everything is saved.', W / 2, 1150);

    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '500 30px Inter, sans-serif';
    ctx.fillText('MayaBazaar · a parody shopping app', W / 2, 1270);

    setUrl(canvas.toDataURL('image/png'));
  }, [total, monthLabel, orderCount, name]);

  function download() {
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mayabazaar-savings.png';
    a.click();
    setNote('Saved to your downloads ✓');
    setTimeout(function () { setNote(''); }, 2200);
  }

  async function share() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBusy(true);
    try {
      const blob = await new Promise(function (res) { canvas.toBlob(res, 'image/png'); });
      const file = new File([blob], 'mayabazaar-savings.png', { type: 'image/png' });
      const payload = {
        files: [file],
        title: 'MayaBazaar',
        text: 'I saved ' + inr(total) + ' on MayaBazaar this month 😌 Order everything, nothing arrives.',
      };
      if (navigator.canShare && navigator.canShare(payload)) {
        await navigator.share(payload);
      } else {
        download();
      }
    } catch (e) {
      // user dismissed the sheet, or sharing is unavailable — nothing to do
    }
    setBusy(false);
  }

  return (
    <div>
      <canvas ref={canvasRef} width={W} height={H} className="hidden" />
      {url && (
        <img src={url} alt="Your savings card" className="w-full rounded-2xl shadow-lg" />
      )}
      <div className="mt-3 flex gap-2">
        <button
          onClick={download}
          className="flex-1 rounded-xl border-2 border-instant py-3 text-sm font-extrabold text-instant"
        >
          ⬇ Download
        </button>
        {canShare && (
          <button
            onClick={share}
            disabled={busy}
            className="flex-1 rounded-xl bg-instant py-3 text-sm font-extrabold text-white disabled:opacity-60"
          >
            {busy ? 'Sharing…' : '📤 Share'}
          </button>
        )}
      </div>
      {note && <p className="mt-2 text-center text-xs font-semibold text-green-600">{note}</p>}
    </div>
  );
}
