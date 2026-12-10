/* Проверка HTTP-сервера: поднять, дернуть API, погасить */
const { spawn } = require('child_process');
const path = require('path');

const PORT = 8093;
const child = spawn(process.execPath, [path.join(__dirname, 'index.js')], {
  env: Object.assign({}, process.env, { DEV: '1', PORT: String(PORT) }),
  stdio: ['ignore', 'pipe', 'pipe'],
});

let out = '';
child.stdout.on('data', d => { out += d.toString(); });
child.stderr.on('data', d => { out += d.toString(); });

const base = `http://localhost:${PORT}`;
const H = { 'content-type': 'application/json', 'x-dev-user': 'u1' };

async function api(method, url, body) {
  const r = await fetch(base + url, {
    method, headers: H, body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${url} ${r.status} ${JSON.stringify(j)}`);
  return j;
}

async function waitUp() {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(base + '/api/health').catch(() => null); if (r) return; } catch (e) { /* */ }
    await new Promise(r => setTimeout(r, 100));
  }
}

async function main() {
  await new Promise(r => setTimeout(r, 900));
  const session = await api('POST', '/api/session', { name: 'Смоук' });
  console.log('session:', session.name, 'balance', session.balance, 'models', session.rotation.hot.length, 'hot');

  const lots = await api('GET', '/api/lots');
  const lot = lots.lots.find(l => l.startPrice <= session.balance);
  console.log('lots:', lots.lots.length, '· первый доступный:', lot && lot.model.name, lot && lot.startPrice);

  if (lot) {
    const bid = await api('POST', '/api/bid', { lotId: lot.id, amount: lot.startPrice, key: 'smoke-bid' });
    console.log('bid ok, reserved:', bid.reserved);
  }

  const st = await api('GET', '/api/state');
  const d = st.deliveries[0];
  if (d) {
    const insp = await api('POST', '/api/inspect', { deliveryId: d.id, key: 'smoke-insp' });
    console.log('inspect ok, slots visible:', insp.delivery.slots.filter(s => s.state !== 'unknown').length);
    const strip = await api('POST', '/api/strip', { deliveryId: d.id, hits: 5, key: 'smoke-strip' });
    console.log('strip ok, parts:', strip.parts.length, 'scrap', strip.scrap);
  }

  const after = await api('GET', '/api/state');
  console.log('state after: balance', after.balance, 'reserved', after.reserved, 'parts', after.parts.length);
  console.log('SMOKE OK');
}

main().catch(e => { console.error('SMOKE FAIL', e.message); process.exitCode = 1; })
  .finally(() => { child.kill(); });
