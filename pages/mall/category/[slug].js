import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ModeHeader from '../../../components/ModeHeader';
import ProductCard from '../../../components/ProductCard';
import CartBar from '../../../components/CartBar';
import { mallCatBySlug, mallIdsForCat, mallProduct } from '../../../lib/catalog';
import { MODES } from '../../../lib/copy';

const SORTS = [
  { key: 'popular', label: 'Popular' },
  { key: 'price-low', label: 'Price ↑' },
  { key: 'price-high', label: 'Price ↓' },
  { key: 'discount', label: 'Discount' },
  { key: 'rating', label: 'Rating' },
];

export default function MallCategory() {
  const router = useRouter();
  const slug = router.query.slug;
  const [sort, setSort] = useState('popular');
  const [visible, setVisible] = useState(24);

  const cat = typeof slug === 'string' ? mallCatBySlug(slug) : null;
  if (!cat) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-8 text-center">
        <span className="text-5xl">🌫️</span>
        <p className="font-display mt-3 text-lg font-bold">This category vanished into thin air</p>
        <Link href="/mall" className="mt-4 rounded-xl bg-mall px-4 py-2 text-sm font-bold text-white">
          Back to Mall
        </Link>
      </div>
    );
  }

  let products = mallIdsForCat(cat.slug).map(mallProduct);
  if (sort === 'price-low') products.sort(function (a, b) { return a.price - b.price; });
  if (sort === 'price-high') products.sort(function (a, b) { return b.price - a.price; });
  if (sort === 'discount') products.sort(function (a, b) { return b.off - a.off; });
  if (sort === 'rating') products.sort(function (a, b) { return b.rating - a.rating; });

  return (
    <div>
      <ModeHeader
        mode="mall"
        name={cat.emoji + ' ' + cat.name}
        emoji=""
        tagline={products.length + ' products · ' + MODES.mall.delivery}
        right={
          <Link href="/mall" className="rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white">
            ← Mall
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
                  (sort === s.key ? 'bg-white text-mall' : 'bg-white/15 text-white')
                }
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </ModeHeader>

      <div className="grid grid-cols-2 gap-3 p-3">
        {products.slice(0, visible).map(function (p) {
          return <ProductCard key={p.id} p={p} />;
        })}
      </div>
      {visible < products.length && (
        <div className="px-3">
          <button
            onClick={function () { setVisible(visible + 24); }}
            className="w-full rounded-xl border border-mall py-2.5 text-sm font-bold text-mall"
          >
            Show more ({products.length - visible} left)
          </button>
        </div>
      )}

      <CartBar mode="mall" />
    </div>
  );
}
