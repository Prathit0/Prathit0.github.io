import { useEffect, useState } from 'react';
import Link from 'next/link';
import ShareCard from '../components/ShareCard';
import { useMaya } from '../lib/store';
import { inr } from '../lib/catalog';
import {
  totalSavedAll, monthlySeries, thisMonthVsLast, categoryBreakdown,
  currentStreak, badgesFor, monthLabel, monthKey,
} from '../lib/savings';

export default function Savings() {
  const data = useMaya();
  const [now, setNow] = useState(null);
  const [showCard, setShowCard] = useState(false);

  useEffect(function () { setNow(Date.now()); }, []);

  const orders = data.orders;
  const total = totalSavedAll(orders);

  if (now === null) {
    return <div className="p-8 text-center text-sm text-gray-400">Loading your savings…</div>;
  }

  const series = monthlySeries(orders, 6, now);
  const mom = thisMonthVsLast(orders, now);
  const cats = categoryBreakdown(orders);
  const streak = currentStreak(orders, now);
  const badges = badgesFor(orders, now);
  const earned = badges.filter(function (b) { return b.earned; });
  const max = Math.max.apply(null, series.map(function (s) { return s.total; }).concat([1]));
  const thisMonthLabel = monthLabel(monthKey(now));

  return (
    <div>
      <header className="bg-gradient-to-br from-instant-deep via-instant to-mall px-4 pb-8 pt-6 text-white">
        <div className="flex items-center justify-between">
          <Link href="/profile" className="rounded-xl bg-white/15 px-3 py-2 text-xs font-bold">←</Link>
          <p className="font-display text-sm font-bold text-white/70">Savings</p>
          <span className="w-9" />
        </div>
        <p className="mt-6 text-center text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
          Total saved, all time
        </p>
        <p className="font-display mt-1 text-center text-6xl font-extrabold leading-none">{inr(total)}</p>
        <p className="mt-3 text-center text-sm text-white/80">
          {total === 0
            ? 'Place a fake order and watch this grow.'
            : 'across ' + orders.length + ' fake order' + (orders.length === 1 ? '' : 's') + ' · ₹0 actually spent'}
        </p>
      </header>

      {/* This month vs last */}
      <section className="mx-3 -mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-white p-4 shadow-md">
          <p className="text-[11px] font-semibold text-gray-400">This month</p>
          <p className="font-display text-2xl font-extrabold text-green-600">{inr(mom.current)}</p>
          {mom.last > 0 && (
            <p className={'mt-0.5 text-[11px] font-semibold ' + (mom.delta >= 0 ? 'text-green-600' : 'text-gray-400')}>
              {mom.delta >= 0 ? '▲' : '▼'} {Math.abs(mom.delta)}% vs last month
            </p>
          )}
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-md">
          <p className="text-[11px] font-semibold text-gray-400">Last month</p>
          <p className="font-display text-2xl font-extrabold text-gray-700">{inr(mom.last)}</p>
          <p className="mt-0.5 text-[11px] text-gray-400">🔥 {streak}-day streak</p>
        </div>
      </section>

      {/* Monthly chart — pure CSS bars */}
      <section className="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-display text-sm font-extrabold">Last 6 months</h2>
        <div className="mt-4 flex h-36 items-end justify-between gap-2">
          {series.map(function (s, i) {
            const pct = Math.round((s.total / max) * 100);
            const isNow = i === series.length - 1;
            return (
              <div key={s.key} className="flex h-full flex-1 flex-col items-center justify-end">
                {s.total > 0 && (
                  <span className="mb-1 text-[9px] font-bold text-gray-500">{inr(s.total)}</span>
                )}
                <div
                  className={
                    'w-full rounded-t-lg transition-all ' +
                    (isNow ? 'bg-gradient-to-t from-instant to-instant-acid' : 'bg-gradient-to-t from-mall to-mall/50')
                  }
                  style={{ height: Math.max(pct, s.total > 0 ? 8 : 3) + '%' }}
                />
                <span className={'mt-1 text-[9px] ' + (isNow ? 'font-bold text-ink' : 'text-gray-400')}>
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Category breakdown */}
      <section className="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-display text-sm font-extrabold">What you resisted</h2>
        {cats.length === 0 ? (
          <p className="mt-2 text-xs text-gray-400">Nothing yet. Go add something to a cart you will never receive.</p>
        ) : (
          <div className="mt-3 flex flex-col gap-2.5">
            {cats.slice(0, 8).map(function (c) {
              const pct = Math.round((c.total / cats[0].total) * 100);
              return (
                <div key={c.name}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-semibold text-gray-700">{c.emoji} {c.name}</span>
                    <span className="font-display font-bold">{inr(c.total)}</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-mall to-instant"
                      style={{ width: Math.max(pct, 4) + '%' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Badges */}
      <section className="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-display text-sm font-extrabold">
          Badges <span className="text-xs font-semibold text-gray-400">({earned.length}/{badges.length})</span>
        </h2>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {badges.map(function (b) {
            return (
              <div
                key={b.key}
                title={b.desc}
                className={
                  'flex flex-col items-center gap-1 rounded-xl p-2 text-center ' +
                  (b.earned ? 'bg-amber-50' : 'bg-gray-50 opacity-40')
                }
              >
                <span className="text-2xl">{b.emoji}</span>
                <span className="text-[9px] font-bold leading-tight text-gray-600">{b.name}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Share card */}
      <section className="mx-3 mt-3 rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="font-display text-sm font-extrabold">Share your savings</h2>
        <p className="mt-0.5 text-xs text-gray-500">
          Post it, forward it, brag about the money you did not spend.
        </p>
        {!showCard ? (
          <button
            onClick={function () { setShowCard(true); }}
            className="mt-3 w-full rounded-xl bg-gradient-to-r from-instant to-mall py-3 text-sm font-extrabold text-white"
          >
            ✨ Create share card
          </button>
        ) : (
          <div className="mt-3">
            <ShareCard
              total={mom.current > 0 ? mom.current : total}
              monthLabel={mom.current > 0 ? thisMonthLabel : ''}
              orderCount={orders.length}
              name={data.profile.name}
            />
          </div>
        )}
      </section>

      <div className="mx-3 mt-3">
        <Link
          href="/orders"
          className="block rounded-xl border border-gray-200 bg-white py-3 text-center text-sm font-bold text-gray-600"
        >
          View all orders →
        </Link>
      </div>
    </div>
  );
}
