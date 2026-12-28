'use client';
import { useEffect, useRef, useState } from 'react';
import { uid } from '../lib/book';
import { UPI, mobile, pack, upiLink, wa } from '../lib/link';
import { prices, same, wants } from '../lib/read';
import { Board, Code, Sheet, rs, send } from './Bits';

const SITE = process.env.NEXT_PUBLIC_SITE;
export default function Maal({ d, put, t, people, tell }) {
  const [w, setW] = useState(''), [i, setI] = useState(''), [edit, setEdit] = useState(null), [page, setPage] = useState(false), left = d.wants.filter((x) => !x.done), got = prices(i), sup = people.filter((p) => p.sup && mobile(p.phone));
  const order = (p) => send(wa(p?.phone, t(`नमस्ते${p ? ' ' + p.name : ''}, ${d.shop.name} से ऑर्डर:\n`, `Hello${p ? ' ' + p.name : ''}, an order from ${d.shop.name}:\n`) + left.map((x, n) => `${n + 1}. ${x.text}`).join('\n')));
  return <>
    <section><h2 className="h">{t('मँगाना है', 'To order')}</h2>
      <form className="find" onSubmit={(e) => { e.preventDefault(); const l = wants(w); if (!l.length) return; put((s) => ({ ...s, wants: [...s.wants.filter((x) => !x.done), ...l.map((text) => ({ id: uid(), text: text.slice(0, 80), done: false }))] })); setW(''); }}><input value={w} onChange={(e) => setW(e.target.value)} placeholder={t('चीनी 2 बोरी, माचिस', 'Sugar 2 bori, matches')} aria-label={t('क्या मँगाना है?', 'What do you need?')} /><button className="go" disabled={!w.trim()}>{t('जोड़ो', 'Add')}</button></form>
      {d.wants.length > 0 ? <ul className="ticks">{d.wants.map((x) => <li key={x.id}><label><input type="checkbox" checked={x.done} onChange={() => put((s) => ({ ...s, wants: s.wants.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y)) }))} /><span>{x.text}</span></label></li>)}</ul> : <p className="empty">{t('जो चीज़ खत्म होने लगे, यहाँ लिख दो। शाम को पूरी लिस्ट एक साथ WhatsApp कर दो।', 'Write down whatever runs low. In the evening, send the whole list on WhatsApp.')}</p>}
      {left.length > 0 && <div className="acts">{sup.slice(0, 3).map((p) => <button key={p.id} className="soft" onClick={() => order(p)}>{t(`${p.name} को भेजो`, `Send to ${p.name}`)}</button>)}<button className="soft" onClick={() => order()}>{t('WhatsApp पर भेजो', 'Send on WhatsApp')}</button></div>}
    </section>
    <section><h2 className="h">{t('भाव', 'Prices')}</h2>
      <form className="find" onSubmit={(e) => { e.preventDefault(); if (!got.length) return; put((s) => { const items = [...s.items]; got.forEach((g) => { const k = items.findIndex((x) => same(x.name, g.name)); if (k >= 0) items[k] = { ...items[k], price: g.price }; else items.push({ id: uid(), ...g, n: 0 }); }); return { ...s, items }; }, t(`${got.length} चीज़ों का भाव लिख लिया`, `${got.length} ${got.length === 1 ? 'price' : 'prices'} saved`)); setI(''); }}><input value={i} onChange={(e) => setI(e.target.value)} placeholder={t('दूध 33, आटा 5 किलो 245', 'Milk 33, atta 5 kg 245')} aria-label={t('चीज़ और भाव', 'Item and price')} /><button className="go" disabled={!got.length}>{t('जोड़ो', 'Add')}</button></form>
      {d.items.length > 0 ? <ul className="names">{d.items.map((x) => <li key={x.id}><button onClick={() => setEdit(x)}><span>{x.name}</span><b>{rs(x.price)}</b></button></li>)}</ul> : <p className="empty">{t('रोज़ बिकने वाली चीज़ें और भाव लिखो। वे आज वाले पन्ने पर बटन बन जाएँगी।', 'Write the things you sell every day. They turn into buttons on the Today page.')}</p>}
    </section>
    <section className="card"><h2 className="h">{t('दुकान का अपना पेज', "The shop's own page")}</h2><p>{t('ग्राहक घर से चीज़ें चुनें और ऑर्डर आपके WhatsApp पर आ जाए। ऑर्डर को आज वाले पन्ने में चिपकाओ, बिल बन जाएगा।', 'Customers pick things at home and the order lands on your WhatsApp. Paste it into the Today page and it becomes a bill.')}</p><button className="go" disabled={!d.items.length} onClick={() => setPage(true)}>{t('पेज और पोस्टर', 'Page and poster')}</button></section>
    {edit && <Item {...{ x: edit, put, t }} close={() => setEdit(null)} />}
    {page && <Page {...{ d, put, t, tell }} close={() => setPage(false)} />}
  </>;
}

