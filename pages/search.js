import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import ProductCard from '../components/ProductCard';
import InstantCard from '../components/InstantCard';
import DishCard from '../components/DishCard';
import ProductImg from '../components/ProductImg';
import { MALL_TOTAL, mallProduct, INSTANT_TOTAL, instantItem, restaurantList, dishesFor } from '../lib/catalog';

const SCOPES = [
  { key: 'all', label: 'All' },
  { key: 'mall', label: '🛍️ Mall' },
  { key: 'eats', label: '🍽️ Eats' },
  { key: 'instant', label: '⚡ Instant' },
];

const SORTS = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'price-low', label: 'Price ↑' },
  { key: 'price-high', label: 'Price ↓' },
  { key: 'rating', label: 'Rating' },
];

const POPULAR = ['biryani', 'smartphone', 'kurti', 'momos', 'milk', 'sneakers', 'pizza', 'headphones'];

export default function Search() {
  const [q, setQ] = useState('');
  const [dq, setDq] = useState('');
  const [scope, setScope] = useState('all');
  const [sort, setSort] = useState('relevance');
  const [vegOnly, setVegOnly] = useState(false);
  const inputRef = useRef(null);

  // Debounce: search fires 250ms after the user stops typing.
  useEffect(function () {
    const t = setTimeout(function () { setDq(q.trim().toLowerCase()); }, 250);
    return function () { clearTimeout(t); };
  }, [q]);

  useEffect(function () {
    if (inputRef.current) inputRef.current.focus();
  }, []);

  // Build the full searchable index once (all ~8,400 items, generated
  // deterministically — takes a few ms, then cached for the session).
  const index = useMemo(function () {
    const mall = [];
    for (let i = 1; i <= MALL_TOTAL; i++) mall.push(mallProduct(i));
    const instant = [];
    for (let i = 1; i <= INSTANT_TOTAL; i++) instant.push(instantItem(i));
    const restaurants = restaurantList();
    const dishes = [];
    for (let i = 0; i < restaurants.length; i++) {
      const ds = dishesFor(restaurants[i]);
      for (let j = 0; j < ds.length; j++) {
        dishes.push({ dish: ds[j], rest: restaurants[i] });
      }
    }
    return { mall: mall, instant: instant, restaurants: restaurants, dishes: dishes };
  }, []);

  const results = useMemo(function () {
    if (dq.length < 2) return null;
    function hit(name) { return name.toLowerCase().indexOf(dq) >= 0; }

    let mall = index.mall.filter(function (p) { return hit(p.name) || hit(p.catName); });
    let instant = index.instant.filter(function (p) { return hit(p.name) || hit(p.aisleName); });
    let restaurants = index.restaurants.filter(function (r) {
      return hit(r.name) || hit(r.cuisine.name) || (r.cuisine2 && hit(r.cuisine2.name));
    });
    let dishes = index.dishes.filter(function (x) { return hit(x.dish.name); });
    if (vegOnly) dishes = dishes.filter(function (x) { return x.dish.veg; });

    function bySort(arr, get) {
      if (sort === 'price-low') arr.sort(function (a, b) { return get(a).price - get(b).price; });
      if (sort === 'price-high') arr.sort(function (a, b) { return get(b).price - get(a).price; });
      if (sort === 'rating') arr.sort(function (a, b) { return get(b).rating - get(a).rating; });
      return arr;
    }
    bySort(mall, function (x) { return x; });
    bySort(instant, function (x) { return x; });
    bySort(dishes, function (x) { return x.dish; });

    return {
      mall: mall.slice(0, 30),
      instant: instant.slice(0, 30),
      restaurants: restaurants.slice(0, 10),
      dishes: dishes.slice(0, 30),
      counts: { mall: mall.length, instant: instant.length, restaurants: restaurants.length, dishes: dishes.length },
    };
  }, [dq, sort, vegOnly, index]);

  const showMall = scope === 'all' || scope === 'mall';
  const showEats = scope === 'all' || scope === 'eats';
  const showInstant = scope === 'all' || scope === 'instant';
  const nothing =
    results &&
    (!showMall || results.mall.length === 0) &&
    (!showEats || (results.restaurants.length === 0 && results.dishes.length === 0)) &&
    (!showInstant || results.instant.length === 0);

  return (
    <div>
      <header className="sticky top-0 z-40 bg-white px-3 pb-3 pt-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Link href="/" className="rounded-xl bg-gray-100 px-3 py-2.5 text-xs font-bold">←</Link>
          <input
            ref={inputRef}
            value={q}
            onChange={function (e) { setQ(e.target.value); }}
            placeholder="Search everything (you will receive nothing)"
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-mall"
          />
        </div>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {SCOPES.map(function (s) {
            return (
              <button
                key={s.key}
                onClick={function () { setScope(s.key); }}
                className={
                  'flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ' +
                  (scope === s.key ? 'bg-ink text-white' : 'border border-gray-200 bg-white text-gray-600')
                }
              >
                {s.label}
              </button>
            );
          })}
          <span className="mx-1 w-px flex-shrink-0 bg-gray-200" />
          {SORTS.map(function (s) {
            return (
              <button
                key={s.key}
                onClick={function () { setSort(s.key); }}
                className={
                  'flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ' +
                  (sort === s.key ? 'bg-ink text-white' : 'border border-gray-200 bg-white text-gray-600')
                }
              >
                {s.label}
              </button>
            );
          })}
          <button
            onClick={function () { setVegOnly(!vegOnly); }}
            className={
              'flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ' +
              (vegOnly ? 'bg-green-600 text-white' : 'border border-gray-200 bg-white text-gray-600')
            }
          >
            🟢 Veg
          </button>
        </div>
      </header>

      {!results && (
        <div className="p-4">
          <h2 className="font-display text-base font-extrabold">What people are searching for</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {POPULAR.map(function (t) {
              return (
                <button
                  key={t}
                  onClick={function () { setQ(t); }}
                  className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-600"
                >
                  🔍 {t}
                </button>
              );
            })}
          </div>
          <p className="mt-8 text-center text-xs text-gray-400">
            10,000+ items across Mall, Eats and Instant. All imaginary.
          </p>
        </div>
      )}

      {nothing && (
        <div className="flex min-h-[40vh] flex-col items-center justify-center px-8 text-center">
          <span className="text-5xl">🌫️</span>
          <p className="font-display mt-3 text-lg font-bold">No results for "{dq}"</p>
          <p className="mt-1 text-xs text-gray-500">Try a different spelling, or search for something else.</p>
        </div>
      )}

      {results && showEats && results.restaurants.length > 0 && (
        <section className="mt-4 px-3">
          <h2 className="font-display text-base font-extrabold">Restaurants ({results.counts.restaurants})</h2>
          <div className="mt-2 flex flex-col gap-2">
            {results.restaurants.map(function (r) {
              return (
                <Link key={r.id} href={'/eats/restaurant/' + r.id} className="flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-sm">
                  <ProductImg subj={r.subj} imgSeed={r.imgSeed} emoji={r.emoji} grad={r.grad} alt={r.name} className="h-14 w-14 flex-shrink-0 rounded-xl" emojiSize="text-2xl" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{r.name}</p>
                    <p className="text-xs text-gray-500">★ {r.rating.toFixed(1)} · {r.cuisine.name} · {r.time} min*</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {results && showEats && results.dishes.length > 0 && (
        <section className="mt-4 px-3">
          <h2 className="font-display text-base font-extrabold">Dishes ({results.counts.dishes})</h2>
          <div className="mt-1">
            {results.dishes.map(function (x) {
              return (
                <div key={x.dish.id}>
                  <Link href={'/eats/restaurant/' + x.rest.id} className="mt-2 block text-[10px] font-semibold text-gray-400">
                    from {x.rest.name} →
                  </Link>
                  <DishCard dish={x.dish} restaurantName={x.rest.name} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {results && showMall && results.mall.length > 0 && (
        <section className="mt-4 px-3">
          <h2 className="font-display text-base font-extrabold">Maya Mall ({results.counts.mall})</h2>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {results.mall.map(function (p) {
              return <ProductCard key={p.id} p={p} />;
            })}
          </div>
        </section>
      )}

      {results && showInstant && results.instant.length > 0 && (
        <section className="mt-4 px-3 pb-4">
          <h2 className="font-display text-base font-extrabold">Maya Instant ({results.counts.instant})</h2>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {results.instant.map(function (it) {
              return <InstantCard key={it.id} item={it} />;
            })}
          </div>
        </section>
      )}
    </div>
  );
}
