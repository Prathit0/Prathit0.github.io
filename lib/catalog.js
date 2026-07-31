// MayaBazaar procedural catalog engine.
//
// Everything is generated deterministically from ids via a seeded RNG
// (lib/rng.js): the same id renders the identical product for every visitor,
// on every device, forever.
//
// Product data comes from lib/mallItems.js — ~1,090 curated product types
// modelled on what actually sells online in India, weighted toward women's
// fashion, beauty, jewellery and accessories.
//
// Images come from lib/images.js — a hand-verified library of real photos.
// Each item names a photo `subject`; one photo from that subject's pool is
// chosen by product id. An emoji-on-gradient tile paints underneath as the
// instant placeholder and the offline/error fallback.

import { rngFor, pick, rangeInt, rangeFloat, chance } from './rng';
import { MALL_CATS } from './mallItems';

export { MALL_CATS };

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

export function inr(n) {
  const s = String(Math.round(n));
  if (s.length <= 3) return '₹' + s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return '₹' + rest + ',' + last3;
}

export function fmtCount(n) {
  if (n >= 100000) return (n / 100000).toFixed(1).replace(/\.0$/, '') + 'L';
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}

function nicePrice(r, lo, hi) {
  const raw = lo + r() * (hi - lo);
  if (raw >= 20000) return Math.round(raw / 1000) * 1000 - 1;
  if (raw >= 2000) return Math.round(raw / 500) * 500 - 1;
  if (raw >= 300) return Math.round(raw / 50) * 50 - 1;
  return Math.max(9, Math.round(raw / 10) * 10 - 1);
}

function gradient(r, palette) {
  const g = pick(r, palette);
  return 'linear-gradient(135deg, ' + g[0] + ' 0%, ' + g[1] + ' 100%)';
}

function parseItem(line) {
  const p = line.split('|');
  return { n: p[0], lo: parseInt(p[1], 10), hi: parseInt(p[2], 10), subj: p[3], e: p[4] };
}

// ---------------------------------------------------------------------------
// MAYA MALL — 15 categories x 400 SKUs = 6,000 products (ids 1..6000)
// ---------------------------------------------------------------------------

export const MALL_PER_CAT = 400;
export const MALL_TOTAL = MALL_CATS.length * MALL_PER_CAT;

const SIZE_SETS = {
  apparel: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  shoes: ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
  colour: ['Black', 'Ivory', 'Blush Pink', 'Emerald', 'Navy', 'Mustard', 'Lavender', 'Rust', 'Sage', 'Wine'],
  storage: ['6GB/128GB', '8GB/128GB', '8GB/256GB', '12GB/256GB', '12GB/512GB'],
};

function variantFor(cat, item, r) {
  if (['ethnic', 'womens-fashion', 'mens-fashion'].indexOf(cat.slug) >= 0) {
    return chance(r, 0.75) ? pick(r, SIZE_SETS.apparel) : pick(r, SIZE_SETS.colour);
  }
  if (cat.slug === 'bags-footwear') {
    return /Shoes|Heels|Sandals|Boots|Flats|Sneakers|Loafers|Slippers|Flip Flops|Sliders|Oxfords|Derby|Espadrille|Mule/.test(item.n)
      ? pick(r, SIZE_SETS.shoes)
      : pick(r, SIZE_SETS.colour);
  }
  if (cat.slug === 'mobiles' && /Smartphone/.test(item.n)) return pick(r, SIZE_SETS.storage);
  if (['beauty', 'skincare', 'jewellery', 'home-decor'].indexOf(cat.slug) >= 0) {
    return chance(r, 0.5) ? pick(r, SIZE_SETS.colour) : null;
  }
  return null;
}

export function mallCatBySlug(slug) {
  return MALL_CATS.find(function (c) { return c.slug === slug; }) || null;
}

export function mallCatIndexForId(id) {
  return Math.min(MALL_CATS.length - 1, Math.floor((id - 1) / MALL_PER_CAT));
}

export function mallIdsForCat(slug) {
  const idx = MALL_CATS.findIndex(function (c) { return c.slug === slug; });
  if (idx < 0) return [];
  const ids = [];
  for (let i = idx * MALL_PER_CAT + 1; i <= (idx + 1) * MALL_PER_CAT; i++) ids.push(i);
  return ids;
}

export function mallProduct(id) {
  if (id < 1 || id > MALL_TOTAL) return null;
  const cat = MALL_CATS[mallCatIndexForId(id)];
  const r = rngFor('mall-v2-' + id);
  const item = parseItem(pick(r, cat.items));
  const brand = pick(r, cat.brands);
  const adj = pick(r, cat.adjs);
  const variant = variantFor(cat, item, r);

  let name = brand + ' ' + adj + ' ' + item.n;
  if (variant) name += ' (' + variant + ')';

  const price = nicePrice(r, item.lo, item.hi);
  const off = rangeInt(r, 15, 78);
  const mrp = Math.round(price / (1 - off / 100));

  return {
    id: id,
    mode: 'mall',
    cat: cat.slug,
    catName: cat.name,
    name: name,
    brand: brand,
    baseName: item.n,
    variant: variant,
    price: price,
    mrp: mrp,
    off: off,
    rating: rangeFloat(r, 3.5, 4.9, 1),
    ratings: rangeInt(r, 87, 94000),
    tag: chance(r, 0.18) ? 'Bestseller' : chance(r, 0.15) ? "Maya's Choice" : null,
    emoji: item.e,
    subj: item.subj,
    grad: gradient(r, cat.palette),
    imgSeed: id * 7 + 13,
  };
}

