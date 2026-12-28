'use client';
import { useEffect, useState } from 'react';
import { UPI, mobile, unpack, wa } from '../lib/link';
import { round } from '../lib/read';
import { Board, rs, send } from './Bits';

// The shop's own page: pick things, and the order goes to the shopkeeper's WhatsApp.
export default function Dukaan() {
  const [o, setO] = useState(undefined), [n, setN] = useState({}), [who, setWho] = useState({ name: '', at: '' }), [q, setQ] = useState('');
  useEffect(() => { try { const w = JSON.parse(localStorage.getItem('kirana_customer')); if (w) setWho({ name: String(w.name || ''), at: String(w.at || '') }); } catch { /* first visit */ } const go = () => unpack(location.hash.slice(1)).then((x) => setO(x && mobile(x.p) && typeof x.s === 'string' && Array.isArray(x.i) ? { shop: x.s.slice(0, 60), phone: x.p, upi: UPI.test(x.u) ? x.u : '', en: x.l === 'en', items: x.i.filter((i) => Array.isArray(i) && typeof i[0] === 'string' && +i[1] > 0).slice(0, 100).map((i) => [i[0].slice(0, 60), +i[1]]) } : null)); go(); addEventListener('hashchange', go); return () => removeEventListener('hashchange', go); }, []);
  if (o === undefined) return <main className="wait" />;
  if (!o) return <main className="public"><h1 className="h">यह लिंक अधूरा है</h1><p>दुकान से नया लिंक माँग लीजिए। <span lang="en">This link is incomplete. Ask the shop to send it again.</span></p></main>;
  const t = (h, e) => (o.en ? e : h), cart = o.items.map(([name, price], i) => ({ name, price, n: n[i] || 0 })).filter((x) => x.n), total = round(cart.reduce((a, x) => a + x.n * x.price, 0)), shown = o.items.map((x, i) => [...x, i]).filter(([name]) => name.toLowerCase().includes(q.trim().toLowerCase())), step = (i, k) => setN((s) => ({ ...s, [i]: Math.max(0, Math.min(99, (s[i] || 0) + k)) }));
  const order = (e) => { e.preventDefault(); if (!cart.length || !who.name.trim()) return; try { localStorage.setItem('kirana_customer', JSON.stringify(who)); } catch { /* it just will not be remembered */ } send(wa(o.phone, [`${t('ऑर्डर', 'Order')}: ${o.shop}`, ...cart.map((x, i) => `${i + 1}. ${x.name} × ${x.n} = ₹${round(x.n * x.price)}`), `${t('कुल', 'Total')}: ₹${total}`, `${t('नाम', 'Name')}: ${who.name.trim()}`, who.at.trim() && `${t('पता', 'Address')}: ${who.at.trim()}`].filter(Boolean).join('\n'))); };
  return <main className="public shopfront"><Board name={o.shop} as="h1" />
    {o.items.length > 12 && <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('चीज़ खोजो', 'Find an item')} aria-label={t('चीज़ खोजो', 'Find an item')} />}
    <ul className="names cart">{shown.map(([name, price, i]) => <li key={i} data-on={(n[i] || 0) > 0}><span>{name}<small>{rs(price)}</small></span>{n[i] ? <div className="step"><button onClick={() => step(i, -1)} aria-label={t(`${name} एक कम`, `One less ${name}`)}>−</button><b aria-live="polite">{n[i]}</b><button onClick={() => step(i, 1)} aria-label={t(`${name} एक और`, `One more ${name}`)}>+</button></div> : <button className="soft" onClick={() => step(i, 1)} aria-label={t(`${name} जोड़ो`, `Add ${name}`)}>{t('जोड़ो', 'Add')}</button>}</li>)}</ul>
    {!shown.length && <p className="empty">{t('यह चीज़ सूची में नहीं है। ऑर्डर में WhatsApp पर लिख दीजिए।', 'It is not on the list. Ask for it on WhatsApp.')}</p>}
    <form className="stack" onSubmit={order}><label>{t('आपका नाम', 'Your name')}<input value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} maxLength={40} autoComplete="name" required /></label><label>{t('पता या मकान नंबर', 'Address or flat number')}<input value={who.at} onChange={(e) => setWho({ ...who, at: e.target.value })} maxLength={120} autoComplete="street-address" /></label>
      <button className="go" disabled={!cart.length || !who.name.trim()}>{cart.length ? t(`${rs(total)} का ऑर्डर WhatsApp पर भेजो`, `Send the ${rs(total)} order on WhatsApp`) : t('चीज़ें चुनो', 'Pick some items')}</button></form>
    <p className="note">{t('भाव दुकान ने लिखे हैं। पैसे सामान मिलने पर दीजिए।', 'The shop wrote these prices. Pay when you get your goods.')}</p>
  </main>;
}
