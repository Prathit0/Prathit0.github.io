'use client';
import { useMemo, useState } from 'react';
import { add, date, gap, iso, uid } from '../lib/book';
import { UPI, mobile, pack, upiLink, wa } from '../lib/link';
import { round, same, settle, sound } from '../lib/read';
import { Code, Pick, Sheet, rs, send } from './Bits';
import { Edit, UpiForm, say } from './App';

const SITE = process.env.NEXT_PUBLIC_SITE;
const day = (s, en) => date(s).toLocaleDateString(en ? 'en-IN' : 'hi-IN', { day: 'numeric', month: 'short' });
const ago = (n, t) => (n < 1 ? t('आज से', 'since today') : n === 1 ? t('कल से', 'since yesterday') : t(`${n} दिन से`, `for ${n} days`));

// A polite message from the shopkeeper's own WhatsApp, with a link where the customer can pay the exact amount.
export async function remind(p, d, t) {
  const page = UPI.test(d.shop.upi) ? `${SITE}/pay/#` + await pack({ s: d.shop.name, u: d.shop.upi, a: p.bal, n: p.name, ...(d.lang === 'en' && { l: 'en' }) }) : '';
  send(wa(p.phone, t(`नमस्ते ${p.name} जी 🙏\n${d.shop.name} में आपका ${rs(p.bal)} बाकी है। जब सुविधा हो, भेज दीजिएगा।`, `Hello ${p.name} 🙏\n${rs(p.bal)} is due at ${d.shop.name}. Please send it when you can.`) + (page ? t(`\nयहाँ से UPI कर सकते हैं: ${page}`, `\nYou can pay by UPI here: ${page}`) : '')));
}

// Choosing a person. The ones it could mean come first, then those who take goods most often.
export function Who({ people, t, title, first = [], typed = '', amt, pick, close }) {
  const [q, setQ] = useState(first.length ? '' : typed || ''), s = q.trim(), fresh = s || typed;
  const list = useMemo(() => { const l = s ? people.filter((p) => p.name.toLowerCase().includes(s.toLowerCase()) || p.name.split(/\s+/).some((w) => same(w, s.split(/\s+/)[0]) || (s.length > 2 && sound(w).split('|')[0].startsWith(sound(s).split('|')[0]) && sound(s).length > 2))) : first.length ? [...first, ...people.filter((p) => !first.includes(p))] : [...people]; return s || first.length ? l : l.sort((a, b) => b.last.localeCompare(a.last) || b.rows.length - a.rows.length); }, [people, s, first]);
  return <Sheet title={title} close={close}><form className="stack" onSubmit={(e) => { e.preventDefault(); const p = list.find((x) => same(x.name, fresh)); if (p) pick(p.id); else if (fresh) pick(fresh); }}>
    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('नाम खोजो या नया लिखो', 'Find a name or type a new one')} aria-label={t('नाम', 'Name')} maxLength={40} autoComplete="off" />
    {fresh && !people.some((p) => same(p.name, fresh)) && <button className="go">{t(`नया खाता: ${fresh}`, `New khata: ${fresh}`)}</button>}
  </form><ul className="names">{list.slice(0, 40).map((p) => <li key={p.id}><button onClick={() => pick(p.id)}><span>{p.name}</span><b data-s={p.bal > 0 ? 'in' : p.bal < 0 ? 'out' : ''}>{p.bal ? rs(Math.abs(p.bal)) : ''}</b>{p.limit && amt && p.bal + amt > p.limit ? <small className="warn">{t(`हद ${rs(p.limit)} से ऊपर जाएगा`, `Goes over the ${rs(p.limit)} limit`)}</small> : null}</button></li>)}</ul></Sheet>;
}

