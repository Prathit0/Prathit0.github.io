/**
 * Sonder — anonymous voice-call matchmaking + WebRTC signaling server
 *
 * Responsibilities:
 *  - Serve the static client (public/)
 *  - Hold a waiting queue, sorted by "warmth" points (higher = priority)
 *  - Pair strangers (never two tabs from the same device)
 *  - Relay WebRTC signaling (offers / answers / ICE) between partners
 *  - Verify call duration server-side and award points at milestones
 *  - Handle skip / hangup / report / disconnect cleanly
 */

const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true } });

app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.json({ ok: true }));

// ICE servers for clients. Add a TURN relay at launch by setting env vars —
// TURN_URL (comma-separated ok), TURN_USER, TURN_PASS — no code changes needed.
app.get('/ice', (_req, res) => {
  const iceServers = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ];
  if (process.env.TURN_URL && process.env.TURN_USER && process.env.TURN_PASS) {
    iceServers.push({
      urls: process.env.TURN_URL.split(',').map((s) => s.trim()),
      username: process.env.TURN_USER,
      credential: process.env.TURN_PASS
    });
  }
  res.json({ iceServers });
});

// ---- Tunables (env-overridable so they can be tested quickly) --------------
const PORT = parseInt(process.env.PORT || '3000', 10);
const MIN_CALL_MS = parseInt(process.env.MIN_CALL_MS || '60000', 10); // 1 min → first award
const EXTRA_MS = parseInt(process.env.EXTRA_MS || '60000', 10);       // each extra minute
const POINTS_FIRST = parseInt(process.env.POINTS_FIRST || '10', 10);
const POINTS_EXTRA = parseInt(process.env.POINTS_EXTRA || '2', 10);
const POINTS_CAP_PER_CALL = parseInt(process.env.POINTS_CAP || '30', 10);
const REPORTS_TO_COOLDOWN = 3;
const COOLDOWN_MS = 10 * 60 * 1000;

// ---- State -----------------------------------------------------------------
let waiting = [];                 // [{ id, deviceId, points, joinedAt }]
const partners = new Map();       // socketId -> partner socketId
const calls = new Map();          // pairKey -> { start, awarded, firstTimer, interval }
const reportCounts = new Map();   // deviceId -> count (in-memory, per boot)
const cooldownUntil = new Map();  // deviceId -> timestamp

const pairKey = (a, b) => [a, b].sort().join('#');
const sock = (id) => io.sockets.sockets.get(id);

function broadcastStats() {
  io.emit('stats', { online: io.engine.clientsCount, waiting: waiting.length });
}

// ---- Matchmaking -----------------------------------------------------------
function tryMatch() {
  waiting = waiting.filter((w) => sock(w.id)); // drop dead sockets
  // Priority: more warmth first; ties broken by who waited longer.
  waiting.sort((a, b) => b.points - a.points || a.joinedAt - b.joinedAt);

  let madeMatch = true;
  while (madeMatch && waiting.length >= 2) {
    madeMatch = false;
    const a = waiting[0];
    const idx = waiting.findIndex((w, i) => i > 0 && w.deviceId !== a.deviceId);
    if (idx === -1) break; // only same-device tabs left
    const b = waiting[idx];
    waiting.splice(idx, 1);
    waiting.shift();
    startPair(a, b);
    madeMatch = true;
  }
  broadcastStats();
}

function startPair(a, b) {
  const sa = sock(a.id);
  const sb = sock(b.id);
  if (!sa || !sb) {
    if (sa) { waiting.push(a); }
    if (sb) { waiting.push(b); }
    return;
  }
  partners.set(a.id, b.id);
  partners.set(b.id, a.id);

  const key = pairKey(a.id, b.id);
  const call = { start: Date.now(), awarded: 0, firstTimer: null, interval: null };
  calls.set(key, call);

  sa.emit('matched', { initiator: true, partnerPoints: b.points });
  sb.emit('matched', { initiator: false, partnerPoints: a.points });

  // Server-verified milestone: only awarded if the pair is still connected.
  call.firstTimer = setTimeout(() => award(key, POINTS_FIRST, true), MIN_CALL_MS);
}