function Item({ x, put, t, close }) {
  const [name, setName] = useState(x.name), [price, setPrice] = useState(String(x.price));
  return <Sheet title={x.name} close={close}><form className="stack" onSubmit={(e) => { e.preventDefault(); if (!name.trim() || !(+price > 0)) return; put((s) => ({ ...s, items: s.items.map((y) => (y.id === x.id ? { ...y, name: name.trim(), price: +price } : y)) }), t('बदल दिया', 'Changed')); close(); }}>
    <label>{t('चीज़', 'Item')}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></label><label>{t('भाव', 'Price')}<input value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" /></label>
    <div className="two"><button className="go">{t('बदलो', 'Change')}</button><button type="button" className="bad" onClick={() => { put((s) => ({ ...s, items: s.items.filter((y) => y.id !== x.id) }), t('मिटा दिया', 'Deleted')); close(); }}>{t('मिटाओ', 'Delete')}</button></div></form></Sheet>;
}

// The whole page travels inside the link, so there is nothing to host and nothing to log in to.
function Page({ d, put, t, tell, close }) {
  const [phone, setPhone] = useState(d.shop.phone || ''), [url, setUrl] = useState(''), ok = mobile(d.shop.phone), pay = UPI.test(d.shop.upi);
  useEffect(() => { if (ok) pack({ s: d.shop.name, p: d.shop.phone, ...(pay && { u: d.shop.upi }), ...(d.lang === 'en' && { l: 'en' }), i: d.items.filter((x) => x.price > 0).slice(0, 80).map((x) => [x.name, x.price]) }).then((s) => setUrl(`${SITE}/dukaan/#${s}`)); }, [d, ok, pay]);
  if (!ok) return <Sheet title={t('ऑर्डर किस नंबर पर आएँ?', 'Which number should orders come to?')} close={close}><form className="stack" onSubmit={(e) => { e.preventDefault(); if (mobile(phone)) put((s) => ({ ...s, shop: { ...s.shop, phone: phone.trim() } })); }}><label>{t('दुकान का WhatsApp नंबर', "The shop's WhatsApp number")}<input autoFocus value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" /></label><p className="note">{t('जिसके पास लिंक होगा, वह यह नंबर देख सकेगा।', 'Anyone with the link can see this number.')}</p><button className="go" disabled={!mobile(phone)}>{t('पेज बनाओ', 'Make the page')}</button></form></Sheet>;
  const share = async () => { const text = t(`${d.shop.name}: घर बैठे ऑर्डर करें`, `${d.shop.name}: order from home`); if (navigator.share) { try { await navigator.share({ title: d.shop.name, text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(url); tell({ msg: t('लिंक कॉपी हो गया', 'Link copied') }); } catch { send(wa('', `${text}\n${url}`)); } };
  return <Sheet title={t('दुकान का पेज', "The shop's page")} close={close} wide>
    <p className="note">{t('भाव बदलो तो नया लिंक भेजना और नया पोस्टर लगाना।', 'When prices change, send the new link and print the poster again.')}</p>
    <div className="acts"><button className="go" onClick={share} disabled={!url}>{t('लिंक भेजो', 'Send the link')}</button><a className="soft" href={url} target="_blank" rel="noopener">{t('खोलकर देखो', 'Open it')}</a><button className="soft" onClick={() => print()}>{t('पोस्टर छापो', 'Print the poster')}</button></div>
    <div className="poster"><Board name={d.shop.name} /><div>{pay && <figure><Code text={upiLink({ upi: d.shop.upi, name: d.shop.name })} label={t('UPI से पैसे दो', 'Pay by UPI')} /><figcaption>{t('यहाँ पैसे दें', 'Pay here')}</figcaption></figure>}{url && <figure><Code text={url} label={t('ऑर्डर का कोड', 'Code for ordering')} /><figcaption>{t('घर बैठे ऑर्डर करें', 'Order from home')}</figcaption></figure>}</div></div>
  </Sheet>;
}