// Deterministic curated picks for home-page rails.
export function mallPicks(key, count, catSlugs) {
  const r = rngFor('mallpicks-v2-' + key);
  const pool = [];
  const cats = catSlugs && catSlugs.length
    ? MALL_CATS.filter(function (c) { return catSlugs.indexOf(c.slug) >= 0; })
    : MALL_CATS;
  for (let i = 0; i < cats.length; i++) {
    const idx = MALL_CATS.indexOf(cats[i]);
    pool.push([idx * MALL_PER_CAT + 1, (idx + 1) * MALL_PER_CAT]);
  }
  const out = [];
  const seen = {};
  let guard = 0;
  while (out.length < count && guard < count * 40) {
    guard++;
    const range = pick(r, pool);
    const id = rangeInt(r, range[0], range[1]);
    if (seen[id]) continue;
    seen[id] = 1;
    out.push(mallProduct(id));
  }
  return out;
}

// ---------------------------------------------------------------------------
// MAYA EATS — 150 restaurants, ~3,300 dishes (ids 1..150)
// ---------------------------------------------------------------------------

export const EATS_TOTAL = 150;

const REST_PRE = ['The Copper', 'Spice Route', 'Urban', 'The Corner', 'Bombay', 'Delhi 6', 'Royal', 'The Hungry', 'Midnight', 'Grand', 'The Curry', 'Tandoor', 'Little', 'The Golden', 'Saffron', 'The Daily', 'Chef\'s', 'Garden', 'The Brass', 'Mirchi'];
const REST_SUF = ['Kitchen', 'House', 'Dhaba', 'Cafe', 'Eatery', 'Bistro', 'Grill', 'Table', 'Diner', 'Kettle', 'Tandoor', 'Company', 'Junction', 'Express', 'Club'];