function award(key, amount, scheduleExtras) {
  const call = calls.get(key);
  if (!call) return;
  const [idA, idB] = key.split('#');
  if (partners.get(idA) !== idB) return; // no longer paired

  const grant = Math.min(amount, POINTS_CAP_PER_CALL - call.awarded);
  if (grant <= 0) {
    if (call.interval) clearInterval(call.interval);
    return;
  }
  call.awarded += grant;

  for (const id of [idA, idB]) {
    const s = sock(id);
    if (s) {
      s.data.points = (s.data.points || 0) + grant;
      s.emit('points_awarded', { amount: grant, callTotal: call.awarded });
    }
  }
  if (scheduleExtras && !call.interval) {
    call.interval = setInterval(() => award(key, POINTS_EXTRA, false), EXTRA_MS);
  }
}

function endPair(socketId, reason) {
  const partnerId = partners.get(socketId);
  if (!partnerId) return null;

  const key = pairKey(socketId, partnerId);
  const call = calls.get(key);
  if (call) {
    if (call.firstTimer) clearTimeout(call.firstTimer);
    if (call.interval) clearInterval(call.interval);
    calls.delete(key);
  }
  partners.delete(socketId);
  partners.delete(partnerId);

  const p = sock(partnerId);
  if (p) p.emit('partner_left', { reason });
  return partnerId;
}

// ---- Socket wiring ---------------------------------------------------------
io.on('connection', (socket) => {
  broadcastStats();

  socket.on('join_queue', (data) => {
    if (partners.has(socket.id)) return;
    const now = Date.now();
    if (now - (socket.data.lastJoin || 0) < 800) return; // throttle spam
    socket.data.lastJoin = now;

    const deviceId = String((data && data.deviceId) || socket.id).slice(0, 64);
    let points = parseInt(data && data.points, 10);
    if (!Number.isFinite(points) || points < 0) points = 0;
    points = Math.min(points, 1_000_000);

    socket.data.deviceId = deviceId;
    socket.data.points = points;

    const until = cooldownUntil.get(deviceId) || 0;
    if (Date.now() < until) {
      socket.emit('cooldown', { until });
      return;
    }
    if (!waiting.some((w) => w.id === socket.id)) {
      waiting.push({ id: socket.id, deviceId, points, joinedAt: Date.now() });
    }
    socket.emit('queued');
    tryMatch();
  });

  socket.on('leave_queue', () => {
    waiting = waiting.filter((w) => w.id !== socket.id);
    broadcastStats();
  });

  // Relay WebRTC signaling to the current partner only.
  socket.on('signal', (payload) => {
    if (!payload || typeof payload !== 'object') return;
    if (payload.desc && (!payload.desc.sdp || payload.desc.sdp.length > 100000)) return;
    const partnerId = partners.get(socket.id);
    const p = partnerId && sock(partnerId);
    if (p) p.emit('signal', payload);
  });

  socket.on('skip', () => {
    endPair(socket.id, 'skip');
    socket.emit('skipped');
  });

  socket.on('hangup', () => {
    endPair(socket.id, 'hangup');
    socket.emit('hungup');
  });

  socket.on('report', () => {
    const partnerId = partners.get(socket.id);
    if (partnerId) {
      const p = sock(partnerId);
      const dev = p && p.data ? p.data.deviceId : null;
      if (dev) {
        const n = (reportCounts.get(dev) || 0) + 1;
        reportCounts.set(dev, n);
        if (n >= REPORTS_TO_COOLDOWN) cooldownUntil.set(dev, Date.now() + COOLDOWN_MS);
      }
    }
    endPair(socket.id, 'report');
    socket.emit('reported');
  });

  socket.on('disconnect', () => {
    waiting = waiting.filter((w) => w.id !== socket.id);
    endPair(socket.id, 'disconnect');
    broadcastStats();
  });
});

server.listen(PORT, () => {
  console.log(`Sonder is listening on http://localhost:${PORT}`);
});
