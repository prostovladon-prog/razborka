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
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'db.json');
const PORT = Number(process.env.PORT || 8080);
const BOT_TOKEN = (process.env.BOT_TOKEN || '').trim();
const DEV = process.env.DEV === '1';
let botUsername = process.env.BOT_USERNAME || '';
if (!botUsername && BOT_TOKEN) {
  fetch('https://api.telegram.org/bot' + BOT_TOKEN + '/getMe', {
    signal: AbortSignal.timeout(3000),
  }).then(response => response.json()).then(data => {
    if (data.ok && /^[A-Za-z0-9_]+$/.test(data.result?.username)) botUsername = data.result.username;
  }).catch(() => {});
}

const game = createServer({
  now: Date.now(), testFixtures: false, deferReferralRewards: true,
  get botUsername() { return botUsername; },
});
if (fs.existsSync(DB_FILE)) {
  try { if (!game.importState(JSON.parse(fs.readFileSync(DB_FILE, 'utf8')))) throw new Error('Invalid state'); }
  catch (e) { throw new Error('Не удалось прочитать базу игры. Восстановите резервную копию.'); }
} else {
  game.seed();
}

let marketRevision = Date.now();
let saveTimer = null;
function scheduleSave() {
  marketRevision++;
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try { saveNow(); }
    catch (e) { console.error('save failed', e.message); }
  }, 800);
}

function saveNow() {
  const temporary = DB_FILE + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(game.exportState()), { mode: 0o600 });
  fs.renameSync(temporary, DB_FILE);
}
const shop = require('./shop.js').makeShop(game, saveNow);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mp3': 'audio/mpeg', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8',
  '.woff2': 'font/woff2',
};

// Telegram Mini Apps, production Ed25519 key (core.telegram.org/bots/webapps).
const telegramKey = crypto.createPublicKey({
  type: 'spki', format: 'der',
  key: Buffer.from('302a300506032b6570032100' +
    'e7bf03a2fa4602af4580703d88dda5bb59f32ed8b02a56c187fe7d34caed242d', 'hex'),
});
function verifyInitData(raw, failure = {}) {
  const reject = code => { failure.code = code; return null; };
  if (!raw || typeof raw !== 'string') return reject('missing');
  if (!BOT_TOKEN) return reject('config');
  const params = new URLSearchParams(raw);
  if (new Set(params.keys()).size !== [...params].length) return reject('invalid');
  const hash = params.get('hash') || '';
  params.delete('hash');
  params.sort();
  const fields = () => [...params].map(([k,v]) => k + '=' + v).join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const check = crypto.createHmac('sha256', secret).update(fields()).digest();
  if (!/^[a-f0-9]{64}$/i.test(hash) || !crypto.timingSafeEqual(check, Buffer.from(hash, 'hex'))) {
    const signature = params.get('signature') || '';
    const botId = BOT_TOKEN.match(/^([0-9]+):/)?.[1];
    params.delete('signature');
    if (!botId || !/^[A-Za-z0-9_-]{86}(==)?$/.test(signature) ||
        !crypto.verify(null, Buffer.from(botId + ':WebAppData\n' + fields()), telegramKey,
          Buffer.from(signature, 'base64url'))) return reject('signature');
  }
  const date = Number(params.get('auth_date'));
  const age = Date.now() / 1000 - date;
  if (!Number.isSafeInteger(date) || age < -60 || age > 86400) return reject('expired');
  try {
    const user = JSON.parse(params.get('user') || '{}');
    return Number.isSafeInteger(user.id) && user.id > 0
      ? { id: 'tg' + user.id, start: params.get('start_param') } : null;
  } catch { return null; }
}

function identity(req, fallback, failure) {
  const devId = req.headers['x-dev-user'];
  if (DEV && typeof devId === 'string' && /^[a-z0-9_-]{1,48}$/i.test(devId)) return { id: 'test-' + devId };
  const auth = String(req.headers.authorization || '');
  return verifyInitData(auth.startsWith('tma ') ? auth.slice(4) : fallback, failure);
}
const userId = req => identity(req)?.id;

const actions = new Set([
  'watch', 'claimStarter', 'stripCar', 'installPart', 'listCar', 'placeBid',
  'inspect', 'payService', 'callDelivery', 'sellScrap', 'buyPart', 'buyback',
  'listPart', 'completeOrder', 'respondExchange',
]);

