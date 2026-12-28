// Prints a guide chapter: paragraphs, tables, lists and boxed notes, with **bold** kept.
export const B = ({ t }) => String(t).split(/(\*\*[^*]+\*\*)/).map((x, i) => x.startsWith('**') ? <b key={i}>{x.slice(2, -2)}</b> : x.replace(/\*\*/g, ''));
export default function Blocks({ list }) {
  return list.map((b, i) => b[0] === 'p' ? <p key={i}><B t={b[1]} /></p>
    : b[0] === 'c' ? <div key={i} className="note"><h4>{b[1]}</h4><p><B t={b[2]} /></p></div>
    : b[0] === 'l' ? <ul key={i} className="plain">{b[1].map((x, k) => <li key={k}><B t={x} /></li>)}</ul>
    : b[0] === 't' ? <dl key={i} className="rows">{b[2].map((r, k) => <div key={k}><dt><B t={r[0].replace(/\*\*/g, '')} /></dt>{r.slice(1).map((x, n) => x && x !== '—' ? <dd key={n}><span>{b[1][n + 1]}</span><B t={x} /></dd> : null)}</div>)}</dl> : null);
}
