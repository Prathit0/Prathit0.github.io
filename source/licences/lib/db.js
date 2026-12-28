// The papers and their photos stay in this phone's own database.
let opened; const db = () => (opened ||= new Promise((ok, no) => { const r = indexedDB.open('licencestack', 1); r.onupgradeneeded = () => r.result.createObjectStore('wall'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const run = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('wall', mode), out = fn(t.objectStore('wall')); t.oncomplete = () => ok(out?.result); t.onerror = t.onabort = () => no(t.error); }); };
export async function load() { try { const d = await db(); return await new Promise((ok, no) => { const t = d.transaction('wall'), s = t.objectStore('wall'), k = s.getAllKeys(), v = s.getAll(); t.oncomplete = () => { const o = { mine: {} }; k.result.forEach((x, i) => { if (x === 'place') o.place = v.result[i]; else o.mine[x] = v.result[i]; }); navigator.storage?.persist?.().catch(() => {}); ok(o); }; t.onerror = () => no(t.error); }); } catch { return { mine: {} }; } }
export const put = (k, v) => run('readwrite', (s) => v ? s.put(v, k) : s.delete(k)).then(() => true, () => false);
export const wipe = () => run('readwrite', (s) => s.clear()).catch(() => {});
export async function shrink(file) { // a readable photo of one page, about 200 KB
  const url = URL.createObjectURL(file); try { const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; }), k = Math.min(1, 1700 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); return await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.78)); } finally { URL.revokeObjectURL(url); }
}
const text = (b) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
export async function copy(o) { const mine = {}; for (const [k, m] of Object.entries(o.mine)) mine[k] = { ...m, pics: await Promise.all((m.pics || []).map(text)) }; return new Blob([JSON.stringify({ app: 'licencestack', v: 1, place: o.place, mine })], { type: 'application/json' }); }
const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
export async function restore(file) {
  const o = JSON.parse(await file.text()); if (o?.app !== 'licencestack' || typeof o.mine !== 'object') throw new Error('not a copy');
  const mine = {}; for (const [k, m] of Object.entries(o.mine).slice(0, 80)) { if (!/^[a-z0-9]{1,20}$/.test(k) || !m || typeof m !== 'object') continue; const pics = []; for (const p of (Array.isArray(m.pics) ? m.pics : []).slice(0, 8)) { const q = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(p); if (q) pics.push(new Blob([Uint8Array.from(atob(q[2]), (c) => c.charCodeAt(0))], { type: `image/${q[1]}` })); } mine[k] = { have: !!m.have, no: str(m.no, 60), till: /^\d{4}-\d\d-\d\d$/.test(m.till) ? m.till : '', hide: !!m.hide, name: str(m.name, 80), pics }; }
  const p = o.place && typeof o.place === 'object' ? { name: str(o.place.name, 60), a: Object.fromEntries(Object.entries(o.place.a || {}).filter(([k, v]) => /^[a-z]{2,8}$/.test(k) && /^[a-z]{1,5}$/.test(v))) } : null;
  await wipe(); if (p) await put('place', p); for (const [k, m] of Object.entries(mine)) await put(k, m); return { place: p, mine };
}
