import Head from 'next/head';
import Link from 'next/link';
import { useCallback, useMemo, useRef, useState } from 'react';
import { buildImage } from '../lib/buildImage';
import { buildStandalone } from '../lib/buildStandalone';
import { DEFAULT_DRAFT, Draft, encodeDraft, serialOf, slug } from '../lib/card';
import { STOCKS, STOCK_ORDER, StockName } from '../lib/stocks';

const STEPS = [
  { key: 'recipient', label: 'Recipient', title: 'Who is this for?', help: 'One name. A card addressed to everybody is a broadcast, and broadcasts are not worth keeping.' },
  { key: 'teaser', label: 'Teaser', title: 'What they see before opening', help: 'The only line that has to survive being read out of context, in a notification, on a locked screen.' },
  { key: 'cover', label: 'Cover', title: 'The title plate', help: 'A title and a line beneath it, set in condensed type like the title block on a drawing.' },
  { key: 'message', label: 'Message', title: 'The message', help: 'The long version of the thing you never say out loud. It prints one character at a time, so length is felt as duration.' },
  { key: 'photo', label: 'Photo', title: 'One photograph', help: 'Square, and washed into the accent so it belongs to the document rather than sitting on top of it.' },
  { key: 'scratch', label: 'Withheld', title: 'The withheld line', help: 'Hidden under a hatched panel. They rub it clear with a finger, which makes reading it an action rather than a glance.' },
  { key: 'theme', label: 'Stock', title: 'Paper stock', help: 'Four grounds, one steel accent. The system is deliberately monochrome — the sentiment supplies the colour.' },
  { key: 'issue', label: 'Issue', title: 'Take it away', help: 'Two ways out. One they tap through, one they simply look at.' }
] as const;

const MAX_PHOTO = 1400;

