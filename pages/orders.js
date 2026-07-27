import { useState } from 'react';
import Link from 'next/link';
import { useMaya } from '../lib/store';
import { inr } from '../lib/catalog';
import { ORDERS } from '../lib/copy';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'mall', label: '🛍️ Mall' },
  { key: 'eats', label: '🍽️ Eats' },
  { key: 'instant', label: '⚡ Instant' },
];

// Unified order history. Order placement (checkout → MayaPay → tracking)
// ships in Phase 2; this page already reads live from the store.
export default function Orders() {
  const data = useMaya();
  const [filter, setFilter] = useState('all');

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
            return (
              <div key={o.id} className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="font-display text-sm font-bold">Order #{o.id}</p>
                  <p className="font-display text-sm font-bold">{inr(o.total)}</p>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {(o.items || []).length} items · {o.mode}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