export const CUISINES = [
  {
    slug: 'north-indian', name: 'North Indian', e: '🍛',
    dishes: [
      { n: 'Paneer Butter Masala', veg: 1, lo: 179, hi: 329, subj: 'paneer', e: '🧀' },
      { n: 'Dal Makhani', veg: 1, lo: 149, hi: 279, subj: 'curry', e: '🍛' },
      { n: 'Butter Naan (2 pcs)', veg: 1, lo: 59, hi: 119, subj: 'naan', e: '🫓' },
      { n: 'Shahi Paneer', veg: 1, lo: 189, hi: 339, subj: 'paneer', e: '🍛' },
      { n: 'Kadai Paneer', veg: 1, lo: 189, hi: 349, subj: 'paneer', e: '🌶️' },
      { n: 'Palak Paneer', veg: 1, lo: 179, hi: 329, subj: 'curry', e: '🥬' },
      { n: 'Chole Bhature', veg: 1, lo: 99, hi: 219, subj: 'curry', e: '🥙' },
      { n: 'Rajma Chawal', veg: 1, lo: 119, hi: 229, subj: 'rice', e: '🍚' },
      { n: 'Butter Chicken', veg: 0, lo: 229, hi: 429, subj: 'curry', e: '🍗' },
      { n: 'Chicken Tikka Masala', veg: 0, lo: 239, hi: 449, subj: 'curry', e: '🍗' },
      { n: 'Mutton Rogan Josh', veg: 0, lo: 289, hi: 549, subj: 'curry', e: '🍖' },
      { n: 'Tandoori Roti (2 pcs)', veg: 1, lo: 29, hi: 69, subj: 'naan', e: '🫓' },
      { n: 'Garlic Naan', veg: 1, lo: 49, hi: 109, subj: 'naan', e: '🧄' },
      { n: 'Jeera Rice', veg: 1, lo: 99, hi: 189, subj: 'rice', e: '🍚' },
      { n: 'Veg Thali', veg: 1, lo: 179, hi: 349, subj: 'thali', e: '🍽️' },
      { n: 'Non-Veg Thali', veg: 0, lo: 249, hi: 469, subj: 'thali', e: '🍽️' },
      { n: 'Malai Kofta', veg: 1, lo: 189, hi: 349, subj: 'curry', e: '🍛' },
      { n: 'Amritsari Kulcha', veg: 1, lo: 89, hi: 179, subj: 'naan', e: '🫓' },
    ],
  },
  {
    slug: 'south-indian', name: 'South Indian', e: '🥞',
    dishes: [
      { n: 'Masala Dosa', veg: 1, lo: 79, hi: 189, subj: 'dosa', e: '🥞' },
      { n: 'Plain Dosa', veg: 1, lo: 59, hi: 149, subj: 'dosa', e: '🥞' },
      { n: 'Rava Dosa', veg: 1, lo: 89, hi: 199, subj: 'dosa', e: '🥞' },
      { n: 'Mysore Masala Dosa', veg: 1, lo: 99, hi: 219, subj: 'dosa', e: '🌶️' },
      { n: 'Idli Sambar (3 pcs)', veg: 1, lo: 59, hi: 139, subj: 'idli', e: '⚪' },
      { n: 'Medu Vada (2 pcs)', veg: 1, lo: 59, hi: 129, subj: 'idli', e: '🍩' },
      { n: 'Onion Uttapam', veg: 1, lo: 89, hi: 179, subj: 'dosa', e: '🥞' },
      { n: 'Filter Coffee', veg: 1, lo: 39, hi: 99, subj: 'coffee-cup', e: '☕' },
      { n: 'Curd Rice', veg: 1, lo: 79, hi: 159, subj: 'rice', e: '🍚' },
      { n: 'Lemon Rice', veg: 1, lo: 89, hi: 169, subj: 'rice', e: '🍋' },
      { n: 'Sambar Vada', veg: 1, lo: 69, hi: 149, subj: 'idli', e: '🍩' },
      { n: 'South Indian Thali', veg: 1, lo: 179, hi: 349, subj: 'thali', e: '🍽️' },
      { n: 'Appam with Stew', veg: 1, lo: 129, hi: 249, subj: 'dosa', e: '🥞' },
      { n: 'Pongal', veg: 1, lo: 89, hi: 179, subj: 'rice', e: '🍚' },
    ],
  },
  {
    slug: 'biryani', name: 'Biryani', e: '🍛',
    dishes: [
      { n: 'Hyderabadi Chicken Biryani', veg: 0, lo: 199, hi: 399, subj: 'biryani', e: '🍛' },
      { n: 'Veg Dum Biryani', veg: 1, lo: 149, hi: 289, subj: 'biryani', e: '🍛' },
      { n: 'Mutton Biryani', veg: 0, lo: 279, hi: 499, subj: 'biryani', e: '🍖' },
      { n: 'Egg Biryani', veg: 0, lo: 149, hi: 269, subj: 'biryani', e: '🥚' },
      { n: 'Paneer Biryani', veg: 1, lo: 179, hi: 319, subj: 'biryani', e: '🧀' },
      { n: 'Lucknowi Chicken Biryani', veg: 0, lo: 219, hi: 419, subj: 'biryani', e: '🍛' },
      { n: 'Chicken 65', veg: 0, lo: 169, hi: 329, subj: 'friedchicken', e: '🍗' },
      { n: 'Boondi Raita', veg: 1, lo: 49, hi: 99, subj: 'yogurt', e: '🥛' },
      { n: 'Chicken Tikka Biryani', veg: 0, lo: 249, hi: 449, subj: 'biryani', e: '🔥' },
      { n: 'Prawn Biryani', veg: 0, lo: 299, hi: 549, subj: 'biryani', e: '🍤' },
      { n: 'Biryani Family Pack', veg: 0, lo: 599, hi: 1299, subj: 'biryani', e: '👨‍👩‍👧' },
    ],
  },
  {
    slug: 'chinese', name: 'Chinese', e: '🍜',
    dishes: [
      { n: 'Veg Hakka Noodles', veg: 1, lo: 119, hi: 229, subj: 'noodles', e: '🍜' },
      { n: 'Chicken Hakka Noodles', veg: 0, lo: 149, hi: 279, subj: 'noodles', e: '🍜' },
      { n: 'Chicken Fried Rice', veg: 0, lo: 149, hi: 279, subj: 'rice', e: '🍚' },
      { n: 'Veg Fried Rice', veg: 1, lo: 119, hi: 229, subj: 'rice', e: '🍚' },
      { n: 'Veg Manchurian', veg: 1, lo: 129, hi: 249, subj: 'curry', e: '🧆' },
      { n: 'Chilli Paneer', veg: 1, lo: 159, hi: 299, subj: 'paneer', e: '🌶️' },
      { n: 'Chilli Chicken', veg: 0, lo: 179, hi: 339, subj: 'friedchicken', e: '🌶️' },
      { n: 'Veg Spring Rolls (4 pcs)', veg: 1, lo: 99, hi: 199, subj: 'wrap', e: '🌯' },
      { n: 'Schezwan Fried Rice', veg: 1, lo: 129, hi: 249, subj: 'rice', e: '🍚' },
      { n: 'Chicken Lollipop', veg: 0, lo: 179, hi: 339, subj: 'friedchicken', e: '🍗' },
      { n: 'Hot & Sour Soup', veg: 1, lo: 99, hi: 199, subj: 'curry', e: '🍲' },
      { n: 'Honey Chilli Potato', veg: 1, lo: 139, hi: 259, subj: 'chips', e: '🥔' },
    ],
  },
  {
    slug: 'pizza', name: 'Pizza & Pasta', e: '🍕',
    dishes: [
      { n: 'Margherita Pizza', veg: 1, lo: 149, hi: 349, subj: 'pizza', e: '🍕' },
      { n: 'Farmhouse Pizza', veg: 1, lo: 249, hi: 499, subj: 'pizza', e: '🍕' },
      { n: 'Paneer Tikka Pizza', veg: 1, lo: 249, hi: 479, subj: 'pizza', e: '🧀' },
      { n: 'Chicken Tikka Pizza', veg: 0, lo: 299, hi: 549, subj: 'pizza', e: '🍗' },
      { n: 'Peri Peri Chicken Pizza', veg: 0, lo: 319, hi: 579, subj: 'pizza', e: '🌶️' },
      { n: 'Cheese Garlic Bread', veg: 1, lo: 99, hi: 219, subj: 'bread', e: '🥖' },
      { n: 'Choco Lava Cake', veg: 1, lo: 89, hi: 179, subj: 'cake', e: '🍫' },
      { n: 'White Sauce Pasta', veg: 1, lo: 179, hi: 329, subj: 'pasta', e: '🍝' },
      { n: 'Red Sauce Pasta', veg: 1, lo: 169, hi: 319, subj: 'pasta', e: '🍝' },
      { n: 'Chicken Alfredo Pasta', veg: 0, lo: 219, hi: 399, subj: 'pasta', e: '🍝' },
      { n: 'Cheesy Fries', veg: 1, lo: 119, hi: 229, subj: 'chips', e: '🍟' },
      { n: 'Veg Burger', veg: 1, lo: 99, hi: 219, subj: 'burger', e: '🍔' },
      { n: 'Chicken Burger', veg: 0, lo: 149, hi: 299, subj: 'burger', e: '🍔' },
    ],
  },
  {
    slug: 'momos', name: 'Momos', e: '🥟',
    dishes: [
      { n: 'Veg Steamed Momos (8 pcs)', veg: 1, lo: 79, hi: 169, subj: 'dumplings', e: '🥟' },
      { n: 'Chicken Steamed Momos (8 pcs)', veg: 0, lo: 99, hi: 199, subj: 'dumplings', e: '🥟' },
      { n: 'Veg Fried Momos (8 pcs)', veg: 1, lo: 99, hi: 189, subj: 'dumplings', e: '🥟' },
      { n: 'Tandoori Momos (8 pcs)', veg: 1, lo: 129, hi: 239, subj: 'dumplings', e: '🔥' },
      { n: 'Kurkure Momos (6 pcs)', veg: 1, lo: 119, hi: 219, subj: 'dumplings', e: '🥟' },
      { n: 'Paneer Momos (8 pcs)', veg: 1, lo: 119, hi: 229, subj: 'dumplings', e: '🧀' },
      { n: 'Momo Platter', veg: 0, lo: 199, hi: 349, subj: 'dumplings', e: '🍽️' },
      { n: 'Chilli Garlic Momos', veg: 1, lo: 129, hi: 249, subj: 'dumplings', e: '🌶️' },
    ],
  },
  {
    slug: 'rolls', name: 'Rolls & Wraps', e: '🌯',
    dishes: [
      { n: 'Paneer Kathi Roll', veg: 1, lo: 99, hi: 199, subj: 'wrap', e: '🌯' },
      { n: 'Chicken Tikka Roll', veg: 0, lo: 129, hi: 239, subj: 'wrap', e: '🌯' },
      { n: 'Egg Roll', veg: 0, lo: 79, hi: 159, subj: 'wrap', e: '🥚' },
      { n: 'Double Egg Chicken Roll', veg: 0, lo: 149, hi: 259, subj: 'wrap', e: '🌯' },
      { n: 'Aloo Tikki Roll', veg: 1, lo: 69, hi: 139, subj: 'wrap', e: '🥔' },
      { n: 'Veg Shawarma', veg: 1, lo: 99, hi: 199, subj: 'wrap', e: '🌯' },
      { n: 'Chicken Shawarma', veg: 0, lo: 139, hi: 259, subj: 'wrap', e: '🌯' },
      { n: 'Grilled Sandwich', veg: 1, lo: 89, hi: 189, subj: 'sandwich', e: '🥪' },
      { n: 'Club Sandwich', veg: 0, lo: 149, hi: 279, subj: 'sandwich', e: '🥪' },
    ],
  },
  {
    slug: 'desserts', name: 'Desserts', e: '🍨',
    dishes: [
      { n: 'Gulab Jamun (4 pcs)', veg: 1, lo: 79, hi: 159, subj: 'dessert', e: '🍮' },
      { n: 'Rasmalai (2 pcs)', veg: 1, lo: 99, hi: 189, subj: 'dessert', e: '🍮' },
      { n: 'Chocolate Brownie', veg: 1, lo: 99, hi: 199, subj: 'cake', e: '🍫' },
      { n: 'Ice Cream Sundae', veg: 1, lo: 129, hi: 249, subj: 'icecream', e: '🍨' },
      { n: 'Jalebi (250g)', veg: 1, lo: 69, hi: 149, subj: 'dessert', e: '🥨' },
      { n: 'Kulfi Falooda', veg: 1, lo: 99, hi: 199, subj: 'icecream', e: '🍧' },
      { n: 'Red Velvet Pastry', veg: 1, lo: 99, hi: 199, subj: 'cake', e: '🍰' },
      { n: 'Cheesecake Slice', veg: 1, lo: 149, hi: 299, subj: 'cake', e: '🍰' },
      { n: 'Tiramisu Jar', veg: 1, lo: 159, hi: 319, subj: 'dessert', e: '🍮' },
      { n: 'Cold Coffee with Ice Cream', veg: 1, lo: 119, hi: 229, subj: 'coffee-cup', e: '🥤' },
      { n: 'Chocolate Milkshake', veg: 1, lo: 129, hi: 249, subj: 'smoothie', e: '🥤' },
    ],
  },
  {
    slug: 'healthy', name: 'Healthy', e: '🥗',
    dishes: [
      { n: 'Quinoa Power Bowl', veg: 1, lo: 199, hi: 349, subj: 'salad', e: '🥗' },
      { n: 'Grilled Chicken Salad', veg: 0, lo: 229, hi: 399, subj: 'salad', e: '🥗' },
      { n: 'Caesar Salad', veg: 1, lo: 189, hi: 339, subj: 'salad', e: '🥗' },
      { n: 'Seasonal Fruit Bowl', veg: 1, lo: 129, hi: 249, subj: 'fruits', e: '🍓' },
      { n: 'Sprouts Chaat', veg: 1, lo: 99, hi: 179, subj: 'salad', e: '🥗' },
      { n: 'Smoothie Bowl', veg: 1, lo: 179, hi: 299, subj: 'smoothie', e: '🥤' },
      { n: 'Oats Porridge', veg: 1, lo: 129, hi: 229, subj: 'cereal', e: '🥣' },
      { n: 'Grilled Paneer Bowl', veg: 1, lo: 199, hi: 359, subj: 'paneer', e: '🧀' },
      { n: 'Detox Green Juice', veg: 1, lo: 119, hi: 229, subj: 'juice', e: '🥬' },
    ],
  },
  {
    slug: 'street-food', name: 'Street Food', e: '🥔',
    dishes: [
      { n: 'Pav Bhaji', veg: 1, lo: 89, hi: 189, subj: 'curry', e: '🍞' },
      { n: 'Vada Pav (2 pcs)', veg: 1, lo: 49, hi: 109, subj: 'burger', e: '🍔' },
      { n: 'Pani Puri (8 pcs)', veg: 1, lo: 49, hi: 119, subj: 'samosa', e: '🧆' },
      { n: 'Bhel Puri', veg: 1, lo: 59, hi: 119, subj: 'salad', e: '🥣' },
      { n: 'Samosa (2 pcs)', veg: 1, lo: 39, hi: 89, subj: 'samosa', e: '🥟' },
      { n: 'Aloo Tikki Chaat', veg: 1, lo: 69, hi: 149, subj: 'samosa', e: '🥔' },
      { n: 'Dahi Puri (8 pcs)', veg: 1, lo: 69, hi: 139, subj: 'samosa', e: '🧆' },
      { n: 'Masala Maggi', veg: 1, lo: 69, hi: 149, subj: 'noodles', e: '🍜' },
      { n: 'Egg Bhurji Pav', veg: 0, lo: 89, hi: 179, subj: 'eggs', e: '🥚' },
      { n: 'Tandoori Chicken (Half)', veg: 0, lo: 249, hi: 449, subj: 'friedchicken', e: '🍗' },
    ],
  },
];

