import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import ProductImg from '../components/ProductImg';
import { useMaya, setQty, update } from '../lib/store';
import { billFor } from '../lib/orders';
import { inr } from '../lib/catalog';
import { CART } from '../lib/copy';

const MODES_META = {
  mall: { name: 'Mall', emoji: '🛍️', color: 'mall' },
  eats: { name: 'Eats', emoji: '🍽️', color: 'eats' },
  instant: { name: 'Instant', emoji: '⚡', color: 'instant' },
};

const BTN = {
  mall: 'bg-mall',
  eats: 'bg-eats',
  instant: 'bg-instant',
};

export default function Cart() {
  const router = useRouter();
  const data = useMaya();
  const [mode, setMode] = useState('mall');
  const [code, setCode] = useState('');

  useEffect(function () {
    if (!router.isReady) return;
    const m = router.query.mode;
    if (m === 'mall' || m === 'eats' || m === 'instant') setMode(m);
    else setMode(['mall', 'eats', 'instant'].indexOf(data.lastMode) >= 0 ? data.lastMode : 'mall');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady, router.query.mode]);

  const cart = data.carts[mode] || [];
  const coupon = (data.coupons && data.coupons[mode]) || '';
  const bill = billFor(cart, coupon);

  function applyCoupon() {
    const c = code.trim().toUpperCase();
    if (!c) return;
    update(function (d) {
      if (!d.coupons) d.coupons = { mall: '', eats: '', instant: '' };
      d.coupons[mode] = c;
      return d;
    });
    setCode('');
  }

  function removeCoupon() {
    update(function (d) {
      if (d.coupons) d.coupons[mode] = '';
      return d;
    });
  }

  return (
    <div>
      <header className="sticky top-0 z-40 bg-white px-4 pb-3 pt-5 shadow-sm">
        <h1 className="font-display text-2xl font-extrabold">🛒 Cart</h1>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {Object.keys(MODES_META).map(function (m) {
            const count = (data.carts[m] || []).reduce(function (s, x) { return s + x.qty; }, 0);
            return (
              <button
                key={m}
                onClick={function () { setMode(m); }}
                className={
                  'rounded-xl px-2 py-2 text-xs font-bold ' +
                  (mode === m ? BTN[m] + ' text-white' : 'border border-gray-200 bg-white text-gray-600')
                }
              >
                {MODES_META[m].emoji} {MODES_META[m].name}
                {count > 0 ? ' (' + count + ')' : ''}
              </button>
            );
          })}
        </div>
      </header>

      {cart.length === 0 ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center px-8 text-center">
          <span className="maya-float text-6xl">🛒</span>
          <p className="font-display mt-4 text-lg font-bold">{CART.empty}</p>
          <Link
            href={'/' + mode}
            className={'mt-6 rounded-xl px-5 py-2.5 text-sm font-bold text-white ' + BTN[mode]}
          >
            {MODES_META[mode].emoji} Shopping shuru karo
          </Link>
        </div>
      ) : (
        <div className="p-3">
          {/* Items */}
          <div className="flex flex-col gap-2">
            {cart.map(function (it) {
              return (
                <div key={it.id} className="flex items-center gap-3 rounded-2xl bg-white p-2.5 shadow-sm">
                  <ProductImg
                    kw={it.kw}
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
                      <span className="font-display text-sm font-bold">{inr(it.price * it.qty)}</span>
                      {it.mrp > it.price && (
                        <span className="text-[10px] text-gray-400 line-through">{inr(it.mrp * it.qty)}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-shrink-0 items-center gap-2 rounded-lg border border-gray-200 px-1.5 py-1">
                    <button className="px-1 text-sm font-bold text-gray-600" onClick={function () { setQty(mode, it.id, it.qty - 1); }}>−</button>
                    <span className="text-xs font-bold">{it.qty}</span>
                    <button className="px-1 text-sm font-bold text-gray-600" onClick={function () { setQty(mode, it.id, it.qty + 1); }}>+</button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Coupon */}
          <div className="mt-3 rounded-2xl bg-white p-3 shadow-sm">
            <p className="text-xs font-bold text-gray-600">🏷️ Coupon</p>
            {coupon ? (
              <div className="mt-2 flex items-center justify-between rounded-xl bg-green-50 px-3 py-2">
                <p className="text-xs font-bold text-green-700">
                  {coupon} applied — {inr(bill.couponOff)} off. Har code chalta hai 😌
                </p>
                <button onClick={removeCoupon} className="text-xs font-bold text-red-400">Remove</button>
              </div>
            ) : (
              <div>
                <div className="mt-2 flex gap-2">
                  <input
                    value={code}
                    onChange={function (e) { setCode(e.target.value); }}
                    placeholder="Koi bhi code daalo, chal jaayega"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none"
                  />
                  <button onClick={applyCoupon} className={'rounded-xl px-4 py-2 text-xs font-bold text-white ' + BTN[mode]}>
                    Apply
                  </button>
                </div>
                <button
                  onClick={function () { setCode('MAYA100'); }}
                  className="mt-2 rounded-full border border-dashed border-gray-300 px-3 py-1 text-[10px] font-bold text-gray-500"
                >
                  Try: MAYA100
                </button>
              </div>
            )}
          </div>

          {/* Bill */}
          <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
            <p className="font-display text-sm font-extrabold">Bill Details</p>
            <div className="mt-2 flex flex-col gap-1.5 text-xs text-gray-600">
              <div className="flex justify-between"><span>Item total (MRP)</span><span>{inr(bill.mrpTotal)}</span></div>
              <div className="flex justify-between text-green-700"><span>Discount</span><span>−{inr(bill.mrpSavings)}</span></div>
              {bill.couponOff > 0 && (
                <div className="flex justify-between text-green-700"><span>Coupon ({coupon})</span><span>−{inr(bill.couponOff)}</span></div>
              )}
              <div className="flex justify-between"><span>Delivery fee</span><span className="font-bold text-green-700">{CART.free_delivery}</span></div>
              <div className="mt-1 flex justify-between border-t border-dashed border-gray-200 pt-2 font-display text-sm font-extrabold text-ink">
                <span>To Pay</span><span>{inr(bill.total)}</span>
              </div>
            </div>
            <p className="mt-2 rounded-xl bg-green-50 px-3 py-2 text-[11px] font-semibold text-green-700">
              💰 Aap {inr(bill.total)} bachaenge — kyunki kuch aayega hi nahi.
            </p>
          </div>

          <Link
            href={'/checkout?mode=' + mode}
            className={'mt-4 block rounded-xl py-3 text-center text-sm font-extrabold text-white ' + BTN[mode]}
          >
            Proceed to Checkout → {inr(bill.total)}
          </Link>
        </div>
      )}
    </div>
  );
}
