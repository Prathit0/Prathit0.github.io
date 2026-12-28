'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSaved } from '../lib/play';
export default function Rules({ games, filters }) {
  const [q, setQ] = useState(''), [f, setF] = useState(''), [adult, setAdult] = useSaved('hpf_age_verified', false), [fav] = useSaved('hpf_favorites', []);
  const list = useMemo(() => games.filter(g => (adult || g.p !== 'adult') && (!f || (f === '*' ? fav.includes(g.id) : g.tags.includes(f))) && (!q || (g.t + ' ' + g.c + ' ' + g.s).toLowerCase().includes(q.toLowerCase()))), [q, f, adult, games, fav]);
  return <><div className="find"><input id="rq" type="search" placeholder="Search the rule book" aria-label="Search games" value={q} onChange={e => setQ(e.target.value)} /><div className="pickers" role="group" aria-label="Filter">{fav.length > 0 && <button aria-pressed={f === '*'} onClick={() => setF(f === '*' ? '' : '*')}>Favourites</button>}{filters.map(x => <button key={x.id} aria-pressed={f === x.id} onClick={() => setF(f === x.id ? '' : x.id)}>{x.label}</button>)}</div><label className="sw"><input id="adult" type="checkbox" checked={!!adult} onChange={e => setAdult(e.target.checked)} /><span>I am over 18, show the adult games too</span></label></div>
    <p style={{ fontWeight: 700 }}>{list.length} games</p><ul className="gl">{list.map(g => <li key={g.id}><Link href={`/play/rules/${g.slug}`} prefetch={false}><b>{g.t}</b><span>{g.min} to {g.max} people, {g.d} minutes{g.p === 'adult' ? ', 18+' : ''}</span></Link></li>)}</ul>{!list.length && <p>Nothing fits. Clear a filter or try another word.</p>}</>;
}
