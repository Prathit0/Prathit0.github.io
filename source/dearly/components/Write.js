'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { INKS, MOMENTS, PAPERS, say, seal, today, word } from '../lib/letter';
import { PICS, engrave } from '../lib/stamp';
import { qr, qrPath } from '../lib/qr';
import { Front, Stamp } from './Paper';

const base = process.env.NEXT_PUBLIC_BASE, BLANK = { k: 'inland', to: '', from: '', i: 0, st: { p: 'kite' }, L: [{ t: '', b: '', s: '' }], when: 'now', d: '', w: '', h: '' };
const get = (k, d) => { try { return JSON.parse(localStorage[k]) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage[k] = JSON.stringify(v); } catch {} };
function Grow(props) { const r = useRef(null); useEffect(() => { const e = r.current; e.style.height = 'auto'; e.style.height = `${e.scrollHeight}px`; }, [props.value]); return <textarea ref={r} {...props} />; }
const Pick = ({ name, list, on, set }) => <div className="pick" role="group" aria-label={name}>{list.map(([k, t]) => <button key={k} aria-pressed={on === k} onClick={() => set(k)}>{t}</button>)}</div>;

export default function Write() {
  const [l, setL] = useState(BLANK), [url, setUrl] = useState(''), [told, setTold] = useState(''), [busy, setBusy] = useState(false), [old, setOld] = useState([]), [code, setCode] = useState(false), file = useRef(null), done = useRef(null);
  useEffect(() => { const h = new URLSearchParams(location.hash.slice(1)), d = get('dearly_draft', null), fresh = h.get('to') !== null; setL(fresh ? { ...BLANK, to: (h.get('to') || '').slice(0, 40), from: (h.get('from') || '').slice(0, 40) } : d ? { ...BLANK, ...d } : BLANK); if (fresh) history.replaceState(null, '', location.pathname); setOld(get('dearly_sent', [])); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(`${base}/sw.js`).catch(() => {}); }, []);
  const set = (patch) => { const n = { ...l, ...patch }; setL(n); put('dearly_draft', { ...n, w: '' }); setUrl(''); setTold(''); }, page = (i, patch) => set({ L: l.L.map((x, k) => k === i ? { ...x, ...patch } : x) });
  const many = l.L.length > 1, full = l.L.filter((x) => x.b.trim()), ok = full.length > 0 && (l.when !== 'date' || l.d) && (l.when !== 'word' || word(l.w).length > 2) && (!many || full.every((x) => x.t.trim()));
  const photo = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { set({ st: { b: await engrave(f) } }); } catch { setTold('That photo could not be read. Try a JPG or PNG.'); } };
  const close = async () => {
    setBusy(true);
    try {
      const { when, d, w, h, ...rest } = l, body = { ...rest, to: l.to.trim(), from: l.from.trim(), m: today(), L: full.map(({ t, b, s }) => ({ t: many ? t.trim() : '', b: b.trimEnd(), s: s.trim() })), ...(when === 'date' ? { d } : {}), ...(when === 'word' ? { h: h.trim() } : {}) };
      const link = `${location.origin}${base}/l/#${await seal(body, when === 'word' ? w : '')}`; setUrl(link);
      const list = [{ to: body.to, m: body.m, n: full.length, url: link }, ...get('dearly_sent', []).filter((x) => x.url !== link)].slice(0, 30); put('dearly_sent', list); setOld(list); setTimeout(() => done.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }), 60);
    } catch { setTold('This browser is too old to seal a letter. Try the newest Chrome or Safari.'); }
    setBusy(false);
  };
  const share = async () => { const text = l.to.trim() ? `A letter for ${l.to.trim()}` : 'A letter for you'; try { if (navigator.share) await navigator.share({ text, url }); else open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, '_blank', 'noopener'); } catch {} };
  const copy = async (u) => { try { await navigator.clipboard.writeText(u); setTold('Link copied.'); } catch { setTold(u); } }, tag = useMemo(() => code && url.length < 1300 ? qr(url) : null, [code, url]);
  return <main>
    <header className="door"><h1>Dearly</h1><p>Write a letter. It travels inside a link.</p></header>
    <div className="floor">
      {l.L.map((x, i) => <section key={i} className={`sheet ${l.k}`} style={{ '--ink': INKS[l.i][0] }}>
        {many && <div className="when"><label>Open when <input value={x.t} maxLength="60" placeholder={MOMENTS[i % MOMENTS.length]} onChange={(e) => page(i, { t: e.target.value })} /></label><button className="x" aria-label="Remove this letter" onClick={() => set({ L: l.L.filter((_, k) => k !== i) })}>×</button></div>}
        {i === 0 ? <label className="dear">Dear <input value={l.to} maxLength="40" aria-label="Name of the person" onChange={(e) => set({ to: e.target.value })} autoComplete="off" /></label> : <p className="dear">Dear {l.to || '…'}</p>}
        <Grow className="body" aria-label="Your letter" rows={many ? 4 : 7} maxLength="12000" value={x.b} placeholder={i ? '' : 'Say it here, the way you would by hand. Hindi works too.'} onChange={(e) => page(i, { b: e.target.value })} />
        <label className="lemon"><small>A line in lemon ink. They must rub it to read it.</small><input value={x.s} maxLength="200" onChange={(e) => page(i, { s: e.target.value })} /></label>
        {i === l.L.length - 1 && <label className="sign"><input value={l.from} maxLength="40" aria-label="Your name" placeholder="Your name" onChange={(e) => set({ from: e.target.value })} autoComplete="off" /></label>}
      </section>)}
      {l.L.length < 8 && <p className="add"><button className="btn thin" onClick={() => set({ L: [...l.L, { t: '', b: '', s: '' }].map((x, i) => ({ ...x, t: x.t || (l.L.length === 1 && i === 0 ? '' : x.t) })) })}>{many ? 'Add another letter' : 'Add a letter for another moment'}</button></p>}
      <section className="slip">
        <h2>When may they open it?</h2><Pick name="When may they open it?" list={[['now', 'Any time'], ['date', 'On a date'], ['word', 'With a secret word']]} on={l.when} set={(when) => set({ when })} />
        {l.when === 'date' && <><label>Not before<input type="date" min={today()} value={l.d} onChange={(e) => set({ d: e.target.value })} /></label><p className="hint">They see the letter and the days left. It is a promise, not a lock: someone who knows computers could read it early.</p></>}
        {l.when === 'word' && <><label>The word<input value={l.w} maxLength="60" autoComplete="off" autoCapitalize="none" onChange={(e) => set({ w: e.target.value })} /></label><label>A hint for them<input value={l.h} maxLength="100" placeholder="The street where we met" onChange={(e) => set({ h: e.target.value })} /></label><p className="hint">This one is a real lock. Without the word nobody can read it, and nobody can bring it back, so tell them the word yourself.</p></>}
        <h2>Paper and ink</h2><Pick name="Paper" list={Object.entries(PAPERS)} on={l.k} set={(k) => set({ k })} /><div className="inks" role="group" aria-label="Ink">{INKS.map(([c, n], i) => <button key={n} aria-label={n} aria-pressed={l.i === i} style={{ '--c': c }} onClick={() => set({ i })} />)}</div>
        <h2>Stamp</h2><div className="stamps" role="group" aria-label="Stamp">{Object.keys(PICS).map((p) => <button key={p} aria-label={p} aria-pressed={l.st.p === p} onClick={() => set({ st: { p } })}><Stamp st={{ p }} /></button>)}<button className="mine" aria-pressed={!!l.st.b} onClick={() => file.current.click()}>{l.st.b ? <Stamp st={l.st} /> : null}<span>{l.st.b ? 'Change photo' : 'Your photo on the stamp'}</span></button><input ref={file} type="file" accept="image/*" hidden onChange={photo} /></div>
        <p><button className="btn red" disabled={!ok || busy} onClick={close}>{busy ? 'Sealing…' : many ? `Seal ${full.length} letters` : 'Seal it'}</button></p>
        {!ok && full.length > 0 && <p className="hint">{l.when === 'date' && !l.d ? 'Choose the date.' : l.when === 'word' && word(l.w).length < 3 ? 'The word needs at least three letters.' : 'Say when each letter may be opened.'}</p>}
        {told && !url && <p role="status" className="hint">{told}</p>}
      </section>
      {url && <section className="sealed" ref={done}><Front l={{ ...l, m: today() }} /><div className="acts"><button className="btn red" onClick={share}>Send it</button><button className="btn thin" onClick={() => copy(url)}>Copy the link</button>{url.length < 1300 && <button className="btn thin" aria-expanded={code} onClick={() => setCode(!code)}>Code for a gift tag</button>}<button className="btn thin" onClick={() => open(url, '_blank', 'noopener')}>See it as they will</button></div>
        {tag && <svg className="qr" viewBox={`0 0 ${tag.length + 8} ${tag.length + 8}`} role="img" aria-label="Code that opens the letter" shapeRendering="crispEdges"><path fill="#fff" d={`M0 0h${tag.length + 8}v${tag.length + 8}H0z`} /><path d={qrPath(tag)} /></svg>}
        <p className="slip small" role="status">{told || (l.when === 'word' ? 'Tell them the word yourself, not in the same message.' : 'The whole letter is inside the link, and no copy is kept anywhere. Anyone with the link can read it.')}</p></section>}
      {old.length > 0 && <section className="slip"><details><summary>Letters you’ve sealed</summary><ul className="sent">{old.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.to || 'No name'}</a><span>{say(x.m)}{x.n > 1 ? `, ${x.n} letters` : ''}</span><button className="link" onClick={() => copy(x.url)}>Copy link</button></li>)}</ul><p className="hint">Kept only in this browser. <button className="link" onClick={() => { put('dearly_sent', []); setOld([]); }}>Clear this list</button></p></details></section>}
      <footer className="slip small"><p>Dearly has no account and no server for letters. What you write stays on this phone until you send the link.</p>{(l.L.some((x) => x.b) || l.to) && <p><button className="link" onClick={() => { set({ ...BLANK, from: l.from }); scrollTo(0, 0); }}>Start a clean sheet</button></p>}</footer>
    </div>
  </main>;
}