function playerView(id) {
  return {
    marketRevision,
    shop: shop.view(id),
    player: game.snapshot(id),
    lots: game.lots({ viewerId: id }),
    parts: game.partListings(),
    leaders: shop.badges(game.leaderboard().filter(player => player.id.startsWith('tg') || player.id.startsWith('test-')).slice(0, 100)),
  };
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

const claimSubscription = require('./subscription.js').subscriptionChecker(BOT_TOKEN);
const routes = {
  'POST /api/game': async (req, res, body) => {
    const failure = {};
    const account = identity(req, body?.initData, failure);
    if (!account) return json(res, 401, { code: failure.code || 'invalid', error: 'Открой игру через Telegram' });
    const { id, start } = account;
    const { action, value } = body;
    if (action === 'session') {
      const newcomer = !game.user(id);
      game.login(id, 'Игрок');
      game.refreshDeliveries(id, 3);
      game.refreshSystemLots(4);
      const code = start || (DEV ? value : null);
      let inviteError;
      if (newcomer && /^R[A-Z0-9]{1,16}$/.test(code || '')) {
        try { game.applyRef({ userId: id, code, key: 'ref:' + id }); }
        catch (error) { inviteError = error.message; }
      }
      scheduleSave();
      return json(res, 200, { view: playerView(id), inviteError });
    }
    if (!game.user(id)) return json(res, 409, { error: 'Начни новую игровую сессию' });
    if (action === 'invoice') return json(res, 200, {url:await shop.invoice(id,value)});
    if (action === 'findShowroom') {
      const name = String(value || '').trim().toLowerCase();
      const player = Object.values(game.db.users).find(u=>/^tg[0-9]+$/.test(u.id) && u.nicknameSet && u.name.toLowerCase()===name);
      if (!player) return json(res,400,{error:'Проверь точное написание ника'});
      return json(res,200,{display:shop.display(player.id)});
    }
    if (action === 'visit') {
      if (typeof value !== 'string' || !/^(tg[0-9]+|test-[a-z0-9_-]+)$/.test(value) || !game.user(value)) {
        return json(res,404,{error:'Гараж не найден'});
      }
      return json(res,200,{display:shop.display(value)});
    }
    if (action === 'equip') {
      shop.equip(id,value);
      return json(res,200,{view:playerView(id)});
    }
    if (action === 'market') {
      if (value?.revision === marketRevision) return json(res, 200, { unchanged: true });
      const lot = typeof value?.id === 'string' && Object.hasOwn(game.db.lots, value.id) ? game.db.lots[value.id] : null;
      return json(res, 200, { marketRevision, now: game.now(), lot: lot ? game.lotView(lot, id) : null,
        lots: lot ? undefined : game.lots({viewerId:id}), parts: lot ? undefined : game.partListings() });
    }
    if (action === 'state') return json(res, 200, { view: playerView(id) });
    let result;
    if (action === 'claimSubscription') result = await claimSubscription(game, id);
    else if (action === 'setNickname') result = game.setNickname(id, value);
    else if (action === 'finishTutorial') game.finishTutorial(id);
    else if (action === 'markNotificationsRead') game.markNotificationsRead(id);
    else if (actions.has(action) && value && typeof value === 'object' &&
             typeof value.key === 'string' && value.key.length <= 160) {
      result = game[action]({ ...value, userId: id, key: id + ':' + action + ':' + value.key });
    } else return json(res, 400, { error: 'Неизвестное действие' });
    game.refreshDeliveries(id, 3);
    game.refreshSystemLots(4);
    scheduleSave();
    return json(res, 200, { view: playerView(id), result });
  },
  'POST /api/session': async (req, res, body) => {
    const uid = userId(req);
    if (!uid) return json(res, 401, { error: 'no auth' });
    game.login(uid, 'Игрок');
    game.refreshDeliveries(uid, 3);
    scheduleSave();
    return json(res, 200, game.snapshot(uid));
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
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); }
  catch { res.writeHead(400); return res.end('bad request'); }
  if (url === '/') url = '/index.html';
  const publicFile = /^\/(?:index\.html|styles\.css|(?:app|art|cars100|cars400|data|manifest|premium30|server)\.js)$/.test(url);
  const publicArt = /^\/assets\/(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.(?:png|webp|svg|jpg|woff2|mp3)$/i.test(url);
  if (!publicFile && !publicArt) { res.writeHead(404); return res.end('not found'); }
  const file = path.resolve(ROOT, '.' + url);
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end('forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(file).toLowerCase();
    if (ext === '.mp3') {
      const headers = { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes' };
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
      if (range) {
        const start = Number(range[1]);
        const end = Math.min(data.length - 1, Number(range[2] || data.length - 1));
        if (start > end) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + data.length });
          return res.end();
        }
        res.writeHead(206, { ...headers, 'Content-Range': 'bytes ' + start + '-' + end + '/' + data.length, 'Content-Length': end-start+1 });
        return res.end(data.subarray(start, end+1));
      }
      res.writeHead(200, { ...headers, 'Content-Length': data.length });
      return res.end(data);
    }
    const isImg = ['.png', '.jpg', '.webp', '.svg'].includes(ext);
    res.writeHead(200, {
      'content-type': MIME[ext] || 'application/octet-stream',
      'cache-control': isImg ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(data);
  });
}

function updateMarket() {
  game.advance(Math.max(0, Date.now() - game.now()));
  const closed = game.closeDueLots();
  const event = game.refreshEvent();
  if (closed.length || event) {
    game.refreshSystemLots(4);
    scheduleSave();
  }
}
setInterval(updateMarket, 5000).unref();

const srv = http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];

  if (url.startsWith('/api/')) {
    const key = req.method + ' ' + url;
    const handler = routes[key];
    if (!handler) return json(res, 404, { error: 'no route' });
    try {
      const body = req.method === 'POST' ? await readBody(req) : {};
      updateMarket();
      return await handler(req, res, body);
    } catch (e) {
      return json(res, 400, { error: e.message, code: e.code || 'error' });
    }
  }

  serveStatic(req, res);
});

srv.listen(PORT, () => {
  if (BOT_TOKEN && !DEV && process.env.TELEGRAM_WELCOME !== '0') {
    void require('./telegram.js').startBot(BOT_TOKEN,shop);
  }
  console.log(`РАЗБОРКА: http://localhost:${PORT} · models: ${D.MODELS.length} · dev: ${DEV}`);
});
