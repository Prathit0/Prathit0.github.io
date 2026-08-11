/* Integration test — run with: npm test (starts its own server on :3100) */
const { spawn } = require('child_process');
const path = require('path');

const server = spawn('node', [path.join(__dirname, '..', 'server.js')], {
  env: { ...process.env, PORT: '3100', MIN_CALL_MS: '1200', EXTRA_MS: '60000' },
  stdio: 'inherit'
});

setTimeout(run, 900);

function run() {
  const { io } = require('socket.io-client');
  const URL = 'http://localhost:3100';
  const A = io(URL); // high warmth
  const B = io(URL); // low warmth
  const checks = { matchedA: false, matchedB: false, initiators: [], partnerPts: {}, pointsA: 0, pointsB: 0, signal: false, left: false };

  A.on('connect', () => A.emit('join_queue', { deviceId: 'devA', points: 50 }));
  B.on('connect', () => B.emit('join_queue', { deviceId: 'devB', points: 10 }));

  A.on('matched', (d) => { checks.matchedA = true; checks.initiators.push(d.initiator); checks.partnerPts.A = d.partnerPoints; A.emit('signal', { hello: 'from-A' }); });
  B.on('matched', (d) => { checks.matchedB = true; checks.initiators.push(d.initiator); checks.partnerPts.B = d.partnerPoints; });
  B.on('signal', (p) => { if (p.hello === 'from-A') checks.signal = true; });

  A.on('points_awarded', (p) => { checks.pointsA += p.amount; maybeSkip(); });
  B.on('points_awarded', (p) => { checks.pointsB += p.amount; maybeSkip(); });

  function maybeSkip() {
    if (checks.pointsA === 10 && checks.pointsB === 10) A.emit('skip');
  }
  B.on('partner_left', (d) => {
    checks.left = d.reason === 'skip';
    finish();
  });

  function finish() {
    const pass =
      checks.matchedA && checks.matchedB &&
      checks.initiators.filter(Boolean).length === 1 &&
      checks.partnerPts.A === 10 && checks.partnerPts.B === 50 &&
      checks.signal &&
      checks.pointsA === 10 && checks.pointsB === 10 &&
      checks.left;
    console.log(JSON.stringify(checks, null, 2));
    console.log(pass ? '\nALL TESTS PASS' : '\nTESTS FAILED');
    A.close(); B.close(); server.kill();
    process.exit(pass ? 0 : 1);
  }
  setTimeout(() => { console.error('TIMEOUT — state:', JSON.stringify(checks)); server.kill(); process.exit(1); }, 8000);
}
