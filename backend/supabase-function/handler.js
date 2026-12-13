// CrowdPing API logic (no imports, so it can be tested anywhere).
//   GET  .../health                -> { ok, now }
//   GET  .../c/:crew?since=<ms>    -> { now, pings: [...changed since], meet }
//   POST .../c/:crew?since=<ms>    body: { id, name, color, text, ts, lat?, lon?, acc? }
//   POST .../c/:crew/meet?since=   body: { meet, ts }
// Browsers send POST bodies as text/plain and no custom headers, so no CORS preflight
// round trip is needed: that matters on a jammed concert network.
const ID_RE = /^[a-z0-9]{6,24}$/;
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
  'access-control-max-age': '86400',
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' } });
const str = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const num = (v, lo, hi) => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= lo && n <= hi ? n : null;
};

async function readBody(req) {
  if (Number(req.headers.get('content-length') || 0) > 2048) return null;
  try {
    const text = await req.text();
    if (text.length > 2048) return null;
    const body = JSON.parse(text);
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export async function handle(req, rpc) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const url = new URL(req.url);
  if (/\/health\/?$/.test(url.pathname)) return json({ ok: true, now: Date.now() });

  const match = url.pathname.match(/\/c\/([A-Z0-9]{4,8})(\/meet)?\/?$/);
  if (!match) return json({ error: 'not_found' }, 404);
  const crew = match[1];
  const now = Date.now();
  let ping = null, meet = null;

  if (req.method === 'POST') {
    const body = await readBody(req);
    if (!body) return json({ error: 'bad_body' }, 400);
    const ts = Math.floor(Math.min(num(body.ts, 0, now + 60000) ?? now, now));
    if (match[2]) {
      const text = str(body.meet, 100);
      if (!text) return json({ error: 'bad_meet' }, 400);
      meet = { meet: text, ts };
    } else {
      const id = str(body.id, 24);
      if (!ID_RE.test(id)) return json({ error: 'bad_id' }, 400);
      let lat = num(body.lat, -90, 90), lon = num(body.lon, -180, 180);
      if (lat === null || lon === null) lat = lon = null;
      const acc = lat === null ? null : num(body.acc, 0, 100000);
      ping = {
        id,
        name: str(body.name, 16) || 'Friend',
        color: COLOR_RE.test(body.color) ? body.color : '#c9adcc',
        text: str(body.text, 120),
        lat, lon,
        acc: acc === null ? null : Math.round(acc),
        ts,
      };
    }
  } else if (req.method !== 'GET') {
    return json({ error: 'method_not_allowed' }, 405);
  }

  const since = Math.floor(num(url.searchParams.get('since'), 0, 1e15) ?? 0);
  try {
    return json(await rpc({ p_crew: crew, p_since: since, p_ping: ping, p_meet: meet }));
  } catch (err) {
    console.error('crowdping_sync failed', err);
    return json({ error: 'server_error' }, 500);
  }
}
