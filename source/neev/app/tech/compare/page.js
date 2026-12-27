import { COMPARISONS } from '../../../data/comparisons';
export const metadata = { title: 'Compare', description: 'RAM or SSD, Wi-Fi or mobile data, and other pairs people mix up, side by side.', alternates: { canonical: '/tech/compare' } };
export default function Compare() {
  return (<><div className="phead"><h1>Things people mix up</h1><p>Side by side, so the difference is easy to see.</p></div>
    <div className="band">{COMPARISONS.map(c => <section key={c.id}><h2>{c.title}</h2><div className="cmp"><table><thead><tr><th scope="col"><span className="skip">Feature</span></th>{c.items.map(i => <th scope="col" key={i}>{i}</th>)}</tr></thead><tbody>{c.rows.map(r => <tr key={r.label}><th scope="row">{r.label}</th>{r.values.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody></table></div></section>)}</div></>);
}