export function restaurant(id) {
  if (id < 1 || id > EATS_TOTAL) return null;
  const r = rngFor('rest-v2-' + id);
  const cuisine = CUISINES[(id - 1) % CUISINES.length];
  const c2 = pick(r, CUISINES);
  const name = pick(r, REST_PRE) + ' ' + pick(r, REST_SUF);
  const offers = [
    '50% OFF up to ₹100', '₹125 OFF above ₹249', 'Free delivery (obviously)',
    '60% OFF on your first fake order', 'Buy 1 Get 1 on nothing', 'Flat ₹75 OFF with MAYA100',
  ];
  return {
    id: id,
    name: name,
    cuisine: cuisine,
    cuisine2: c2.slug === cuisine.slug ? null : c2,
    rating: rangeFloat(r, 3.7, 4.8, 1),
    ratings: rangeInt(r, 120, 18000),
    time: rangeInt(r, 18, 45),
    costForTwo: rangeInt(r, 4, 16) * 50,
    offer: pick(r, offers),
    dishCount: rangeInt(r, 15, 30),
    emoji: cuisine.e,
    subj: chance(r, 0.5) ? 'restaurant' : 'food-spread',
    grad: gradient(r, [['#7F1D1D', '#F97316'], ['#9A3412', '#F59E0B'], ['#831843', '#FB7185'], ['#78350F', '#FBBF24']]),
    imgSeed: id * 31 + 7,
    promoted: chance(r, 0.2),
  };
}

