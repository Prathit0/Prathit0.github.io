import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import TrackingMap from '../components/TrackingMap';
import { useMaya, update } from '../lib/store';
import { billFor } from '../lib/orders';
import { inr } from '../lib/catalog';
import { CITIES, cityBySlug, coordsForAddress } from '../lib/geo';
import { CART } from '../lib/copy';

const BTN = { mall: 'bg-mall', eats: 'bg-eats', instant: 'bg-instant' };

const EMPTY_FORM = { label: '', line1: '', landmark: '', citySlug: 'bengaluru', area: '' };

export default function Checkout() {
  const router = useRouter();
  const data = useMaya();
  const [mode, setMode] = useState('mall');
  const [addrId, setAddrId] = useState('home');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  // Server and first client render must agree, so the empty-cart state only
  // appears after mount (router.isReady is true immediately on a query-less URL).
  const [mounted, setMounted] = useState(false);

  useEffect(function () { setMounted(true); }, []);

  useEffect(function () {
    if (!router.isReady) return;
    const m = router.query.mode;
    if (m === 'mall' || m === 'eats' || m === 'instant') setMode(m);
  }, [router.isReady, router.query.mode]);

  const cart = data.carts[mode] || [];
  const coupon = (data.coupons && data.coupons[mode]) || '';
  const bill = billFor(cart, coupon);

  const selected = data.addresses.find(function (a) { return a.id === addrId; }) || data.addresses[0];
  const coords = coordsForAddress(selected);

  const formCity = cityBySlug(form.citySlug) || CITIES[0];
  const formArea =
    formCity.areas.find(function (a) { return a.name === form.area; }) || formCity.areas[0];

  function saveAddress() {
    if (!form.line1) return;
    const id = 'addr' + Date.now().toString(36);
    const addr = {
      id: id,
      label: form.label || 'New Address',
      line1: form.line1,
      landmark: form.landmark || '',
      area: formArea.name,
      city: formCity.name,
      citySlug: formCity.slug,
      pincode: formArea.pin,
      lat: formArea.lat,
      lng: formArea.lng,
    };
    update(function (d) { d.addresses.push(addr); return d; });
    setAddrId(id);
    setAdding(false);
    setForm(EMPTY_FORM);
  }

  if (mounted && cart.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-8 text-center">
        <span className="text-5xl">🛒</span>
        <p className="font-display mt-3 text-lg font-bold">{CART.empty}</p>
        <Link href={'/' + mode} className={'mt-5 rounded-xl px-5 py-2.5 text-sm font-bold text-white ' + BTN[mode]}>
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <header className="sticky top-0 z-40 flex items-center gap-3 bg-white px-4 py-4 shadow-sm">
        <Link href={'/cart?mode=' + mode} className="rounded-xl bg-gray-100 px-3 py-2 text-xs font-bold">←</Link>
        <h1 className="font-display text-xl font-extrabold">Checkout</h1>
      </header>

      <div className="p-3">
        {/* Delivery location on a real street map */}
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <TrackingMap lat={coords.lat} lng={coords.lng} progress={0} delivered={false} height={170} />
          <div className="p-3">
            <p className="font-display text-sm font-extrabold">📍 Delivering to</p>
            <p className="mt-0.5 text-xs text-gray-500">
              {selected
                ? selected.line1 + (selected.area ? ', ' + selected.area : '') + ', ' + selected.city + ' — ' + selected.pincode
                : ''}
            </p>
          </div>
        </section>

        {/* Address book */}
        <section className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-display text-sm font-extrabold">Saved addresses</h2>
          <div className="mt-2 flex flex-col gap-2">
            {data.addresses.map(function (a) {
              return (
                <button
                  key={a.id}
                  onClick={function () { setAddrId(a.id); }}
                  className={
                    'rounded-xl border-2 p-3 text-left ' +
                    (addrId === a.id ? 'border-green-600 bg-green-50' : 'border-gray-200')
                  }
                >
                  <p className="text-xs font-bold">{addrId === a.id ? '✅ ' : ''}{a.label}</p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {a.line1}{a.landmark ? ', ' + a.landmark : ''}{a.area ? ', ' + a.area : ''}, {a.city} — {a.pincode}
                  </p>
                </button>
              );
            })}
          </div>

          {!adding ? (
            <button
              onClick={function () { setAdding(true); }}
              className="mt-3 w-full rounded-xl border border-dashed border-gray-300 py-2.5 text-xs font-bold text-gray-500"
            >
              + Add new address
            </button>
          ) : (
            <div className="mt-3 flex flex-col gap-2">
              <input
                value={form.label}
                onChange={function (e) { setForm(Object.assign({}, form, { label: e.target.value })); }}
                placeholder="Label (Home / Office / Parents')"
                className="rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none"
              />
              <input
                value={form.line1}
                onChange={function (e) { setForm(Object.assign({}, form, { line1: e.target.value })); }}
                placeholder="Flat / House no., Building *"
                className="rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none"
              />
              <input
                value={form.landmark}
                onChange={function (e) { setForm(Object.assign({}, form, { landmark: e.target.value })); }}
                placeholder="Landmark"
                className="rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none"
              />
              <select
                value={form.citySlug}
                onChange={function (e) { setForm(Object.assign({}, form, { citySlug: e.target.value, area: '' })); }}
                className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none"
              >
                {CITIES.map(function (c) {
                  return <option key={c.slug} value={c.slug}>{c.name}, {c.state}</option>;
                })}
              </select>
              <select
                value={form.area || formCity.areas[0].name}
                onChange={function (e) { setForm(Object.assign({}, form, { area: e.target.value })); }}
                className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none"
              >
                {formCity.areas.map(function (a) {
                  return <option key={a.name} value={a.name}>{a.name} — {a.pin}</option>;
                })}
              </select>
              <div className="flex gap-2">
                <button onClick={saveAddress} className="flex-1 rounded-xl bg-ink py-2.5 text-xs font-bold text-white">
                  Save address
                </button>
                <button onClick={function () { setAdding(false); }} className="flex-1 rounded-xl border border-gray-200 py-2.5 text-xs font-bold text-gray-500">
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Order summary */}
        <section className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="font-display text-sm font-extrabold">📦 Order summary ({cart.length} items)</h2>
          <div className="mt-2 flex flex-col gap-1.5">
            {cart.map(function (it) {
              return (
                <div key={it.id} className="flex justify-between text-xs text-gray-600">
                  <span className="mr-2 truncate">{it.emoji} {it.name} × {it.qty}</span>
                  <span className="flex-shrink-0 font-semibold">{inr(it.price * it.qty)}</span>
                </div>
              );
            })}
            {bill.couponOff > 0 && (
              <div className="flex justify-between text-xs text-green-700">
                <span>Coupon ({coupon})</span><span>−{inr(bill.couponOff)}</span>
              </div>
            )}
            <div className="flex justify-between text-xs text-gray-600">
              <span>Delivery</span><span className="font-bold text-green-700">{CART.free_delivery}</span>
            </div>
            <div className="mt-1 flex justify-between border-t border-dashed border-gray-200 pt-2 font-display text-sm font-extrabold">
              <span>To Pay</span><span>{inr(bill.total)}</span>
            </div>
          </div>
        </section>

        <Link
          href={'/payment?mode=' + mode + '&addr=' + addrId}
          className={'mt-4 block rounded-xl py-3 text-center text-sm font-extrabold text-white ' + BTN[mode]}
        >
          Pay {inr(bill.total)} with MayaPay UPI →
        </Link>
        <p className="mt-2 text-center text-[11px] text-gray-400">
          Pretend payment. ₹0 will be charged.
        </p>
      </div>
    </div>
  );
}
