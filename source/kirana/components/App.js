'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { add, blank, change, date, drawer, iso, khata, live, totals, uid } from '../lib/book';
import { load, save, watch } from '../lib/db';
import { UPI, mobile, pack, upiLink, wa } from '../lib/link';
import { prices, read, round, settle, whois } from '../lib/read';
import { Board, Code, Pick, Sheet, rs, send } from './Bits';
import Hisaab from './Hisaab';
import Khata, { Who, remind } from './Khata';
import Maal from './Maal';

const COST = { rent: ['किराया', 'Rent'], power: ['बिजली', 'Electricity'], staff: ['पगार', 'Wages'], travel: ['ढुलाई', 'Transport'], other: ['खर्च', 'Expense'] };
const PAGES = [['aaj', 'आज', 'Today'], ['khata', 'खाता', 'Khata'], ['maal', 'माल', 'Goods'], ['hisaab', 'हिसाब', 'Accounts']];
export const cost = (e, t) => (e.what ? e.what : t(...(COST[e.cat] || COST.other)));

// One entry, said back in a sentence
export function say(e, t, name) {
  const w = name || t('किसी', 'someone'), a = rs(Math.abs(e.amt));
  if (e.k === 'sale' && e.amt < 0) return t(`${a} की वापसी`, `${a} returned`);
  if (e.k === 'sale' && e.d) return e.d < e.amt ? t(`${w}: ${a} का सामान, ${rs(e.d)} उधार`, `${w}: goods for ${a}, ${rs(e.d)} on the khata`) : t(`${w} के खाते में ${a} उधार`, `${a} on ${w}'s khata`);
  if (e.k === 'sale') return t(`${a} की बिक्री${e.u ? ', UPI से' : ', नकद'}`, `Sale of ${a}${e.u ? ' by UPI' : ' in cash'}`);
  if (e.k === 'got') return t(`${w} से ${a} आए${e.u ? ', UPI से' : ', नकद'}`, `${a} from ${w}${e.u ? ' by UPI' : ' in cash'}`);
  if (e.k === 'paid') return t(`${w} को ${a} दिए${e.u ? ', UPI से' : ', नकद'}`, `${a} paid to ${w}${e.u ? ' by UPI' : ' in cash'}`);
  if (e.k === 'buy') return (name ? t(`${w} से ${a} का माल`, `Goods for ${a} from ${w}`) : t(`${a} का माल खरीदा`, `Goods bought for ${a}`)) + (e.d ? (e.d < e.amt ? t(`, ${rs(e.d)} देना बाकी`, `, ${rs(e.d)} still to pay`) : t(', पूरा उधार', ', all on credit')) : '');
  if (e.k === 'cost') return t(`${cost(e, t)} पर ${a} खर्च`, `${a} spent on ${cost(e, t)}`);
  if (e.k === 'home') return t(`${a} घर ले गए`, `${a} taken home`);
  if (e.k === 'old') return t(`${w} का पुराना बाकी ${a}`, `${w}'s old balance of ${a}`);
  if (e.k === 'open') return t(`गल्ले में ${a} से शुरुआत`, `Started with ${a} in the drawer`);
  return t(`गल्ले में ${rs(e.amt)} का फ़र्क`, `Drawer was off by ${rs(e.amt)}`);
}

