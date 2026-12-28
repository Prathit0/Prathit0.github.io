'use client';
import { useEffect, useState } from 'react';
import { UPI, unpack, upiLink } from '../lib/link';
import { Board, Code, rs } from './Bits';

// What a customer sees after tapping the link in a reminder. Everything on it came inside the link.
export default function Pay() {
  const [o, setO] = useState(undefined), [done, setDone] = useState(false);
  useEffect(() => { const go = () => unpack(location.hash.slice(1)).then((x) => setO(x && UPI.test(x.u) && +x.a > 0 && typeof x.s === 'string' ? { shop: x.s.slice(0, 60), upi: x.u, amt: +x.a, name: String(x.n || '').slice(0, 40), en: x.l === 'en' } : null)); go(); addEventListener('hashchange', go); return () => removeEventListener('hashchange', go); }, []);
  if (o === undefined) return <main className="wait" />;
  if (!o) return <main className="public"><h1 className="h">यह लिंक अधूरा है</h1><p>दुकान से नया लिंक माँग लीजिए। <span lang="en">This link is incomplete. Ask the shop to send it again.</span></p></main>;
  const t = (h, e) => (o.en ? e : h), url = upiLink({ upi: o.upi, name: o.shop, amt: o.amt });
  return <main className="public"><Board name={o.shop} as="h1" />
    <p className="ask">{o.name ? t(`${o.name} जी, आपका बाकी`, `${o.name}, you owe`) : t('आपका बाकी', 'You owe')}</p><p className="sum">{rs(o.amt)}</p>
    <a className="go" href={url}>{t('UPI ऐप से दो', 'Pay with a UPI app')}</a>
    <div className="scan"><Code text={url} label={t(`${rs(o.amt)} का UPI कोड`, `UPI code for ${rs(o.amt)}`)} /><p>{o.upi}</p><button className="soft" onClick={() => navigator.clipboard?.writeText(o.upi).then(() => setDone(true), () => {})}>{done ? t('कॉपी हो गया', 'Copied') : t('UPI ID कॉपी करो', 'Copy the UPI ID')}</button></div>
    <p className="note">{t('पैसे भेजने से पहले अपने UPI ऐप में नाम देख लीजिए। नाम दुकान का न हो तो पैसे मत भेजिए।', "Check the name in your UPI app before you pay. If it isn't the shop's name, don't pay.")}</p>
  </main>;
}
