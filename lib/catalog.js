// MayaBazaar procedural catalog engine.
// Everything is generated deterministically from ids via seeded RNG (lib/rng.js):
// same id => identical product for every visitor, on every device, forever.
//
// Images: every item carries `img` — a keyword + lock-seed for a real photo
// (rendered by components/ProductImg.js) — plus an emoji + gradient tile that
// paints instantly and acts as the offline/error fallback.

import { rngFor, pick, rangeInt, rangeFloat, chance } from './rng';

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
  if (raw >= 20000) return Math.round(raw / 1000) * 1000 - 1; // 34,999
  if (raw >= 2000) return Math.round(raw / 500) * 500 - 1; // 2,499
  if (raw >= 300) return Math.round(raw / 50) * 50 - 1; // 349
  return Math.max(9, Math.round(raw / 10) * 10 - 1); // 49
}

function gradient(r, palette) {
  const g = pick(r, palette);
  return 'linear-gradient(135deg, ' + g[0] + ' 0%, ' + g[1] + ' 100%)';
}

// ---------------------------------------------------------------------------
// MAYA MALL — 10 categories x 400 SKUs = 4,000 products (ids 1..4000)
// ---------------------------------------------------------------------------

export const MALL_PER_CAT = 400;

const SERIES = ['Nova', 'Aura', 'Volt', 'Zen', 'Flux', 'Orbit', 'Astra', 'Blaze', 'Drift', 'Ember'];
const COLORS = ['Midnight Black', 'Arctic White', 'Ocean Blue', 'Olive Green', 'Sunset Orange', 'Maroon', 'Steel Grey', 'Rose Pink', 'Mustard', 'Teal'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export const MALL_CATS = [
  {
    slug: 'mobiles', name: 'Mobiles', emoji: '📱',
    palette: [['#312E81', '#6D28D9'], ['#1E1B4B', '#3730A3'], ['#0F172A', '#4338CA']],
    brands: ['Vortexo', 'PixelPeak', 'Nimbus', 'Quasar', 'TezPhone', 'Dhwani', 'Cosmiq', 'Vajra'],
    adjs: ['5G', 'Pro', 'Max', 'Lite', 'Prime', 'Neo', 'Turbo', 'Ultra'],
    templates: [
      { n: 'Smartphone', lo: 7999, hi: 149999, kw: 'smartphone', e: '📱', variants: ['6GB/128GB', '8GB/128GB', '8GB/256GB', '12GB/256GB', '12GB/512GB'] },
      { n: 'Phone Cover', lo: 49, hi: 599, kw: 'phone', e: '🛡️', variants: COLORS },
      { n: 'Tempered Glass', lo: 99, hi: 399, kw: 'smartphone', e: '🪟', variants: ['Pack of 1', 'Pack of 2'] },
      { n: 'Power Bank', lo: 699, hi: 2999, kw: 'powerbank', e: '🔋', variants: ['10000mAh', '20000mAh', '27000mAh'] },
      { n: 'Fast Charger', lo: 299, hi: 1999, kw: 'charger', e: '⚡', variants: ['33W', '67W', '120W'] },
      { n: 'Braided Cable', lo: 149, hi: 699, kw: 'cable', e: '🔌', variants: ['1m', '1.5m', '2m'] },
    ],
  },
  {
    slug: 'fashion-men', name: 'Men\'s Fashion', emoji: '👕',
    palette: [['#134E4A', '#0F766E'], ['#1C1917', '#44403C'], ['#1E3A8A', '#3B82F6']],
    brands: ['UrbanDhaga', 'DesiCraft', 'KurtaKlub', 'RastaWear', 'Bandhan', 'NukkadFits', 'Sartorio', 'JungleeThreads'],
    adjs: ['Oversized', 'Slim Fit', 'Classic', 'Premium Cotton', 'Printed', 'Solid', 'Vintage', 'Athleisure'],
    templates: [
      { n: 'T-Shirt', lo: 249, hi: 1299, kw: 'tshirt', e: '👕', variants: SIZES },
      { n: 'Casual Shirt', lo: 499, hi: 2499, kw: 'shirt', e: '👔', variants: SIZES },
      { n: 'Jeans', lo: 799, hi: 3499, kw: 'jeans', e: '👖', variants: ['30', '32', '34', '36'] },
      { n: 'Kurta', lo: 599, hi: 2999, kw: 'kurta', e: '🤾', variants: SIZES },
      { n: 'Sneakers', lo: 999, hi: 5999, kw: 'sneakers', e: '👟', variants: ['UK 7', 'UK 8', 'UK 9', 'UK 10'] },
      { n: 'Hoodie', lo: 699, hi: 2799, kw: 'hoodie', e: '🧥', variants: SIZES },
      { n: 'Leather Wallet', lo: 349, hi: 1999, kw: 'wallet', e: '👛', variants: ['Tan', 'Black', 'Brown'] },
      { n: 'Analog Watch', lo: 899, hi: 7999, kw: 'wristwatch', e: '⌚', variants: ['Black Dial', 'Blue Dial', 'White Dial'] },
    ],
  },
  {
    slug: 'fashion-women', name: 'Women\'s Fashion', emoji: '👗',
    palette: [['#831843', '#DB2777'], ['#4C1D95', '#A855F7'], ['#7C2D12', '#EA580C']],
    brands: ['RangSaaz', 'MayaSilk', 'Gulaabo', 'ZariZone', 'AdaaCouture', 'Phulkari Co.', 'NavRang', 'Chhavi'],
    adjs: ['Embroidered', 'Floral', 'Handblock', 'Anarkali-style', 'Chikankari', 'Pastel', 'Festive', 'Everyday'],
    templates: [
      { n: 'Kurti', lo: 399, hi: 2499, kw: 'kurti', e: '👗', variants: SIZES },
      { n: 'Saree', lo: 799, hi: 9999, kw: 'saree', e: '🥻', variants: ['Free Size'] },
      { n: 'Maxi Dress', lo: 699, hi: 3499, kw: 'dress', e: '👗', variants: SIZES },
      { n: 'Handbag', lo: 599, hi: 4999, kw: 'handbag', e: '👜', variants: COLORS },
      { n: 'Block Heels', lo: 799, hi: 3999, kw: 'heels', e: '👠', variants: ['UK 4', 'UK 5', 'UK 6', 'UK 7'] },
      { n: 'Leggings', lo: 249, hi: 999, kw: 'leggings', e: '🧦', variants: SIZES },
      { n: 'Jhumka Earrings', lo: 199, hi: 1999, kw: 'earrings', e: '💎', variants: ['Gold-toned', 'Silver-toned', 'Oxidised'] },
      { n: 'Tote Bag', lo: 299, hi: 1799, kw: 'totebag', e: '🛍️', variants: COLORS },
    ],
  },
  {
    slug: 'electronics', name: 'Electronics', emoji: '🎧',
    palette: [['#0F172A', '#334155'], ['#111827', '#4B5563'], ['#1E1B4B', '#6366F1']],
    brands: ['PixelPeak', 'SoundSaga', 'Nimbus', 'Voltify', 'Dhwani Audio', 'Cosmiq', 'ByteBaba', 'Quasar Labs'],
    adjs: ['Wireless', 'Pro', 'ANC', 'Gaming', 'Studio', 'Bass+', 'Smart', 'Compact'],
    templates: [
      { n: 'Earbuds (TWS)', lo: 799, hi: 12999, kw: 'earbuds', e: '🎧', variants: COLORS },
      { n: 'Headphones', lo: 999, hi: 24999, kw: 'headphones', e: '🎧', variants: COLORS },
      { n: 'Smartwatch', lo: 1299, hi: 29999, kw: 'smartwatch', e: '⌚', variants: ['Black Strap', 'Blue Strap', 'Beige Strap'] },
      { n: 'Bluetooth Speaker', lo: 899, hi: 14999, kw: 'speaker', e: '🔊', variants: COLORS },
      { n: 'Laptop', lo: 27999, hi: 149999, kw: 'laptop', e: '💻', variants: ['8GB/512GB', '16GB/512GB', '16GB/1TB'] },
      { n: 'Tablet', lo: 9999, hi: 59999, kw: 'tablet', e: '📱', variants: ['WiFi', 'WiFi + 5G'] },
      { n: 'Mechanical Keyboard', lo: 1499, hi: 9999, kw: 'keyboard', e: '⌨️', variants: ['Blue Switch', 'Red Switch', 'Brown Switch'] },
      { n: 'Wireless Mouse', lo: 399, hi: 3999, kw: 'mouse', e: '🖱️', variants: COLORS },
    ],
  },
  {
    slug: 'home-kitchen', name: 'Home & Kitchen', emoji: '🏠',
    palette: [['#7C2D12', '#D97706'], ['#365314', '#65A30D'], ['#78350F', '#B45309']],
    brands: ['GharSansar', 'Rasoi Raja', 'DesiCraft', 'Aangan', 'ThaliWala', 'NestKart', 'Chulha Co.', 'SwadLine'],
    adjs: ['Non-stick', 'Stainless Steel', 'Cast Iron', 'Microwave-safe', 'Handcrafted', 'Premium', 'Space-saving', 'Classic'],
    templates: [
      { n: 'Frying Pan', lo: 499, hi: 2999, kw: 'fryingpan', e: '🍳', variants: ['20cm', '24cm', '28cm'] },
      { n: 'Pressure Cooker', lo: 999, hi: 4999, kw: 'pressurecooker', e: '🍲', variants: ['3L', '5L', '7.5L'] },
      { n: 'Dinner Set', lo: 1499, hi: 9999, kw: 'dinnerware', e: '🍽️', variants: ['18 pcs', '24 pcs', '32 pcs'] },
      { n: 'Bedsheet Set', lo: 599, hi: 3499, kw: 'bedsheet', e: '🛏️', variants: ['Single', 'Double', 'King'] },
      { n: 'Curtains (Set of 2)', lo: 699, hi: 2999, kw: 'curtains', e: '🪟', variants: ['5ft', '7ft', '9ft'] },
      { n: 'Storage Containers', lo: 349, hi: 1999, kw: 'containers', e: '🫙', variants: ['Set of 6', 'Set of 12', 'Set of 18'] },
      { n: 'Knife Set', lo: 499, hi: 2999, kw: 'knife', e: '🔪', variants: ['3 pcs', '5 pcs'] },
      { n: 'Copper Water Bottle', lo: 399, hi: 1799, kw: 'bottle', e: '🫙', variants: ['750ml', '1L'] },
    ],
  },
  {
    slug: 'beauty', name: 'Beauty', emoji: '💄',
    palette: [['#9D174D', '#F472B6'], ['#701A75', '#D946EF'], ['#881337', '#FB7185']],
    brands: ['Gulaal', 'NikharGlow', 'MayaGlow', 'Sundar & Co.', 'Ubtan Labs', 'RoopRang', 'KajalKart', 'PetalPure'],
    adjs: ['Vitamin C', 'Aloe', 'Matte', 'Long-stay', 'Herbal', 'De-tan', 'Hydrating', 'Charcoal'],
    templates: [
      { n: 'Face Wash', lo: 149, hi: 699, kw: 'facewash', e: '🧼', variants: ['100ml', '150ml'] },
      { n: 'Lipstick', lo: 199, hi: 1299, kw: 'lipstick', e: '💄', variants: ['Rosewood', 'Brick Red', 'Nude Beige', 'Berry'] },
      { n: 'Perfume', lo: 399, hi: 3999, kw: 'perfume', e: '🧴', variants: ['50ml', '100ml'] },
      { n: 'Moisturizer', lo: 199, hi: 999, kw: 'moisturizer', e: '🧴', variants: ['50g', '100g'] },
      { n: 'Sunscreen SPF 50', lo: 299, hi: 1299, kw: 'sunscreen', e: '☀️', variants: ['50g', '80g'] },
      { n: 'Kajal', lo: 99, hi: 499, kw: 'eyeliner', e: '👁️', variants: ['Deep Black', 'Brown'] },
      { n: 'Face Serum', lo: 349, hi: 1999, kw: 'serum', e: '🧪', variants: ['15ml', '30ml'] },
      { n: 'Beard Oil', lo: 199, hi: 899, kw: 'oil', e: '🧔', variants: ['30ml', '50ml'] },
    ],
  },
  {
    slug: 'books', name: 'Books', emoji: '📚',
    palette: [['#1C1917', '#78716C'], ['#312E81', '#818CF8'], ['#14532D', '#4ADE80']],
    brands: ['PustakPress', 'Kitaabi Keeda', 'Chai & Chapters', 'Safarnama', 'InkPeepal', 'Kahani Ghar', 'VidyaVan', 'Panna Publishing'],
    adjs: ['Bestselling', 'Award-winning', 'Illustrated', 'Collector\'s Edition', 'Pocket', 'Deluxe', 'Annotated', 'Boxed'],
    templates: [
      { n: 'Novel', lo: 149, hi: 699, kw: 'book', e: '📖', variants: ['Paperback', 'Hardcover'] },
      { n: 'Self-Help Book', lo: 199, hi: 799, kw: 'books', e: '🧠', variants: ['Paperback', 'Hardcover'] },
      { n: 'Cookbook', lo: 299, hi: 1299, kw: 'cookbook', e: '🍲', variants: ['Paperback', 'Hardcover'] },
      { n: 'Comic Collection', lo: 199, hi: 999, kw: 'comics', e: '💬', variants: ['Vol. 1', 'Vol. 2', 'Box Set'] },
      { n: 'Poetry Collection', lo: 149, hi: 599, kw: 'poetry', e: '🪶', variants: ['Paperback'] },
      { n: 'Travelogue', lo: 249, hi: 899, kw: 'travel', e: '🧳', variants: ['Paperback', 'Hardcover'] },
      { n: 'Notebook (Ruled)', lo: 99, hi: 499, kw: 'notebook', e: '📓', variants: ['A5', 'B5', 'A4'] },
    ],
  },
  {
    slug: 'toys', name: 'Toys', emoji: '🧸',
    palette: [['#B45309', '#FBBF24'], ['#BE123C', '#FB7185'], ['#1D4ED8', '#60A5FA']],
    brands: ['Khilona Factory', 'MastiMakers', 'GudduGudiya', 'FunFatafat', 'ToyTola', 'Jhoomar Toys', 'Chhutti Co.', 'KhelKhel'],
    adjs: ['Educational', 'Battery-operated', 'DIY', 'Glow-in-dark', 'Jumbo', 'Mini', 'Musical', 'Magnetic'],
    templates: [
      { n: 'Building Blocks', lo: 299, hi: 2499, kw: 'lego', e: '🧱', variants: ['120 pcs', '250 pcs', '500 pcs'] },
      { n: 'RC Car', lo: 599, hi: 4999, kw: 'toycar', e: '🏎️', variants: ['1:24 scale', '1:18 scale'] },
      { n: 'Doll Set', lo: 349, hi: 1999, kw: 'doll', e: '🪆', variants: ['Standard', 'Deluxe'] },
      { n: 'Board Game', lo: 399, hi: 1999, kw: 'boardgame', e: '🎲', variants: ['2-4 players', '4-6 players'] },
      { n: 'Jigsaw Puzzle', lo: 249, hi: 1299, kw: 'puzzle', e: '🧩', variants: ['100 pcs', '500 pcs', '1000 pcs'] },
      { n: 'Teddy Bear', lo: 299, hi: 1799, kw: 'teddybear', e: '🧸', variants: ['1.5ft', '3ft', '4ft'] },
      { n: 'Action Figure', lo: 399, hi: 2499, kw: 'actionfigure', e: '🦸', variants: ['15cm', '30cm'] },
      { n: 'Toy Drone', lo: 999, hi: 6999, kw: 'drone', e: '🛸', variants: ['Camera', 'No Camera'] },
    ],
  },
  {
    slug: 'sports', name: 'Sports', emoji: '🏏',
    palette: [['#14532D', '#22C55E'], ['#0C4A6E', '#38BDF8'], ['#3F1D0B', '#F97316']],
    brands: ['Maidaan', 'JoshFit', 'Stadium99', 'PasinaPro', 'Khiladi Gear', 'DhurandharSports', 'FitFakir', 'TezTrack'],
    adjs: ['Pro Grade', 'Tournament', 'Training', 'All-weather', 'Lightweight', 'Heavy-duty', 'Anti-slip', 'Beginner'],
    templates: [
      { n: 'Cricket Bat', lo: 599, hi: 14999, kw: 'cricket', e: '🏏', variants: ['Size 5', 'Size 6', 'Full Size'] },
      { n: 'Football', lo: 399, hi: 2499, kw: 'football', e: '⚽', variants: ['Size 4', 'Size 5'] },
      { n: 'Yoga Mat', lo: 349, hi: 2499, kw: 'yogamat', e: '🧘', variants: ['4mm', '6mm', '8mm'] },
      { n: 'Dumbbell Set', lo: 599, hi: 4999, kw: 'dumbbells', e: '🏋️', variants: ['2kg x2', '5kg x2', '10kg x2'] },
      { n: 'Badminton Racket', lo: 499, hi: 5999, kw: 'badminton', e: '🏸', variants: ['Single', 'Pair'] },
      { n: 'Running Shoes', lo: 999, hi: 7999, kw: 'runningshoes', e: '👟', variants: ['UK 7', 'UK 8', 'UK 9', 'UK 10'] },
      { n: 'Gym Bag', lo: 499, hi: 2499, kw: 'gymbag', e: '🎒', variants: ['25L', '40L'] },
      { n: 'Skipping Rope', lo: 149, hi: 799, kw: 'jumprope', e: '⫯', variants: ['Standard', 'Weighted'] },
    ],
  },
  {
    slug: 'appliances', name: 'Appliances', emoji: '🧊',
    palette: [['#155E75', '#22D3EE'], ['#334155', '#94A3B8'], ['#1E293B', '#64748B']],
    brands: ['Voltify', 'ThandaGaram', 'GharTech', 'Bijlee', 'HawaMahal', 'RasoiTech', 'Cyclonik', 'SardiGarmi'],
    adjs: ['Inverter', 'Smart', '5-Star', 'Turbo', 'Silent', 'Compact', 'Digital', 'Auto-clean'],
    templates: [
      { n: 'Mixer Grinder', lo: 1499, hi: 7999, kw: 'blender', e: '🥤', variants: ['500W', '750W', '1000W'] },
      { n: 'Air Fryer', lo: 2999, hi: 12999, kw: 'airfryer', e: '🍟', variants: ['3.5L', '5.5L'] },
      { n: 'Microwave Oven', lo: 5999, hi: 19999, kw: 'microwave', e: '📦', variants: ['20L Solo', '23L Convection', '28L Convection'] },
      { n: 'Refrigerator', lo: 12999, hi: 79999, kw: 'refrigerator', e: '🧊', variants: ['190L', '260L', '350L'] },
      { n: 'Washing Machine', lo: 11999, hi: 49999, kw: 'washingmachine', e: '🧺', variants: ['6.5kg', '7.5kg', '9kg'] },
      { n: 'Ceiling Fan', lo: 1299, hi: 5999, kw: 'ceilingfan', e: '🌀', variants: ['1200mm', '1400mm'] },
      { n: 'Steam Iron', lo: 699, hi: 2999, kw: 'iron', e: '👔', variants: ['1200W', '1600W'] },
      { n: 'Electric Kettle', lo: 599, hi: 2499, kw: 'kettle', e: '🫖', variants: ['1L', '1.5L', '1.8L'] },
    ],
  },
];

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

export const MALL_TOTAL = MALL_CATS.length * MALL_PER_CAT;

export function mallProduct(id) {
  if (id < 1 || id > MALL_TOTAL) return null;
  const cat = MALL_CATS[mallCatIndexForId(id)];
  const r = rngFor('mall-' + id);
  const tpl = pick(r, cat.templates);
  const brand = pick(r, cat.brands);
  const variant = tpl.variants ? pick(r, tpl.variants) : null;
  let name;
  if (cat.slug === 'mobiles' && tpl.n === 'Smartphone') {
    name = brand + ' ' + pick(r, SERIES) + ' ' + rangeInt(r, 2, 99) + ' ' + pick(r, cat.adjs);
  } else if (cat.slug === 'books' && tpl.n !== 'Notebook (Ruled)') {
    const t1 = ['The Midnight', 'The Last', 'A Monsoon of', 'Chasing', 'The Secret', 'Letters from', 'The Great Indian', 'Beyond the', 'The Art of', 'Half a Cup of'];
    const t2 = ['Chai', 'Local Train', 'Bargain', 'Wedding', 'Cricket Match', 'Power Cut', 'Rickshaw', 'Mango Season', 'Aunty Network', 'Traffic Jam'];
    name = '"' + pick(r, t1) + ' ' + pick(r, t2) + '" — ' + tpl.n;
  } else {
    name = brand + ' ' + pick(r, cat.adjs) + ' ' + tpl.n;
  }
  if (variant) name += ' (' + variant + ')';
  const price = nicePrice(r, tpl.lo, tpl.hi);
  const off = rangeInt(r, 15, 78);
  const mrp = Math.round(price / (1 - off / 100));
  const rating = rangeFloat(r, 3.5, 4.9, 1);
  const ratings = rangeInt(r, 87, 94000);
  const tag = chance(r, 0.18) ? 'Bestseller' : chance(r, 0.15) ? 'Maya\'s Choice' : null;
  return {
    id: id, mode: 'mall', cat: cat.slug, catName: cat.name,
    name: name, brand: brand, price: price, mrp: mrp, off: off,
    rating: rating, ratings: ratings, tag: tag,
    emoji: tpl.e, grad: gradient(r, cat.palette), kw: tpl.kw,
    imgSeed: (id * 7 + 13) % 99991,
  };
}

// Deterministic "trending" / deal picks for the mall home page.
export function mallPicks(key, count) {
  const r = rngFor('mallpicks-' + key);
  const out = [];
  const seen = {};
  while (out.length < count) {
    const id = rangeInt(r, 1, MALL_TOTAL);
    if (seen[id]) continue;
    seen[id] = 1;
    out.push(mallProduct(id));
  }
  return out;
}

// ---------------------------------------------------------------------------
// MAYA EATS — 150 restaurants, ~3,300 dishes (restaurant ids 1..150)
// ---------------------------------------------------------------------------

export const EATS_TOTAL = 150;

const REST_PRE = ['Sharma Ji Ka', 'Apna', 'Royal', 'Desi', 'Chhotu', 'Bombay', 'Dilli 6', 'Nawabi', 'Annapurna', 'Highway', 'Punjabi', 'Bhookha', 'Midnight', 'Mummy Ka', 'Raju', 'Golden', 'Spicy', 'Adda', 'Zaayka', 'Tadka'];
const REST_SUF = ['Kitchen', 'Dhaba', 'Rasoi', 'Bhojanalaya', 'Cafe', 'Eatery', 'Foods', 'Tiffins', 'Zaika', 'Handi', 'Tandoor', 'Chatkhara', 'Junction', 'Express', 'Darbar'];

export const CUISINES = [
  {
    slug: 'north-indian', name: 'North Indian', e: '🍛',
    dishes: [
      { n: 'Paneer Butter Masala', veg: 1, lo: 179, hi: 329, kw: 'paneer', e: '🧀' },
      { n: 'Dal Makhani', veg: 1, lo: 149, hi: 279, kw: 'dal', e: '🍛' },
      { n: 'Butter Naan (2 pcs)', veg: 1, lo: 59, hi: 119, kw: 'naan', e: '🥐' },
      { n: 'Shahi Paneer', veg: 1, lo: 189, hi: 339, kw: 'curry', e: '🍛' },
      { n: 'Chole Bhature', veg: 1, lo: 99, hi: 219, kw: 'chole', e: '🥙' },
      { n: 'Rajma Chawal', veg: 1, lo: 119, hi: 229, kw: 'rajma', e: '🍚' },
      { n: 'Butter Chicken', veg: 0, lo: 229, hi: 429, kw: 'butterchicken', e: '🍗' },
      { n: 'Kadhai Chicken', veg: 0, lo: 219, hi: 399, kw: 'chickencurry', e: '🍗' },
      { n: 'Tandoori Roti (2 pcs)', veg: 1, lo: 29, hi: 69, kw: 'roti', e: '🫓' },
      { n: 'Jeera Rice', veg: 1, lo: 99, hi: 189, kw: 'rice', e: '🍚' },
    ],
  },
  {
    slug: 'south-indian', name: 'South Indian', e: '🥞',
    dishes: [
      { n: 'Masala Dosa', veg: 1, lo: 79, hi: 189, kw: 'dosa', e: '🥞' },
      { n: 'Idli Sambar (3 pcs)', veg: 1, lo: 59, hi: 139, kw: 'idli', e: '⚪' },
      { n: 'Medu Vada (2 pcs)', veg: 1, lo: 59, hi: 129, kw: 'vada', e: '🍩' },
      { n: 'Onion Uttapam', veg: 1, lo: 89, hi: 179, kw: 'uttapam', e: '🥞' },
      { n: 'Rava Dosa', veg: 1, lo: 89, hi: 199, kw: 'dosa', e: '🥞' },
      { n: 'Filter Coffee', veg: 1, lo: 39, hi: 99, kw: 'coffee', e: '☕' },
      { n: 'Curd Rice', veg: 1, lo: 79, hi: 159, kw: 'rice', e: '🍚' },
      { n: 'Mysore Bonda (4 pcs)', veg: 1, lo: 59, hi: 119, kw: 'fritters', e: '🍩' },
    ],
  },
  {
    slug: 'biryani', name: 'Biryani', e: '🍛',
    dishes: [
      { n: 'Hyderabadi Chicken Biryani', veg: 0, lo: 199, hi: 399, kw: 'biryani', e: '🍛' },
      { n: 'Veg Dum Biryani', veg: 1, lo: 149, hi: 289, kw: 'biryani', e: '🍛' },
      { n: 'Mutton Biryani', veg: 0, lo: 279, hi: 499, kw: 'biryani', e: '🍖' },
      { n: 'Egg Biryani', veg: 0, lo: 149, hi: 269, kw: 'biryani', e: '🥚' },
      { n: 'Paneer Biryani', veg: 1, lo: 179, hi: 319, kw: 'biryani', e: '🧀' },
      { n: 'Chicken 65', veg: 0, lo: 169, hi: 329, kw: 'friedchicken', e: '🍗' },
      { n: 'Boondi Raita', veg: 1, lo: 49, hi: 99, kw: 'yogurt', e: '🥛' },
      { n: 'Double Masala Biryani', veg: 0, lo: 249, hi: 449, kw: 'biryani', e: '🔥' },
    ],
  },
  {
    slug: 'chinese', name: 'Chinese', e: '🍜',
    dishes: [
      { n: 'Veg Hakka Noodles', veg: 1, lo: 119, hi: 229, kw: 'noodles', e: '🍜' },
      { n: 'Chicken Fried Rice', veg: 0, lo: 149, hi: 279, kw: 'friedrice', e: '🍚' },
      { n: 'Veg Manchurian', veg: 1, lo: 129, hi: 249, kw: 'manchurian', e: '🧆' },
      { n: 'Chilli Paneer', veg: 1, lo: 159, hi: 299, kw: 'paneer', e: '🌶️' },
      { n: 'Chilli Chicken', veg: 0, lo: 179, hi: 339, kw: 'chicken', e: '🌶️' },
      { n: 'Veg Spring Rolls (4 pcs)', veg: 1, lo: 99, hi: 199, kw: 'springrolls', e: '🌯' },
      { n: 'Schezwan Rice', veg: 1, lo: 129, hi: 249, kw: 'friedrice', e: '🍚' },
      { n: 'Momos Chutney Maggi', veg: 1, lo: 99, hi: 189, kw: 'noodles', e: '🍜' },
    ],
  },
  {
    slug: 'pizza', name: 'Pizza', e: '🍕',
    dishes: [
      { n: 'Margherita Pizza', veg: 1, lo: 149, hi: 349, kw: 'pizza', e: '🍕' },
      { n: 'Farmhouse Pizza', veg: 1, lo: 249, hi: 499, kw: 'pizza', e: '🍕' },
      { n: 'Peppy Paneer Pizza', veg: 1, lo: 249, hi: 479, kw: 'pizza', e: '🧀' },
      { n: 'Chicken Tikka Pizza', veg: 0, lo: 299, hi: 549, kw: 'pizza', e: '🍗' },
      { n: 'Cheese Garlic Bread', veg: 1, lo: 99, hi: 219, kw: 'garlicbread', e: '🥖' },
      { n: 'Choco Lava Cake', veg: 1, lo: 89, hi: 179, kw: 'chocolatecake', e: '🍫' },
      { n: 'Pasta Alfredo', veg: 1, lo: 179, hi: 329, kw: 'pasta', e: '🍝' },
    ],
  },
  {
    slug: 'momos', name: 'Momos', e: '🥟',
    dishes: [
      { n: 'Veg Steamed Momos (8 pcs)', veg: 1, lo: 79, hi: 169, kw: 'dumplings', e: '🥟' },
      { n: 'Chicken Steamed Momos (8 pcs)', veg: 0, lo: 99, hi: 199, kw: 'dumplings', e: '🥟' },
      { n: 'Fried Momos (8 pcs)', veg: 1, lo: 99, hi: 189, kw: 'dumplings', e: '🥟' },
      { n: 'Tandoori Momos (8 pcs)', veg: 1, lo: 129, hi: 239, kw: 'dumplings', e: '🔥' },
      { n: 'Kurkure Momos (6 pcs)', veg: 1, lo: 119, hi: 219, kw: 'dumplings', e: '🥟' },
      { n: 'Momo Platter', veg: 0, lo: 199, hi: 349, kw: 'dumplings', e: '🍽️' },
    ],
  },
  {
    slug: 'rolls', name: 'Rolls', e: '🌯',
    dishes: [
      { n: 'Paneer Kathi Roll', veg: 1, lo: 99, hi: 199, kw: 'wrap', e: '🌯' },
      { n: 'Chicken Tikka Roll', veg: 0, lo: 129, hi: 239, kw: 'wrap', e: '🌯' },
      { n: 'Egg Roll', veg: 0, lo: 79, hi: 159, kw: 'wrap', e: '🥚' },
      { n: 'Double Egg Chicken Roll', veg: 0, lo: 149, hi: 259, kw: 'wrap', e: '🌯' },
      { n: 'Aloo Tikki Roll', veg: 1, lo: 69, hi: 139, kw: 'wrap', e: '🥔' },
      { n: 'Cheese Blast Roll', veg: 1, lo: 119, hi: 219, kw: 'wrap', e: '🧀' },
    ],
  },
  {
    slug: 'desserts', name: 'Desserts', e: '🍨',
    dishes: [
      { n: 'Gulab Jamun (4 pcs)', veg: 1, lo: 79, hi: 159, kw: 'gulabjamun', e: '🥰' },
      { n: 'Rasmalai (2 pcs)', veg: 1, lo: 99, hi: 189, kw: 'dessert', e: '🍮' },
      { n: 'Chocolate Brownie', veg: 1, lo: 99, hi: 199, kw: 'brownie', e: '🍫' },
      { n: 'Ice Cream Sundae', veg: 1, lo: 129, hi: 249, kw: 'sundae', e: '🍨' },
      { n: 'Jalebi (250g)', veg: 1, lo: 69, hi: 149, kw: 'jalebi', e: '🥨' },
      { n: 'Kulfi Falooda', veg: 1, lo: 99, hi: 199, kw: 'icecream', e: '🍧' },
    ],
  },
  {
    slug: 'healthy', name: 'Healthy', e: '🥗',
    dishes: [
      { n: 'Quinoa Power Bowl', veg: 1, lo: 199, hi: 349, kw: 'salad', e: '🥗' },
      { n: 'Grilled Chicken Salad', veg: 0, lo: 229, hi: 399, kw: 'salad', e: '🥗' },
      { n: 'Seasonal Fruit Bowl', veg: 1, lo: 129, hi: 249, kw: 'fruit', e: '🍓' },
      { n: 'Sprouts Chaat', veg: 1, lo: 99, hi: 179, kw: 'salad', e: '🥗' },
      { n: 'Smoothie Bowl', veg: 1, lo: 179, hi: 299, kw: 'smoothie', e: '🥤' },
      { n: 'Oats Khichdi', veg: 1, lo: 129, hi: 229, kw: 'porridge', e: '🥣' },
    ],
  },
  {
    slug: 'street-food', name: 'Street Food', e: '🥔',
    dishes: [
      { n: 'Pav Bhaji', veg: 1, lo: 89, hi: 189, kw: 'pavbhaji', e: '🍞' },
      { n: 'Vada Pav (2 pcs)', veg: 1, lo: 49, hi: 109, kw: 'vadapav', e: '🍔' },
      { n: 'Pani Puri (8 pcs)', veg: 1, lo: 49, hi: 119, kw: 'panipuri', e: '🧆' },
      { n: 'Bhel Puri', veg: 1, lo: 59, hi: 119, kw: 'streetfood', e: '🥣' },
      { n: 'Samosa (2 pcs)', veg: 1, lo: 39, hi: 89, kw: 'samosa', e: '🥟' },
      { n: 'Aloo Tikki Chaat', veg: 1, lo: 69, hi: 149, kw: 'chaat', e: '🥔' },
      { n: 'Dahi Puri (8 pcs)', veg: 1, lo: 69, hi: 139, kw: 'chaat', e: '🧆' },
    ],
  },
];

export function restaurant(id) {
  if (id < 1 || id > EATS_TOTAL) return null;
  const r = rngFor('rest-' + id);
  const cuisine = CUISINES[(id - 1) % CUISINES.length];
  const cuisine2 = pick(r, CUISINES);
  const name = pick(r, REST_PRE) + ' ' + pick(r, REST_SUF);
  const rating = rangeFloat(r, 3.7, 4.8, 1);
  const time = rangeInt(r, 18, 45);
  const costForTwo = rangeInt(r, 4, 16) * 50;
  const offers = [
    '50% OFF up to ₹100', '₹125 OFF above ₹249', 'Free delivery (obviously)',
    '60% OFF on first fake order', 'Buy 1 Get 1 on nothing', 'Flat ₹75 OFF with MAYA100',
  ];
  const dishCount = rangeInt(r, 15, 30);
  const grad = gradient(r, [['#7F1D1D', '#F97316'], ['#9A3412', '#F59E0B'], ['#831843', '#FB7185'], ['#78350F', '#FBBF24']]);
  return {
    id: id, name: name, cuisine: cuisine, cuisine2: cuisine2.slug === cuisine.slug ? null : cuisine2,
    rating: rating, ratings: rangeInt(r, 120, 18000), time: time, costForTwo: costForTwo,
    offer: pick(r, offers), dishCount: dishCount, emoji: cuisine.e, grad: grad,
    kw: cuisine.dishes[0].kw, imgSeed: (id * 31 + 7) % 99991,
    promoted: chance(r, 0.2),
  };
}

export function dishesFor(rest) {
  const out = [];
  for (let i = 0; i < rest.dishCount; i++) {
    const r = rngFor('dish-' + rest.id + '-' + i);
    const pool = rest.cuisine2 && chance(r, 0.3) ? rest.cuisine2.dishes : rest.cuisine.dishes;
    const d = pick(r, pool);
    out.push({
      id: 'e-' + rest.id + '-' + i,
      name: d.n, veg: !!d.veg, price: nicePrice(r, d.lo, d.hi),
      rating: rangeFloat(r, 3.6, 4.9, 1), ratings: rangeInt(r, 12, 3200),
      bestseller: chance(r, 0.22), emoji: d.e, kw: d.kw,
      grad: gradient(r, [['#7F1D1D', '#EF4444'], ['#9A3412', '#FB923C'], ['#713F12', '#FACC15']]),
      imgSeed: (rest.id * 100 + i * 17 + 3) % 99991,
      desc: pick(r, [
        'Ghar jaisa swad, bina ghar ke jhanjhat ke.',
        'Chef ki special recipe. Chef kaun hai, mat poochho.',
        'Serves 1 bhookha insaan ya 2 diet waale.',
        'Fresh banaya jaata hai. Deliver kabhi nahi hota.',
        'Hamara sabse zyada order hone waala item.',
        'Is dish ne 2019 mein award jeeta tha (humne diya tha).',
      ]),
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
    brands: ['Doodhwala', 'GwalaFresh', 'Makkhan & Co.', 'Subah Dairy'],
    items: [
      { n: 'Toned Milk 500ml', lo: 24, hi: 38, kw: 'milk', e: '🥛' },
      { n: 'Full Cream Milk 1L', lo: 56, hi: 78, kw: 'milk', e: '🥛' },
      { n: 'Brown Bread 400g', lo: 35, hi: 60, kw: 'bread', e: '🍞' },
      { n: 'Milk Bread 400g', lo: 30, hi: 55, kw: 'bread', e: '🍞' },
      { n: 'Paneer 200g', lo: 70, hi: 110, kw: 'paneer', e: '🧀' },
      { n: 'Curd 400g', lo: 30, hi: 60, kw: 'yogurt', e: '🥣' },
      { n: 'Butter 100g', lo: 50, hi: 70, kw: 'butter', e: '🧈' },
      { n: 'Cheese Slices (10)', lo: 80, hi: 140, kw: 'cheese', e: '🧀' },
      { n: 'Farm Eggs (6 pcs)', lo: 42, hi: 72, kw: 'eggs', e: '🥚' },
      { n: 'Desi Ghee 500ml', lo: 280, hi: 420, kw: 'ghee', e: '🫕' },
    ],
  },
  {
    slug: 'fruits-veg', name: 'Fruits & Veg', emoji: '🥭',
    brands: ['KhetFresh', 'Mandi Direct', 'HarraBharra', 'Bagicha'],
    items: [
      { n: 'Banana (6 pcs)', lo: 30, hi: 55, kw: 'banana', e: '🍌' },
      { n: 'Onion 1kg', lo: 25, hi: 60, kw: 'onion', e: '🧅' },
      { n: 'Tomato 1kg', lo: 25, hi: 70, kw: 'tomato', e: '🍅' },
      { n: 'Potato 1kg', lo: 25, hi: 50, kw: 'potato', e: '🥔' },
      { n: 'Apple (4 pcs)', lo: 80, hi: 160, kw: 'apple', e: '🍎' },
      { n: 'Coriander Bunch', lo: 10, hi: 25, kw: 'coriander', e: '🌿' },
      { n: 'Green Chilli 100g', lo: 10, hi: 25, kw: 'chilli', e: '🌶️' },
      { n: 'Cucumber 500g', lo: 20, hi: 40, kw: 'cucumber', e: '🥒' },
      { n: 'Seasonal Mango 1kg', lo: 80, hi: 220, kw: 'mango', e: '🥭' },
      { n: 'Lemon (4 pcs)', lo: 15, hi: 35, kw: 'lemon', e: '🍋' },
    ],
  },
  {
    slug: 'snacks', name: 'Snacks', emoji: '🍿',
    brands: ['CrunchO', 'ChatpataLab', 'Namkeen Nagar', 'TimePass Co.'],
    items: [
      { n: 'Salted Chips 90g', lo: 20, hi: 50, kw: 'chips', e: '🥔' },
      { n: 'Masala Chips 90g', lo: 20, hi: 50, kw: 'chips', e: '🌶️' },
      { n: 'Bhujia 200g', lo: 45, hi: 90, kw: 'snacks', e: '🍜' },
      { n: 'Roasted Peanuts 250g', lo: 50, hi: 95, kw: 'peanuts', e: '🥜' },
      { n: 'Cream Biscuits (Pack of 3)', lo: 30, hi: 75, kw: 'biscuits', e: '🍪' },
      { n: 'Digestive Biscuits 250g', lo: 40, hi: 85, kw: 'biscuits', e: '🍪' },
      { n: 'Namkeen Mixture 350g', lo: 60, hi: 120, kw: 'snacks', e: '🥨' },
      { n: 'Instant Popcorn 90g', lo: 35, hi: 75, kw: 'popcorn', e: '🍿' },
      { n: 'Chakli 200g', lo: 50, hi: 95, kw: 'snacks', e: '🥨' },
      { n: 'Choco Chip Cookies 200g', lo: 60, hi: 130, kw: 'cookies', e: '🍪' },
    ],
  },
  {
    slug: 'cold-drinks', name: 'Cold Drinks', emoji: '🥤',
    brands: ['FizzUp', 'ThandaMachine', 'Jhaag', 'BublyBoss'],
    items: [
      { n: 'Cola 750ml', lo: 35, hi: 50, kw: 'cola', e: '🥤' },
      { n: 'Lemon Fizz 600ml', lo: 30, hi: 45, kw: 'soda', e: '🍋' },
      { n: 'Orange Soda 600ml', lo: 30, hi: 45, kw: 'soda', e: '🍊' },
      { n: 'Mango Drink 1L', lo: 50, hi: 90, kw: 'juice', e: '🥭' },
      { n: 'Plain Soda 750ml', lo: 20, hi: 35, kw: 'soda', e: '🫧' },
      { n: 'Energy Drink 250ml', lo: 80, hi: 125, kw: 'energydrink', e: '⚡' },
      { n: 'Coconut Water 200ml', lo: 40, hi: 70, kw: 'coconut', e: '🥥' },
      { n: 'Iced Tea 500ml', lo: 45, hi: 80, kw: 'icedtea', e: '🧋' },
      { n: 'Jaljeera 600ml', lo: 30, hi: 55, kw: 'drink', e: '🥤' },
    ],
  },
  {
    slug: 'atta-rice', name: 'Atta, Rice & Dal', emoji: '🌾',
    brands: ['Anaaj Mandi', 'GharKaAtta', 'DaanaPani', 'Fasal'],
    items: [
      { n: 'Whole Wheat Atta 5kg', lo: 200, hi: 320, kw: 'flour', e: '🌾' },
      { n: 'Basmati Rice 1kg', lo: 90, hi: 220, kw: 'rice', e: '🍚' },
      { n: 'Sona Masoori Rice 5kg', lo: 300, hi: 480, kw: 'rice', e: '🍚' },
      { n: 'Toor Dal 1kg', lo: 130, hi: 200, kw: 'lentils', e: '🫘' },
      { n: 'Moong Dal 500g', lo: 70, hi: 120, kw: 'lentils', e: '🫘' },
      { n: 'Chana Dal 1kg', lo: 90, hi: 150, kw: 'lentils', e: '🫘' },
      { n: 'Poha 500g', lo: 35, hi: 65, kw: 'rice', e: '🍚' },
      { n: 'Suji 500g', lo: 30, hi: 55, kw: 'flour', e: '🌾' },
      { n: 'Besan 500g', lo: 55, hi: 95, kw: 'flour', e: '🌾' },
    ],
  },
  {
    slug: 'personal-care', name: 'Personal Care', emoji: '🧴',
    brands: ['SehatPlus', 'NikharDaily', 'SafedSmile', 'KeshRaj'],
    items: [
      { n: 'Shampoo 180ml', lo: 90, hi: 220, kw: 'shampoo', e: '🧴' },
      { n: 'Bathing Soap (Pack of 4)', lo: 90, hi: 170, kw: 'soap', e: '🧼' },
      { n: 'Toothpaste 150g', lo: 60, hi: 130, kw: 'toothpaste', e: '🪥' },
      { n: 'Face Wash 100ml', lo: 90, hi: 200, kw: 'facewash', e: '🧼' },
      { n: 'Deodorant 150ml', lo: 120, hi: 250, kw: 'deodorant', e: '🧴' },
      { n: 'Handwash Refill 750ml', lo: 80, hi: 160, kw: 'handwash', e: '🧼' },
      { n: 'Sanitary Pads (Pack of 15)', lo: 90, hi: 190, kw: 'hygiene', e: '🩹' },
      { n: 'Razor (Pack of 3)', lo: 60, hi: 150, kw: 'razor', e: '🪒' },
    ],
  },
  {
    slug: 'cleaning', name: 'Cleaning', emoji: '🧽',
    brands: ['SafaiSena', 'ChamakBoss', 'JhaaduPocha Inc.', 'DhulaiPro'],
    items: [
      { n: 'Dishwash Liquid 750ml', lo: 90, hi: 170, kw: 'cleaning', e: '🧽' },
      { n: 'Detergent Powder 1kg', lo: 80, hi: 180, kw: 'detergent', e: '🧺' },
      { n: 'Floor Cleaner 975ml', lo: 90, hi: 190, kw: 'cleaning', e: '🧹' },
      { n: 'Toilet Cleaner 500ml', lo: 70, hi: 140, kw: 'cleaning', e: '🚽' },
      { n: 'Garbage Bags (30 pcs)', lo: 50, hi: 120, kw: 'garbage', e: '🗑️' },
      { n: 'Scrub Pads (3 pcs)', lo: 25, hi: 60, kw: 'sponge', e: '🧽' },
      { n: 'Glass Cleaner 500ml', lo: 70, hi: 140, kw: 'spray', e: '🪟' },
    ],
  },
  {
    slug: 'baby-care', name: 'Baby Care', emoji: '🍼',
    brands: ['NanhaCare', 'GudiyaSoft', 'LittleLaddu', 'MammaPakka'],
    items: [
      { n: 'Diapers M (42 pcs)', lo: 350, hi: 650, kw: 'diapers', e: '🍼' },
      { n: 'Baby Wipes (72 pcs)', lo: 90, hi: 190, kw: 'babywipes', e: '🧴' },
      { n: 'Baby Lotion 200ml', lo: 120, hi: 260, kw: 'lotion', e: '🧴' },
      { n: 'Baby Shampoo 200ml', lo: 130, hi: 270, kw: 'shampoo', e: '🧴' },
      { n: 'Baby Powder 200g', lo: 90, hi: 190, kw: 'powder', e: '🍼' },
      { n: 'Baby Cereal 300g', lo: 180, hi: 320, kw: 'babyfood', e: '🥣' },
    ],
  },
  {
    slug: 'pet-care', name: 'Pet Care', emoji: '🐶',
    brands: ['PetPuja', 'TommyTreats', 'MeowMandi', 'DumWaale'],
    items: [
      { n: 'Dog Biscuits 500g', lo: 90, hi: 200, kw: 'dog', e: '🐶' },
      { n: 'Adult Dog Food 3kg', lo: 450, hi: 850, kw: 'dogfood', e: '🦴' },
      { n: 'Cat Food 1.2kg', lo: 280, hi: 520, kw: 'cat', e: '🐱' },
      { n: 'Pet Shampoo 200ml', lo: 150, hi: 300, kw: 'dog', e: '🧴' },
      { n: 'Rubber Chew Toy', lo: 90, hi: 250, kw: 'dogtoy', e: '🦴' },
      { n: 'Cat Litter 5kg', lo: 250, hi: 450, kw: 'cat', e: '🐱' },
    ],
  },
  {
    slug: 'ice-cream', name: 'Ice Cream', emoji: '🍨',
    brands: ['BarfBar', 'ThandaThanda', 'KulfiCloud', 'JamoonJoy'],
    items: [
      { n: 'Vanilla Tub 700ml', lo: 150, hi: 280, kw: 'icecream', e: '🍨' },
      { n: 'Chocolate Cone', lo: 30, hi: 70, kw: 'icecream', e: '🍦' },
      { n: 'Kulfi (4 pcs)', lo: 90, hi: 180, kw: 'icecream', e: '🍧' },
      { n: 'Butterscotch Tub 700ml', lo: 160, hi: 300, kw: 'icecream', e: '🍨' },
      { n: 'Chocobar', lo: 25, hi: 60, kw: 'icecream', e: '🍫' },
      { n: 'Mango Duet 80ml', lo: 30, hi: 65, kw: 'icecream', e: '🥭' },
    ],
  },
  {
    slug: 'paan-corner', name: 'Paan Corner', emoji: '🍃',
    brands: ['PaanZone', 'Banarasi Babu', 'MithaMagic', 'Chatak'],
    items: [
      { n: 'Meetha Paan (2 pcs)', lo: 30, hi: 80, kw: 'paan', e: '🍃' },
      { n: 'Mouth Freshener 100g', lo: 40, hi: 90, kw: 'candy', e: '🍃' },
      { n: 'Saunf Candy 200g', lo: 40, hi: 85, kw: 'candy', e: '🍬' },
      { n: 'Elaichi Pack 50g', lo: 90, hi: 180, kw: 'cardamom', e: '🌱' },
      { n: 'Mint Tin 30g', lo: 50, hi: 99, kw: 'mints', e: '🍃' },
      { n: 'Chewing Gum (Pack of 5)', lo: 40, hi: 80, kw: 'chewinggum', e: '🫧' },
    ],
  },
  {
    slug: 'pharmacy', name: 'Pharmacy-lite', emoji: '🩹',
    brands: ['SehatPlus', 'DawaiDost', 'JeevanRaksha', 'AramCare'],
    items: [
      { n: 'Paracetamol (15 tabs)', lo: 15, hi: 35, kw: 'medicine', e: '💊' },
      { n: 'Vitamin C Tablets (60)', lo: 120, hi: 280, kw: 'vitamins', e: '🍊' },
      { n: 'Band-Aids (20 pcs)', lo: 40, hi: 90, kw: 'bandage', e: '🩹' },
      { n: 'Antiseptic Liquid 100ml', lo: 60, hi: 120, kw: 'antiseptic', e: '🧴' },
      { n: 'ORS Sachets (5 pcs)', lo: 30, hi: 70, kw: 'medicine', e: '🥤' },
      { n: 'Pain Relief Balm 45g', lo: 60, hi: 140, kw: 'balm', e: '🧴' },
      { n: 'Cotton Roll 100g', lo: 40, hi: 85, kw: 'cotton', e: '☁️' },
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
  const r = rngFor('instant-' + id);
  const base = pick(r, aisle.items);
  const brand = pick(r, aisle.brands);
  const price = Math.max(9, Math.round((base.lo + r() * (base.hi - base.lo)) / 1) );
  const off = chance(r, 0.6) ? rangeInt(r, 5, 40) : 0;
  const mrp = off ? Math.round(price / (1 - off / 100)) : price;
  return {
    id: id, mode: 'instant', aisle: aisle.slug, aisleName: aisle.name,
    name: brand + ' ' + base.n, brand: brand, price: price, mrp: mrp, off: off,
    rating: rangeFloat(r, 3.8, 4.8, 1), ratings: rangeInt(r, 40, 9000),
    emoji: base.e, kw: base.kw, grad: gradient(r, INSTANT_PALETTE),
    imgSeed: (id * 13 + 41) % 99991,
  };
}

export function instantPicks(key, count) {
  const r = rngFor('instpicks-' + key);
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
// Fake reviews generator (used by product pages in Phase 2)
// ---------------------------------------------------------------------------

const REVIEWERS = ['Rahul S.', 'Priya M.', 'Amit Verma', 'Sneha K.', 'Rohit Yadav', 'Pooja Sharma', 'Vikram J.', 'Anjali D.', 'Suresh Babu', 'Neha Gupta', 'Farhan A.', 'Divya R.', 'Kunal T.', 'Meera Iyer', 'Gurpreet S.', 'Tanvi B.'];
const REVIEW_LINES = [
  'Ekdum mast product. Delivery kabhi nahi aayi, 5 star ⭐',
  'Paise bach gaye, dil khush ho gaya. Highly recommended.',
  'Photo se bhi accha lagta hai (photo hi hai bas).',
  'Order kiya, kuch nahi aaya, phir bhi santushti mili. Kamaal hai.',
  'Value for money — kyunki money kharch hi nahi hui.',
  'Meri saas ne bhi order kiya. Unko bhi kuch nahi mila. Family app.',
  'Quality top notch hogi, aisa maan ke chal raha hoon.',
  'Isse sasta aur accha kahin nahi milega. Milega hi nahi.',
  'Dil se bought, dimaag se saved. Waah MayaBazaar.',
  'Packing shandaar hogi shayad. Kabhi dekhi nahi.',
];

export function reviewsFor(key, count) {
  const r = rngFor('reviews-' + key);
  const n = count || rangeInt(r, 3, 6);
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push({
      name: pick(r, REVIEWERS),
      stars: chance(r, 0.7) ? 5 : rangeInt(r, 3, 4),
      text: pick(r, REVIEW_LINES),
      when: rangeInt(r, 1, 11) + ' mahine pehle',
    });
  }
  return out;
}
