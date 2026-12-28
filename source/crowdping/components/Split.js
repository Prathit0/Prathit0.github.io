'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { known } from '../lib/people';
import { load, store } from '../lib/play';
import { qr } from '../lib/qr';
import { balances, goodUpi, pack, readBill, rupees, settle, shares, toPaise, unpack, upiLink } from '../lib/split';

const KEY = 'crowdping.split', uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const fresh = (name = '') => ({ id: uid(), name, at: Date.now(), people: [], items: [], paid: [] });
const HOW = [['even', 'Equally'], ['share', 'By shares'], ['own', 'By what each had']];

export default function Split() {
  const [d, setD] = useState(null), [guest, setGuest] = useState(null), [say, setSay] = useState(null), wait = useRef(0);
  useEffect(() => {
    const raw = load(KEY, null), list = Array.isArray(raw?.list) ? raw.list.filter((s) => s && Array.isArray(s.people) && Array.isArray(s.items) && Array.isArray(s.paid)) : [];
    if (!list.length) list.push(fresh()); setD({ cur: list.some((s) => s.id === raw?.cur) ? raw.cur : list[0].id, list });
    const at = () => { if (location.hash.startsWith('#s=')) { const g = unpack(location.hash.slice(3), uid); if (g) setGuest(g); else tell('That link is cut short. Ask your friend to send it again.'); } };
    at(); addEventListener('hashchange', at); return () => removeEventListener('hashchange', at);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tell = (text, undo) => { setSay({ text, undo }); clearTimeout(wait.current); wait.current = setTimeout(() => setSay(null), 6000); };
  const keep = (n) => { setD(n); store(KEY, n); };
  if (!d) return <main className="sp"><h1>Split the bill</h1></main>;
  const leave = () => { setGuest(null); window.history.replaceState(null, '', location.pathname); };
  const s = guest || d.list.find((x) => x.id === d.cur), put = (c, text) => { const was = s, n = { ...s, ...c }; if (guest) { setGuest(n); return; } keep({ ...d, list: d.list.map((x) => (x.id === s.id ? n : x)) }); if (text) tell(text, () => { setD((o) => { const y = { ...o, list: o.list.map((x) => (x.id === was.id ? was : x)) }; store(KEY, y); return y; }); setSay(null); }); };
  return <main className="sp">
    {guest && <div className="note"><p><b>A friend sent you this split.</b> Look through it, or keep a copy on this phone to add to it.</p><div className="acts"><button className="b" onClick={() => { keep({ cur: guest.id, list: [guest, ...d.list.filter((x) => x.people.length)] }); leave(); tell('Kept on this phone.'); }}>Keep a copy</button><button className="lnk" onClick={leave}>Back to mine</button></div></div>}
    <One key={s.id} {...{ s, put, tell }} />
    {!guest && (d.list.length > 1 || s.items.length > 0) && <section className="more"><h2>Your splits</h2><ul>{d.list.map((x) => <li key={x.id}><button aria-current={x.id === s.id ? 'true' : undefined} onClick={() => { keep({ ...d, cur: x.id }); scrollTo(0, 0); }}>{x.name || 'No name yet'}<span>{rupees(x.items.reduce((a, y) => a + y.amt, 0))}</span></button>{d.list.length > 1 && <button className="lnk" aria-label={`Delete ${x.name || 'this split'}`} onClick={() => { const list = d.list.filter((y) => y.id !== x.id); keep({ cur: x.id === d.cur ? list[0].id : d.cur, list }); tell('Deleted.', () => { keep(d); setSay(null); }); }}>Delete</button>}</li>)}</ul>
      <button className="b line" onClick={() => { const n = { ...fresh(), people: [] }; keep({ cur: n.id, list: [n, ...d.list.filter((x) => x.people.length || x.items.length)] }); scrollTo(0, 0); }}>Start a new split</button></section>}
    {say && <div className="say" role="status">{say.text}{say.undo && <button onClick={say.undo}>Undo</button>}</div>}
  </main>;
}

function One({ s, put, tell }) {
  const [names, setNames] = useState(''), [who, setWho] = useState(null), [t, setT] = useState(''), [by, setBy] = useState(''), [off, setOff] = useState([]), [how, setHow] = useState('even'), [part, setPart] = useState({}), [open, setOpen] = useState(null), [pay, setPay] = useState(null), [others, setOthers] = useState([]);
  useEffect(() => { setOthers(known()); }, [s.people.length]);
  const P = Object.fromEntries(s.people.map((p) => [p.id, p])), total = s.items.reduce((a, x) => a + x.amt, 0), b = useMemo(() => balances(s), [s]), due = useMemo(() => settle(b), [b]);
  const addPeople = (list) => { const add = list.map((x) => x.trim().slice(0, 20)).filter((x, i, a) => x && a.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i && !s.people.some((p) => p.name.toLowerCase() === x.toLowerCase())).slice(0, 40 - s.people.length).map((name) => ({ id: uid(), name, upi: load('crowdping.upi', {})?.[name.toLowerCase()] || '' })); if (add.length) put({ people: [...s.people, ...add] }); };
  const r = readBill(t, s.people), payer = by || r.by || s.items[0]?.by || s.people[0]?.id, inn = s.people.filter((p) => !off.includes(p.id)).map((p) => p.id);
  const val = (id) => (how === 'share' ? Number(part[id] ?? 1) : toPaise(part[id])), known1 = how !== 'own' || inn.some((id) => val(id) > 0);
  const add = (e) => { e.preventDefault(); if (!r.amt || !inn.length || !known1) return; put({ items: [{ id: uid(), what: r.what || 'Bill', amt: r.amt, by: payer, for: inn, how, part: how === 'even' ? {} : Object.fromEntries(inn.map((id) => [id, val(id)])) }, ...s.items] }, `${r.what || 'Bill'}, ${rupees(r.amt)}, paid by ${P[payer].name}.`); setT(''); setOff([]); setHow('even'); setPart({}); setBy(''); };
  const gone = (id) => s.items.some((x) => x.by === id || x.for.includes(id)) || s.paid.some((x) => x.from === id || x.to === id);
  const link = () => `${location.origin}${location.pathname}#s=${pack(s)}`;
  const text = () => `${s.name || 'Our split'}: ${rupees(total)} for ${s.people.length} people\n${due.length ? due.map((x) => `${P[x.from].name} pays ${P[x.to].name} ${rupees(x.amt)}${P[x.to].upi ? ` (${P[x.to].upi})` : ''}`).join('\n') : 'Everyone is settled.'}\n\nEvery bill: ${link()}`;
  const send = async () => { const m = text(); if (navigator.share) { try { await navigator.share({ text: m }); } catch { /* closed */ } } else { try { await navigator.clipboard.writeText(m); tell('Copied. Paste it in your group.'); } catch { tell('Your browser blocked copying.'); } } };
  const ready = s.people.length > 1;
  return <>
    <h1 className="vh">{s.name || 'Split the bill'}</h1>
    <input className="ttl" aria-label="Name of this split" placeholder="Split the bill" value={s.name} maxLength={40} onChange={(e) => put({ name: e.target.value })} />
    <section><h2>{s.people.length ? `${s.people.length} ${s.people.length === 1 ? 'person' : 'people'}` : 'Who is in?'}</h2>
      {s.people.length > 0 && <ul className="chips">{s.people.map((p) => <li key={p.id}><button onClick={() => setWho(p.id)}>{p.name}{b[p.id] !== 0 && <span data-up={b[p.id] > 0}>{b[p.id] > 0 ? 'gets' : 'owes'} {rupees(Math.abs(b[p.id]))}</span>}</button></li>)}</ul>}
      <form className="line2" onSubmit={(e) => { e.preventDefault(); addPeople(names.split(',')); setNames(''); }}><input value={names} onChange={(e) => setNames(e.target.value)} placeholder="Names, with commas" aria-label="Add people" autoComplete="off" enterKeyHint="done" /><button className="b">Add</button></form>
      {others.some((x) => !s.people.some((p) => p.name.toLowerCase() === x.toLowerCase())) && s.people.length < 8 && <div className="from"><span>From your crew and games</span>{others.filter((x) => !s.people.some((p) => p.name.toLowerCase() === x.toLowerCase())).slice(0, 8).map((x) => <button key={x} onClick={() => addPeople([x])}>{x}</button>)}</div>}
    </section>
    {ready && <form className="bill" onSubmit={add}><h2>Add a bill</h2>
      <div className="line2"><input value={t} onChange={(e) => setT(e.target.value)} placeholder="pizza 1200" aria-label="What and how much" autoComplete="off" enterKeyHint="done" /><button className="b" disabled={!r.amt || !inn.length || !known1}>Add</button></div>
      {t.trim() && <p className="read" role="status">{r.amt ? `${r.what || 'Bill'}, ${rupees(r.amt)}` : 'Type the amount too, like pizza 1200.'}</p>}
      <fieldset><legend>Paid by</legend>{s.people.map((p) => <button type="button" key={p.id} aria-pressed={payer === p.id} onClick={() => setBy(p.id)}>{p.name}</button>)}</fieldset>
      <fieldset><legend>For</legend>{s.people.map((p) => <button type="button" key={p.id} aria-pressed={!off.includes(p.id)} onClick={() => setOff(off.includes(p.id) ? off.filter((x) => x !== p.id) : [...off, p.id])}>{p.name}</button>)}</fieldset>
      <fieldset><legend>Split</legend>{HOW.map(([k, n]) => <button type="button" key={k} aria-pressed={how === k} onClick={() => { setHow(k); setPart({}); }}>{n}</button>)}</fieldset>
      {how !== 'even' && <div className="parts">{inn.map((id) => <label key={id}>{P[id].name}<input inputMode="decimal" value={part[id] ?? (how === 'share' ? '1' : '')} placeholder={how === 'own' ? '₹' : ''} onChange={(e) => setPart({ ...part, [id]: e.target.value.replace(/[^\d.]/g, '') })} /></label>)}<p>{how === 'share' ? 'Give a couple 2, or a child 0.5.' : 'Type what each one’s own food and drinks cost. Tax and tip are spread to match.'}</p></div>}
    </form>}
    {s.items.length > 0 && <section><h2>{due.length ? `${due.length} ${due.length === 1 ? 'payment settles' : 'payments settle'} it` : 'Everyone is settled'}</h2>
      <ul className="due">{due.map((x) => <li key={x.from + x.to}><p><b>{P[x.from].name}</b> pays <b>{P[x.to].name}</b></p><strong>{rupees(x.amt)}</strong><div className="acts"><button className="b" onClick={() => setPay(x)}>Show UPI code</button><button className="lnk" onClick={() => put({ paid: [...s.paid, { ...x, at: Date.now() }] }, `${P[x.from].name} has paid ${P[x.to].name}.`)}>Paid</button></div></li>)}</ul>
      {s.paid.length > 0 && <ul className="done">{s.paid.map((x, i) => <li key={i}>{P[x.from]?.name} paid {P[x.to]?.name} {rupees(x.amt)}<button className="lnk" onClick={() => put({ paid: s.paid.filter((_, k) => k !== i) })}>Undo</button></li>)}</ul>}
      <div className="acts"><button className="b line" onClick={send}>Send to the group</button><a className="lnk" href="/play/pick/">Let the phone pick who pays</a></div></section>}
    {s.items.length > 0 && <section><h2>{rupees(total)} in {s.items.length} {s.items.length === 1 ? 'bill' : 'bills'}</h2><ul className="items">{s.items.map((x) => { const sh = shares(x); return <li key={x.id}><button aria-expanded={open === x.id} onClick={() => setOpen(open === x.id ? null : x.id)}><b>{x.what}</b><span>{P[x.by]?.name} paid, {x.for.length === s.people.length ? 'for everyone' : `for ${x.for.map((f) => P[f]?.name).join(', ')}`}</span></button><strong>{rupees(x.amt)}</strong>{open === x.id && <div className="in"><p>{Object.entries(sh).map(([k, v]) => `${P[k]?.name} ${rupees(v)}`).join(', ')}</p><button className="lnk" onClick={() => put({ items: s.items.filter((y) => y.id !== x.id) }, 'Bill deleted.')}>Delete this bill</button></div>}</li>; })}</ul></section>}
    {who && P[who] && <Person p={P[who]} fixed={gone(who)} close={() => setWho(null)} keep={(n) => { put({ people: s.people.map((p) => (p.id === n.id ? n : p)) }); if (n.upi) store('crowdping.upi', { ...load('crowdping.upi', {}), [n.name.toLowerCase()]: n.upi }); setWho(null); }} drop={() => { put({ people: s.people.filter((p) => p.id !== who) }); setWho(null); }} />}
    {pay && <Pay x={pay} from={P[pay.from]} to={P[pay.to]} note={s.name} close={() => setPay(null)} upi={(v) => { put({ people: s.people.map((p) => (p.id === pay.to ? { ...p, upi: v } : p)) }); store('crowdping.upi', { ...load('crowdping.upi', {}), [P[pay.to].name.toLowerCase()]: v }); }} done={() => { put({ paid: [...s.paid, { ...pay, at: Date.now() }] }, `${P[pay.from].name} has paid ${P[pay.to].name}.`); setPay(null); }} />}
  </>;
}
function Panel({ title, close, children }) {
  const box = useRef(null); useEffect(() => { if (!box.current.open) box.current.showModal(); }, []);
  return <dialog className="panel" ref={box} onClose={close} onClick={(e) => { if (e.target === box.current) box.current.close(); }} aria-label={title}><div><div className="top"><h2>{title}</h2><button className="lnk" onClick={() => box.current.close()}>Close</button></div>{children}</div></dialog>;
}
function Person({ p, fixed, keep, drop, close }) {
  const [n, setN] = useState(p.name), [u, setU] = useState(p.upi || ''), bad = u.trim() && !goodUpi(u.trim());
  return <Panel title={p.name} close={close}><form onSubmit={(e) => { e.preventDefault(); if (!bad) keep({ ...p, name: n.trim().slice(0, 20) || p.name, upi: u.trim() }); }}>
    <label>Name<input value={n} maxLength={20} onChange={(e) => setN(e.target.value)} /></label><label>UPI ID, so others can pay them<input value={u} placeholder="name@bank" autoCapitalize="none" autoCorrect="off" spellCheck="false" inputMode="email" onChange={(e) => setU(e.target.value)} /></label>
    {bad && <p>A UPI ID looks like name@bank.</p>}<div className="acts"><button className="b" disabled={!!bad}>Save</button>{!fixed && <button type="button" className="lnk" onClick={drop}>Remove</button>}</div>{fixed && <p className="small">{p.name} is in a bill, so they can't be removed.</p>}</form></Panel>;
}
function Pay({ x, from, to, note, close, upi, done }) {
  const [u, setU] = useState(''), url = goodUpi(to.upi) ? upiLink(to, x.amt, note || 'Split') : '', m = useMemo(() => (url ? qr(url) : null), [url]);
  return <Panel title={`${rupees(x.amt)} to ${to.name}`} close={close}>
    {m ? <><svg className="qr" viewBox={`0 0 ${m.length + 8} ${m.length + 8}`} role="img" aria-label={`UPI code to pay ${to.name} ${rupees(x.amt)}`}><path fill="#fff" d={`M0 0h${m.length + 8}v${m.length + 8}H0z`} /><path fill="#000" shapeRendering="crispEdges" d={m.map((row, r) => row.map((v, c) => (v ? `M${c + 4} ${r + 4}h1v1h-1z` : '')).join('')).join('')} /></svg>
      <p>{from.name}, scan this with any UPI app. Before you pay, check that the app shows {to.name}'s own name and {rupees(x.amt)}.</p><p className="small">{to.upi}</p><div className="acts"><button className="b" onClick={done}>Paid</button><a className="lnk" href={url}>Open the UPI app on this phone</a></div></>
      : <form onSubmit={(e) => { e.preventDefault(); if (goodUpi(u.trim())) upi(u.trim()); }}><label>{to.name}'s UPI ID<input value={u} placeholder="name@bank" autoCapitalize="none" autoCorrect="off" spellCheck="false" inputMode="email" onChange={(e) => setU(e.target.value)} /></label><p className="small">You will find it in {to.name}'s UPI app, under profile. It is saved on this phone, and it goes along when you send the split to the group.</p><div className="acts"><button className="b" disabled={!goodUpi(u.trim())}>Make the code</button><button type="button" className="lnk" onClick={done}>Paid in cash</button></div></form>}
  </Panel>;
}
