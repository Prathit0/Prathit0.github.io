import Link from 'next/link';
import { useMaya, cartTotals } from '../lib/store';
import { inr } from '../lib/catalog';
import { CART } from '../lib/copy';

const THEMES = {
  mall: 'bg-mall',
  eats: 'bg-eats',
  instant: 'bg-instant',
};

// Sticky mini-cart above the bottom nav — tap through to the full cart.
export default function CartBar({ mode }) {
  const data = useMaya();
  const cart = data.carts[mode] || [];
  const t = cartTotals(cart);
  if (t.items === 0) return null;
  return (
    <div className="maya-slide-up fixed bottom-[64px] left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-3 pb-1">
      <Link
        href={'/cart?mode=' + mode}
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
        <span className="rounded-xl bg-white/20 px-3 py-2 text-xs font-bold">Checkout →</span>
      </Link>
    </div>
  );
}