export default function Khata({ d, now, put, t, go, people, id }) {
  const [q, setQ] = useState(''), [make, setMake] = useState(false), today = iso(new Date(now)), en = d.lang === 'en';
  const p = id && people.find((x) => x.id === id); if (p) return <Person key={id} {...{ p, d, put, t, go, people, today, en }} />;
  const find = (l) => (q.trim() ? l.filter((x) => x.name.toLowerCase().includes(q.trim().toLowerCase()) || x.name.split(/\s+/).some((w) => same(w, q.trim()))) : l), owe = find(people.filter((x) => x.bal > 0)).sort((a, b) => b.bal - a.bal), pay = find(people.filter((x) => x.bal < 0)).sort((a, b) => a.bal - b.bal), clear = find(people.filter((x) => !x.bal)).sort((a, b) => b.last.localeCompare(a.last)), sum = (l) => round(l.reduce((a, x) => a + Math.abs(x.bal), 0)), old = people.filter((x) => x.bal > 0 && x.since && gap(x.since, today) >= 30);
  const row = (x) => <li key={x.id}><a href={`#khata/${x.id}`} onClick={() => scrollTo(0, 0)}><span>{x.name}{x.since ? <small className={gap(x.since, today) >= 30 ? 'warn' : ''}>{ago(gap(x.since, today), t)}</small> : null}</span><b>{x.bal ? rs(Math.abs(x.bal)) : t('साफ़', 'Clear')}</b></a></li>;
  return <>
    <header className="big"><h2>{t('लेना है', 'Due to you')}</h2><p>{rs(sum(people.filter((x) => x.bal > 0)))}</p></header>
    {old.length > 0 && <p className="note near">{t(`${old.length} ${old.length === 1 ? 'ग्राहक' : 'ग्राहकों'} का उधार 30 दिन से पुराना है: ${rs(sum(old))}`, `${old.length} ${old.length === 1 ? 'person has' : 'people have'} owed for over 30 days: ${rs(sum(old))}`)}</p>}
    <div className="find"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('नाम खोजो', 'Find a name')} aria-label={t('नाम खोजो', 'Find a name')} /><button className="soft" onClick={() => setMake(true)}>{t('नया खाता', 'New khata')}</button></div>
    {owe.length > 0 && <ul className="names in">{owe.map(row)}</ul>}
    {pay.length > 0 && <section><h2 className="h">{t('देना है', 'You owe')} <span>{rs(sum(pay))}</span></h2><ul className="names out">{pay.map(row)}</ul></section>}
    {clear.length > 0 && <section><h2 className="h">{t('हिसाब साफ़', 'All clear')}</h2><ul className="names">{clear.slice(0, 60).map(row)}</ul></section>}
    {!people.length && <p className="empty">{t('अभी किसी का खाता नहीं है। आज वाले पन्ने पर "रमेश 250 उधार" लिखो, खाता अपने आप खुल जाएगा।', 'No khata yet. Write "Ramesh 250 udhaar" on the Today page and it opens by itself.')}</p>}
    {make && <Make {...{ d, put, t, go, today }} close={() => setMake(false)} />}
  </>;
}

