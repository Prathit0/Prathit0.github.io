import { useEffect, useState } from 'react';
import Link from 'next/link';
import ModeHeader from '../../components/ModeHeader';
import ProductImg from '../../components/ProductImg';
import CartBar from '../../components/CartBar';
import { CUISINES, restaurantList } from '../../lib/catalog';
import { setLastMode } from '../../lib/store';
import { MODES, EATS_LINES } from '../../lib/copy';

export default function EatsHome() {
  const [cuisine, setCuisine] = useState('all');
  const [visible, setVisible] = useState(15);

  useEffect(function () { setLastMode('eats'); }, []);

  let restaurants = restaurantList();
  if (cuisine !== 'all') {
    restaurants = restaurants.filter(function (r) {
      return r.cuisine.slug === cuisine || (r.cuisine2 && r.cuisine2.slug === cuisine);
    });
  }

  return (
    <div className="bg-eats-cream min-h-screen">
      <ModeHeader
        mode="eats"
        name={MODES.eats.name}
        emoji={MODES.eats.emoji}
        tagline={MODES.eats.tagline}
      >
        <Link href="/search" className="mt-3 block rounded-xl bg-white/15 px-3 py-2.5 text-sm text-white/70">
          🔍 {EATS_LINES.searchHint}
        </Link>
      </ModeHeader>

      <p className="maya-shimmer mx-3 mt-3 rounded-xl bg-gradient-to-r from-eats-deep via-eats to-eats-deep px-3 py-2 text-center text-[11px] font-semibold text-white">
        {EATS_LINES.offerStrip}
      </p>

      {/* Cuisine chips */}
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-3">
        <button
          onClick={function () { setCuisine('all'); setVisible(15); }}
          className={
            'flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ' +
            (cuisine === 'all' ? 'bg-eats text-white' : 'border border-gray-200 bg-white text-gray-600')
          }
        >
          🍽️ All
        </button>
        {CUISINES.map(function (c) {
          return (
            <button
              key={c.slug}
              onClick={function () { setCuisine(c.slug); setVisible(15); }}
              className={
                'flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ' +
                (cuisine === c.slug ? 'bg-eats text-white' : 'border border-gray-200 bg-white text-gray-600')
              }
            >
              {c.e} {c.name}
            </button>
          );
        })}
      </div>

      {/* Restaurant list */}
      <section className="mt-4 px-3">
        <h2 className="font-display text-base font-extrabold">
          {restaurants.length} restaurants deliver to Kalpana Nagar
        </h2>
        <div className="mt-3 flex flex-col gap-4 pb-4">
          {restaurants.slice(0, visible).map(function (r) {
            return (
              <Link
                key={r.id}
                href={'/eats/restaurant/' + r.id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                <div className="relative">
                  <ProductImg
                    kw={r.kw}
                    imgSeed={r.imgSeed}
                    emoji={r.emoji}
                    grad={r.grad}
                    alt={r.name}
                    className="h-40 w-full"
                    emojiSize="text-6xl"
                  />
                  <span className="absolute bottom-2 left-2 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-bold text-white">
                    {r.offer}
                  </span>
                  {r.promoted && (
                    <span className="absolute right-2 top-2 rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-gray-500">
                      {EATS_LINES.promoted}
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-extrabold">{r.name}</h3>
                    <span className="rounded bg-green-700 px-1.5 py-0.5 text-xs font-bold text-white">
                      ★ {r.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {r.cuisine.name}
                    {r.cuisine2 ? ', ' + r.cuisine2.name : ''} · ₹{r.costForTwo} for two
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    ⏱ {r.time} min* <span className="text-[10px]">(*kabhi nahi)</span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
        {visible < restaurants.length && (
          <button
            onClick={function () { setVisible(visible + 15); }}
            className="mb-4 w-full rounded-xl border border-eats py-2.5 text-sm font-bold text-eats"
          >
            Aur dikhao ({restaurants.length - visible} baaki)
          </button>
        )}
      </section>

      <CartBar mode="eats" />
    </div>
  );
}
