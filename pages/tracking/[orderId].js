import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import TrackingMap from '../../components/TrackingMap';
import Confetti from '../../components/Confetti';
import { useMaya } from '../../lib/store';
import { statusFor, fmtRemaining } from '../../lib/orders';
import { coordsForAddress } from '../../lib/geo';
import { inr } from '../../lib/catalog';

const MODE_META = {
  mall: { name: 'Maya Mall', emoji: '🛍️', btn: 'bg-mall' },
  eats: { name: 'Maya Eats', emoji: '🍽️', btn: 'bg-eats' },
  instant: { name: 'Maya Instant', emoji: '⚡', btn: 'bg-instant' },
};

export default function Tracking() {
  const router = useRouter();
  const data = useMaya();
  const [now, setNow] = useState(null);

  // Tick every second. Status is always derived from placedAt vs now,
  // so refresh/close/reopen never breaks the timeline.
  useEffect(function () {
    setNow(Date.now());
    const t = setInterval(function () { setNow(Date.now()); }, 1000);
    return function () { clearInterval(t); };
  }, []);

  if (!router.isReady || now === null) {
    return <div className="p-8 text-center text-sm text-gray-400">Loading tracking…</div>;
  }

  const orderId = router.query.orderId;
  const order = data.orders.find(function (o) { return o.id === orderId; });
  if (!order) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-8 text-center">
        <span className="text-5xl">🌫️</span>
        <p className="font-display mt-3 text-lg font-bold">This order vanished into thin air</p>
        <Link href="/orders" className="mt-4 rounded-xl bg-ink px-4 py-2 text-sm font-bold text-white">
          Orders dekho
        </Link>
      </div>
    );
  }

  const meta = MODE_META[order.mode] || MODE_META.mall;
  const st = statusFor(order, now);
  const coords = coordsForAddress(order.address);
  const current = st.stages[st.idx];

  return (
    <div>
      {st.delivered && <Confetti />}

      <header className="sticky top-0 z-40 flex items-center gap-3 bg-white px-4 py-4 shadow-sm">
        <Link href="/orders" className="rounded-xl bg-gray-100 px-3 py-2 text-xs font-bold">←</Link>
        <div>
          <h1 className="font-display text-base font-extrabold">{meta.emoji} Order #{order.id}</h1>
          <p className="text-[10px] text-gray-400">{meta.name}</p>
        </div>
      </header>

      <div className="p-3">
        {/* Live status card */}
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          {!st.delivered ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display text-lg font-extrabold">{current.label}</p>
                <p className="mt-0.5 text-xs text-gray-500">{current.line}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-2xl font-extrabold text-instant">{fmtRemaining(st.remainingSec)}</p>
                <p className="text-[10px] text-gray-400">until arrival*</p>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p className="font-display text-2xl font-extrabold text-green-600">Delivered to: Nowhere 🎉</p>
              <p className="mt-1 text-sm font-semibold text-gray-600">
                You saved {inr(order.total)}. Nothing arrived, so everything was saved.
              </p>
            </div>
          )}
        </div>

        {/* Map */}
        <div className="mt-3 overflow-hidden rounded-2xl shadow-sm">
          <TrackingMap
            lat={coords.lat}
            lng={coords.lng}
            progress={st.progress}
            delivered={st.delivered}
          />
        </div>
        {!st.delivered && (
          <p className="mt-2 text-center text-[11px] text-gray-400">
            The rider is live on the map. Arriving is a separate matter. <span className="font-semibold">*never</span>
          </p>
        )}

        {/* Timeline */}
        <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
          <p className="font-display text-sm font-extrabold">Order Timeline</p>
          <div className="mt-3 flex flex-col">
            {st.stages.map(function (s, i) {
              const done = i <= st.idx;
              const isLast = i === st.stages.length - 1;
              return (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={
                        'flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ' +
                        (done ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-400')
                      }
                    >
                      {done ? '✓' : i + 1}
                    </span>
                    {!isLast && <span className={'w-0.5 flex-1 ' + (i < st.idx ? 'bg-green-600' : 'bg-gray-200')} style={{ minHeight: '22px' }} />}
                  </div>
                  <div className="pb-3">
                    <p className={'text-xs font-bold ' + (done ? 'text-ink' : 'text-gray-400')}>{s.label}</p>
                    {done && <p className="text-[11px] text-gray-500">{s.line}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Items + address */}
        <div className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
          <p className="font-display text-sm font-extrabold">Items ({order.items.length})</p>
          <div className="mt-2 flex flex-col gap-1.5">
            {order.items.map(function (it) {
              return (
                <div key={it.id} className="flex justify-between text-xs text-gray-600">
                  <span className="mr-2 truncate">{it.emoji} {it.name} × {it.qty}</span>
                  <span className="flex-shrink-0 font-semibold">{inr(it.price * it.qty)}</span>
                </div>
              );
            })}
          </div>
          {order.address && (
            <p className="mt-3 border-t border-dashed border-gray-200 pt-2 text-[11px] text-gray-500">
              📍 {order.address.label}: {order.address.line1}{order.address.landmark ? ', ' + order.address.landmark : ''}{order.address.area ? ', ' + order.address.area : ''}, {order.address.city} — {order.address.pincode}
            </p>
          )}
        </div>

        {/* Invoice (after delivery) */}
        {st.delivered && (
          <div className="mt-3 rounded-2xl border-2 border-dashed border-gray-300 bg-white p-4">
            <p className="font-display text-center text-sm font-extrabold">🧾 Maya Tax Invoice</p>
            <p className="text-center text-[10px] text-gray-400">Invoice #INV-{order.id} · GST: MAYA-KUCH-NAHI</p>
            <div className="mt-3 flex flex-col gap-1.5 text-xs text-gray-600">
              <div className="flex justify-between"><span>Item total (MRP)</span><span>{inr(order.mrpTotal)}</span></div>
              <div className="flex justify-between text-green-700"><span>Discounts</span><span>−{inr(order.mrpTotal - order.amount)}</span></div>
              {order.couponOff > 0 && (
                <div className="flex justify-between text-green-700"><span>Coupon ({order.coupon})</span><span>−{inr(order.couponOff)}</span></div>
              )}
              <div className="flex justify-between"><span>Delivery fee</span><span className="font-bold text-green-700">FREE (obviously)</span></div>
              <div className="flex justify-between"><span>Order value</span><span>{inr(order.total)}</span></div>
              <div className="mt-1 flex justify-between border-t border-gray-200 pt-2 font-display text-sm font-extrabold">
                <span>Total payable</span><span>₹0.00</span>
              </div>
              <div className="flex justify-between font-display text-sm font-extrabold text-green-600">
                <span>Total saved</span><span>{inr(order.total)}</span>
              </div>
            </div>
            <p className="mt-3 text-center text-[10px] text-gray-400">
              This invoice is exactly as real as your order.
            </p>
          </div>
        )}

        <Link
          href={'/' + order.mode}
          className={'mt-4 block rounded-xl py-3 text-center text-sm font-extrabold text-white ' + meta.btn}
        >
          {st.delivered ? 'Shop more →' : 'Keep shopping →'}
        </Link>
      </div>
    </div>
  );
}