const DISH_NOTES = [
  'Made fresh to order. Delivered never.',
  "Our chef's signature. Our chef is imaginary.",
  'Serves 1 hungry person, or 2 people on a diet.',
  'This dish won an award in 2019. We gave it.',
  'Our most-ordered item this month.',
  'Slow-cooked for hours. Arrives in none.',
];

export function dishesFor(rest) {
  const out = [];
  for (let i = 0; i < rest.dishCount; i++) {
    const r = rngFor('dish-v2-' + rest.id + '-' + i);
    const pool = rest.cuisine2 && chance(r, 0.3) ? rest.cuisine2.dishes : rest.cuisine.dishes;
    const d = pick(r, pool);
    out.push({
      id: 'e-' + rest.id + '-' + i,
      name: d.n,
      veg: !!d.veg,
      price: nicePrice(r, d.lo, d.hi),
      rating: rangeFloat(r, 3.6, 4.9, 1),
      ratings: rangeInt(r, 12, 3200),
      bestseller: chance(r, 0.22),
      emoji: d.e,
      subj: d.subj,
      grad: gradient(r, [['#7F1D1D', '#EF4444'], ['#9A3412', '#FB923C'], ['#713F12', '#FACC15']]),
      imgSeed: rest.id * 100 + i * 17 + 3,
      desc: pick(r, DISH_NOTES),
    });
  }
  return out;
}

export function restaurantList() {
  const out = [];
  for (let i = 1; i <= EATS_TOTAL; i++) out.push(restaurant(i));
  return out;
}

// ---------------------------------------------------------------------------
// MAYA INSTANT — 12 aisles x 90 SKUs = 1,080 items (ids 1..1080)
// ---------------------------------------------------------------------------

export const INSTANT_PER_AISLE = 90;

