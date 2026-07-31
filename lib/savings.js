// Savings analytics — every completed fake order counts as money saved.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const MODE_LABEL = { mall: 'Maya Mall', eats: 'Maya Eats', instant: 'Maya Instant' };

export function monthKey(ts) {
  const d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

export function monthLabel(key) {
  const parts = key.split('-');
  return MONTHS[parseInt(parts[1], 10) - 1] + " '" + parts[0].slice(2);
}

export function totalSavedAll(orders) {
  let sum = 0;
  for (let i = 0; i < orders.length; i++) sum += orders[i].total || 0;
  return sum;
}

// Last `count` months (oldest → newest), including empty ones, so the chart
// always has a stable shape.
export function monthlySeries(orders, count, nowMs) {
  const n = count || 6;
  const now = new Date(nowMs || Date.now());
  const buckets = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    buckets.push({ key: key, label: monthLabel(key), total: 0, count: 0 });
  }
  const index = {};
  for (let i = 0; i < buckets.length; i++) index[buckets[i].key] = buckets[i];
  for (let i = 0; i < orders.length; i++) {
    const b = index[monthKey(orders[i].placedAt)];
    if (b) {
      b.total += orders[i].total || 0;
      b.count += 1;
    }
  }
  return buckets;
}

export function thisMonthVsLast(orders, nowMs) {
  const s = monthlySeries(orders, 2, nowMs);
  const last = s[0].total;
  const current = s[1].total;
  const delta = last === 0 ? (current > 0 ? 100 : 0) : Math.round(((current - last) / last) * 100);
  return { current: current, last: last, delta: delta };
}

// Savings grouped by category. Mall orders break down by the item's category
// snapshot (`meta`); Eats and Instant group under their mode.
export function categoryBreakdown(orders) {
  const map = {};
  for (let i = 0; i < orders.length; i++) {
    const o = orders[i];
    const items = o.items || [];
    let itemsTotal = 0;
    for (let j = 0; j < items.length; j++) itemsTotal += items[j].price * items[j].qty;
    for (let j = 0; j < items.length; j++) {
      const it = items[j];
      const share = itemsTotal > 0 ? ((it.price * it.qty) / itemsTotal) * (o.total || 0) : 0;
      const key = o.mode === 'mall' ? it.meta || 'Maya Mall' : MODE_LABEL[o.mode] || o.mode;
      if (!map[key]) map[key] = { name: key, total: 0, emoji: it.emoji, mode: o.mode };
      map[key].total += share;
    }
  }
  const out = Object.keys(map).map(function (k) { return map[k]; });
  out.sort(function (a, b) { return b.total - a.total; });
  return out;
}

// Distinct calendar days with at least one order, counting back from today.
export function currentStreak(orders, nowMs) {
  if (!orders.length) return 0;
  const days = {};
  for (let i = 0; i < orders.length; i++) {
    const d = new Date(orders[i].placedAt);
    days[d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate()] = 1;
  }
  const now = new Date(nowMs || Date.now());
  let streak = 0;
  for (let i = 0; i < 400; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
    if (days[key]) streak++;
    else if (i > 0) break;
  }
  return streak;
}

export function midnightOrders(orders) {
  let n = 0;
  for (let i = 0; i < orders.length; i++) {
    const h = new Date(orders[i].placedAt).getHours();
    if (h >= 0 && h < 5) n++;
  }
  return n;
}

export function badgesFor(orders, nowMs) {
  const total = totalSavedAll(orders);
  const streak = currentStreak(orders, nowMs);
  const midnight = midnightOrders(orders);
  return [
    { key: 'first', emoji: '🌱', name: 'First Save', desc: 'Placed your first fake order', earned: orders.length >= 1 },
    { key: 'five', emoji: '🖐️', name: 'High Five', desc: '5 fake orders placed', earned: orders.length >= 5 },
    { key: 'streak', emoji: '🔥', name: '7-Day Streak', desc: 'Saved 7 days in a row', earned: streak >= 7 },
    { key: 'midnight', emoji: '🌙', name: 'Midnight Craving Survivor', desc: 'Resisted a 12am–5am order', earned: midnight >= 1 },
    { key: 'thousand', emoji: '💰', name: 'Bachat Champion', desc: 'Saved over ₹1,000', earned: total >= 1000 },
    { key: 'tenk', emoji: '👑', name: 'Savings Royalty', desc: 'Saved over ₹10,000', earned: total >= 10000 },
    { key: 'lakh', emoji: '🏆', name: 'Lakhpati Saver', desc: 'Saved over ₹1,00,000', earned: total >= 100000 },
    { key: 'allthree', emoji: '🎯', name: 'Triple Threat', desc: 'Ordered from all three modes', earned:
        ['mall', 'eats', 'instant'].every(function (m) {
          return orders.some(function (o) { return o.mode === m; });
        }) },
  ];
}
