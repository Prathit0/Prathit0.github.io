'use client';
import { useRef, useState } from 'react';
import { blank, clean, close as shut, csv, date, drawer, gap, iso, live, merge, month, totals } from '../lib/book';
import { UPI, mobile, wa } from '../lib/link';
import { round } from '../lib/read';
import { Pick, Sheet, rs, send } from './Bits';

const NOTES = [500, 200, 100, 50, 20, 10];
export default function Hisaab({ d, now, put, t, seed, tell }) {
  const today = iso(new Date(now)), en = d.lang === 'en', [n, setN] = useState({}), [flat, setFlat] = useState(''), [step, setStep] = useState(0), [ym, setYm] = useState(today.slice(0, 7)), [set, setSet] = useState(false);
  const count = round(flat !== '' ? +flat : NOTES.reduce((a, v) => a + v * (+n[v] || 0), 0) + (+n.c || 0)), first = !Object.keys(d.closed).length, should = drawer(d), off = round(count - should), sum = totals(live(d, today)), m = month(d, ym), top = Math.max(1, ...m.by.map(([, v]) => v)), mark = d.closed[today];
  const finish = (why) => { put((s) => shut(s, count, why, today), first ? t('गल्ला शुरू हो गया', 'The drawer is set') : t('आज का हिसाब हो गया', "Today's accounts are done")); setStep(0); setN({}); setFlat(''); };
  const step2 = () => { if (first || !off) finish(''); else setStep(1); }, name = (s) => date(s + '-01').toLocaleDateString(en ? 'en-IN' : 'hi-IN', { month: 'long', year: 'numeric' }), move = (k) => { const x = date(ym + '-01'); setYm(iso(new Date(x.getFullYear(), x.getMonth() + k, 1)).slice(0, 7)); };
  const late = Object.keys(d.days).length > 3 && (!d.saved || gap(d.saved, today) >= 7);
  const tell2 = () => send(wa('', [`${d.shop.name}, ${date(today).toLocaleDateString(en ? 'en-IN' : 'hi-IN', { day: 'numeric', month: 'long' })}`, `${t('बिक्री', 'Sales')}: ${rs(sum.sale)}`, `${t('नकद', 'Cash')} ${rs(sum.cash)}, UPI ${rs(sum.upi)}, ${t('उधार', 'udhaar')} ${rs(sum.due)}`, sum.got && `${t('उधार वापस आया', 'Udhaar paid back')}: ${rs(sum.got)}`, sum.buy && `${t('माल', 'Goods bought')}: ${rs(sum.buy)}`, sum.cost && `${t('खर्च', 'Expenses')}: ${rs(sum.cost)}`, `${t('गल्ले में', 'In the drawer')}: ${rs(should)}`].filter(Boolean).join('\n')));
  return <>
    {late && <div className="card alert"><p>{t('हिसाब सिर्फ़ इसी फ़ोन में है। फ़ोन खो गया तो हिसाब भी जाएगा। हर हफ़्ते एक कॉपी खुद को भेज दो।', 'The book lives only on this phone. If the phone is lost, so is the book. Send yourself a copy every week.')}</p><button className="go" onClick={() => copy(d, put, t, today)}>{t('कॉपी बनाओ', 'Make a copy')}</button></div>}
    <section><h2 className="h">{first ? t('गल्ले में अभी कितना है?', 'How much is in the drawer now?') : t('गल्ला मिलाओ', 'Match the drawer')}</h2>
      {step === 0 ? <form onSubmit={(e) => { e.preventDefault(); if (count > 0 || flat === '0') step2(); }}>
        {mark && <p className="note">{mark.diff ? t(`आज ${rs(mark.count)} गिना गया, ${rs(mark.diff)} का फ़र्क था।`, `Counted ${rs(mark.count)} today, off by ${rs(mark.diff)}.`) : t(`आज ${rs(mark.count)} गिना गया, हिसाब बराबर था।`, `Counted ${rs(mark.count)} today, and it matched.`)}</p>}
        <div className="notes">{NOTES.map((v) => <label key={v}><span>₹{v}</span><input value={n[v] || ''} onChange={(e) => { setN({ ...n, [v]: e.target.value.replace(/\D/g, '') }); setFlat(''); }} inputMode="numeric" placeholder="0" aria-label={t(`₹${v} के कितने नोट?`, `How many ₹${v} notes?`)} /></label>)}<label><span>{t('सिक्के', 'Coins')}</span><input value={n.c || ''} onChange={(e) => { setN({ ...n, c: e.target.value.replace(/[^\d.]/g, '') }); setFlat(''); }} inputMode="decimal" placeholder="₹" /></label><label><span>{t('या कुल', 'Or total')}</span><input value={flat} onChange={(e) => { setFlat(e.target.value.replace(/[^\d.]/g, '')); setN({}); }} inputMode="decimal" placeholder="₹" /></label></div>
        <button className="go wide" disabled={!(count > 0) && flat !== '0'}>{count > 0 ? (first ? t(`${rs(count)} से शुरू करो`, `Start with ${rs(count)}`) : t(`${rs(count)} है, मिलाओ`, `${rs(count)}, match it`)) : t('नोट गिनकर लिखो', 'Count the notes')}</button></form>
      : <div className="card" role="status"><p className="off">{off < 0 ? t(`${rs(-off)} कम है`, `${rs(-off)} short`) : t(`${rs(off)} ज़्यादा है`, `${rs(off)} extra`)}</p><p>{t(`होना चाहिए ${rs(should)}, गिना ${rs(count)}।`, `There should be ${rs(should)}. You counted ${rs(count)}.`)}</p>
        <div className="stack">{off < 0 ? <><button className="soft" onClick={() => seed(en ? `kharch ${-off}` : `खर्च ${-off}`)}>{t('कोई खर्च लिखना रह गया', 'I forgot to write an expense')}</button><button className="soft" onClick={() => seed(en ? `${-off} ghar` : `घर ${-off}`)}>{t('घर ले गए थे', 'I took it home')}</button></> : <button className="soft" onClick={() => seed(String(off))}>{t('कोई बिक्री लिखनी रह गई', 'I forgot to write a sale')}</button>}<button className="soft" onClick={() => finish(t('पता नहीं चला', 'Not found'))}>{t('पता नहीं, जो गिना वही मानो', "I don't know, keep what I counted")}</button><button className="soft" onClick={() => setStep(0)}>{t('फिर से गिनता हूँ', 'Count again')}</button></div></div>}
    </section>
    <section><h2 className="h">{t('आज', 'Today')}</h2><dl className="facts"><div><dt>{t('बिक्री', 'Sales')}</dt><dd>{rs(sum.sale)}</dd></div><div><dt>{t('नकद', 'Cash')}</dt><dd>{rs(sum.cash)}</dd></div><div><dt>UPI</dt><dd>{rs(sum.upi)}</dd></div><div><dt>{t('उधार', 'Udhaar')}</dt><dd>{rs(sum.due)}</dd></div></dl><button className="soft" onClick={tell2}>{t('WhatsApp पर भेजो', 'Send on WhatsApp')}</button></section>
    <section><div className="mhead"><button className="x" onClick={() => move(-1)} aria-label={t('पिछला महीना', 'Earlier month')}>‹</button><h2 className="h">{name(ym)}</h2><button className="x" onClick={() => move(1)} disabled={ym >= today.slice(0, 7)} aria-label={t('अगला महीना', 'Later month')}>›</button></div>
      <p className="left"><b>{rs(m.left)}</b> {t('बचा, लगभग', 'left, roughly')}</p><p className="note">{t(`बिक्री ${rs(m.sale)}, माल ${rs(m.buy)}, खर्च ${rs(m.cost)}`, `Sales ${rs(m.sale)}, goods ${rs(m.buy)}, expenses ${rs(m.cost)}`)}{m.home ? t(`। घर ले गए ${rs(m.home)}`, `. Taken home ${rs(m.home)}`) : ''}</p>
      {m.by.length > 0 && <div className="bars" role="img" aria-label={t(`${name(ym)} की रोज़ की बिक्री, सबसे ज़्यादा ${rs(top)}`, `Sales by day in ${name(ym)}, highest ${rs(top)}`)}>{Array.from({ length: new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate() }, (_, i) => { const k = `${ym}-${String(i + 1).padStart(2, '0')}`, v = m.by.find(([x]) => x === k)?.[1] || 0; return <i key={k} data-on={k === today} style={{ height: `${Math.max(v > 0 ? 3 : 0, (v / top) * 100)}%` }} title={`${i + 1}: ${rs(v)}`} />; })}</div>}
    </section>
    <section className="acts"><button className="soft" onClick={() => setSet(true)}>{t('दुकान की सेटिंग', 'Shop settings')}</button><button className="soft" onClick={() => copy(d, put, t, today)}>{t('हिसाब की कॉपी', 'Copy of the book')}</button></section>
    {set && <Set {...{ d, put, t, tell, today }} close={() => setSet(false)} />}
  </>;
}

