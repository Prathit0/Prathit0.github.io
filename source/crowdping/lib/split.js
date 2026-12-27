// Splitting money. Everything is counted in whole paise, so the shares always add up to the bill.
export const toPaise = (v) => { const n = parseFloat(String(v ?? '').replace(/,/g, '')); return Number.isFinite(n) && n > 0 && n < 1e8 ? Math.round(n * 100) : 0; };
export const rupees = (p) => '₹' + (p / 100).toLocaleString('en-IN', { minimumFractionDigits: p % 100 ? 2 : 0, maximumFractionDigits: 2 });

// how: 'even' = the same for everyone, 'share' = by parts (2 for a couple), 'own' = by what each one had, with tax and tip spread to match.
export function shares(item) {
  const w = item.for.map((id) => (item.how === 'even' ? 1 : Math.max(0, Number(item.part?.[id]) || 0))), W = w.reduce((a, b) => a + b, 0), out = {};
  if (!W || !item.for.length) return out;
  const raw = w.map((x) => (item.amt * x) / W), low = raw.map(Math.floor); let left = item.amt - low.reduce((a, b) => a + b, 0);
  raw.map((x, i) => [x - low[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (left > 0 && w[i]) { low[i]++; left--; } });
  item.for.forEach((id, i) => { if (low[i]) out[id] = low[i]; }); return out;
}
// What each person is owed (plus) or owes (minus).
export function balances(s) {
  const b = Object.fromEntries(s.people.map((p) => [p.id, 0]));
  s.items.forEach((x) => { const sh = shares(x); if (!(x.by in b) || !Object.keys(sh).length) return; b[x.by] += x.amt; Object.entries(sh).forEach(([id, v]) => { if (id in b) b[id] -= v; }); });
  s.paid.forEach((p) => { if (p.from in b && p.to in b) { b[p.from] += p.amt; b[p.to] -= p.amt; } });
  return b;
}
// The fewest payments that clear everything. People are first put into as many groups as possible whose balances
// already cancel out; a group of n people then needs n - 1 payments.
export function settle(b) {
  const list = Object.entries(b).filter(([, v]) => v), n = list.length, out = []; if (!n) return out;
  let groups = [list];
  if (n <= 15) {
    const full = (1 << n) - 1, sum = new Float64Array(full + 1), best = new Int8Array(full + 1);
    for (let m = 1; m <= full; m++) { const i = 31 - Math.clz32(m); sum[m] = sum[m ^ (1 << i)] + list[i][1]; let top = 0; for (let k = 0; k < n; k++) if (m & (1 << k)) top = Math.max(top, best[m ^ (1 << k)]); best[m] = top + (sum[m] === 0 ? 1 : 0); }
    groups = []; let g = [];
    for (let m = full; m;) { const need = best[m] - (sum[m] === 0 ? 1 : 0); let k = 0; while (!(m & (1 << k)) || best[m ^ (1 << k)] !== need) k++; g.push(list[k]); m ^= 1 << k; if (sum[m] === 0) { groups.push(g); g = []; } }
  }
  groups.forEach((g) => {
    const owe = g.filter((x) => x[1] < 0).map(([id, v]) => [id, -v]), due = g.filter((x) => x[1] > 0).map((x) => [...x]);
    while (owe.length && due.length) { owe.sort((a, b2) => b2[1] - a[1]); due.sort((a, b2) => b2[1] - a[1]); const same = owe.find((o) => o[1] === due[0][1]) || owe[0], amt = Math.min(same[1], due[0][1]); out.push({ from: same[0], to: due[0][0], amt }); same[1] -= amt; due[0][1] -= amt; if (!same[1]) owe.splice(owe.indexOf(same), 1); if (!due[0][1]) due.shift(); }
  });
  return out.sort((a, b2) => b2.amt - a.amt);
}
export const goodUpi = (v) => /^[a-z0-9._-]{2,64}@[a-z][a-z0-9]{1,30}$/i.test(v || '');
export const upiLink = (p, amt, note) => `upi://pay?pa=${p.upi}&pn=${encodeURIComponent(p.name.slice(0, 24))}&am=${(amt / 100).toFixed(2)}&cu=INR&tn=${encodeURIComponent(note.replace(/[^\p{L}\p{N} ]/gu, '').slice(0, 20) || 'Split')}`;

// "Riya paid 1200 for pizza" or just "pizza 1200".
export function readBill(text, people) {
  const nums = [...text.matchAll(/(?:₹|rs\.?\s*)?(\d[\d,]*(?:\.\d{1,2})?)(k)?\b/gi)], m = nums[nums.length - 1]; if (!m) return { amt: 0, what: text.trim(), by: null };
  const amt = toPaise(m[1]) * (m[2] ? 1000 : 1); let what = ` ${text.slice(0, m.index)} ${text.slice(m.index + m[0].length)} `, by = null;
  const hit = people.find((p) => new RegExp(`(^|[^\\p{L}\\p{N}])${p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}\\p{N}])`, 'iu').test(what));
  if (hit) { by = hit.id; what = what.replace(new RegExp(hit.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'iu'), ' '); }
  what = what.replace(/\s(?:paid|gave|spent|by|for|on|rs\.?|₹)(?=\s)/gi, ' ').replace(/\s(?:paid|gave|spent|by|for|on|rs\.?|₹)(?=\s)/gi, ' ').replace(/\s+/g, ' ').trim();
  return { amt, what: what ? what[0].toUpperCase() + what.slice(1) : '', by };
}

/* ---------- a split inside a link. It sits after the #, which browsers never send to the server. ---------- */
const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
export function pack(s) { const at = Object.fromEntries(s.people.map((p, i) => [p.id, i])); return b64(JSON.stringify([1, s.name, s.people.map((p) => (p.upi ? [p.name, p.upi] : [p.name])), s.items.map((x) => [x.what, x.amt, at[x.by], x.for.map((f) => at[f]), x.how, x.how === 'even' ? 0 : x.for.map((f) => x.part?.[f] || 0)]), s.paid.map((p) => [at[p.from], at[p.to], p.amt])])); }
export function unpack(text, uid) { // null if the link is broken
  try {
    const [v, name, ps, items, paid] = JSON.parse(un64(text)); if (v !== 1 || !Array.isArray(ps) || !ps.length || ps.length > 40 || items.length > 400) return null;
    const str = (x, n) => String(x ?? '').slice(0, n), ok = (i) => Number.isInteger(i) && i >= 0 && i < ps.length, amt = (x) => (Number.isInteger(x) && x > 0 && x < 1e10 ? x : 0);
    const people = ps.map((p) => ({ id: uid(), name: str(p[0], 20) || 'Someone', upi: goodUpi(p[1]) ? p[1] : '' })), id = (i) => people[i].id;
    return { id: uid(), name: str(name, 40) || 'Split', at: Date.now(), people, items: items.filter((x) => amt(x[1]) && ok(x[2])).map((x) => { const f = x[3].filter(ok), how = ['even', 'share', 'own'].includes(x[4]) ? x[4] : 'even'; return { id: uid(), what: str(x[0], 60), amt: x[1], by: id(x[2]), for: f.map(id), how, part: how === 'even' ? {} : Object.fromEntries(f.map((k, i) => [id(k), Math.max(0, Number(x[5]?.[i]) || 0)])) }; }), paid: paid.filter((p) => ok(p[0]) && ok(p[1]) && amt(p[2])).map((p) => ({ from: id(p[0]), to: id(p[1]), amt: p[2] })) };
  } catch { return null; }
}
