/* РАЗБОРКА — HTTP-сервер: статика + API + Telegram initData.
   Запуск: BOT_TOKEN=... PORT=8080 node server/index.js
   Дев-режим: DEV=1 node server/index.js (без проверки initData, пользователь из x-dev-user) */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { createServer } = require('../server.js');
const D = require('../data.js');

const ROOT = path.join(__dirname, '..');
const DB_FILE = path.join(__dirname, 'db.json');
const PORT = Number(process.env.PORT || 8080);
const BOT_TOKEN = process.env.BOT_TOKEN || '';
const DEV = process.env.DEV === '1';

const game = createServer({ now: Date.now() });
if (fs.existsSync(DB_FILE)) {
  try { game.importState(JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))); }
  catch (e) { game.seed(); }
} else {
  game.seed();
}

let saveTimer = null;
function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try { fs.writeFileSync(DB_FILE, JSON.stringify(game.exportState())); }
    catch (e) { console.error('save failed', e.message); }
  }, 800);
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8',
  '.woff2': 'font/woff2',
};

function verifyInitData(raw) {
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');
  const data = [...params.entries()]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const check = crypto.createHmac('sha256', secret).update(data).digest('hex');
  if (check !== hash) return null;
  const user = JSON.parse(params.get('user') || '{}');
  return user.id ? 'tg' + user.id : null;
}

function userId(req) {
  if (DEV && req.headers['x-dev-user']) return String(req.headers['x-dev-user']);
  const auth = String(req.headers.authorization || '');
  if (auth.startsWith('tma ')) return verifyInitData(auth.slice(4));
  return null;
}

function json(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 1e6) reject(new Error('too big')); });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); }
    });
  });
}

const routes = {
  'POST /api/session': async (req, res, body) => {
    const uid = userId(req);
    if (!uid) return json(res, 401, { error: 'no auth' });
    return json(res, 200, game.login(uid, body.name || body.firstName));
  },
  'GET /api/state': async (req, res) => {
    const uid = userId(req);
    if (!uid) return json(res, 401, { error: 'no auth' });
    return json(res, 200, game.login(uid));
  },
  'POST /api/bid': async (req, res, b) => {
    const uid = userId(req);
    if (!uid) return json(res, 401, { error: 'no auth' });
    const r = game.placeBid({ userId: uid, lotId: b.lotId, amount: b.amount, key: b.key });
    scheduleSave();
    return json(res, 200, r);
  },
  'POST /api/strip': async (req, res, b) => {
    const uid = userId(req);
    if (!uid) return json(res, 401, { error: 'no auth' });
    const r = game.stripCar({ userId: uid, deliveryId: b.deliveryId, hits: b.hits, key: b.key });
    scheduleSave();
    return json(res, 200, r);
  },
  'POST /api/inspect': async (req, res, b) => {
    const uid = userId(req);
    if (!uid) return json(res, 401, { error: 'no auth' });
    const r = game.inspect({ userId: uid, deliveryId: b.deliveryId, key: b.key });
    scheduleSave();
    return json(res, 200, r);
  },
  'POST /api/install': async (req, res, b) => {
    const uid = userId(req);
    if (!uid) return json(res, 401, { error: 'no auth' });
    const r = game.installPart({ userId: uid, carId: b.carId, slotKey: b.slotKey, partId: b.partId, key: b.key });
    scheduleSave();
    return json(res, 200, r);
  },
  'POST /api/service': async (req, res, b) => {
    const uid = userId(req);
    if (!uid) return json(res, 401, { error: 'no auth' });
    const r = game.payService({ userId: uid, carId: b.carId, key: b.key });
    scheduleSave();
    return json(res, 200, r);
  },
  'POST /api/exchange': async (req, res, b) => {
    const uid = userId(req);
    if (!uid) return json(res, 401, { error: 'no auth' });
    const r = game.createExchange({
      fromId: uid, toId: b.toId, give: b.give, want: b.want, key: b.key,
    });
    scheduleSave();
    return json(res, 200, r);
  },
  'POST /api/respond': async (req, res, b) => {
    const uid = userId(req);
    if (!uid) return json(res, 401, { error: 'no auth' });
    const r = game.respondExchange({ userId: uid, offerId: b.offerId, action: b.action, key: b.key });
    scheduleSave();
    return json(res, 200, r);
  },
  'GET /api/lots': async (req, res) => {
    const uid = userId(req) || undefined;
    return json(res, 200, { lots: game.lots({ viewerId: uid }), rotation: game.rotation() });
  },
  'GET /api/health': async (req, res) => json(res, 200, {
    ok: true,
    models: D.MODELS.length,
    uptime: Math.round(process.uptime()),
    pid: process.pid,
  }),
};

function serveStatic(req, res) {
  let url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/') url = '/index.html';
  const file = path.join(ROOT, url);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end('forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(file).toLowerCase();
    const isImg = ['.png', '.jpg', '.webp', '.svg'].includes(ext);
    res.writeHead(200, {
      'content-type': MIME[ext] || 'application/octet-stream',
      'cache-control': isImg ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(data);
  });
}

const srv = http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];

  if (url.startsWith('/api/')) {
    const key = req.method + ' ' + url;
    const handler = routes[key];
    if (!handler) return json(res, 404, { error: 'no route' });
    try {
      const body = req.method === 'POST' ? await readBody(req) : {};
      return await handler(req, res, body);
    } catch (e) {
      return json(res, 400, { error: e.message, code: e.code || 'error' });
    }
  }

  serveStatic(req, res);
});

srv.listen(PORT, () => {
  console.log(`РАЗБОРКА: http://localhost:${PORT} · models: ${D.MODELS.length} · dev: ${DEV}`);
});
