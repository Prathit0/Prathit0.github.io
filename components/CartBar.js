import { useState } from 'react';
import { useMaya, cartTotals } from '../lib/store';
import { inr } from '../lib/catalog';
import { CART } from '../lib/copy';

const THEMES = {
  mall: 'bg-mall',
  eats: 'bg-eats',
  instant: 'bg-instant',
};

// Sticky mini-cart above the bottom nav. Checkout itself ships in Phase 2;
// the button says so honestly instead of dead-linking.
export default function CartBar({ mode }) {
  const data = useMaya();
  const [note, setNote] = useState(false);
  const cart = data.carts[mode] || [];
  const t = cartTotals(cart);
  if (t.items === 0) return null;
  return (
    <div className="maya-slide-up fixed bottom-[64px] left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-3 pb-1">
      <div
        className={
          'flex items-center justify-between rounded-2xl px-4 py-3 text-white shadow-xl ' +
          (THEMES[mode] || THEMES.mall)
        }
      >
        <div>
          <p className="font-display text-sm font-bold">
            {t.items} item{t.items > 1 ? 's' : ''} · {inr(t.amount)}
          </p>
          <p className="text-[10px] text-white/70">
            Delivery: {CART.free_delivery}
            {t.saved > 0 ? ' · ' + inr(t.saved) + ' saved on MRP' : ''}
          </p>
        </div>
        <button
          onClick={function () {
            setNote(true);
            setTimeout(function () { setNote(false); }, 1800);
          }}
          className="rounded-xl bg-white/20 px-3 py-2 text-xs font-bold"
        >
          {note ? CART.checkout_soon : 'Checkout →'}
        </button>
      </div>
    </div>
  );
}
