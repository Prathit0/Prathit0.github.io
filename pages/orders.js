import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMaya } from '../lib/store';
import { statusFor, fmtRemaining } from '../lib/orders';
import { inr } from '../lib/catalog';
import { ORDERS } from '../lib/copy';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'mall', label: '🛍️ Mall' },
  { key: 'eats', label: '🍽️ Eats' },
  { key: 'instant', label: '⚡ Instant' },
];

const MODE_EMOJI = { mall: '🛍️', eats: '🍽️', instant: '⚡' };

// Unified order history with live status (derived from timestamps every second).
export default function Orders() {
  const data = useMaya();
  const [filter, setFilter] = useState('all');
  const [now, setNow] = useState(null);

  useEffect(function () {
    setNow(Date.now());
    const t = setInterval(function () { setNow(Date.now()); }, 1000);
    return function () { clearInterval(t); };
  }, []);

  const orders = data.orders.filter(function (o) {
    return filter === 'all' || o.mode === filter;
  });

  return (
    <div>
      <header className="sticky top-0 z-40 bg-white px-4 pb-3 pt-5 shadow-sm">
        <h1 className="font-display text-2xl font-extrabold">📦 Orders</h1>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {FILTERS.map(function (f) {
            return (
              <button
                key={f.key}
                onClick={function () { setFilter(f.key); }}
                className={
                  'flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ' +
                  (filter === f.key ? 'bg-ink text-white' : 'border border-gray-200 bg-white text-gray-600')
                }
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </header>

      {orders.length === 0 ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center px-8 text-center">
          <span className="maya-float text-6xl">🕳️</span>
          <p className="font-display mt-4 text-lg font-bold">{ORDERS.empty_title}</p>
          <p className="mt-1 text-sm text-gray-500">{ORDERS.empty_sub}</p>
          <div className="mt-6 flex gap-2">
            <Link href="/mall" className="rounded-xl bg-mall px-4 py-2 text-xs font-bold text-white">🛍️ Mall</Link>
            <Link href="/eats" className="rounded-xl bg-eats px-4 py-2 text-xs font-bold text-white">🍽️ Eats</Link>
            <Link href="/instant" className="rounded-xl bg-instant px-4 py-2 text-xs font-bold text-white">⚡ Instant</Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 p-3">
          {orders.map(function (o) {
            const st = now !== null ? statusFor(o, now) : null;
            const first = o.items[0];
            return (
              <Link key={o.id} href={'/tracking/' + o.id} className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="font-display text-sm font-bold">
                    {MODE_EMOJI[o.mode]} Order #{o.id}
                  </p>
                  <p className="font-display text-sm font-bold">{inr(o.total)}</p>
                </div>
                <p className="mt-1 truncate text-xs text-gray-500">
                  {first ? first.emoji + ' ' + first.name : ''}
                  {o.items.length > 1 ? ' + ' + (o.items.length - 1) + ' more' : ''}
                </p>
                {st && (
                  st.delivered ? (
                    <p className="mt-2 inline-block rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold text-green-700">
                      ✅ Delivered to Nowhere · {inr(o.total)} saved
                    </p>
                  ) : (
                    <p className="mt-2 inline-block rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                      🛵 {st.stages[st.idx].label} · {fmtRemaining(st.remainingSec)} left* → LIVE tracking
                    </p>
                  )
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
