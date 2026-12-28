'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ASK, CHECKED, PAPERS, START } from '../data/papers';
import { copy, load, put, restore, shrink, wipe } from '../lib/db';
import { DATE, ics, note, order, plate, say, today, wall } from '../lib/wall';

const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); };
function Pic({ b, alt, cls }) { const [u, setU] = useState(''); useEffect(() => { const x = URL.createObjectURL(b); setU(x); return () => URL.revokeObjectURL(x); }, [b]); return u ? <img src={u} alt={alt} className={cls} /> : null; }
function Sheet({ title, close, children, full }) { const box = useRef(null); useEffect(() => { const e = box.current; if (!e.open) e.showModal(); return () => e.close(); }, []); return <dialog ref={box} className={full ? 'show' : 'sheet'} aria-label={title} onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === box.current && !full) close(); }}>{full ? children : <div><header><h2>{title}</h2><button className="x" onClick={close} aria-label="Close">×</button></header>{children}</div>}</dialog>; }

function Frame({ p, open }) {
  return <li className={p.state}><button onClick={open} aria-label={`${p.name}. ${plate(p)}`}><span className="nail" aria-hidden="true" />{p.state === 'gap' ? <span className="patch"><b>{p.name}</b></span> : <span className="frame"><span className="mat">{p.m.pics?.[0] ? <Pic b={p.m.pics[0]} alt="" /> : null}<b>{p.name}</b></span></span>}<span className="plate">{plate(p)}</span></button></li>;
}
function Place({ place, done }) {
  const [name, setName] = useState(place?.name || ''), [a, setA] = useState({ ...START, ...(place?.a || {}) });
  return <div className="card"><h2>About your place</h2><label className="field">Its name<input value={name} maxLength="60" onChange={(e) => setName(e.target.value)} placeholder="Café Bahar" /></label>
    {ASK.map(([k, q, list]) => <fieldset key={k}><legend>{q}</legend><div className="chips">{list.map(([v, t]) => <button key={v} type="button" aria-pressed={a[k] === v} onClick={() => setA({ ...a, [k]: v })}>{t}</button>)}</div></fieldset>)}
    <button className="btn" onClick={() => done({ name: name.trim(), a })}>Show my wall</button></div>;
}
function Paper({ p, set, close, drop }) {
  const file = useRef(null), [busy, setBusy] = useState(false), m = p.m, put_ = (x) => set({ ...m, ...x });
  const add = async (e) => { const f = [...e.target.files].slice(0, 6); e.target.value = ''; setBusy(true); const pics = []; for (const x of f) try { pics.push(await shrink(x)); } catch { /* not a picture */ } setBusy(false); if (pics.length) put_({ have: true, pics: [...(m.pics || []), ...pics].slice(0, 8), ...(!m.till && p.due ? { till: p.due } : {}) }); };
  return <Sheet title={p.name} close={close}>
    {p.about && <p>{p.about}</p>}{p.by && <p className="by">From: {p.by}</p>}
    {p.docs.length > 0 && <><h3>Keep ready</h3><ul className="docs">{p.docs.map((d) => <li key={d}>{d}</li>)}</ul></>}
    {(p.go || p.src) && <p className="links">{p.go && <a href={p.go[1]} target="_blank" rel="noopener noreferrer">{p.go[0]}</a>}{p.src && <a href={p.src[1]} target="_blank" rel="noopener noreferrer">Source: {p.src[0]}</a>}</p>}
    {!p.own && <p className={`trust${p.sure ? ' yes' : ''}`}>{p.ask ? 'Not settled. Ask the office first.' : p.sure ? `Checked on ${CHECKED}.` : 'A long-standing rule that we did not re-check. Confirm it with the office.'}</p>}
    <div className="have"><label className="tick"><input type="checkbox" checked={!!m.have} onChange={(e) => put_({ have: e.target.checked, ...(e.target.checked && !m.till && p.due ? { till: p.due } : {}) })} /><span>I have this</span></label>
      {p.date && <label className="field">{p.date}<input type="date" value={m.till || ''} onChange={(e) => put_({ till: DATE.test(e.target.value) ? e.target.value : '', ...(e.target.value ? { have: true } : {}) })} /></label>}
      <label className="field">Number on it<input value={m.no || ''} maxLength="60" onChange={(e) => put_({ no: e.target.value })} /></label>
      <div className="pics">{(m.pics || []).map((b, i) => <span key={i}><Pic b={b} alt={`Page ${i + 1} of ${p.name}`} /><button onClick={() => put_({ pics: m.pics.filter((_, k) => k !== i) })} aria-label={`Remove page ${i + 1}`}>×</button></span>)}<button className="btn thin" disabled={busy} onClick={() => file.current.click()}>{busy ? 'Adding…' : m.pics?.length ? 'Add a page' : 'Add a photo of it'}</button><input ref={file} type="file" accept="image/*" multiple hidden onChange={add} /></div></div>
    <p className="foot"><button className="link" onClick={drop}>{p.own ? 'Remove this paper' : 'This doesn’t apply to me'}</button></p>
  </Sheet>;
}
function Inspector({ list, place, close }) {
  const [i, setI] = useState(0), rank = (p) => (PAPERS.findIndex((x) => x.id === p.id) + 99) % 99, pages = list.filter((p) => p.m.have).sort((a, b) => rank(a) - rank(b)).flatMap((p) => (p.m.pics?.length ? p.m.pics : [null]).map((b, n) => ({ p, b, n }))), x = pages[i], go = (d) => setI(Math.max(0, Math.min(pages.length - 1, i + d))), at = useRef(null);
  return <Sheet title="Papers" close={close} full><div className="pages" onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }} onTouchStart={(e) => { at.current = e.touches.length === 1 ? e.touches[0].clientX : null; }} onTouchEnd={(e) => { if (at.current === null) return; const d = e.changedTouches[0].clientX - at.current; if (Math.abs(d) > 60) go(d < 0 ? 1 : -1); }}>
    <header><h2>{place || 'Our papers'}</h2><button className="x" onClick={close} aria-label="Close">×</button></header>
    {x ? <><div className="big">{x.b ? <Pic b={x.b} alt={x.p.name} /> : <p>No photo added yet</p>}</div><footer><div><h3>{x.p.name}</h3><p>{x.p.m.no && <>No. {x.p.m.no}<br /></>}{x.p.till ? `${x.p.date || 'Valid until'} ${say(x.p.till)}` : ''}</p></div><div className="turn"><button onClick={() => go(-1)} disabled={!i} aria-label="Previous">‹</button><span>{i + 1} of {pages.length}</span><button onClick={() => go(1)} disabled={i === pages.length - 1} aria-label="Next">›</button></div></footer></> : <div className="big"><p>Mark the papers you have, and add a photo of each.</p></div>}
  </div></Sheet>;
}

