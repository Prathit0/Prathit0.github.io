// Deterministic seeded RNG utilities.
// Every product/restaurant/dish in MayaBazaar is generated from a seed derived
// from its id, so the same id renders the identical item for everyone, forever.

export function hashString(str) {
  let h = 2166136261 >>> 0;
  const s = String(str);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngFor(key) {
  return mulberry32(hashString(key));
}

export function pick(r, arr) {
  return arr[Math.floor(r() * arr.length)];
}

export function rangeInt(r, min, max) {
  return min + Math.floor(r() * (max - min + 1));
}

export function rangeFloat(r, min, max, decimals) {
  const v = min + r() * (max - min);
  const p = Math.pow(10, decimals == null ? 1 : decimals);
  return Math.round(v * p) / p;
}

export function chance(r, p) {
  return r() < p;
}
