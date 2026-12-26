'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

export const readDone = () => { try { return JSON.parse(localStorage.getItem('tv_progress')) || {}; } catch (e) { return {}; } };

export default function Finder({ items, cats, levels }) {
  const [q, setQ] = useState(''), [cat, setCat] = useState(''), [done, setDone] = useState({}), [marks, setMarks] = useState([]);
  useEffect(() => { setDone(readDone()); try { setMarks(JSON.parse(localStorage.getItem('tv_marks')) || []); } catch (e) {} }, []);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter(t => (!cat || (cat === '*' ? marks.includes(t.id) : t.cat === cat)) && (!s || (t.name + ' ' + t.line + ' ' + t.words).toLowerCase().includes(s)))
      .sort((a, b) => s ? (b.name.toLowerCase().includes(s) - a.name.toLowerCase().includes(s)) : 0);
  }, [q, cat, items, marks]);
  const n = Object.keys(done).filter(id => items.some(t => t.id === id)).length;
  return (
    <>
      <div className="finder">
        <input id="find" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search: fridge, UPI, rocket" aria-label="Search topics" autoComplete="off" />
        <div className="cats" role="group" aria-label="Filter by subject">
          <button aria-pressed={!cat} onClick={() => setCat('')}>All {items.length}</button>
          {marks.length > 0 && <button aria-pressed={cat === '*'} onClick={() => setCat('*')}>Saved {marks.length}</button>}
          {cats.map(c => <button key={c.id} aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? '' : c.id)}>{c.name} {c.n}</button>)}
        </div>
        {n > 0 && <p>You have read {n} of {items.length}.</p>}
      </div>
      <ul className="list">{list.map(t => <li key={t.id}><Link href={`/tech/topic/${t.id}`} prefetch={false}><b>{t.name}</b><em className={done[t.id] ? 'done' : ''}>{done[t.id] ? 'Read' : t.min + ' min'}</em><span>{t.line}</span></Link></li>)}</ul>
      {!list.length && <p className="none">No topic matches that yet. Try a simpler word, like “phone” or “light”.</p>}
    </>
  );
}
