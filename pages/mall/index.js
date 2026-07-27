import { useEffect, useState } from 'react';
import Link from 'next/link';
import ModeHeader from '../../components/ModeHeader';
import ProductCard from '../../components/ProductCard';
import CartBar from '../../components/CartBar';
import { MALL_CATS, mallPicks } from '../../lib/catalog';
import { setLastMode } from '../../lib/store';
import { MODES, BANNERS, ASTERISK } from '../../lib/copy';

export default function MallHome() {
  const [countdown, setCountdown] = useState('');
  const [visible, setVisible] = useState(12);

  useEffect(function () {
    setLastMode('mall');
    // Flash sale "ends" at the top of every hour, forever. The drama IS the product.
    const tick = function () {
      const now = new Date();
      const mins = 59 - now.getMinutes();
      const secs = 59 - now.getSeconds();
      setCountdown('00:' + String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0'));
    };
    tick();
    const t = setInterval(tick, 1000);
    return function () { clearInterval(t); };
  }, []);

  const deals = mallPicks('deals', 8);
  const trending = mallPicks('trending', 24);

  return (
    <div>
      <ModeHeader
        mode="mall"
        name={MODES.mall.name}
        emoji={MODES.mall.emoji}
        tagline={MODES.mall.tagline}
        right={
          <Link href="/search" className="rounded-xl bg-white/15 px-3 py-2 text-lg" aria-label="Search">
            🔍
          </Link>
        }
      >
        <Link href="/search" className="mt-3 block rounded-xl bg-white/15 px-3 py-2.5 text-sm text-white/70">
          🔍 Smartphone? Kurti? Sapne?
        </Link>
      </ModeHeader>

      {/* Big Billion banner */}
      <div className="maya-shimmer mx-3 mt-3 rounded-2xl bg-gradient-to-r from-mall-deep via-mall to-mall-deep p-4 text-white">
        <p className="font-display text-lg font-extrabold tracking-wide text-mall-accent">
          {BANNERS.bigBillion}
        </p>
        <p className="text-xs text-white/80">{BANNERS.bigBillionSub}</p>
        <p className="mt-2 text-xs font-semibold">
          {BANNERS.flashEnds}{' '}
          <span className="rounded bg-white/15 px-1.5 py-0.5 font-mono">{countdown || '00:59:59'}</span>
        </p>
      </div>
      <p className="mx-3 mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
        {BANNERS.bankOffer}
      </p>

      {/* Categories */}
      <section className="mt-5 px-3">
        <h2 className="font-display text-base font-extrabold">Categories</h2>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {MALL_CATS.map(function (c) {
            return (
              <Link
                key={c.slug}
                href={'/mall/category/' + c.slug}
                className="flex flex-col items-center gap-1 rounded-xl bg-white p-2 text-center shadow-sm"
              >
                <span className="text-2xl">{c.emoji}</span>
                <span className="text-[9px] font-semibold leading-tight text-gray-600">{c.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Deal carousel */}
      <section className="mt-6">
        <h2 className="font-display px-3 text-base font-extrabold">🔥 Deal of the Hour</h2>
        <div className="no-scrollbar mt-2 flex gap-3 overflow-x-auto px-3 pb-1">
          {deals.map(function (p) {
            return (
              <div key={p.id} className="w-40 flex-shrink-0">
                <ProductCard p={p} />
              </div>
            );
          })}
        </div>
      </section>

      {/* Trending grid */}
      <section className="mt-6 px-3">
        <h2 className="font-display text-base font-extrabold">Trending in Mayanagri</h2>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {trending.slice(0, visible).map(function (p) {
            return <ProductCard key={p.id} p={p} />;
          })}
        </div>
        {visible < trending.length && (
          <button
            onClick={function () { setVisible(visible + 12); }}
            className="mt-4 w-full rounded-xl border border-mall py-2.5 text-sm font-bold text-mall"
          >
            Aur dikhao
          </button>
        )}
        <p className="mt-4 text-center text-[11px] text-gray-400">
          4,000+ products. Sab kaalpanik. {MODES.mall.delivery} {ASTERISK}
        </p>
      </section>

      <CartBar mode="mall" />
    </div>
  );
}
