// Order theater: creation + timestamp-derived lifecycle.
// Status is computed from Date.now() - placedAt on every render (no background
// timers), so it survives refresh, app close, and phone restarts.

import { rngFor, rangeInt } from './rng';
import { update } from './store';

export function durationFor(mode, seedKey) {
  if (mode === 'instant') return 11;
  if (mode === 'eats') return 25;
  const r = rngFor('dur-' + seedKey);
  return rangeInt(r, 30, 120);
}

export function stagesFor(order) {
  const D = order.durationMin;
  if (order.mode === 'instant') {
    return [
      { at: 0, label: 'Order placed', line: 'Maya Dark Store ko khabar kar di gayi hai.' },
      { at: 0.5, label: 'Packing', line: 'Aapka saaman pack ho raha hai. Hawa mein.' },
      { at: 2, label: 'Rider assigned', line: 'Ramesh bhaiya ko assign kar diya gaya hai.' },
      { at: 3, label: 'Out for delivery', line: 'Ramesh bhaiya has picked up your order. He is not coming.' },
      { at: D, label: 'Delivered*', line: 'Delivered to: Nowhere 🎉' },
    ];
  }
  if (order.mode === 'eats') {
    return [
      { at: 0, label: 'Order placed', line: 'Restaurant ne order dekh liya hai. Dekha hi hai, bas.' },
      { at: 1, label: 'Restaurant preparing', line: 'Khaana ban raha hai — aapke sapno mein.' },
      { at: D * 0.5, label: 'Rider picked up', line: 'Ramesh bhaiya has picked up your order. He is not coming.' },
      { at: D, label: 'Delivered*', line: 'Delivered to: Nowhere 🎉' },
    ];
  }
  return [
    { at: 0, label: 'Ordered', line: 'Order confirm ho gaya. Confirm hi hua hai, bas.' },
    { at: D * 0.15, label: 'Packed', line: 'Warehouse mein pack hua — kaalpanik bubble wrap ke saath.' },
    { at: D * 0.4, label: 'Shipped', line: 'Shipment nikal chuki hai. Kahaan? Kisi ko nahi pata.' },
    { at: D * 0.75, label: 'Out for delivery', line: 'Delivery partner aapke area mein hai. Aapke ghar nahi.' },
    { at: D, label: 'Delivered*', line: 'Delivered to: Nowhere 🎉' },
  ];
}

export function statusFor(order, nowMs) {
  const elapsedMin = Math.max(0, (nowMs - order.placedAt) / 60000);
  const stages = stagesFor(order);
  let idx = 0;
  for (let i = 0; i < stages.length; i++) {
    if (elapsedMin >= stages[i].at) idx = i;
  }
  const delivered = elapsedMin >= order.durationMin;
  const progress = Math.max(0, Math.min(1, elapsedMin / order.durationMin));
  const remainingSec = Math.max(0, Math.ceil((order.durationMin - elapsedMin) * 60));
  return { stages: stages, idx: idx, delivered: delivered, progress: progress, remainingSec: remainingSec };
}

export function fmtRemaining(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return h + 'h ' + String(m).padStart(2, '0') + 'm';
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

// Every coupon code works. That's the joke, and also the policy.
export function couponDiscount(code, amount) {
  if (!code) return 0;
  return Math.min(100, amount);
}

export function billFor(cart, coupon) {
  let amount = 0;
  let mrpTotal = 0;
  for (let i = 0; i < cart.length; i++) {
    amount += cart[i].price * cart[i].qty;
    mrpTotal += (cart[i].mrp || cart[i].price) * cart[i].qty;
  }
  const couponOff = couponDiscount(coupon, amount);
  const total = Math.max(0, amount - couponOff);
  return {
    amount: amount,
    mrpTotal: mrpTotal,
    mrpSavings: Math.max(0, mrpTotal - amount),
    couponOff: couponOff,
    total: total,
  };
}

// Creates the order (full item snapshots — never re-derived from the catalog),
// clears that mode's cart + coupon, and returns the new order.
export function createOrder(mode, cart, address, coupon) {
  const now = Date.now();
  const id = 'MB' + now.toString(36).toUpperCase();
  const bill = billFor(cart, coupon);
  const order = {
    id: id,
    mode: mode,
    placedAt: now,
    durationMin: durationFor(mode, id),
    items: JSON.parse(JSON.stringify(cart)),
    amount: bill.amount,
    mrpTotal: bill.mrpTotal,
    couponOff: bill.couponOff,
    coupon: coupon || '',
    total: bill.total,
    address: address
      ? { label: address.label, line1: address.line1, landmark: address.landmark, city: address.city, pincode: address.pincode }
      : null,
  };
  update(function (d) {
    d.orders.unshift(order);
    d.carts[mode] = [];
    if (d.coupons) d.coupons[mode] = '';
    return d;
  });
  return order;
}
