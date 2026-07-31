import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ModeHeader from '../../../components/ModeHeader';
import InstantCard from '../../../components/InstantCard';
import CartBar from '../../../components/CartBar';
import { aisleBySlug, instantIdsForAisle, instantItem } from '../../../lib/catalog';

export default function InstantAisle() {
  const router = useRouter();
  const slug = router.query.slug;
  const [visible, setVisible] = useState(24);
  const [sort, setSort] = useState('popular');

  const aisle = typeof slug === 'string' ? aisleBySlug(slug) : null;
  if (!aisle) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-8 text-center">
        <span className="text-5xl">🌫️</span>
        <p className="font-display mt-3 text-lg font-bold">This aisle vanished into thin air</p>
        <Link href="/instant" className="mt-4 rounded-xl bg-instant px-4 py-2 text-sm font-bold text-white">
          Back to Instant
        </Link>
      </div>
    );
  }

  let items = instantIdsForAisle(aisle.slug).map(instantItem);
  if (sort === 'price-low') items.sort(function (a, b) { return a.price - b.price; });
  if (sort === 'price-high') items.sort(function (a, b) { return b.price - a.price; });
  if (sort === 'discount') items.sort(function (a, b) { return b.off - a.off; });

  const SORTS = [
    { key: 'popular', label: 'Popular' },
    { key: 'price-low', label: 'Price ↑' },
    { key: 'price-high', label: 'Price ↓' },
    { key: 'discount', label: 'Discount' },
  ];

  return (
    <div>
      <ModeHeader
        mode="instant"
        name={aisle.emoji + ' ' + aisle.name}
        emoji=""
        tagline={items.length + ' items · ⚡ 11 min* (*never)'}
        right={
          <Link href="/instant" className="rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white">
            ← Instant
          </Link>
        }
      >
        <div className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1">
          {SORTS.map(function (s) {
            return (
              <button
                key={s.key}
                onClick={function () { setSort(s.key); setVisible(24); }}
                className={
                  'flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ' +
                  (sort === s.key ? 'bg-white text-instant' : 'bg-white/15 text-white')
                }
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </ModeHeader>

      <div className="grid grid-cols-3 gap-2 p-3">
        {items.slice(0, visible).map(function (it) {
          return <InstantCard key={it.id} item={it} />;
        })}
      </div>
      {visible < items.length && (
        <div className="px-3">
          <button
            onClick={function () { setVisible(visible + 24); }}
            className="w-full rounded-xl border border-instant py-2.5 text-sm font-bold text-instant"
          >
            Show more ({items.length - visible} left)
          </button>
        </div>
      )}

      <CartBar mode="instant" />
    </div>
  );
}