export const AISLES = [
  {
    slug: 'dairy-bread', name: 'Dairy & Bread', emoji: '🥛',
    brands: ['Doodhwala', 'GwalaFresh', 'Makhan & Co.', 'Morning Dairy'],
    items: [
      'Toned Milk 500ml|24|38|milk|🥛', 'Full Cream Milk 1L|56|78|milk|🥛',
      'Brown Bread 400g|35|60|bread|🍞', 'Milk Bread 400g|30|55|bread|🍞',
      'Multigrain Bread|45|75|bread|🍞', 'Paneer 200g|70|110|paneer|🧀',
      'Curd 400g|30|60|yogurt|🥣', 'Greek Yogurt 400g|70|120|yogurt|🥣',
      'Butter 100g|50|70|paneer|🧈', 'Cheese Slices (10)|80|140|paneer|🧀',
      'Mozzarella Cheese 200g|110|190|paneer|🧀', 'Farm Eggs (6 pcs)|42|72|eggs|🥚',
      'Brown Eggs (12 pcs)|90|140|eggs|🥚', 'Desi Ghee 500ml|280|420|cookware|🫕',
      'Fresh Cream 200ml|60|95|milk|🥛', 'Lassi 200ml|25|45|smoothie|🥤',
      'Buttermilk 500ml|30|50|milk|🥛', 'Flavoured Yogurt Cup|30|55|yogurt|🥣',
    ],
  },
  {
    slug: 'fruits-veg', name: 'Fruits & Vegetables', emoji: '🥭',
    brands: ['KhetFresh', 'Farm Direct', 'HarraBharra', 'Green Basket'],
    items: [
      'Banana (6 pcs)|30|55|banana|🍌', 'Onion 1kg|25|60|onion|🧅',
      'Tomato 1kg|25|70|onion|🍅', 'Potato 1kg|25|50|potato|🥔',
      'Apple (4 pcs)|80|160|fruits|🍎', 'Coriander Bunch|10|25|salad|🌿',
      'Green Chilli 100g|10|25|spices|🌶️', 'Cucumber 500g|20|40|salad|🥒',
      'Seasonal Mango 1kg|80|220|fruits|🥭', 'Lemon (4 pcs)|15|35|fruits|🍋',
      'Watermelon 1 pc|50|120|fruits|🍉', 'Grapes 500g|50|110|fruits|🍇',
      'Pomegranate (2 pcs)|90|180|fruits|🍎', 'Orange 1kg|60|140|fruits|🍊',
      'Spinach Bunch|20|45|salad|🥬', 'Capsicum 500g|30|70|salad|🫑',
      'Carrot 500g|25|55|salad|🥕', 'Ginger 250g|30|70|spices|🫚',
      'Garlic 250g|40|90|spices|🧄', 'Cauliflower 1 pc|30|70|salad|🥦',
    ],
  },
  {
    slug: 'snacks', name: 'Snacks', emoji: '🍿',
    brands: ['CrunchO', 'ChatpataLab', 'Namkeen Nagar', 'TimePass Co.'],
    items: [
      'Salted Potato Chips 90g|20|50|chips|🥔', 'Masala Chips 90g|20|50|chips|🌶️',
      'Cream & Onion Chips|20|50|chips|🥔', 'Bhujia 200g|45|90|chips|🍜',
      'Roasted Peanuts 250g|50|95|chips|🥜', 'Cream Biscuits Pack of 3|30|75|cookies|🍪',
      'Digestive Biscuits 250g|40|85|cookies|🍪', 'Marie Biscuits 300g|35|70|cookies|🍪',
      'Namkeen Mixture 350g|60|120|chips|🥨', 'Instant Popcorn 90g|35|75|chips|🍿',
      'Chakli 200g|50|95|chips|🥨', 'Choco Chip Cookies 200g|60|130|cookies|🍪',
      'Dark Chocolate Bar|80|180|chocolate|🍫', 'Milk Chocolate Bar|40|110|chocolate|🍫',
      'Chocolate Wafer Pack|30|70|chocolate|🍫', 'Dry Fruit Mix 200g|180|350|chips|🥜',
      'Almonds 250g|220|420|chips|🌰', 'Cashews 250g|250|480|chips|🌰',
      'Instant Noodles Pack of 4|48|90|noodles|🍜', 'Breakfast Cereal 500g|180|350|cereal|🥣',
      'Muesli 500g|250|450|cereal|🥣', 'Granola Bar Pack of 6|120|250|cereal|🍫',
    ],
  },
  {
    slug: 'cold-drinks', name: 'Drinks & Juices', emoji: '🥤',
    brands: ['FizzUp', 'Chill House', 'Jhaag', 'Bubbly Co.'],
    items: [
      'Cola 750ml|35|50|cola|🥤', 'Lemon Fizz 600ml|30|45|cola|🍋',
      'Orange Soda 600ml|30|45|cola|🍊', 'Mango Drink 1L|50|90|juice|🥭',
      'Mixed Fruit Juice 1L|60|110|juice|🧃', 'Orange Juice 1L|70|130|juice|🍊',
      'Plain Soda 750ml|20|35|cola|🫧', 'Energy Drink 250ml|80|125|cola|⚡',
      'Coconut Water 200ml|40|70|juice|🥥', 'Iced Tea 500ml|45|80|tea|🧋',
      'Green Tea Bags 25 pcs|150|280|tea|🍵', 'Instant Coffee 100g|180|350|coffee-pack|☕',
      'Ground Coffee 250g|250|500|coffee-pack|☕', 'Tea Powder 500g|180|340|tea|🍵',
      'Drinking Water 1L|20|30|waterbottle|💧', 'Sparkling Water 750ml|60|110|waterbottle|🫧',
      'Cold Coffee Bottle 200ml|50|90|coffee-cup|🥤', 'Milkshake Bottle 180ml|45|85|smoothie|🥤',
    ],
  },
  {
    slug: 'atta-rice', name: 'Atta, Rice & Dal', emoji: '🌾',
    brands: ['Anaaj Mandi', 'Home Ka Atta', 'DaanaPani', 'Fasal'],
    items: [
      'Whole Wheat Atta 5kg|200|320|flour|🌾', 'Multigrain Atta 5kg|250|400|flour|🌾',
      'Basmati Rice 1kg|90|220|rice|🍚', 'Sona Masoori Rice 5kg|300|480|rice|🍚',
      'Brown Rice 1kg|110|200|rice|🍚', 'Toor Dal 1kg|130|200|spices|🫘',
      'Moong Dal 500g|70|120|spices|🫘', 'Chana Dal 1kg|90|150|spices|🫘',
      'Masoor Dal 500g|65|115|spices|🫘', 'Urad Dal 500g|75|130|spices|🫘',
      'Rajma 500g|85|150|spices|🫘', 'Chickpeas 500g|70|130|spices|🫘',
      'Poha 500g|35|65|rice|🍚', 'Suji 500g|30|55|flour|🌾',
      'Besan 500g|55|95|flour|🌾', 'Sugar 1kg|45|75|flour|🍬',
      'Jaggery 500g|55|110|flour|🟤', 'Salt 1kg|20|35|spices|🧂',
      'Sunflower Oil 1L|130|220|cookware|🫒', 'Mustard Oil 1L|150|250|cookware|🫒',
      'Olive Oil 500ml|350|650|cookware|🫒', 'Turmeric Powder 200g|50|95|spices|🟡',
      'Red Chilli Powder 200g|60|120|spices|🌶️', 'Garam Masala 100g|55|110|spices|🫙',
      'Cumin Seeds 100g|45|90|spices|🫙', 'Mixed Pickle 400g|80|160|spices|🫙',
      'Tomato Ketchup 500g|85|150|spices|🍅', 'Honey 500g|180|350|spices|🍯',
    ],
  },
  {
    slug: 'personal-care', name: 'Personal Care', emoji: '🧴',
    brands: ['SehatPlus', 'Nikhaar Daily', 'Bright Smile', 'KeshRaj'],
    items: [
      'Shampoo 180ml|90|220|haircare|🧴', 'Conditioner 180ml|100|230|haircare|🧴',
      'Hair Oil 200ml|80|180|haircare|🫒', 'Bathing Soap Pack of 4|90|170|soap|🧼',
      'Body Wash 250ml|140|280|skincare|🧴', 'Toothpaste 150g|60|130|toothpaste|🪥',
      'Toothbrush Pack of 3|60|140|toothpaste|🪥', 'Mouthwash 250ml|110|210|toothpaste|🫧',
      'Face Wash 100ml|90|200|skincare|🧼', 'Face Cream 50g|120|280|skincare|🧴',
      'Body Lotion 400ml|150|320|skincare|🧴', 'Sunscreen SPF 50 50g|180|380|skincare|☀️',
      'Deodorant 150ml|120|250|perfume|🧴', 'Perfume 50ml|350|900|perfume|🌸',
      'Handwash Refill 750ml|80|160|soap|🧼', 'Sanitary Pads Pack of 15|90|190|skincare|🩹',
      'Menstrual Cup|350|600|skincare|🩸', 'Razor Pack of 3|60|150|beauty-face|🪒',
      'Shaving Cream 70g|60|130|beauty-face|🪒', 'Hair Removal Cream 60g|110|220|beauty-face|🧴',
      'Lip Balm|70|150|lipstick|💋', 'Nail Cutter Set|60|140|nailpolish|💅',
      'Cotton Buds 100 pcs|40|90|skincare|🌡️', 'Talcum Powder 200g|80|160|skincare|🧴',
    ],
  },
  {
    slug: 'cleaning', name: 'Home & Cleaning', emoji: '🧽',
    brands: ['SafaiSena', 'Shine Boss', 'HomeCare', 'Dhulai Pro'],
    items: [
      'Dishwash Liquid 750ml|90|170|cleaning|🧽', 'Dishwash Bar Pack of 3|40|90|cleaning|🧼',
      'Detergent Powder 1kg|80|180|cleaning|🧺', 'Liquid Detergent 1L|150|300|cleaning|🧺',
      'Fabric Softener 800ml|130|260|cleaning|🧺', 'Floor Cleaner 975ml|90|190|cleaning|🧹',
      'Toilet Cleaner 500ml|70|140|cleaning|🚽', 'Bathroom Cleaner 500ml|80|160|cleaning|🛁',
      'Glass Cleaner 500ml|70|140|cleaning|🪟', 'Garbage Bags 30 pcs|50|120|cleaning|🗑️',
      'Scrub Pads 3 pcs|25|60|cleaning|🧽', 'Microfibre Cloth Pack of 3|90|180|cleaning|🧻',
      'Broom|90|200|cleaning|🧹', 'Mop with Refill|180|400|cleaning|🧽',
      'Toilet Paper Rolls Pack of 4|90|180|cleaning|🧻', 'Kitchen Tissue Roll|60|120|cleaning|🧻',
      'Air Freshener 250ml|110|220|home-decor|💨', 'Mosquito Repellent Refill|60|130|cleaning|🦟',
      'Naphthalene Balls 100g|40|90|cleaning|⚪', 'Aluminium Foil 25m|90|180|cleaning|📦',
    ],
  },
  {
    slug: 'baby-care', name: 'Baby Care', emoji: '🍼',
    brands: ['NanhaCare', 'GudiyaSoft', 'LittleLaddu', 'MammaCare'],
    items: [
      'Diapers M Pack of 42|350|650|babycare|🍼', 'Diapers L Pack of 38|380|700|babycare|🍼',
      'Diaper Pants Pack of 30|300|560|babycare|🍼', 'Baby Wipes 72 pcs|90|190|babycare|🧻',
      'Baby Lotion 200ml|120|260|babycare|🧴', 'Baby Shampoo 200ml|130|270|babycare|🧴',
      'Baby Soap Pack of 3|110|230|soap|🧼', 'Baby Powder 200g|90|190|babycare|🍼',
      'Baby Massage Oil 200ml|150|300|babycare|🧴', 'Baby Cereal 300g|180|320|cereal|🥣',
      'Baby Food Puree Jar|60|140|babycare|🍼', 'Feeding Bottle 250ml|180|400|babycare|🍼',
      'Bottle Cleaning Brush|80|180|babycare|🧽', 'Baby Rash Cream 50g|130|280|babycare|🧴',
      'Baby Detergent 1L|180|360|cleaning|🧺',
    ],
  },
  {
    slug: 'pet-care', name: 'Pet Care', emoji: '🐶',
    brands: ['PetPuja', 'Tommy Treats', 'MeowMandi', 'Waggy Co.'],
    items: [
      'Dog Biscuits 500g|90|200|petcare|🐶', 'Adult Dog Food 3kg|450|850|petcare|🦴',
      'Puppy Food 1.2kg|280|520|petcare|🐕', 'Dog Treats Pack|120|280|petcare|🦴',
      'Cat Food 1.2kg|280|520|petcare|🐱', 'Cat Treats Pack|110|250|petcare|🐱',
      'Pet Shampoo 200ml|150|300|petcare|🧴', 'Rubber Chew Toy|90|250|petcare|🦴',
      'Cat Litter 5kg|250|450|petcare|🐱', 'Pet Bowl Set|180|400|petcare|🥣',
      'Dog Collar & Leash|250|600|petcare|🐕', 'Pet Bed|600|1800|petcare|🛏️',
      'Pet Grooming Brush|150|350|petcare|🪮', 'Bird Feed 500g|90|200|petcare|🐦',
    ],
  },
  {
    slug: 'ice-cream', name: 'Ice Cream & Frozen', emoji: '🍨',
    brands: ['BarfBar', 'Chill Chill', 'KulfiCloud', 'FrostBite'],
    items: [
      'Vanilla Tub 700ml|150|280|icecream|🍨', 'Chocolate Tub 700ml|160|300|icecream|🍫',
      'Butterscotch Tub 700ml|160|300|icecream|🍨', 'Strawberry Tub 700ml|155|290|icecream|🍓',
      'Chocolate Cone|30|70|icecream|🍦', 'Kulfi Pack of 4|90|180|icecream|🍧',
      'Chocobar Pack of 4|100|200|icecream|🍫', 'Mango Duet 80ml|30|65|icecream|🥭',
      'Ice Cream Sandwich|50|110|icecream|🍨', 'Frozen Green Peas 500g|80|150|salad|🟢',
      'Frozen French Fries 500g|110|220|chips|🍟', 'Frozen Paratha Pack of 5|90|180|naan|🫓',
      'Frozen Momos Pack of 12|140|280|dumplings|🥟', 'Frozen Nuggets 400g|180|350|friedchicken|🍗',
    ],
  },
  {
    slug: 'paan-corner', name: 'Paan Corner', emoji: '🍃',
    brands: ['PaanZone', 'Banaras Special', 'MithaMagic', 'Chatak'],
    items: [
      'Meetha Paan 2 pcs|30|80|salad|🍃', 'Mouth Freshener 100g|40|90|spices|🍃',
      'Saunf Candy 200g|40|85|chocolate|🍬', 'Elaichi Pack 50g|90|180|spices|🌱',
      'Mint Tin 30g|50|99|chocolate|🍃', 'Chewing Gum Pack of 5|40|80|chocolate|🫧',
      'Toffee Jar 200g|70|150|chocolate|🍬', 'Digestive Churan 100g|40|90|spices|🟤',
      'Rose Gulkand 200g|110|220|spices|🌹', 'Supari Mix 100g|50|110|spices|🌰',
    ],
  },
  {
    slug: 'pharmacy', name: 'Pharmacy', emoji: '🩹',
    brands: ['SehatPlus', 'DawaiDost', 'LifeCare', 'AramCare'],
    items: [
      'Paracetamol 15 tabs|15|35|medicine|💊', 'Vitamin C Tablets 60|120|280|medicine|🍊',
      'Multivitamin 30 tabs|180|380|medicine|💊', 'Band-Aids 20 pcs|40|90|medicine|🩹',
      'Antiseptic Liquid 100ml|60|120|medicine|🧴', 'ORS Sachets 5 pcs|30|70|medicine|🥤',
      'Pain Relief Balm 45g|60|140|medicine|🧴', 'Pain Relief Spray 100g|150|300|medicine|💨',
      'Cotton Roll 100g|40|85|medicine|☁️', 'Digital Thermometer|180|400|health-device|🌡️',
      'Crepe Bandage|70|150|medicine|🩹', 'Antacid Tablets 20|45|100|medicine|💊',
      'Cough Syrup 100ml|90|190|medicine|🍯', 'Hand Sanitiser 500ml|110|240|skincare|🧴',
      'Face Masks Pack of 10|90|200|medicine|😷', 'Glucose Powder 500g|110|220|medicine|⚡',
    ],
  },
];

