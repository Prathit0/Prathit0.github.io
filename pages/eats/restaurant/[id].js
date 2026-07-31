import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ModeHeader from '../../../components/ModeHeader';
import DishCard from '../../../components/DishCard';
import CartBar from '../../../components/CartBar';
import { restaurant, dishesFor, EATS_TOTAL } from '../../../lib/catalog';

export default function RestaurantPage() {
  const router = useRouter();
  const [vegOnly, setVegOnly] = useState(false);
  const id = parseInt(router.query.id, 10);

  if (!router.isReady) return <div className="p-8 text-center text-sm text-gray-400">Loading menu…</div>;

  const rest = id >= 1 && id <= EATS_TOTAL ? restaurant(id) : null;
  if (!rest) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-8 text-center">
        <span className="text-5xl">🌫️</span>
        <p className="font-display mt-3 text-lg font-bold">This restaurant vanished into thin air</p>
        <Link href="/eats" className="mt-4 rounded-xl bg-eats px-4 py-2 text-sm font-bold text-white">
          Back to Eats
        </Link>
      </div>
    );
  }

  let dishes = dishesFor(rest);
  if (vegOnly) dishes = dishes.filter(function (d) { return d.veg; });
  const bestsellers = dishes.filter(function (d) { return d.bestseller; });
  const rest_dishes = dishes.filter(function (d) { return !d.bestseller; });

  return (
    <div className="bg-eats-cream min-h-screen">
      <ModeHeader
        mode="eats"
        name={rest.name}
        emoji={rest.emoji}
        tagline={rest.cuisine.name + (rest.cuisine2 ? ', ' + rest.cuisine2.name : '') + ' · ₹' + rest.costForTwo + ' for two'}
        right={
          <Link href="/eats" className="rounded-xl bg-white/15 px-3 py-2 text-xs font-bold text-white">
            ← Eats
          </Link>
        }
      >
        <div className="mt-3 flex items-center gap-3 text-xs text-white/85">
          <span className="rounded bg-green-700 px-1.5 py-0.5 font-bold text-white">★ {rest.rating.toFixed(1)}</span>
          <span>⏱ {rest.time} min*</span>
          <span className="rounded bg-white/15 px-2 py-0.5">{rest.offer}</span>
        </div>
      </ModeHeader>

      <div className="flex items-center justify-between px-4 pt-4">
        <label className="flex items-center gap-2 text-xs font-semibold text-gray-600">
          <button
            onClick={function () { setVegOnly(!vegOnly); }}
            className={
              'relative h-5 w-9 rounded-full transition-colors ' +
              (vegOnly ? 'bg-green-600' : 'bg-gray-300')
            }
            aria-label="Veg only"
          >
            <span
              className={
                'absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ' +
                (vegOnly ? 'left-4' : 'left-0.5')
              }
            />
          </button>
          Veg Only
        </label>
        <p className="text-[11px] text-gray-400">*delivery will never happen</p>
      </div>

      <div className="px-4">
        {bestsellers.length > 0 && (
          <section className="mt-2">
            <h2 className="font-display pt-2 text-base font-extrabold">★ Recommended ({bestsellers.length})</h2>
            {bestsellers.map(function (d) {
              return <DishCard key={d.id} dish={d} restaurantName={rest.name} />;
            })}
          </section>
        )}
        <section className="mt-4">
          <h2 className="font-display pt-2 text-base font-extrabold">Full Menu ({rest_dishes.length})</h2>
          {rest_dishes.map(function (d) {
            return <DishCard key={d.id} dish={d} restaurantName={rest.name} />;
          })}
        </section>
        <p className="py-6 text-center text-[11px] text-gray-400">
          FSSAI Lic. No. MAYA-000-NOT-REAL · All menu prices are imaginary
        </p>
      </div>

      <CartBar mode="eats" />
    </div>
  );
}
