import { useCallback, useEffect, useRef, useState } from 'react';

type Props = {
  prompt: string;
  hidden: string;
  reduced: boolean;
  onRevealed: () => void;
};

export default function ScratchScreen({ prompt, hidden, reduced, onRevealed }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const drawing = useRef(false);
  const last = useRef({ x: 0, y: 0 });
  const lastSample = useRef(0);
  const scratched = useRef(false);
  const [fading, setFading] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const finish = useCallback(() => {
    if (revealed || fading) return;
    setFading(true);
    window.setTimeout(() => {
      setRevealed(true);
      onRevealed();
    }, 500);
  }, [revealed, fading, onRevealed]);

  const paint = useCallback(() => {
    const el = canvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      window.requestAnimationFrame(paint);
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    el.width = Math.round(rect.width * dpr);
    el.height = Math.round(rect.height * dpr);

    const ctx = el.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const tone = getComputedStyle(el).getPropertyValue('--scratch').trim() || '#8A857A';
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.fillStyle = 'rgba(255,255,255,.10)';
    for (let i = 0; i < 900; i++) {
      ctx.fillRect(Math.random() * rect.width, Math.random() * rect.height, 1.4, 1.4);
    }
    ctx.fillStyle = 'rgba(255,255,255,.34)';
    for (let i = 0; i < 500; i++) {
      ctx.fillRect(Math.random() * rect.width, Math.random() * rect.height, 1, 1);
    }

    ctx.fillStyle = 'rgba(255,255,255,.80)';
    ctx.font = '500 13px var(--font-mono), monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S C R A T C H   H E R E', rect.width / 2, rect.height / 2);

    ctxRef.current = ctx;
    scratched.current = false;
    lastSample.current = 0;
  }, []);

  useEffect(() => {
    if (reduced) return;
    paint();
  }, [paint, reduced]);

  const pointOf = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const erase = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    ctx.globalCompositeOperation = 'destination-out';
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const steps = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) / 6));
    for (let i = 0; i <= steps; i++) {
      ctx.beginPath();
      ctx.arc(a.x + dx * (i / steps), a.y + dy * (i / steps), 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  const sample = (force: boolean) => {
    const el = canvasRef.current;
    const ctx = ctxRef.current;
    if (!el || !ctx) return;
    const now = Date.now();
    if (!force && now - lastSample.current < 300) return;
    lastSample.current = now;

    const data = ctx.getImageData(0, 0, el.width, el.height).data;
    let clear = 0;
    let total = 0;
    for (let p = 3; p < data.length; p += 4 * 16) {
      total += 1;
      if (data[p] < 24) clear += 1;
    }
    if (total && clear / total >= 0.45) finish();
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!ctxRef.current) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (err) {
      /* pointer capture is unavailable on some engines; scratching still works */
    }
    drawing.current = true;
    last.current = pointOf(e);
    erase(last.current, last.current);
    if (!scratched.current) {
      scratched.current = true;
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(12);
    }
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const p = pointOf(e);
    erase(last.current, p);
    last.current = p;
    sample(false);
  };

  const onUp = () => {
    if (!drawing.current) return;
    drawing.current = false;
    sample(true);
  };

  const reveal = () => {
    setRevealed(true);
    onRevealed();
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className="relative flex h-[min(520px,62dvh)] w-[min(340px,84vw)] flex-col items-center justify-center gap-[26px] overflow-hidden px-7 py-[34px] shadow-object"
        style={{ background: 'var(--paper)', border: '1px solid var(--edge)', transform: 'rotate(1.1deg)' }}
      >
        <h2 className="m-0 text-center font-display text-xl tracking-display text-ink">{prompt}</h2>

        <div className="relative h-[152px] w-full max-w-[262px]" style={{ border: '1px solid var(--edge)' }}>
          <div
            className="absolute left-0 top-0 flex h-full w-full items-center justify-center p-[18px] text-center"
            style={{
              opacity: revealed ? 1 : 0,
              transition: 'opacity 400ms ease',
              transform: revealed ? 'scale(1)' : 'scale(0.94)'
            }}
          >
            <span className="font-display text-[26px] leading-[1.2] tracking-display text-ink" style={{ textWrap: 'balance' }}>
              {hidden}
            </span>
          </div>

          {!reduced && !revealed ? (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerLeave={onUp}
              className="absolute left-0 top-0 h-full w-full cursor-crosshair"
              style={{ touchAction: 'none', opacity: fading ? 0 : 1, transition: 'opacity 500ms ease' }}
            />
          ) : null}
        </div>

        {reduced && !revealed ? (
          <button
            type="button"
            onClick={reveal}
            className="cursor-pointer rounded-full border-none px-[26px] py-3 font-body text-sm font-medium"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            Reveal
          </button>
        ) : null}
      </div>
      <div className="label text-ground-muted">{revealed ? 'Tap to continue' : ''}</div>
    </div>
  );
}