function Make({ d, put, t, go, today, close }) {
  const [name, setName] = useState(''), [phone, setPhone] = useState(''), [old, setOld] = useState(''), [side, setSide] = useState('in'), taken = d.people.some((p) => same(p.name, name));
  return <Sheet title={t('नया खाता', 'New khata')} close={close}><form className="stack" onSubmit={(e) => {
    e.preventDefault(); if (!name.trim() || taken) return; const id = uid(), n = round(+old);
    put((s) => { const next = { ...s, people: [...s.people, { id, name: name.trim(), ...(phone.trim() && { phone: phone.trim() }) }] }; return n > 0 ? add(next, [{ k: side === 'in' ? 'old' : 'owe', amt: n, c: 0, u: 0, d: side === 'in' ? n : 0, who: id, on: today }])[0] : next; }, t(`${name.trim()} का खाता खुल गया`, `Khata opened for ${name.trim()}`)); close(); go('khata/' + id);
  }}>
    <label>{t('नाम', 'Name')}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="off" /></label>{taken && <p className="warn">{t('इस नाम का खाता पहले से है।', 'There is already a khata with this name.')}</p>}
    <label>{t('WhatsApp नंबर (चाहो तो)', 'WhatsApp number (if you like)')}<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="off" /></label>
    <label>{t('पुराना बाकी (हो तो)', 'Old balance (if any)')}<input value={old} onChange={(e) => setOld(e.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" /></label>
    {+old > 0 && <Pick label={t('किसका?', 'Whose?')} on={side} set={setSide} list={[['in', t('इनसे लेना है', 'They owe me')], ['out', t('इनको देना है', 'I owe them')]]} />}
    <button className="go" disabled={!name.trim() || taken}>{t('खाता खोलो', 'Open the khata')}</button>
  </form></Sheet>;
}

function Person({ p, d, put, t, go, people, today, en }) {
  const [amt, setAmt] = useState(null), [how, setHow] = useState('cash'), [edit, setEdit] = useState(null), [self, setSelf] = useState(false), [scan, setScan] = useState(false), owes = p.bal > 0, n = round(+amt), ok = mobile(p.phone);
  const settleUp = (mode) => { put((s) => add(s, [{ ...settle({ k: owes ? 'got' : 'paid', amt: n }, n, mode), who: p.id, on: today }])[0], owes ? t(`${p.name} से ${rs(n)} आए`, `${rs(n)} from ${p.name}`) : t(`${p.name} को ${rs(n)} दिए`, `${rs(n)} paid to ${p.name}`)); setAmt(null); setScan(false); };
  return <>
    <p className="back"><a href="#khata">{t('सब खाते', 'All khatas')}</a></p>
    <header className="big" data-s={owes ? 'in' : p.bal < 0 ? 'out' : ''}><h2>{p.name}</h2><p>{p.bal ? rs(Math.abs(p.bal)) : t('हिसाब साफ़', 'All clear')}</p>{p.bal ? <small>{owes ? t('लेना है', 'due to you') : t('देना है', 'you owe')}{p.since ? ', ' + ago(gap(p.since, today), t) : ''}{p.limit ? t(`। हद ${rs(p.limit)}`, `. Limit ${rs(p.limit)}`) : ''}</small> : null}</header>
    {p.bal !== 0 && (amt === null ? <div className="acts"><button className="go" onClick={() => setAmt(String(Math.abs(p.bal)))}>{owes ? t('पैसा आया', 'Money came') : t('पैसा दिया', 'Money paid')}</button>
      {owes && <button className="soft" onClick={() => (ok ? remind(p, d, t) : setSelf('phone'))}>{t('WhatsApp पर याद दिलाओ', 'Remind on WhatsApp')}</button>}{owes && <button className="soft" onClick={() => setScan(true)}>{t('QR दिखाओ', 'Show the QR')}</button>}</div>
      : <form className="stack card" onSubmit={(e) => { e.preventDefault(); if (n > 0) settleUp(how); }}><label>{t('कितना?', 'How much?')}<input autoFocus value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" onFocus={(e) => e.target.select()} /></label><Pick label={t('कैसे?', 'How?')} on={how} set={setHow} list={[['cash', t('नकद', 'Cash')], ['upi', 'UPI']]} /><div className="two"><button className="go" disabled={!(n > 0)}>{t('लिख लो', 'Save')}</button><button type="button" className="soft" onClick={() => setAmt(null)}>{t('रहने दो', 'Cancel')}</button></div></form>)}
    <ul className="rows">{[...p.rows].reverse().map((e) => <li key={e.id}><button onClick={() => setEdit(e)}><span>{day(e.on, en)}{e.what ? <small>{e.what}</small> : <small>{e.k === 'got' ? t('पैसा आया', 'Money came') : e.k === 'paid' ? t('पैसा दिया', 'Money paid') : e.k === 'buy' ? t('माल आया', 'Goods came') : e.k === 'old' || e.k === 'owe' ? t('पुराना बाकी', 'Old balance') : t('सामान', 'Goods')}</small>}</span><b data-s={e.v > 0 ? 'in' : e.v < 0 ? 'out' : ''}>{e.v > 0 ? '+' : e.v < 0 ? '−' : ''}{rs(Math.abs(e.v || e.amt))}</b></button></li>)}</ul>
    <button className="soft" onClick={() => setSelf(true)}>{t('नाम, नंबर और हद', 'Name, number and limit')}</button>
    {self && <Self {...{ p, d, put, t }} why={self === 'phone'} close={() => setSelf(false)} />}
    {scan && <Sheet title={`${p.name}: ${rs(p.bal)}`} close={() => setScan(false)}>{UPI.test(d.shop.upi) ? <div className="scan"><Code text={upiLink({ upi: d.shop.upi, name: d.shop.name, amt: p.bal })} label={t(`${rs(p.bal)} का UPI कोड`, `UPI code for ${rs(p.bal)}`)} /><p>{d.shop.upi}</p><button className="go upi" onClick={() => { put((s) => add(s, [{ ...settle({ k: 'got', amt: p.bal }, p.bal, 'upi'), who: p.id, on: today }])[0], t(`${p.name} से ${rs(p.bal)} आए`, `${rs(p.bal)} from ${p.name}`)); setScan(false); }}>{t('पैसा आ गया', 'Money received')}</button></div> : <UpiForm {...{ d, put, t }} />}</Sheet>}
    {edit && <Edit {...{ e: edit, on: edit.on, d, t, put, people }} close={() => setEdit(null)} />}
  </>;
}

function Self({ p, d, put, t, why, close }) {
  const [name, setName] = useState(p.name), [phone, setPhone] = useState(p.phone || ''), [limit, setLimit] = useState(p.limit ? String(p.limit) : ''), bad = phone.trim() && !mobile(phone), taken = d.people.some((q) => q.id !== p.id && same(q.name, name));
  return <Sheet title={p.name} close={close}><form className="stack" onSubmit={(e) => { e.preventDefault(); if (!name.trim() || bad || taken) return; put((s) => ({ ...s, people: s.people.map((q) => (q.id === p.id ? { id: q.id, name: name.trim(), ...(phone.trim() && { phone: phone.trim() }), ...(+limit > 0 && { limit: round(+limit) }) } : q)) }), t('लिख लिया', 'Saved')); close(); }}>
    {why && <p className="note">{t('याद दिलाने के लिए WhatsApp नंबर चाहिए।', 'A WhatsApp number is needed for the reminder.')}</p>}
    <label>{t('नाम', 'Name')}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} /></label>{taken && <p className="warn">{t('इस नाम का खाता पहले से है।', 'There is already a khata with this name.')}</p>}
    <label>{t('WhatsApp नंबर', 'WhatsApp number')}<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoFocus={why} /></label>{bad && <p className="warn">{t('10 अंक का मोबाइल नंबर लिखो।', 'Write a 10 digit mobile number.')}</p>}
    <label>{t('उधार की हद (चाहो तो)', 'Udhaar limit (if you like)')}<input value={limit} onChange={(e) => setLimit(e.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" /></label>
    <button className="go" disabled={!name.trim() || bad || taken}>{t('लिख लो', 'Save')}</button>
  </form></Sheet>;
}
