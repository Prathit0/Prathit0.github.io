import { useState } from 'react';
import Link from 'next/link';
import { useMaya, update, resetAll, totalSaved, cartTotals } from '../lib/store';
import { inr } from '../lib/catalog';
import { APP_NAME, TAGLINE, SAVINGS } from '../lib/copy';

const AVATARS = ['😎', '🤓', '😇', '🥳', '🤑', '🧘', '👻', '🦸', '🐼', '🦊', '🐯', '👽', '🌸', '✨'];

const LINKS = [
  { href: '/savings', emoji: '💰', title: 'Savings dashboard', sub: 'Charts, streaks, badges, share card' },
  { href: '/orders', emoji: '📦', title: 'My orders', sub: 'Track everything that is not coming' },
  { href: '/wishlist', emoji: '❤️', title: 'Wishlist', sub: 'Saved for never' },
  { href: '/cart', emoji: '🛒', title: 'My carts', sub: 'Mall, Eats and Instant' },
  { href: '/about', emoji: 'ℹ️', title: 'About MayaBazaar', sub: 'What a dopamine site is' },
];

export default function Profile() {
  const data = useMaya();
  const [confirming, setConfirming] = useState(false);

  const saved = totalSaved(data);
  const cartItems =
    cartTotals(data.carts.mall).items +
    cartTotals(data.carts.eats).items +
    cartTotals(data.carts.instant).items;

  return (
    <div>
      <header className="bg-gradient-to-br from-ink via-mall to-instant px-4 pb-6 pt-5 text-white">
        <h1 className="font-display text-2xl font-extrabold">👤 You</h1>
        <div className="mt-4 flex items-center gap-4">
          <span className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-white/15 text-4xl">
            {data.profile.avatar}
          </span>
          <input
            value={data.profile.name}
            placeholder="Your name"
            onChange={function (e) {
              const v = e.target.value;
              update(function (d) { d.profile.name = v; return d; });
            }}
            className="w-full rounded-xl bg-white/15 px-3 py-2.5 font-display text-lg font-bold text-white placeholder-white/50 outline-none"
          />
        </div>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {AVATARS.map(function (a) {
            return (
              <button
                key={a}
                onClick={function () { update(function (d) { d.profile.avatar = a; return d; }); }}
                className={
                  'flex-shrink-0 rounded-full p-1.5 text-xl ' +
                  (data.profile.avatar === a ? 'bg-white/30' : 'bg-white/10')
                }
              >
                {a}
              </button>
            );
          })}
        </div>
      </header>

      {/* Savings hero */}
      <Link href="/savings" className="mx-3 -mt-3 block rounded-2xl bg-white p-4 shadow-md">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400">Total {SAVINGS.headline}</p>
            <p className="font-display text-4xl font-extrabold text-green-600">{inr(saved)}</p>
          </div>
          <span className="text-xs font-bold text-instant">View dashboard →</span>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          {saved === 0 ? SAVINGS.zero : 'Certified savings champion! 🏆'}
        </p>
      </Link>

      <section className="mx-3 mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl bg-white p-3 shadow-sm">
          <p className="font-display text-xl font-extrabold">{data.orders.length}</p>
          <p className="text-[10px] text-gray-500">Fake orders</p>
        </div>
        <div className="rounded-2xl bg-white p-3 shadow-sm">
          <p className="font-display text-xl font-extrabold">{cartItems}</p>
          <p className="text-[10px] text-gray-500">In carts</p>
        </div>
        <div className="rounded-2xl bg-white p-3 shadow-sm">
          <p className="font-display text-xl font-extrabold">{data.wishlist.length}</p>
          <p className="text-[10px] text-gray-500">Wishlisted</p>
        </div>
      </section>

      {/* Navigation */}
      <section className="mx-3 mt-3 overflow-hidden rounded-2xl bg-white shadow-sm">
        {LINKS.map(function (l, i) {
          return (
            <Link
              key={l.href}
              href={l.href}
              className={'flex items-center gap-3 p-4 ' + (i > 0 ? 'border-t border-gray-100' : '')}
            >
              <span className="text-xl">{l.emoji}</span>
              <div className="flex-1">
                <p className="text-sm font-bold">{l.title}</p>
                <p className="text-[11px] text-gray-400">{l.sub}</p>
              </div>
              <span className="text-gray-300">›</span>
            </Link>
          );
        })}
      </section>

      {/* Address book */}
      <section className="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-display text-sm font-extrabold">📍 Saved addresses</h2>
        {data.addresses.map(function (a) {
          return (
            <div key={a.id} className="mt-2 rounded-xl bg-gray-50 p-3">
              <p className="text-xs font-bold">{a.label}</p>
              <p className="text-xs text-gray-500">
                {a.line1}{a.landmark ? ', ' + a.landmark : ''}{a.area ? ', ' + a.area : ''}, {a.city} — {a.pincode}
              </p>
            </div>
          );
        })}
        <p className="mt-2 text-[11px] text-gray-400">Add or change addresses at checkout.</p>
      </section>

      {/* Reset */}
      <section className="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
        {!confirming ? (
          <button
            onClick={function () { setConfirming(true); }}
            className="w-full rounded-xl border border-red-300 py-2.5 text-sm font-bold text-red-500"
          >
            Reset all data
          </button>
        ) : (
          <div>
            <p className="text-center text-xs text-gray-600">
              Are you sure? All orders, carts and savings will be erased.
            </p>
            <div className="mt-2 flex gap-2">
              <button
                onClick={function () { resetAll(); setConfirming(false); }}
                className="flex-1 rounded-xl bg-red-500 py-2.5 text-sm font-bold text-white"
              >
                Yes, erase it
              </button>
              <button
                onClick={function () { setConfirming(false); }}
                className="flex-1 rounded-xl border border-gray-300 py-2.5 text-sm font-bold text-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      <p className="mt-6 px-8 text-center text-xs text-gray-400">
        {APP_NAME} — {TAGLINE}
      </p>
    </div>
  );
}