export default function App() {
  const [d, setD] = useState(null), [page, setPage] = useState('aaj'), [toast, setToast] = useState(null), [now, setNow] = useState(() => Date.now()), [seed, setSeed] = useState(null), cur = useRef(null);
  cur.current = d;
  useEffect(() => {
    const go = () => { const h = decodeURIComponent(location.hash.slice(1)); setPage(PAGES.some(([k]) => h === k || h.startsWith(k + '/')) ? h : 'aaj'); }; go();
    load().then(setD); const stop = watch(() => load().then(setD)), tick = setInterval(() => setNow(Date.now()), 30000); addEventListener('hashchange', go);
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') navigator.serviceWorker.register(process.env.NEXT_PUBLIC_BASE + '/sw.js').catch(() => {});
    return () => { stop(); clearInterval(tick); removeEventListener('hashchange', go); };
  }, []);
  useEffect(() => { if (!toast) return; const i = setTimeout(() => setToast(null), 7000); return () => clearTimeout(i); }, [toast]);
  const lang = d?.lang || 'hi', t = useCallback((h, e) => (lang === 'en' ? e : h), [lang]);
  useEffect(() => { document.documentElement.lang = lang === 'en' ? 'en-IN' : 'hi'; }, [lang]);
  const put = useCallback((fn, msg, more) => {
    const was = cur.current, next = typeof fn === 'function' ? fn(was) : fn; if (next === was) return; cur.current = next; setD(next);
    save(was, next).then((ok) => { if (!ok) setToast({ msg: t('फ़ोन में जगह नहीं है। यह एंट्री सेव नहीं हुई।', 'The phone has no space, so this was not saved.') }); });
    if (msg) setToast({ msg, ...more, undo: () => { const here = cur.current; cur.current = was; setD(was); save(here, was); setToast(null); } });
  }, [t]);
  const go = (p) => { location.hash = p; scrollTo(0, 0); }, people = useMemo(() => (d ? khata(d) : []), [d]);
  // The first screen is in the page itself, so it shows at once. A shop that is already open sees only its board until the book is read.
  useEffect(() => { if (!d) return; const el = document.documentElement; try { if (d.shop) localStorage.setItem('kirana_open', '1'); else localStorage.removeItem('kirana_open'); } catch { /* the start screen will just flash by */ } if (d.shop) el.dataset.open = '1'; else delete el.dataset.open; }, [d]);
  if (!d) return <><div className="wait"><Board name="Smart Kirana" /></div><Start d={blank()} t={t} put={() => {}} /></>;
  const all = { d, now, put, t, go, people, tell: setToast, seed: (x) => { setSeed({ x, n: Date.now() }); go('aaj'); } }, top = page.split('/')[0];
  if (!d.shop) return <Start {...all} />;
  return <>
    <div className="shop">
      <Board name={d.shop.name} as="h1" />
      <nav aria-label={t('पन्ने', 'Pages')}>{PAGES.map(([k, h, e]) => <a key={k} href={'#' + k} aria-current={top === k ? 'page' : undefined} onClick={() => scrollTo(0, 0)}>{t(h, e)}</a>)}</nav>
    </div>
    {d.sample && <p className="try"><span>{t('यह नमूना दुकान है। जो चाहो दबाकर देखो।', 'This is a sample shop. Try anything.')}</span><button onClick={() => { put({ ...blank(), lang: d.lang }); go('aaj'); }}>{t('अपनी दुकान खोलो', 'Open my own')}</button></p>}
    <main className={top}>
      {top === 'aaj' && <Today {...all} seed={seed} />}
      {top === 'khata' && <Khata {...all} id={page.split('/')[1]} />}
      {top === 'maal' && <Maal {...all} />}
      {top === 'hisaab' && <Hisaab {...all} />}
    </main>
    {toast && <div className="toast" role="status"><span>{toast.msg}</span>{toast.act && <button onClick={toast.act[1]}>{toast.act[0]}</button>}{toast.undo && <button onClick={toast.undo}>{t('वापस लो', 'Undo')}</button>}</div>}
  </>;
}

function Start({ d, put, t }) {
  const [name, setName] = useState('');
  const open = (shop, more = {}) => put((s) => ({ ...s, shop, ...more }));
  return <main className="start"><Board name={name || t('आपकी दुकान का नाम', 'Your shop here')} as="h1" />
    <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) open({ name: name.trim(), upi: '', phone: '' }); }}>
      <label>{t('दुकान का नाम लिखो', 'What is your shop called?')}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="organization" /></label>
      <button className="go" disabled={!name.trim()}>{t('दुकान खोलो', 'Open the shop')}</button>
    </form>
    <p>{t('बिक्री, उधार और गल्ले का हिसाब, बोलकर या लिखकर। इंटरनेट न हो तब भी चलता है, और सारा हिसाब इसी फ़ोन में रहता है।', 'Sales, udhaar and the cash drawer, by voice or by typing. It works without internet, and the whole book stays on this phone.')}</p>
    <div className="two"><button className="soft" onClick={() => put(sample(d.lang))}>{t('नमूना दुकान देखो', 'See a sample shop')}</button><button className="soft" lang={d.lang === 'hi' ? 'en' : 'hi'} onClick={() => put((s) => ({ ...s, lang: s.lang === 'hi' ? 'en' : 'hi' }))}>{d.lang === 'hi' ? 'English' : 'हिंदी'}</button></div>
  </main>;
}