async function hand(name, type, text) {
  const f = new File([text], name, { type }); if (navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f], title: name }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); return true;
}
async function copy(d, put, t, today) { if (await hand(`smart-kirana-${today}.json`, 'application/json', JSON.stringify({ app: 'smart-kirana', ...d }))) put((s) => ({ ...s, saved: today }), t('कॉपी बन गई। इसे संभालकर रखो।', 'Copy made. Keep it somewhere safe.')); }

function Set({ d, put, t, tell, today, close }) {
  const [name, setName] = useState(d.shop.name), [upi, setUpi] = useState(d.shop.upi || ''), [phone, setPhone] = useState(d.shop.phone || ''), [sure, setSure] = useState(false), file = useRef(null), badU = upi.trim() && !UPI.test(upi.trim()), badP = phone.trim() && !mobile(phone);
  const bring = async (f) => { let o = null; try { o = clean(JSON.parse(await f.text())); } catch { /* not a copy of a book */ } if (!o) { tell({ msg: t('यह फ़ाइल हिसाब की कॉपी नहीं है।', 'This file is not a copy of a book.') }); return; } put((s) => (s.sample ? { ...o, sample: undefined } : merge(s, o)), t('कॉपी से हिसाब वापस आ गया', 'The book is back from the copy')); close(); };
  return <Sheet title={t('दुकान की सेटिंग', 'Shop settings')} close={close}><form className="stack" onSubmit={(e) => { e.preventDefault(); if (!name.trim() || badU || badP) return; put((s) => ({ ...s, shop: { name: name.trim(), upi: upi.trim(), phone: phone.trim() } }), t('लिख लिया', 'Saved')); close(); }}>
    <label>{t('दुकान का नाम', "The shop's name")}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} /></label>
    <label>UPI ID<input value={upi} onChange={(e) => setUpi(e.target.value)} inputMode="email" autoCapitalize="none" autoComplete="off" spellCheck={false} placeholder="ganeshstore@okaxis" /></label>{badU && <p className="warn">{t('UPI ID ऐसी होती है: naam@bank', 'A UPI ID looks like name@bank.')}</p>}
    <label>{t('दुकान का WhatsApp नंबर', "The shop's WhatsApp number")}<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" /></label>{badP && <p className="warn">{t('10 अंक का मोबाइल नंबर लिखो।', 'Write a 10 digit mobile number.')}</p>}
    <button className="go" disabled={!name.trim() || badU || badP}>{t('लिख लो', 'Save')}</button></form>
    <div className="stack more"><Pick label={t('भाषा', 'Language')} on={d.lang} set={(lang) => put((s) => ({ ...s, lang }))} list={[['hi', 'हिंदी'], ['en', 'English']]} />
      <button className="soft" onClick={() => file.current.click()}>{t('कॉपी से वापस लाओ', 'Bring back a copy')}</button><input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; if (f) bring(f); }} />
      <button className="soft" onClick={() => hand(`smart-kirana-${today}.csv`, 'text/csv', csv(d))}>{t('Excel के लिए फ़ाइल', 'File for Excel')}</button>
      {sure ? <div className="card alert"><p>{t('पूरा हिसाब इस फ़ोन से मिट जाएगा। पहले कॉपी बना लो।', 'The whole book will be deleted from this phone. Make a copy first.')}</p><div className="two"><button className="bad" onClick={() => { put({ ...blank(), lang: d.lang }); close(); location.hash = 'aaj'; }}>{t('हाँ, सब मिटाओ', 'Yes, delete it all')}</button><button className="soft" onClick={() => setSure(false)}>{t('रहने दो', 'Cancel')}</button></div></div> : <button className="soft" onClick={() => setSure(true)}>{t('सब मिटाओ', 'Delete everything')}</button>}
      <a className="soft" href={process.env.NEXT_PUBLIC_BASE + '/privacy/'}>{t('आपका डेटा कहाँ है', 'Where your data lives')}</a></div>
  </Sheet>;
}