export default function App() {
  const [o, setO] = useState(null), [see, setSee] = useState(''), [told, setTold] = useState(''), [now, setNow] = useState(''), [add, setAdd] = useState(''), file = useRef(null);
  useEffect(() => { setNow(today()); load().then((x) => setO((c) => c || x)); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE}/sw.js`).catch(() => {}); }, []);
  // The questions are in the page itself, so they show at once. A phone that already has a wall doesn't see them flash by.
  useEffect(() => { if (!o) return; const d = document.documentElement; try { if (o.place) localStorage.setItem('licencestack_open', '1'); else localStorage.removeItem('licencestack_open'); } catch { /* the questions will flash by */ } if (o.place) d.dataset.open = '1'; else delete d.dataset.open; }, [o]);
  const list = useMemo(() => o?.place && now ? order(wall({ ...START, ...o.place.a }, o.mine, now)) : [], [o, now]);
  const setPaper = (id, m) => { setO({ ...o, mine: { ...o.mine, [id]: m } }); put(id, m).then((ok) => { if (!ok) setTold('This phone has no space left, so that change is not saved.'); }); }, keep = (place) => { setO({ mine: {}, ...o, place }); put('place', place); setSee(''); scrollTo(0, 0); document.querySelector('.sign h1')?.focus({ preventScroll: true }); };
  const p = list.find((x) => x.id === see), have = list.filter((x) => x.m.have).length, due = list.filter((x) => x.state === 'late' || x.state === 'soon'), gaps = list.filter((x) => x.state === 'gap' && !x.ask).length, name = o?.place?.name;
  const share = async () => { const t = note(list, name); try { if (navigator.share) await navigator.share({ text: t }); else window.open(`https://wa.me/?text=${encodeURIComponent(t)}`, '_blank', 'noopener'); } catch { /* closed */ } };
  return <main>
    <header className="sign"><h1 tabIndex={-1}>{name || 'LicenceStack'}</h1><p>{o?.place ? (due.length ? `${due.length} ${due.length === 1 ? 'paper needs' : 'papers need'} you now.` : gaps ? `${have} on the wall, ${gaps} still to get.` : 'Every paper is on the wall.') : 'Every paper your kitchen in Mumbai needs, on one wall.'}</p></header>
    <div className="room">
      {!o?.place && <div className="first"><Place done={keep} /></div>}
      {o?.place && <><div className="acts"><button className="btn red" onClick={() => setSee('inspector')}>An inspector is here</button><button className="btn thin" onClick={() => setSee('place')}>About your place</button></div>
        <ul className="wall">{list.map((x) => <Frame key={x.id} p={x} open={() => setSee(x.id)} />)}<li className="new"><button onClick={() => setSee('new')}><span className="patch"><b>Add another paper</b></span></button></li></ul></>}
      {told && <p className="card" role="status">{told}</p>}
    </div>
    <footer className="floor"><div className="card">
      {o?.place && <><p className="acts"><button className="btn thin" disabled={!list.some((x) => x.till)} onClick={() => save(new Blob([ics(list, name)], { type: 'text/calendar' }), 'licences.ics')}>Dates to my calendar</button><button className="btn thin" onClick={share}>Send the list to my manager</button></p><p className="small">The calendar warns you 30 days, 7 days and 1 day before.</p>
        <details><summary>Copy, new phone and hidden papers</summary><p className="acts"><button className="btn thin" onClick={async () => save(await copy(o), `licencestack-${now}.json`)}>Save a copy</button><button className="btn thin" onClick={() => file.current.click()}>Bring back a copy</button><input ref={file} type="file" accept=".json,application/json" hidden onChange={async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (Object.keys(o.mine).length && !confirm('This replaces the wall on this phone.')) return; try { setO(await restore(f)); setTold('Your copy is back on the wall.'); } catch { setTold('That file is not a LicenceStack copy.'); } }} />{Object.values(o.mine).some((m) => m.hide) && <button className="btn thin" onClick={() => { const mine = Object.fromEntries(Object.entries(o.mine).map(([k, m]) => [k, { ...m, hide: false }])); setO({ ...o, mine }); Object.entries(mine).forEach(([k, m]) => put(k, m)); }}>Bring back hidden papers</button>}<button className="link" onClick={() => { if (confirm('Take down the whole wall? The photos on this phone go too.')) { wipe(); setO({ mine: {} }); scrollTo(0, 0); } }}>Take down the wall</button></p></details></>}
      <p>This is a starting list for Greater Mumbai, not legal advice. Each paper says where its rule was read, or that it still needs confirming. Everything you add stays on this phone.</p></div></footer>
    {see === 'place' && <Sheet title="About your place" close={() => setSee('')}><Place place={o.place} done={keep} /></Sheet>}
    {see === 'inspector' && <Inspector list={list} place={name} close={() => setSee('')} />}
    {see === 'new' && <Sheet title="Add another paper" close={() => setSee('')}><form onSubmit={(e) => { e.preventDefault(); const id = `x${Date.now().toString(36)}`; setPaper(id, { name: add.trim(), have: true }); setAdd(''); setSee(id); }}><label className="field">What is it?<input value={add} maxLength="80" onChange={(e) => setAdd(e.target.value)} placeholder="Lease, insurance, pest control" /></label><p><button className="btn" disabled={!add.trim()}>Hang it</button></p></form></Sheet>}
    {p && <Paper key={p.id} p={p} close={() => setSee('')} set={(m) => setPaper(p.id, m)} drop={() => { setSee(''); if (p.own) { const { [p.id]: gone, ...mine } = o.mine; setO({ ...o, mine }); put(p.id, null); } else setPaper(p.id, { ...p.m, hide: true }); }} />}
  </main>;
}
