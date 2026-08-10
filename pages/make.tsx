import Head from 'next/head';
import Link from 'next/link';
import { useCallback, useRef, useState } from 'react';
import { buildImage } from '../lib/buildImage';
import { buildStandalone } from '../lib/buildStandalone';
import { DEFAULT_DRAFT, Draft, slug, today } from '../lib/card';
import { VIBES, VIBE_ORDER, VibeName } from '../lib/stocks';

const STEPS = [
  { key: 'recipient', title: 'Who is it for?', help: 'Their name, and yours if you want it signed. Leave anything blank and it simply will not appear.' },
  { key: 'teaser', title: 'First thing they see', help: 'This shows on the envelope, before anything opens. Make them curious.' },
  { key: 'cover', title: 'The front of the card', help: 'A big title and a small line under it. Go loud, it looks better big.' },
  { key: 'message', title: 'The actual message', help: 'It types itself out one letter at a time, so the longer it is, the longer they sit with it.' },
  { key: 'photo', title: 'Add a pic', help: 'One photo, exactly as you took it. No filter, no wash, no grain — I promise.' },
  { key: 'scratch', title: 'Hide a secret', help: 'This one is covered until they scratch it off with a finger. Save the best line for here.' },
  { key: 'theme', title: 'Pick a vibe', help: 'Four colour ways. Pick the one that feels like them, not the one that feels like you.' },
  { key: 'send', title: 'Send it', help: 'Two ways out. One they tap through, one they just look at.' }
] as const;

const MAX_PHOTO = 1400;

