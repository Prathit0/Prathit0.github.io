import { useEffect, useState } from 'react';
import Link from 'next/link';
import ModeHeader from '../../components/ModeHeader';
import ProductCard from '../../components/ProductCard';
import CartBar from '../../components/CartBar';
import { MALL_CATS, mallPicks, MALL_TOTAL } from '../../lib/catalog';
import { setLastMode } from '../../lib/store';
import { MODES, BANNERS, ASTERISK } from '../../lib/copy';

// Rails lead with what our audience actually shops for.
const RAILS = [
  { key: 'ethnic', title: '🥻 Ethnic Wear', sub: 'Kurtis, sarees, lehengas', cats: ['ethnic'] },
  { key: 'beauty', title: '💄 Beauty & Makeup', sub: 'Lips, eyes, skin, scent', cats: ['beauty'] },
  { key: 'western', title: '👗 Dresses & Tops', sub: 'Everyday to occasion', cats: ['womens-fashion'] },
  { key: 'skincare', title: '🧴 Skincare Edit', sub: 'Serums, sunscreen, self-care', cats: ['skincare'] },
  { key: 'jewellery', title: '💎 Jewellery', sub: 'Earrings, chains, everyday shine', cats: ['jewellery'] },
  { key: 'bags', title: '👜 Bags & Footwear', sub: 'Totes, heels, sneakers', cats: ['bags-footwear'] },
];

export default function MallHome() {
  const [countdown, setCountdown] = useState('');
  const [visible, setVisible] = useState(12);

  useEffect(function () {
    setLastMode('mall');
    // The flash sale "ends" at the top of every hour, forever.
    const tick = function () {
      const now = new Date();
      setCountdown(
        '00:' +
          String(59 - now.getMinutes()).padStart(2, '0') + ':' +
          String(59 - now.getSeconds()).padStart(2, '0')
      );
    };
    tick();
    const t = setInterval(tick, 1000);
    return function () { clearInterval(t); };
  }, []);

  const heroCats = MALL_CATS.filter(function (c) { return c.hero; });
  const trending = mallPicks('trending', 24, ['ethnic', 'womens-fashion', 'beauty', 'skincare', 'jewellery', 'bags-footwear']);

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
          🔍 {MODES.mall.searchHint}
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

      {/* Featured categories */}
      <section className="mt-5 px-3">
        <h2 className="font-display text-base font-extrabold">Shop by category</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {heroCats.map(function (c) {
            return (
              <Link
                key={c.slug}
                href={'/mall/category/' + c.slug}
                className="flex flex-col items-center gap-1 rounded-2xl bg-gradient-to-br from-pink-50 to-purple-50 p-3 text-center shadow-sm"
              >
                <span className="text-3xl">{c.emoji}</span>
                <span className="text-[10px] font-bold leading-tight text-gray-700">{c.name}</span>
              </Link>
            );
          })}
        </div>
        <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
          {MALL_CATS.filter(function (c) { return !c.hero; }).map(function (c) {
            return (
              <Link
                key={c.slug}
                href={'/mall/category/' + c.slug}
                className="flex flex-shrink-0 items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-2 text-[11px] font-semibold text-gray-600"
              >
                <span>{c.emoji}</span> {c.name}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Category rails */}
      {RAILS.map(function (rail) {
        const items = mallPicks('rail-' + rail.key, 8, rail.cats);
        return (
          <section key={rail.key} className="mt-6">
            <div className="flex items-end justify-between px-3">
              <div>
                <h2 className="font-display text-base font-extrabold">{rail.title}</h2>
                <p className="text-[11px] text-gray-400">{rail.sub}</p>
              </div>
              <Link href={'/mall/category/' + rail.cats[0]} className="text-xs font-bold text-mall">
                View all →
              </Link>
            </div>
            <div className="no-scrollbar mt-2 flex gap-3 overflow-x-auto px-3 pb-1">
              {items.map(function (p) {
                return (
                  <div key={p.id} className="w-40 flex-shrink-0">
                    <ProductCard p={p} />
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Trending grid */}
      <section className="mt-6 px-3">
        <h2 className="font-display text-base font-extrabold">Trending now</h2>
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
            Show more
          </button>
        )}
        <p className="mt-4 text-center text-[11px] text-gray-400">
          {MALL_TOTAL} products. All imaginary. {MODES.mall.delivery} {ASTERISK}
        </p>
      </section>

      <CartBar mode="mall" />
    </div>
  );
}
