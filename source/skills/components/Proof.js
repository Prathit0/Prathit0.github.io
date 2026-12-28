'use client';
import { useEffect, useState } from 'react';
import all from '../data/index.json';
import { pack, unpack, wa, mobile } from '../lib/link';
import { loadProof, saveProof } from '../lib/store';
import { Out, base } from './Bits';

const web = (u) => { let s = String(u || '').trim(); if (!s) return ''; if (!/^https?:\/\//i.test(s)) s = 'https://' + s; try { const x = new URL(s); return /^https?:$/.test(x.protocol) && x.hostname.includes('.') ? x.href : ''; } catch { return ''; } };
const mail = (m) => /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(m || '');
const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const clean = (o) => o && typeof o === 'object' ? { name: str(o.name, 60), can: str(o.can, 90), city: str(o.city, 60), phone: str(o.phone, 20), mail: str(o.mail, 80), items: (Array.isArray(o.items) ? o.items : []).slice(0, 6).map((x) => ({ t: str(x?.t, 90), u: str(x?.u, 400), d: str(x?.d, 240) })).filter((x) => x.t || x.u) } : null;
function Card({ p }) {
  return <div className="bib proof"><span className="pins" aria-hidden="true"><i /><i /><i /><i /></span><div className="who"><h1>{p.name}</h1><p>{p.can}</p>{p.city && <p>{p.city}</p>}</div>
    <ol>{p.items.map((x, i) => { const u = web(x.u); return <li key={i}><h2>{u ? <Out href={u}>{x.t || new URL(u).hostname}</Out> : x.t}</h2>{x.d && <p>{x.d}</p>}{u && <small>{new URL(u).hostname.replace(/^www\./, '')}</small>}</li>; })}</ol>
    {(mobile(p.phone) || mail(p.mail)) && <p className="touch">{mobile(p.phone) && <Out cls="btn" href={wa(p.phone, `Hello ${p.name}, I saw your proof page.`)}>WhatsApp</Out>}{mail(p.mail) && <a className="btn thin" href={`mailto:${p.mail}`}>{p.mail}</a>}</p>}</div>;
}
export default function Proof() {
  const [seen, setSeen] = useState(null), [p, setP] = useState(null), [told, setTold] = useState('');
  useEffect(() => { const go = async () => { const h = location.hash.slice(1); if (h && !h.startsWith('new')) { const o = clean(await unpack(h)); if (o && o.name) { setSeen(o); return; } setTold('This link is cut short. Ask for it again.'); } setSeen(null); const mine = loadProof(), s = all.find((x) => x.k === h.slice(4)); setP(s && !mine.can ? { ...mine, can: s.n.replace(/\s*\(.*?\)/g, '') } : mine); }; go(); addEventListener('hashchange', go); return () => removeEventListener('hashchange', go); }, []);
  const head = <header className="bar"><a className="logo" href={`${base}/`}>Skill to Work</a></header>;
  if (seen) return <main className="one">{head}<section className="lap"><Card p={seen} /></section><article className="paper"><p>{seen.name} made this page. Open each piece of work and judge it yourself.</p><p className="end"><a href={`${base}/proof/`}>Make your own proof page</a></p></article></main>;
  if (!p) return <main className="one">{head}</main>;
  const put = (patch) => { const n = { ...p, ...patch }; setP(n); saveProof(n); setTold(''); }, item = (i, patch) => put({ items: p.items.map((x, k) => k === i ? { ...x, ...patch } : x) });
  const good = p.items.filter((x) => x.t.trim() || web(x.u)), ready = p.name.trim() && p.can.trim() && good.length, bad = p.items.some((x) => x.u.trim() && !web(x.u));
  const link = async () => `${location.origin}${base}/proof/#${await pack({ ...p, items: good })}`;
  const share = async () => { const url = await link(); try { if (navigator.share) await navigator.share({ title: `${p.name}: ${p.can}`, url }); else { await navigator.clipboard.writeText(url); setTold('Link copied.'); } } catch (e) { if (e.name !== 'AbortError') setTold(url); } };
  return <main className="one">{head}
    <section className="lap run"><h1>Show your work</h1><p>One page with your best pieces. Send the link instead of a long CV.</p></section>
    <article className="paper">{told && <p role="status" className="note">{told}</p>}
      <div className="set two"><label>Your name<input value={p.name} maxLength="60" onChange={(e) => put({ name: e.target.value })} autoComplete="name" /></label><label>What you can do<input value={p.can} maxLength="90" placeholder="Excel reports and dashboards" onChange={(e) => put({ can: e.target.value })} /></label><label>City<input value={p.city} maxLength="60" onChange={(e) => put({ city: e.target.value })} /></label><label>WhatsApp number<input value={p.phone} inputMode="tel" maxLength="20" onChange={(e) => put({ phone: e.target.value })} /></label><label>Email<input value={p.mail} inputMode="email" maxLength="80" onChange={(e) => put({ mail: e.target.value })} /></label></div>
      {p.items.map((x, i) => <fieldset key={i}><legend>Piece {i + 1}</legend><label>What it is<input value={x.t} maxLength="90" placeholder="Sales dashboard for a tile shop" onChange={(e) => item(i, { t: e.target.value })} /></label><label>Link to it<input value={x.u} inputMode="url" maxLength="400" placeholder="Drive, YouTube, GitHub, Instagram" onChange={(e) => item(i, { u: e.target.value })} /></label><label>What you did and what changed<textarea rows="2" value={x.d} maxLength="240" onChange={(e) => item(i, { d: e.target.value })} /></label>{p.items.length > 1 && <button className="link" onClick={() => put({ items: p.items.filter((_, k) => k !== i) })}>Remove</button>}</fieldset>)}
      {p.items.length < 6 && <p><button className="btn thin" onClick={() => put({ items: [...p.items, { t: '', u: '', d: '' }] })}>Add a piece</button></p>}
      {bad && <p className="note">One link doesn’t look right.</p>}
      <p className="acts"><button className="btn" disabled={!ready} onClick={share}>Share my page</button>{ready && <button className="btn thin" onClick={async () => { location.href = await link(); }}>See it</button>}</p>
      <p className="end">Everything on the page sits inside the link, so nothing is uploaded. Anyone who has the link can read it, your number too. If you change something, send the new link.</p>
    </article>
  </main>;
}