export default function Make() {
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>({ ...DEFAULT_DRAFT, date: today() });
  const [busy, setBusy] = useState<'' | 'file' | 'image'>('');
  const [file, setFile] = useState<{ name: string; size: string } | null>(null);
  const [pic, setPic] = useState<{ name: string; size: string } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const v = VIBES[d.theme];
  const s = STEPS[step];

  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setD((p) => ({ ...p, [k]: e.target.value }));
    setFile(null); setPic(null);
  };

  /** Crop to a centre square and re-encode, so the photo rides inside the file. */
  const onPhoto = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const im = new Image();
      im.onload = () => {
        const side = Math.min(im.width, im.height);
        const out = Math.min(side, MAX_PHOTO);
        const c = document.createElement('canvas');
        c.width = out; c.height = out;
        c.getContext('2d')!.drawImage(im, (im.width - side) / 2, (im.height - side) / 2, side, side, 0, 0, out, out);
        setD((p) => ({ ...p, photo: c.toDataURL('image/webp', 0.85) }));
        setFile(null); setPic(null);
      };
      im.src = String(reader.result);
    };
    reader.readAsDataURL(f);
  }, []);

  const save = (blob: Blob, name: string, kind: 'file' | 'image') => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    const kb = blob.size / 1024;
    const size = kb > 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB';
    (kind === 'file' ? setFile : setPic)({ name, size });
  };

  const downloadFile = () => {
    setBusy('file');
    setTimeout(() => {
      try {
        save(new Blob([buildStandalone(d)], { type: 'text/html;charset=utf-8' }), 'card-for-' + slug(d.recipient) + '.html', 'file');
      } finally { setBusy(''); }
    }, 30);
  };

  const downloadImage = async () => {
    setBusy('image');
    try {
      const cv = await buildImage(d);
      await new Promise<void>((res) => cv.toBlob((b) => {
        if (b) save(b, 'card-for-' + slug(d.recipient) + '.png', 'image');
        res();
      }, 'image/png'));
    } finally { setBusy(''); }
  };

  return (
    <>
      <Head>
        <title>Make a card</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="noindex,nofollow" />
        <meta name="theme-color" content={v.bg} />
      </Head>

      <main className="shell">
        <i className="blob b1" aria-hidden="true" />
        <i className="blob b2" aria-hidden="true" />
        <i className="blob b3" aria-hidden="true" />

        <div className="bar">
          <span className="brand">DEARLY</span>
          <Link href="/" className="ghost">Cancel</Link>
        </div>

        <div className="scroll">
          <div className="col">
            <div className="spine">
              {STEPS.map((x, n) => (
                <button key={x.key} type="button" onClick={() => setStep(n)} aria-label={x.title}
                  className={'tick' + (n === step ? ' on' : n < step ? ' done' : '')} />
              ))}
            </div>

            <div className="lede">
              <span className="badge">STEP {step + 1} OF 8</span>
              <h2>{s.title}</h2>
              <p>{s.help}</p>
            </div>

            <div className="pane">
              {s.key === 'recipient' && (<>
                <label htmlFor="r">Their name</label>
                <input id="r" maxLength={40} placeholder="e.g. Maya" value={d.recipient} onChange={set('recipient')} />
                <label htmlFor="fr">From &mdash; you</label>
                <input id="fr" maxLength={40} placeholder="optional" value={d.sender} onChange={set('sender')} />
                <label htmlFor="dt">Date</label>
                <input id="dt" maxLength={24} placeholder="optional" value={d.date} onChange={set('date')} />
                <span className="count">Everything on every step is optional &mdash; blanks just disappear.</span>
              </>)}

              {s.key === 'teaser' && (<>
                <label htmlFor="t">The teaser they see first</label>
                <textarea id="t" rows={3} maxLength={140} value={d.teaser} onChange={set('teaser')} />
                <span className="count">{d.teaser.length}/140</span>
              </>)}

              {s.key === 'cover' && (<>
                <label htmlFor="ti">Big title</label>
                <input id="ti" maxLength={42} value={d.title} onChange={set('title')} />
                <label htmlFor="su">Little line under it</label>
                <input id="su" maxLength={70} value={d.subtitle} onChange={set('subtitle')} />
              </>)}

              {s.key === 'message' && (<>
                <label htmlFor="m">Say the thing</label>
                <textarea id="m" className="tall" rows={7} maxLength={600}
                  placeholder="the stuff you'd never say out loud…" value={d.message} onChange={set('message')} />
                <span className="count">{d.message.length}/600 · types out letter by letter</span>
              </>)}

              {s.key === 'photo' && (<>
                <div className="shot">
                  {d.photo
                    ? <img src={d.photo} alt="" />
                    : <button type="button" className="drop" onClick={() => fileRef.current?.click()}>Drop a pic here</button>}
                </div>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhoto} />
                {d.photo && (
                  <div className="row">
                    <button type="button" className="ghost" onClick={() => fileRef.current?.click()}>Change</button>
                    <button type="button" className="ghost" onClick={() => setD((p) => ({ ...p, photo: '' }))}>Remove</button>
                  </div>
                )}
                <label htmlFor="cap">Caption</label>
                <input id="cap" maxLength={60} placeholder="the best day fr" value={d.caption} onChange={set('caption')} />
                <label htmlFor="me">Where / when</label>
                <input id="me" maxLength={28} placeholder="Goa, 2022" value={d.meta} onChange={set('meta')} />
                <span className="count">Stays exactly as you shot it — no filters, ever.</span>
              </>)}

              {s.key === 'scratch' && (<>
                <label htmlFor="p">Tease the secret</label>
                <input id="p" maxLength={34} value={d.prompt} onChange={set('prompt')} />
                <label htmlFor="h">The secret itself</label>
                <textarea id="h" rows={2} maxLength={90} placeholder="i'm really glad you exist" value={d.hidden} onChange={set('hidden')} />
                <span className="count">{d.hidden.length}/90 · they scratch it off to read it</span>
              </>)}

              {s.key === 'theme' && (
                <div className="vibes">
                  {VIBE_ORDER.map((n) => (
                    <button key={n} type="button" onClick={() => { setD((p) => ({ ...p, theme: n as VibeName })); setFile(null); setPic(null); }}
                      className={'vibe' + (n === d.theme ? ' on' : '')}>
                      <span className="sw" style={{ background: 'linear-gradient(120deg,' + VIBES[n].b1 + ',' + VIBES[n].b2 + ',' + VIBES[n].b3 + ')' }} />
                      <b>{VIBES[n].name}</b>
                    </button>
                  ))}
                </div>
              )}

              {s.key === 'send' && (<>
                <div className="opt">
                  <span className="tag">they tap through it</span>
                  <h3>The real card</h3>
                  <p>Every screen, your pic, the scratch-off. One file that works forever with no internet.</p>
                  <span className="where">WhatsApp · Telegram · Signal · email</span>
                  <button type="button" className="cta" onClick={downloadFile} disabled={busy !== ''}>
                    {busy === 'file' ? 'making it…' : 'Download the card'}
                  </button>
                  {file && <span className="saved">saved · {file.name} · {file.size}</span>}
                </div>

                <div className="opt">
                  <span className="tag alt">they just see it</span>
                  <h3>One cute picture</h3>
                  <p>The card squished into a single image. Post it, story it, send it anywhere.</p>
                  <span className="where">Instagram · Snap · literally anywhere</span>
                  <button type="button" className="cta alt" onClick={downloadImage} disabled={busy !== ''}>
                    {busy === 'image' ? 'drawing…' : 'Download the picture'}
                  </button>
                  {pic && <span className="saved">saved · {pic.name} · {pic.size}</span>}
                </div>
              </>)}
            </div>

            <div className="nav">
              <button type="button" className="back" disabled={step === 0} onClick={() => setStep((n) => Math.max(0, n - 1))}>Back</button>
              {step < STEPS.length - 1 && (
                <button type="button" className="cta" onClick={() => setStep((n) => n + 1)}>
                  {step === STEPS.length - 2 ? 'Almost done' : 'Next'}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      <style jsx>{`
        .shell { position: relative; height: 100dvh; display: flex; flex-direction: column; overflow: hidden;
          background: ${v.bg}; color: ${v.ink}; }
        .blob { position: absolute; border-radius: 50%; filter: blur(70px); opacity: .5; pointer-events: none; z-index: 0;
          animation: floaty 18s ease-in-out infinite; }
        .b1 { width: 56vw; height: 56vw; left: -14vw; top: -12vw; background: ${v.b1}; }
        .b2 { width: 48vw; height: 48vw; right: -12vw; top: 22vh; background: ${v.b2}; animation-delay: -6s; }
        .b3 { width: 44vw; height: 44vw; left: 8vw; bottom: -14vw; background: ${v.b3}; animation-delay: -12s; }
        .bar { position: relative; z-index: 2; flex: none; display: flex; align-items: center; padding: 16px 22px; }
        .brand { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 15px;
          letter-spacing: .2em; color: ${v.accent}; margin-right: auto; }
        .scroll { position: relative; z-index: 2; flex: 1; overflow: auto; display: flex; justify-content: center; padding: 6px 22px 34px; }
        .col { width: 100%; max-width: 560px; display: flex; flex-direction: column; gap: 20px; }
        .spine { display: flex; gap: 5px; }
        .tick { flex: 1; height: 6px; padding: 0; border: none; border-radius: 99px; cursor: pointer;
          background: ${v.tint}; transition: all .25s; }
        .tick.on { background: ${v.accent}; }
        .tick.done { background: ${v.accent2}; }
        .lede { display: flex; flex-direction: column; gap: 7px; }
        .badge { font-size: 13px; font-weight: 700; letter-spacing: .03em; color: ${v.accent}; }
        h2 { font-size: clamp(28px, 6.5vw, 38px); line-height: 1.02; letter-spacing: -.03em; text-wrap: balance; }
        .lede p { margin: 0; max-width: 44ch; font-size: 15px; line-height: 1.55; font-weight: 500; color: ${v.soft}; text-wrap: pretty; }
        .pane { background: ${v.surface}; border-radius: 26px; padding: 22px 20px; display: flex; flex-direction: column;
          gap: 12px; box-shadow: 0 14px 30px -16px ${v.shade}; }
        label { font-size: 14px; font-weight: 700; margin-top: 4px; }
        input, textarea { width: 100%; min-height: 52px; padding: 14px 16px; font-size: 16px; font-weight: 500;
          color: ${v.ink}; background: ${v.tint}; border: 2px solid transparent; border-radius: 16px; }
        textarea { min-height: 86px; line-height: 1.5; resize: vertical; }
        textarea.tall { min-height: 160px; }
        input:focus, textarea:focus { border-color: ${v.accent}; }
        .count { font-size: 13px; font-weight: 600; color: ${v.soft}; }
        .row { display: flex; gap: 8px; }
        .shot { width: 100%; max-width: 260px; aspect-ratio: 1; border-radius: 22px; overflow: hidden;
          background: ${v.tint}; box-shadow: 0 10px 26px -12px ${v.shade}; }
        .shot img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .drop { width: 100%; height: 100%; border: none; background: none; cursor: pointer; color: ${v.soft};
          font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 15px; }
        .vibes { display: grid; grid-template-columns: repeat(auto-fit, minmax(124px, 1fr)); gap: 12px; }
        .vibe { display: flex; flex-direction: column; gap: 10px; padding: 14px; cursor: pointer; text-align: left;
          border-radius: 20px; background: ${v.tint}; color: ${v.ink}; border: 3px solid transparent; }
        .vibe.on { border-color: ${v.accent}; }
        .vibe b { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 16px; }
        .sw { display: block; width: 100%; height: 44px; border-radius: 12px; }
        .opt { display: flex; flex-direction: column; gap: 11px; padding: 4px 0; }
        .opt + .opt { border-top: 2px solid ${v.tint}; padding-top: 18px; }
        .opt h3 { font-size: 23px; letter-spacing: -.02em; }
        .opt p { margin: 0; font-size: 14px; line-height: 1.55; font-weight: 500; color: ${v.soft}; }
        .tag { align-self: flex-start; font-size: 12px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase;
          padding: 6px 12px; border-radius: 99px; background: ${v.accent}; color: ${v.onAccent}; }
        .tag.alt { background: ${v.accent2}; }
        .where { font-size: 13px; font-weight: 600; color: ${v.soft}; }
        .saved { font-size: 13px; font-weight: 700; color: ${v.accent}; }
        .nav { display: flex; justify-content: space-between; gap: 10px; }
        .cta { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 17px; padding: 15px 32px;
          min-height: 52px; border: none; border-radius: 99px; cursor: pointer;
          background: ${v.accent}; color: ${v.onAccent}; box-shadow: 0 10px 22px -10px ${v.accent}; }
        .cta.alt { background: ${v.accent2}; box-shadow: 0 10px 22px -10px ${v.accent2}; }
        .cta:disabled { opacity: .6; cursor: not-allowed; }
        .back { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 16px; padding: 14px 26px;
          min-height: 52px; border: none; border-radius: 99px; cursor: pointer; background: ${v.tint}; color: ${v.ink}; }
        .back:disabled { opacity: .45; cursor: not-allowed; }
        .ghost { font-size: 15px; font-weight: 600; padding: 12px 18px; min-height: 44px; display: inline-flex;
          align-items: center; border: none; border-radius: 99px; background: transparent; color: ${v.soft}; cursor: pointer; }
      `}</style>
    </>
  );
}