function Corners() {
  return (<><i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" /></>);
}

export default function Make() {
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>(DEFAULT_DRAFT);
  const [busy, setBusy] = useState<'' | 'file' | 'image'>('');
  const [saved, setSaved] = useState<{ name: string; size: string } | null>(null);
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const th = STOCKS[d.theme];
  const s = STEPS[step];
  const serial = useMemo(() => serialOf(d), [d.recipient]);

  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setD((p) => ({ ...p, [k]: e.target.value }));
    setSaved(null);
  };

  const onPhoto = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const im = new Image();
      im.onload = () => {
        const side = Math.min(im.width, im.height);
        const out = Math.min(side, MAX_PHOTO);
        const c = document.createElement('canvas');
        c.width = out; c.height = out;
        const x = c.getContext('2d')!;
        x.drawImage(im, (im.width - side) / 2, (im.height - side) / 2, side, side, 0, 0, out, out);
        setD((p) => ({ ...p, photo: c.toDataURL('image/webp', 0.85) }));
        setSaved(null);
      };
      im.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }, []);

  const save = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    const kb = blob.size / 1024;
    setSaved({ name, size: kb > 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB' });
  };

  const downloadFile = () => {
    setBusy('file');
    setTimeout(() => {
      try {
        save(new Blob([buildStandalone(d)], { type: 'text/html;charset=utf-8' }), 'dearly-for-' + slug(d.recipient) + '.html');
      } finally { setBusy(''); }
    }, 30);
  };

  const downloadImage = async () => {
    setBusy('image');
    try {
      const cv = await buildImage(d);
      await new Promise<void>((res) => cv.toBlob((b) => {
        if (b) save(b, 'dearly-for-' + slug(d.recipient) + '.png');
        res();
      }, 'image/png'));
    } finally { setBusy(''); }
  };

  const copyLink = () => {
    const url = window.location.origin + '/c#' + encodeDraft(d);
    if (navigator.clipboard) navigator.clipboard.writeText(url);
    setLink(url); setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      <Head>
        <title>Draw up a card</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="noindex,nofollow" />
      </Head>

      <main data-stock={d.theme} className="shell">
        <div className="nav">
          <span className="nav-brand">DEARLY</span>
          <span className="kick">{serial}</span>
          <Link href="/" className="btn btn-ghost">Discard</Link>
        </div>

        <div className="scroll">
          <div className="col">
            <div className="spine">
              {STEPS.map((x, n) => (
                <button key={x.key} type="button" onClick={() => setStep(n)}
                  className={n === step ? 'spine-step on' : 'spine-step'} title={x.label}>
                  {('0' + (n + 1)).slice(-2)}
                </button>
              ))}
            </div>

            <div className="lede">
              <span className="kick">Step {('0' + (step + 1)).slice(-2)} of 08</span>
              <h2>{s.title}</h2>
              <p className="muted">{s.help}</p>
            </div>

            <div className="blueprint pane">
              <Corners />

              {s.key === 'recipient' && (
                <div className="field">
                  <label htmlFor="r">Recipient name</label>
                  <input id="r" className="input" maxLength={40} placeholder="Maya" value={d.recipient} onChange={set('recipient')} />
                </div>
              )}

              {s.key === 'teaser' && (
                <div className="field">
                  <label htmlFor="t">Line on the outside of the envelope</label>
                  <textarea id="t" className="input" rows={3} maxLength={140} value={d.teaser} onChange={set('teaser')} />
                  <div className="count">{d.teaser.length} / 140</div>
                </div>
              )}

              {s.key === 'cover' && (<>
                <div className="field">
                  <label htmlFor="ti">Title</label>
                  <input id="ti" className="input" maxLength={42} value={d.title} onChange={set('title')} />
                </div>
                <div className="field">
                  <label htmlFor="su">Subtitle</label>
                  <input id="su" className="input" maxLength={70} value={d.subtitle} onChange={set('subtitle')} />
                </div>
              </>)}

              {s.key === 'message' && (
                <div className="field">
                  <label htmlFor="m">The message itself</label>
                  <textarea id="m" className="input tall" rows={7} maxLength={600}
                    placeholder="Write the thing you never say out loud." value={d.message} onChange={set('message')} />
                  <div className="count between">
                    <span>Printed one character at a time, like a teleprinter.</span>
                    <span>{d.message.length} / 600</span>
                  </div>
                </div>
              )}

              {s.key === 'photo' && (<>
                <div className="blueprint duotone shot">
                  <Corners />
                  {d.photo
                    ? <img src={d.photo} alt="" />
                    : <button type="button" className="drop" onClick={() => fileRef.current?.click()}>Choose a photograph</button>}
                </div>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhoto} />
                {d.photo && (
                  <div className="row">
                    <button type="button" className="btn btn-secondary" onClick={() => fileRef.current?.click()}>Replace</button>
                    <button type="button" className="btn btn-ghost" onClick={() => setD((p) => ({ ...p, photo: '' }))}>Remove</button>
                  </div>
                )}
                <div className="field">
                  <label htmlFor="cap">Caption</label>
                  <input id="cap" className="input" maxLength={60} value={d.caption} onChange={set('caption')} />
                </div>
                <div className="field">
                  <label htmlFor="me">Place and year</label>
                  <input id="me" className="input" maxLength={28} placeholder="GOA / 2022" value={d.meta} onChange={set('meta')} />
                </div>
                <p className="muted small">One photograph per card. It is the only part that cannot ride inside a link.</p>
              </>)}

              {s.key === 'scratch' && (<>
                <div className="field">
                  <label htmlFor="p">Label on the panel</label>
                  <input id="p" className="input" maxLength={34} value={d.prompt} onChange={set('prompt')} />
                </div>
                <div className="field">
                  <label htmlFor="h">Withheld until they rub it clear</label>
                  <textarea id="h" className="input" rows={2} maxLength={90}
                    placeholder="I'm really glad you exist." value={d.hidden} onChange={set('hidden')} />
                  <div className="count">{d.hidden.length} / 90</div>
                </div>
              </>)}

              {s.key === 'theme' && (
                <div className="stocks">
                  {STOCK_ORDER.map((name) => (
                    <button key={name} type="button" onClick={() => { setD((p) => ({ ...p, theme: name as StockName })); setSaved(null); }}
                      className={name === d.theme ? 'blueprint stock on' : 'blueprint stock'}>
                      <Corners />
                      <span className="swatch" style={{ background: STOCKS[name].bg, boxShadow: 'inset 0 0 0 4px ' + STOCKS[name].accent, borderColor: STOCKS[name].divider }} />
                      <b>{STOCKS[name].name}</b>
                      <span className="muted small">{STOCKS[name].note}</span>
                    </button>
                  ))}
                </div>
              )}

              {s.key === 'issue' && (<>
                <div className="options">
                  <div className="blueprint opt">
                    <Corners />
                    <span className="kick">Option A · They tap through it</span>
                    <h4>The card itself</h4>
                    <p className="muted small">Every sheet, the photograph, the typed message, the panel they rub clear. One file that needs no internet and no Dearly.</p>
                    <div className="reach">
                      <span><b>Send on</b> — WhatsApp, Telegram, Signal, email, AirDrop</span>
                      <span><b>Not</b> — Instagram, which carries no files at all</span>
                    </div>
                    <button type="button" className="btn btn-primary blueprint push" onClick={downloadFile} disabled={busy !== ''}>
                      <Corners />{busy === 'file' ? 'Writing the file…' : 'Download the card'}
                    </button>
                  </div>

                  <div className="blueprint opt">
                    <Corners />
                    <span className="kick">Option B · They just see it</span>
                    <h4>The card as one picture</h4>
                    <p className="muted small">The whole document drawn onto a single tall image, the withheld line already shown. Nothing to tap, nothing to open.</p>
                    <div className="reach">
                      <span><b>Send on</b> — anywhere at all, Instagram included</span>
                      <span><b>Costs you</b> — the tapping, and the surprise</span>
                    </div>
                    <button type="button" className="btn btn-primary blueprint push" onClick={downloadImage} disabled={busy !== ''}>
                      <Corners />{busy === 'image' ? 'Drawing…' : 'Download the picture'}
                    </button>
                  </div>
                </div>

                {saved && <span className="kick">Saved · {saved.name} · {saved.size}</span>}

                <div className="row">
                  <button type="button" className="btn btn-ghost" onClick={copyLink}>{copied ? 'Copied' : 'Copy the link'}</button>
                </div>
                {link && <code className="link">{link}</code>}
              </>)}
            </div>

            <div className="row between">
              <button type="button" className="btn btn-secondary" disabled={step === 0} onClick={() => setStep((n) => Math.max(0, n - 1))}>Back</button>
              {step < STEPS.length - 1 && (
                <button type="button" className="btn btn-primary blueprint" onClick={() => setStep((n) => n + 1)}>
                  <Corners />{step === STEPS.length - 2 ? 'Check it over' : 'Next'}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      <style jsx>{`
        .shell { position: relative; height: 100dvh; display: flex; flex-direction: column; background: ${th.bg}; color: ${th.text}; }
        .nav { display: flex; align-items: center; gap: 14px; padding: 10px 14px; border-bottom: 1px solid ${th.divider}; flex: none; }
        .nav-brand { font-family: var(--font-heading); font-weight: 600; font-size: 18px; margin-right: auto; }
        .scroll { flex: 1; overflow: auto; display: flex; justify-content: center; padding: 26px 22px 34px; }
        .col { width: 100%; max-width: 660px; display: flex; flex-direction: column; gap: 22px; }
        .spine { display: flex; gap: 1px; background: ${th.divider}; }
        .spine-step { flex: 1; min-height: 44px; border: none; cursor: pointer; background: ${th.bg};
          color: ${th.text}; opacity: .5; font-family: var(--font-heading); font-weight: 600; font-size: 12px; letter-spacing: .06em; }
        .spine-step.on { background: ${th.accent}; color: ${th.bg}; opacity: 1; }
        .lede { display: flex; flex-direction: column; gap: 5px; }
        .lede h2 { margin: 0; font-size: 31px; line-height: 1.1; letter-spacing: -.015em; }
        .kick { font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: ${th.kicker}; }
        .muted { color: ${th.text}; opacity: .6; margin: 0; font-size: 14px; line-height: 1.6; }
        .small { font-size: 12px; }
        .pane { display: flex; flex-direction: column; gap: 18px; padding: 24px 22px; }
        .count { display: flex; justify-content: flex-end; font-size: 11px; opacity: .6; margin-top: 5px; }
        .count.between { justify-content: space-between; }
        .input.tall { min-height: 150px; }
        .row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
        .row.between { justify-content: space-between; }
        .shot { position: relative; width: 100%; max-width: 250px; aspect-ratio: 1; background: ${th.surface}; }
        .shot img { width: 100%; height: 100%; object-fit: cover; }
        .drop { width: 100%; height: 100%; border: none; background: none; cursor: pointer; color: inherit;
          font-family: var(--font-heading); font-weight: 600; font-size: 14px; }
        .stocks { display: grid; grid-template-columns: repeat(auto-fit, minmax(132px, 1fr)); gap: 12px; }
        .stock { display: flex; flex-direction: column; gap: 8px; padding: 14px; cursor: pointer; text-align: left;
          background: transparent; color: inherit; border: 1px solid ${th.divider}; }
        .stock.on { border-color: ${th.accent}; box-shadow: inset 0 0 0 1px ${th.accent}; }
        .stock b { font-family: var(--font-heading); font-weight: 600; font-size: 15px; }
        .swatch { display: block; width: 100%; height: 34px; border: 1px solid; }
        .options { display: grid; grid-template-columns: repeat(auto-fit, minmax(248px, 1fr)); gap: 16px; }
        .opt { display: flex; flex-direction: column; gap: 11px; padding: 20px 18px; }
        .opt h4 { margin: 0; font-size: 21px; line-height: 1.1; }
        .reach { display: flex; flex-direction: column; gap: 5px; font-size: 11px; line-height: 1.55; opacity: .75;
          padding: 10px 0; border-top: 1px solid ${th.divider}; border-bottom: 1px solid ${th.divider}; }
        .push { margin-top: auto; }
        .link { font-family: ui-monospace, monospace; font-size: 11px; line-height: 1.6; word-break: break-all; opacity: .6; }
        :global(.btn) { min-height: 44px; white-space: nowrap; }
      `}</style>
    </>
  );
}