const KEYS = ['7', '8', '9', '⌫', '4', '5', '6', '×', '1', '2', '3', '+', '00', '0', '.', 'C'];
function Today({ d, now, put, t, go, people, seed, tell }) {
  const [x, setX] = useState(''), [as, setAs] = useState(''), [how, setHow] = useState(''), [who, setWho] = useState(''), [sheet, setSheet] = useState(null), [see, setSee] = useState(false), [edit, setEdit] = useState(null), [hear, setHear] = useState(false), [more, setMore] = useState(false), rec = useRef(null), box = useRef(null);
  const [canHear, setCan] = useState(false); useEffect(() => setCan('webkitSpeechRecognition' in window || 'SpeechRecognition' in window), []);
  useEffect(() => { if (seed) { setX(seed.x); setAs(''); setHow(''); setWho(''); } }, [seed]);
  const today = iso(new Date(now)), byId = useMemo(() => new Map(people.map((p) => [p.id, p])), [people]);
  const got = useMemo(() => read(x, { people, now: new Date(now), as, how }), [x, people, today, as, how]); // eslint-disable-line
  const one = got.length === 1 ? got[0] : null, plain = one && one.k === 'sale' && !one.need && one.amt > 0 && !as && (one.order || (!one.who && !one.d)), total = round(got.reduce((a, e) => a + e.amt, 0));
  const link = one?.who ? whois(one.who, people) : null, person = who ? byId.get(who) : link?.one;
  const favs = useMemo(() => [...d.items].filter((i) => i.price > 0).sort((a, b) => (b.n || 0) - (a.n || 0)).slice(0, 12), [d.items]);
  const reset = () => { setMore(false); setX(''); setAs(''); setHow(''); setWho(''); setSheet(null); };
  const type = (v) => { setX(v); setAs(''); setHow(''); setWho(''); };

  // Saves what is in the box. A name the khata does not know opens a new khata.
  const write = (list, extra) => {
    const [next, made] = add(d, list, Date.now()), e = made[0], p = e.who && khata(next).find((q) => q.id === e.who), bal = p?.bal || 0;
    const msg = made.length > 1 ? t(`${made.length} एंट्री लिख लीं`, `${made.length} entries saved`) : say(e, t, p?.name) + (p && e.k !== 'buy' ? t('। ', '. ') + (bal > 0 ? t(`कुल बाकी ${rs(bal)}`, `Total due ${rs(bal)}`) : bal < 0 ? t(`देना है ${rs(-bal)}`, `You owe ${rs(-bal)}`) : t('हिसाब साफ़', 'All clear')) : '');
    put(extra ? extra(next) : next, msg, p?.phone && (e.d > 0 || e.k === 'got') && (e.k === 'sale' || e.k === 'got') ? { act: ['WhatsApp', () => tellThem(p, e)] } : {}); reset();
  };
  const tellThem = (p, e) => send(wa(p.phone, (e.k === 'got' ? t(`नमस्ते ${p.name} जी, ${d.shop.name} को ${rs(e.amt)} मिल गए।`, `Hello ${p.name}, ${d.shop.name} has received ${rs(e.amt)}.`) : t(`नमस्ते ${p.name} जी, ${d.shop.name} में ${rs(e.d)} आपके खाते में लिखे हैं।`, `Hello ${p.name}, ${rs(e.d)} is on your khata at ${d.shop.name}.`)) + ' ' + (p.bal > 0 ? t(`कुल बाकी ${rs(p.bal)}।`, `Total due ${rs(p.bal)}.`) : t('हिसाब साफ़ है।', 'Nothing is due.'))));
  const saveOne = (id) => {
    const e = { ...one }; if (id) e.who = id; else if (person) e.who = person.id;
    if (!e.who || (!id && !person && link?.must)) { setSheet('who'); return; }
    write([e]);
  };
  const pay = (kind) => { if (!plain) return; if (kind === 'due') { setSheet('due'); return; } if (kind === 'upi') { setSheet('upi'); return; } write([{ ...settle({ ...one, k: 'sale' }, one.amt, kind), who: '' }]); };
  const press = (k) => { navigator.vibrate?.(8); type(k === 'C' ? '' : k === '⌫' ? (/, $/.test(x) ? x.slice(0, -2).replace(/[^,]*$/, '').replace(/,$/, ', ') : [...x].slice(0, -1).join('')) : k === '+' ? (/\d$/.test(x) ? x + '+' : x) : k === '×' ? (/\d$/.test(x) ? x + '×' : x) : k === '.' ? (/(^|[^\d.])\d*\.\d*$/.test(x) ? x : /\d$/.test(x) ? x + '.' : x + '0.') : k === '00' ? (/\d$/.test(x) ? x + '00' : x) : /[a-zA-Z\u0900-\u097f]$/.test(x) ? x + ' ' + k : x + k); };
  const fav = (i) => { const rx = /(?:^|, )([^,]*), $/.exec(x), last = rx?.[1], m = last && new RegExp(`^${i.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} (?:(\\d+)×)?${i.price}$`).exec(last); if (m) type(x.slice(0, x.length - last.length - 2) + `${i.name} ${(+m[1] || 1) + 1}×${i.price}, `); else type((x && !/, $/.test(x) ? x.replace(/[+×.]$/, '') + ', ' : x) + `${i.name} ${i.price}, `); };
  const listen = () => {
    if (hear) { rec.current?.stop(); return; } const R = window.SpeechRecognition || window.webkitSpeechRecognition, r = new R(); rec.current = r; r.lang = d.lang === 'en' ? 'en-IN' : 'hi-IN'; r.interimResults = true;
    r.onresult = (e) => type([...e.results].map((q) => q[0].transcript).join(' ')); r.onend = () => setHear(false); r.onerror = (e) => { setHear(false); if (e.error === 'not-allowed') tell({ msg: t('माइक बंद है। ब्राउज़र की सेटिंग में माइक चालू करो।', 'The microphone is off. Allow it in the browser settings.') }); }; r.start(); setHear(true);
  };
  const list = live(d, today), sum = totals(list), hide = (n) => (see ? rs(n) : '₹••••');
  const kinds = [['sale', t('बिक्री', 'Sale')], ['due', t('उधार', 'Udhaar')], ['got', t('पैसा आया', 'Money in')], ['buy', t('माल', 'Goods')], ['paid', t('पैसा दिया', 'Money out')], ['cost', t('खर्च', 'Expense')], ['home', t('घर', 'Home')]];
  const kind = one && (one.k === 'sale' ? (one.d > 0 && one.d === one.amt ? 'due' : 'sale') : one.k), limit = person?.limit && one?.d && person.bal + one.d > person.limit;

  return <>
    <section className="till" aria-label={t('नई एंट्री', 'New entry')}>
      <div className="box"><textarea ref={box} rows={1} value={x} onChange={(e) => type(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (plain) pay('cash'); else if (one) saveOne(); else if (got.length) write(got); } }} aria-label={t('लिखो या बोलो', 'Type or speak')} placeholder={t('रमेश 250 उधार', 'Ramesh 250 udhaar')} enterKeyHint="done" />
        {canHear && <button className="mic" aria-pressed={hear} onClick={listen}>{hear ? t('सुन रहा है', 'Listening') : t('बोलो', 'Speak')}</button>}</div>
      <div className="line">{plain && <button className="kind" aria-expanded={more} onClick={() => setMore(!more)}>{t('बिक्री नहीं है?', 'Not a sale?')}</button>}<p className="sum" aria-live="polite">{got.length > 0 ? rs(total) : x ? '' : '₹0'}</p></div>
      {plain && more && <Pick label={t('यह क्या है?', 'What is this?')} list={kinds.slice(2)} on="" set={setAs} />}
      {plain && one.order && <p className="note">{one.who ? one.who + ': ' : ''}{one.what}</p>}
      {got.length > 0 && !plain && <div className="means">
        {got.length > 1 ? <ul>{got.map((e, i) => <li key={i}>{say(e, t, whois(e.who, people).one?.name || e.who)}</li>)}</ul> : <p>{say(one, t, person?.name || one.who)}{one.who && !person && !link?.must && <b className="new">{t('नया खाता', 'New khata')}</b>}</p>}
        {limit ? <p className="warn">{t(`${person.name} की हद ${rs(person.limit)} है। इससे ऊपर जाएगा।`, `${person.name}'s limit is ${rs(person.limit)}. This goes over it.`)}</p> : null}
        {one && one.on !== today && <p className="note">{t('कल की तारीख में', 'Dated ')} {date(one.on).toLocaleDateString(d.lang === 'en' ? 'en-IN' : 'hi-IN', { day: 'numeric', month: 'long' })}</p>}
        {one && !one.back && <Pick label={t('यह क्या है?', 'What is this?')} list={kinds} on={kind} set={(k) => { setAs(k === kind && !as ? '' : k); setHow(''); }} />}
        {one && (one.c > 0 || one.u > 0) && <Pick label={t('कैसे?', 'How?')} list={[['cash', t('नकद', 'Cash')], ['upi', 'UPI']]} on={one.u ? 'upi' : 'cash'} set={setHow} />}
      </div>}
      {favs.length > 0 && <div className="favs">{favs.map((i) => <button key={i.id} onClick={() => fav(i)}>{i.name} <b>{i.price}</b></button>)}</div>}
      <div className="pad">{KEYS.map((k) => <button key={k} className={/\d/.test(k) ? '' : 'op'} onClick={() => press(k)} aria-label={k === '⌫' ? t('एक मिटाओ', 'Delete one') : k === 'C' ? t('सब मिटाओ', 'Clear') : k === '×' ? t('गुणा', 'times') : undefined}>{k}</button>)}</div>
      {got.length > 0 && !plain ? <div className="save"><button className="go" onClick={() => (one ? (one.k === 'sale' && !one.d && !one.who ? write([one]) : ['cost', 'home', 'buy'].includes(one.k) && !one.who && !one.d ? write([one]) : saveOne()) : write(got))}>{got.length > 1 ? t(`सब लिख लो (${got.length})`, `Save all ${got.length}`) : t('लिख लो', 'Save')}</button></div>
        : <div className="save three"><button className="cash" disabled={!plain} onClick={() => pay('cash')}>{t('नकद', 'Cash')}</button><button className="upi" disabled={!plain} onClick={() => pay('upi')}>UPI</button><button className="due" disabled={!plain} onClick={() => pay('due')}>{t('उधार', 'Udhaar')}</button></div>}
    </section>
    <section className="day">
      <button className="eye" aria-pressed={see} onClick={() => setSee(!see)}><span>{t('आज की बिक्री', 'Sales today')}</span><b>{hide(sum.sale)}</b><i>{see ? t('छुपाओ', 'Hide') : t('दिखाओ', 'Show')}</i></button>
      {see && <dl className="facts"><div><dt>{t('गल्ले में', 'In the drawer')}</dt><dd>{rs(drawer(d))}</dd></div><div><dt>UPI</dt><dd>{rs(sum.upi)}</dd></div><div><dt>{t('उधार गया', 'Gone on udhaar')}</dt><dd>{rs(sum.due)}</dd></div><div><dt>{t('कुल लेना है', 'Due to you')}</dt><dd>{rs(round(people.reduce((a, p) => a + Math.max(0, p.bal), 0)))}</dd></div></dl>}
      {list.length ? <ul className="rows">{[...list].reverse().map((e) => <li key={e.id}><button onClick={() => setEdit(e)}><span>{say(e, t, byId.get(e.who)?.name)}{e.what && e.k !== 'cost' ? <small>{e.what}</small> : null}</span><time>{new Date(e.t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</time></button></li>)}</ul>
        : <div className="none"><p>{t('आज की पहली एंट्री लिखो। ऐसे भी लिख सकते हो:', 'Write the first entry of the day. These work too:')}</p><ul>{(d.lang === 'en' ? ['45+30+12', 'Ramesh 250 udhaar', 'Ramesh ne 500 diye', 'bijli 800', 'Gupta se 8000 ka maal, 5000 diye'] : ['45+30+12', 'रमेश ढाई सौ उधार', 'रमेश ने 500 दिए', 'बिजली 800', 'गुप्ता से 8000 का माल, 5000 दिए']).map((s) => <li key={s}><button onClick={() => { type(s); box.current?.focus(); }}>{s}</button></li>)}</ul></div>}
    </section>

    {sheet === 'who' && <Who {...{ people, t }} title={one?.k === 'buy' || one?.k === 'paid' ? t('किसको या किससे?', 'Who is it?') : t('किसका खाता?', 'Whose khata?')} first={link?.some} typed={one?.who} amt={one?.d} pick={saveOne} close={() => setSheet(null)} />}
    {sheet === 'due' && <Who {...{ people, t }} title={t(`${rs(one.amt)} किसके खाते में?`, `Whose khata gets ${rs(one.amt)}?`)} first={one.order ? whois(one.who, people).some : []} typed={one.order ? one.who : ''} amt={one.amt} pick={(id) => write([{ ...one, k: 'sale', who: id, c: 0, u: 0, d: one.amt }])} close={() => setSheet(null)} />}
    {sheet === 'upi' && <Sheet title={rs(one.amt)} close={() => setSheet(null)}>{UPI.test(d.shop.upi) ? <div className="scan"><Code text={upiLink({ upi: d.shop.upi, name: d.shop.name, amt: one.amt })} label={t(`${rs(one.amt)} का UPI कोड`, `UPI code for ${rs(one.amt)}`)} /><p>{d.shop.upi}</p><button className="go upi" onClick={() => write([{ ...settle({ ...one }, one.amt, 'upi'), who: '' }])}>{t('पैसा आ गया', 'Money received')}</button><p className="note">{t('पहले अपने बैंक या UPI ऐप में पैसा देखो, फिर दबाओ।', 'Check the money in your own bank or UPI app before you tap.')}</p></div>
      : <UpiForm {...{ d, put, t }} skip={() => write([{ ...settle({ ...one }, one.amt, 'upi'), who: '' }])} />}</Sheet>}
    {edit && <Edit {...{ e: edit, on: today, d, t, put, people }} close={() => setEdit(null)} />}
  </>;
}

export function UpiForm({ d, put, t, skip }) {
  const [v, setV] = useState(d.shop.upi || ''), ok = UPI.test(v.trim());
  return <form className="stack" onSubmit={(e) => { e.preventDefault(); if (ok) put((s) => ({ ...s, shop: { ...s.shop, upi: v.trim() } })); }}><label>{t('दुकान की UPI ID', "The shop's UPI ID")}<input value={v} onChange={(e) => setV(e.target.value)} placeholder="ganeshstore@okaxis" inputMode="email" autoCapitalize="none" autoComplete="off" spellCheck={false} /></label><p className="note">{t('यह PhonePe, Google Pay या Paytm की प्रोफ़ाइल में लिखी होती है। इसके बाद हर बिल का QR रकम के साथ बनेगा।', 'You will find it in the profile page of PhonePe, Google Pay or Paytm. After this, each bill gets a QR code with the amount in it.')}</p><button className="go" disabled={!ok}>{t('QR बनाओ', 'Make the QR')}</button>{skip && <button type="button" className="soft" onClick={skip}>{t('बिना QR के, पैसा आ गया', 'Skip the QR, money received')}</button>}</form>;
}

export function Edit({ e, on, d, t, put, people, close }) {
  const [amt, setAmt] = useState(String(Math.abs(e.amt))), [what, setWhat] = useState(e.what || ''), n = round(+amt), p = people.find((q) => q.id === e.who), money = !['open', 'fix'].includes(e.k);
  const keep = () => { const a = e.amt < 0 ? -n : n, r = e.amt ? a / e.amt : 1, c = round(e.c * r), u = round(e.u * r), left = round(a - c - u), dd = e.k === 'old' ? a : e.d ? left : 0; put((s) => change(s, on, e.id, { amt: a, c: e.d || e.u ? c : e.c ? a : 0, u: e.u ? (e.d ? u : round(a - c)) : 0, d: dd, what: what.trim() || undefined }), t('बदल दिया', 'Changed')); close(); };
  return <Sheet title={say(e, t, p?.name)} close={close}><form className="stack" onSubmit={(ev) => { ev.preventDefault(); if (n > 0) keep(); }}>
    {money && <label>{t('कितना?', 'How much?')}<input value={amt} onChange={(ev) => setAmt(ev.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" /></label>}
    {money && <label>{t('किस चीज़ का?', 'What for?')}<input value={what} onChange={(ev) => setWhat(ev.target.value)} maxLength={200} /></label>}
    <div className="two">{money && <button className="go" disabled={!(n > 0)}>{t('बदलो', 'Change')}</button>}<button type="button" className="bad" onClick={() => { put((s) => change(s, on, e.id, { x: 1 }), t('मिटा दिया', 'Deleted')); close(); }}>{t('मिटाओ', 'Delete')}</button></div>
  </form></Sheet>;
}

// A made-up shop, so anyone can look around before starting their own.
export function sample(lang) {
  const hi = lang !== 'en', d0 = { ...blank(), lang, shop: { name: hi ? 'श्री गणेश किराना' : 'Shree Ganesh Kirana', upi: 'example@upi', phone: '' }, sample: true }, T = new Date(), day = (k) => iso(new Date(T.getFullYear(), T.getMonth(), T.getDate() - k)), at = (k, h) => new Date(T.getFullYear(), T.getMonth(), T.getDate() - k, h, (k * 17 + h * 7) % 60).getTime();
  let d = { ...d0, items: prices(hi ? 'दूध 33, चीनी 46, ब्रेड 45, अंडे 7, चाय पत्ती 60, आटा 5 किलो 245, नमक 28, साबुन 38, माचिस 2' : 'Milk 33, Sugar 46, Bread 45, Egg 7, Tea 60, Atta 5 kg 245, Salt 28, Soap 38, Matches 2').map((i, n) => ({ id: uid(), ...i, n: 9 - n })), wants: (hi ? ['चीनी 2 बोरी', 'माचिस', 'तेल 5 पेटी'] : ['Sugar 2 bori', 'Matches', 'Oil 5 peti']).map((text) => ({ id: uid(), text, done: false })) };
  const N = hi ? { r: 'रमेश', s: 'सुनीता भाभी', m: 'मोहन टेलर', g: 'गुप्ता ट्रेडर्स' } : { r: 'Ramesh', s: 'Sunita', m: 'Mohan Tailor', g: 'Gupta Traders' }, put = (k, h, e) => { [d] = add(d, [{ on: day(k), c: 0, u: 0, d: 0, ...e }], at(k, h)); };
  put(34, 9, { k: 'open', amt: 2000 }); put(33, 11, { k: 'sale', amt: 840, d: 840, who: N.m }); put(12, 10, { k: 'buy', amt: 8200, c: 5000, d: 3200, who: N.g });
  for (let k = 20; k >= 0; k--) { const a = 1400 + ((k * 7919) % 1100), u = 900 + ((k * 6007) % 900); if (k || T.getHours() > 9) { put(k, 9, { k: 'sale', amt: a, c: a }); put(k, 10, { k: 'sale', amt: u, u }); } if (k % 3 === 0 && k) put(k, 18, { k: 'sale', amt: 120 + ((k * 37) % 200), d: 120 + ((k * 37) % 200), who: k % 2 ? N.r : N.s }); if (k % 5 === 0 && k) put(k, 13, { k: 'buy', amt: 3100 + k * 40, c: 3100 + k * 40 }); }
  put(9, 12, { k: 'cost', amt: 1150, c: 1150, cat: 'power' }); put(6, 19, { k: 'home', amt: 3000, c: 3000 }); put(4, 11, { k: 'got', amt: 300, c: 300, who: N.r });
  return { ...d, closed: { [day(1)]: { count: drawer(d), diff: 0 } } };
}
