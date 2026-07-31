import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ProductImg from '../../../components/ProductImg';
import ProductCard from '../../../components/ProductCard';
import RatingStars from '../../../components/RatingStars';
import CartBar from '../../../components/CartBar';
import { mallProduct, reviewsFor, inr, fmtCount, MALL_TOTAL, MALL_PER_CAT, mallCatIndexForId } from '../../../lib/catalog';
import { rngFor, rangeInt } from '../../../lib/rng';
import { addToCart, toggleWishlist, isWishlisted, useMaya } from '../../../lib/store';
import { BANNERS } from '../../../lib/copy';

function similarTo(id) {
  const catIdx = mallCatIndexForId(id);
  const lo = catIdx * MALL_PER_CAT + 1;
  const r = rngFor('similar-' + id);
  const out = [];
  const seen = {};
  seen[id] = 1;
  while (out.length < 4) {
    const pid = lo + rangeInt(r, 0, MALL_PER_CAT - 1);
    if (seen[pid]) continue;
    seen[pid] = 1;
    out.push(mallProduct(pid));
  }
  return out;
}

export default function ProductPage() {
  const router = useRouter();
  const data = useMaya();
  const [pin, setPin] = useState('');
  const [pinChecked, setPinChecked] = useState(false);
  const [popped, setPopped] = useState(false);

  if (!router.isReady) {
    return <div className="p-8 text-center text-sm text-gray-400">Loading product…</div>;
  }

  const id = parseInt(router.query.id, 10);
  const p = id >= 1 && id <= MALL_TOTAL ? mallProduct(id) : null;
  if (!p) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-8 text-center">
        <span className="text-5xl">🌫️</span>
        <p className="font-display mt-3 text-lg font-bold">This product vanished into thin air</p>
        <Link href="/mall" className="mt-4 rounded-xl bg-mall px-4 py-2 text-sm font-bold text-white">
          Back to Mall
        </Link>
      </div>
    );
  }

  const snapshot = {
    id: 'm-' + p.id,
    name: p.name,
    price: p.price,
    mrp: p.mrp,
    emoji: p.emoji,
    subj: p.subj,
    imgSeed: p.imgSeed,
    grad: p.grad,
    mode: 'mall',
    meta: p.catName,
  };
  const wished = isWishlisted(data, snapshot.id);
  const reviews = reviewsFor('m-' + p.id);
  const similar = similarTo(p.id);

  function onAdd() {
    addToCart('mall', snapshot);
    setPopped(true);
    setTimeout(function () { setPopped(false); }, 350);
  }

  function onBuyNow() {
    addToCart('mall', snapshot);
    router.push('/cart?mode=mall');
  }

  return (
    <div>
      <header className="sticky top-0 z-40 flex items-center justify-between bg-white px-3 py-3 shadow-sm">
        <button onClick={function () { router.back(); }} className="rounded-xl bg-gray-100 px-3 py-2 text-xs font-bold">
          ← Back
        </button>
        <Link href="/mall" className="font-display text-sm font-extrabold text-mall">🛍️ Maya Mall</Link>
        <button
          aria-label="Wishlist"
          onClick={function () { toggleWishlist(snapshot); }}
          className="rounded-xl bg-gray-100 px-3 py-2 text-sm"
        >
          {wished ? '❤️' : '🤍'}
        </button>
      </header>

      <ProductImg
        subj={p.subj}
        imgSeed={p.imgSeed}
        emoji={p.emoji}
        grad={p.grad}
        alt={p.name}
        className="aspect-square w-full"
        emojiSize="text-8xl"
      />

      <div className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{p.brand} · {p.catName}</p>
        <h1 className="font-display mt-1 text-xl font-extrabold leading-snug">{p.name}</h1>
        <div className="mt-2 flex items-center gap-2">
          <RatingStars rating={p.rating} count={p.ratings} />
          {p.tag && (
            <span className="rounded-md bg-ink/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">{p.tag}</span>
          )}
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-3xl font-extrabold">{inr(p.price)}</span>
          <span className="text-sm text-gray-400 line-through">{inr(p.mrp)}</span>
          <span className="text-sm font-bold text-green-600">{p.off}% off</span>
        </div>
        <p className="mt-1 text-xs text-green-700">
          You save {inr(p.mrp - p.price)} on MRP — and {inr(p.mrp)} in reality.
        </p>

        {/* Offers */}
        <div className="mt-4 rounded-2xl bg-amber-50 p-3 text-xs text-amber-800">
          <p className="font-bold">Available offers</p>
          <p className="mt-1">{BANNERS.bankOffer}</p>
          <p className="mt-1">🏷️ Coupon MAYA100: every code works, including this one</p>
          <p className="mt-1">🚚 Delivery: FREE (obviously)</p>
        </div>

        {/* Pincode theater */}
        <div className="mt-4 rounded-2xl border border-gray-200 p-3">
          <p className="text-xs font-bold text-gray-600">Check delivery</p>
          <div className="mt-2 flex gap-2">
            <input
              value={pin}
              onChange={function (e) { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setPinChecked(false); }}
              placeholder="Enter pincode"
              inputMode="numeric"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-mall"
            />
            <button
              onClick={function () { if (pin.length === 6) setPinChecked(true); }}
              className="rounded-xl bg-mall px-4 py-2 text-xs font-bold text-white"
            >
              Check
            </button>
          </div>
          {pinChecked && (
            <p className="mt-2 text-xs text-green-700">
              ✅ Available at {pin}! Delivery in 30–120 min*. <span className="text-gray-400">*it will not arrive</span>
            </p>
          )}
        </div>

        {/* CTAs */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={onAdd}
            className={
              'flex-1 rounded-xl border-2 border-mall py-3 text-sm font-extrabold text-mall ' +
              (popped ? 'maya-pop' : '')
            }
          >
            Add to Cart
          </button>
          <button onClick={onBuyNow} className="flex-1 rounded-xl bg-mall-accent py-3 text-sm font-extrabold text-white">
            Buy Now ⚡
          </button>
        </div>

        {/* Reviews */}
        <section className="mt-6">
          <h2 className="font-display text-base font-extrabold">
            Ratings & Reviews <span className="text-xs font-semibold text-gray-400">({fmtCount(p.ratings)})</span>
          </h2>
          <div className="mt-2 flex flex-col gap-2">
            {reviews.map(function (rv, i) {
              return (
                <div key={i} className="rounded-2xl bg-white p-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold">{rv.name}</p>
                    <span className="rounded bg-green-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      ★ {rv.stars}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-600">{rv.text}</p>
                  <p className="mt-1 text-[10px] text-gray-400">{rv.when} · Certified Fake Buyer ✔</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Similar products */}
        <section className="mt-6">
          <h2 className="font-display text-base font-extrabold">More like this (also not arriving)</h2>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {similar.map(function (sp) {
              return <ProductCard key={sp.id} p={sp} />;
            })}
          </div>
        </section>
      </div>

      <CartBar mode="mall" />
    </div>
  );
}
