// MayaBazaar localStorage store.
// Single key `maya_v1`, DATA_VERSION constant, migrateData() deep-merges saved
// data over INIT so future updates never wipe user data. All access is guarded
// with `typeof window !== 'undefined'` for SSR safety.

import { useEffect, useState } from 'react';

export const DATA_VERSION = 1;
const KEY = 'maya_v1';

export const INIT = {
  version: DATA_VERSION,
  profile: { name: '', avatar: '😎' },
  lastMode: 'mall',
  carts: { mall: [], eats: [], instant: [] },
  coupons: { mall: '', eats: '', instant: '' },
  wishlist: [],
  orders: [],
  addresses: [
    {
      id: 'home',
      label: 'Home',
      line1: 'Flat 404, Not Found Apartments',
      landmark: 'Near the fridge',
      area: 'Indiranagar',
      city: 'Bengaluru',
      citySlug: 'bengaluru',
      pincode: '560038',
      lat: 12.9784,
      lng: 77.6408,
    },
  ],
  flags: { seenIntro: false },
};

function isObj(v) {
  return v && typeof v === 'object' && !Array.isArray(v);
}

function deepMerge(base, saved) {
  const out = {};
  for (const k in base) {
    if (isObj(base[k])) {
      out[k] = deepMerge(base[k], isObj(saved && saved[k]) ? saved[k] : {});
    } else if (saved && saved[k] !== undefined) {
      out[k] = saved[k];
    } else {
      out[k] = base[k];
    }
  }
  if (saved) {
    for (const k in saved) {
      if (out[k] === undefined) out[k] = saved[k];
    }
  }
  return out;
}

export function migrateData(saved) {
  if (!isObj(saved)) return JSON.parse(JSON.stringify(INIT));
  const merged = deepMerge(INIT, saved);
  merged.version = DATA_VERSION;
  return merged;
}

export function loadData() {
  if (typeof window === 'undefined') return JSON.parse(JSON.stringify(INIT));
  try {
    const raw = window.localStorage.getItem(KEY);
    return migrateData(raw ? JSON.parse(raw) : null);
  } catch (e) {
    return JSON.parse(JSON.stringify(INIT));
  }
}

export function saveData(data) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {}
  window.dispatchEvent(new CustomEvent('maya:update'));
}

export function update(fn) {
  const d = loadData();
  const next = fn(d) || d;
  saveData(next);
  return next;
}

export function resetAll() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY);
  } catch (e) {}
  window.dispatchEvent(new CustomEvent('maya:update'));
}

// React hook: returns live store data (INIT during SSR, hydrated on mount).
export function useMaya() {
  const [data, setData] = useState(INIT);
  useEffect(function () {
    const refresh = function () { setData(loadData()); };
    refresh();
    window.addEventListener('maya:update', refresh);
    window.addEventListener('storage', refresh);
    return function () {
      window.removeEventListener('maya:update', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return data;
}

// --- Cart helpers ----------------------------------------------------------
// Cart items are full snapshots {id, name, price, mrp, emoji, subj, imgSeed,
// grad, meta, qty} — never re-derived from the catalog, so history survives
// catalog changes.

export function addToCart(mode, item) {
  update(function (d) {
    const cart = d.carts[mode];
    const ex = cart.find(function (x) { return x.id === item.id; });
    if (ex) ex.qty += 1;
    else cart.push(Object.assign({}, item, { qty: 1 }));
    return d;
  });
}

export function setQty(mode, id, qty) {
  update(function (d) {
    const cart = d.carts[mode];
    const idx = cart.findIndex(function (x) { return x.id === id; });
    if (idx >= 0) {
      if (qty <= 0) cart.splice(idx, 1);
      else cart[idx].qty = qty;
    }
    return d;
  });
}

export function cartQty(data, mode, id) {
  const it = data.carts[mode].find(function (x) { return x.id === id; });
  return it ? it.qty : 0;
}

export function cartTotals(cart) {
  let items = 0;
  let amount = 0;
  let saved = 0;
  for (let i = 0; i < cart.length; i++) {
    items += cart[i].qty;
    amount += cart[i].price * cart[i].qty;
    saved += ((cart[i].mrp || cart[i].price) - cart[i].price) * cart[i].qty;
  }
  return { items: items, amount: amount, saved: saved };
}

// --- Wishlist helpers ------------------------------------------------------

export function toggleWishlist(item) {
  update(function (d) {
    const idx = d.wishlist.findIndex(function (x) { return x.id === item.id; });
    if (idx >= 0) d.wishlist.splice(idx, 1);
    else d.wishlist.push(item);
    return d;
  });
}

export function isWishlisted(data, id) {
  return data.wishlist.some(function (x) { return x.id === id; });
}

// --- Misc ------------------------------------------------------------------

export function setLastMode(mode) {
  update(function (d) {
    d.lastMode = mode;
    return d;
  });
}

export function totalSaved(data) {
  let sum = 0;
  for (let i = 0; i < data.orders.length; i++) sum += data.orders[i].total || 0;
  return sum;
}