export const INSTANT_TOTAL = AISLES.length * INSTANT_PER_AISLE;

export function aisleBySlug(slug) {
  return AISLES.find(function (a) { return a.slug === slug; }) || null;
}

export function instantIdsForAisle(slug) {
  const idx = AISLES.findIndex(function (a) { return a.slug === slug; });
  if (idx < 0) return [];
  const ids = [];
  for (let i = idx * INSTANT_PER_AISLE + 1; i <= (idx + 1) * INSTANT_PER_AISLE; i++) ids.push(i);
  return ids;
}

const INSTANT_PALETTE = [['#4C1D95', '#7C3AED'], ['#5B21B6', '#A78BFA'], ['#3B0764', '#8B5CF6']];

export function instantItem(id) {
  if (id < 1 || id > INSTANT_TOTAL) return null;
  const aisle = AISLES[Math.min(AISLES.length - 1, Math.floor((id - 1) / INSTANT_PER_AISLE))];
  const r = rngFor('instant-v2-' + id);
  const base = parseItem(pick(r, aisle.items));
  const brand = pick(r, aisle.brands);
  const price = Math.max(9, Math.round(base.lo + r() * (base.hi - base.lo)));
  const off = chance(r, 0.6) ? rangeInt(r, 5, 40) : 0;
  const mrp = off ? Math.round(price / (1 - off / 100)) : price;
  return {
    id: id,
    mode: 'instant',
    aisle: aisle.slug,
    aisleName: aisle.name,
    name: brand + ' ' + base.n,
    brand: brand,
    price: price,
    mrp: mrp,
    off: off,
    rating: rangeFloat(r, 3.8, 4.8, 1),
    ratings: rangeInt(r, 40, 9000),
    emoji: base.e,
    subj: base.subj,
    grad: gradient(r, INSTANT_PALETTE),
    imgSeed: id * 13 + 41,
  };
}

