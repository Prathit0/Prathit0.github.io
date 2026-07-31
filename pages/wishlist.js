import { useState } from 'react';
import Link from 'next/link';
import ProductImg from '../components/ProductImg';
import { useMaya, toggleWishlist, addToCart } from '../lib/store';
import { inr } from '../lib/catalog';

const MODE_META = {
  mall: { name: '🛍️ Maya Mall', btn: 'bg-mall' },
  eats: { name: '🍽️ Maya Eats', btn: 'bg-eats' },
  instant: { name: '⚡ Maya Instant', btn: 'bg-instant' },
};

export default function Wishlist() {
  const data = useMaya();
  const [moved, setMoved] = useState('');

  const groups = { mall: [], eats: [], instant: [] };
  for (let i = 0; i < data.wishlist.length; i++) {
    const it = data.wishlist[i];
    (groups[it.mode] || groups.mall).push(it);
  }
  const isEmpty = data.wishlist.length === 0;

  function moveToCart(it) {
    addToCart(it.mode || 'mall', it);
    toggleWishlist(it);
    setMoved(it.id);
    setTimeout(function () { setMoved(''); }, 1500);
  }

  return (
    <div>
      <header className="sticky top-0 z-40 bg-white px-4 pb-3 pt-5 shadow-sm">
        <h1 className="font-display text-2xl font-extrabold">❤️ Wishlist</h1>
        <p className="text-xs text-gray-400">
          {isEmpty ? 'Nothing saved yet' : data.wishlist.length + ' items you will never own'}
        </p>
      </header>

      {isEmpty ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center px-8 text-center">
          <span className="maya-float text-6xl">🤍</span>
          <p className="font-display mt-4 text-lg font-bold">Your wishlist is empty</p>
          <p className="mt-1 text-sm text-gray-500">
            Tap the heart on anything you want but will never receive.
          </p>
          <div className="mt-6 flex gap-2">
            <Link href="/mall" className="rounded-xl bg-mall px-4 py-2 text-xs font-bold text-white">🛍️ Mall</Link>
            <Link href="/eats" className="rounded-xl bg-eats px-4 py-2 text-xs font-bold text-white">🍽️ Eats</Link>
            <Link href="/instant" className="rounded-xl bg-instant px-4 py-2 text-xs font-bold text-white">⚡ Instant</Link>
          </div>
        </div>
      ) : (
        <div className="p-3">
          {Object.keys(groups).map(function (mode) {
            const items = groups[mode];
            if (!items.length) return null;
            return (
              <section key={mode} className="mb-5">
                <h2 className="font-display text-sm font-extrabold">
                  {MODE_META[mode].name}{' '}
                  <span className="text-xs font-semibold text-gray-400">({items.length})</span>
                </h2>
                <div className="mt-2 flex flex-col gap-2">
                  {items.map(function (it) {
                    return (
                      <div key={it.id} className="flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-sm">
                        <ProductImg
                          subj={it.subj}
                          imgSeed={it.imgSeed}
                          emoji={it.emoji}
                          grad={it.grad}
                          alt={it.name}
                          className="h-16 w-16 flex-shrink-0 rounded-xl"
                          emojiSize="text-2xl"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="clamp-2 text-xs font-semibold leading-snug">{it.name}</p>
                          {it.meta && <p className="text-[10px] text-gray-400">{it.meta}</p>}
                          <div className="mt-1 flex items-baseline gap-1.5">
                            <span className="font-display text-sm font-bold">{inr(it.price)}</span>
                            {it.mrp > it.price && (
                              <span className="text-[10px] text-gray-400 line-through">{inr(it.mrp)}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-shrink-0 flex-col gap-1.5">
                          <button
                            onClick={function () { moveToCart(it); }}
                            className={'rounded-lg px-3 py-1.5 text-[11px] font-bold text-white ' + MODE_META[it.mode || 'mall'].btn}
                          >
                            {moved === it.id ? 'Added ✓' : 'Move to cart'}
                          </button>
                          <button
                            onClick={function () { toggleWishlist(it); }}
                            className="rounded-lg border border-gray-200 px-3 py-1.5 text-[11px] font-bold text-gray-500"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