export function instantPicks(key, count) {
  const r = rngFor('instpicks-v2-' + key);
  const out = [];
  const seen = {};
  while (out.length < count) {
    const id = rangeInt(r, 1, INSTANT_TOTAL);
    if (seen[id]) continue;
    seen[id] = 1;
    out.push(instantItem(id));
  }
  return out;
}

// ---------------------------------------------------------------------------
// Fake reviews
// ---------------------------------------------------------------------------

const REVIEWERS = ['Ananya S.', 'Priya M.', 'Rahul V.', 'Sneha K.', 'Ritu Yadav', 'Pooja Sharma', 'Vikram J.', 'Anjali D.', 'Meera Iyer', 'Neha Gupta', 'Farhan A.', 'Divya R.', 'Kunal T.', 'Shruti B.', 'Gurpreet K.', 'Tanvi B.', 'Aditi N.', 'Ishaan M.'];
const REVIEW_LINES = [
  'Excellent product. Never arrived. Five stars.',
  'Saved my money and my evening. Highly recommend.',
  'Looks even better than the photo. It is only a photo.',
  'Ordered it, nothing came, and somehow I feel great.',
  'Genuine value for money, because no money left me.',
  'My mother ordered one too. She also got nothing. Family app.',
  'Quality seems top notch. I am choosing to believe that.',
  'You will not find this cheaper anywhere. You will not find it at all.',
  'Bought with the heart, saved with the head.',
  'The packaging is probably lovely. I would not know.',
  'Delivery guy called to say he was not coming. Very transparent.',
  'Best purchase I never made this year.',
];

export function reviewsFor(key, count) {
  const r = rngFor('reviews-v2-' + key);
  const n = count || rangeInt(r, 3, 6);
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push({
      name: pick(r, REVIEWERS),
      stars: chance(r, 0.7) ? 5 : rangeInt(r, 3, 4),
      text: pick(r, REVIEW_LINES),
      when: rangeInt(r, 1, 11) + ' months ago',
    });
  }
  return out;
}
