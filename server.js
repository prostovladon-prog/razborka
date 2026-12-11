/* РАЗБОРКА — игровой сервер (эталонная модель для прототипа).
   Все мутации идут через транзакции с проверкой владения, резервов и идемпотентности.
   В продакшене этот модуль заменяется HTTP/RPC-слоем, правила остаются те же. */
(function (root) {
  'use strict';

  const D = root.RazborkaData || (typeof require === 'function' ? require('./data.js') : null);

  const CONFIG = {
    commission: 0.05,          // комиссия с продажи машины игроком
    antiSnipeWindow: 60 * 1000,
    antiSnipeExtend: 60 * 1000,
    maxExtension: 5 * 60 * 1000,
    bidStepDefault: 5000,
    startBalance: 90000,
    starterBonusSlot: true,
    offerTtl: 24 * 60 * 60 * 1000,
    listingTtl: 60 * 60 * 1000,
    systemLotsPerModel: 2,
    buybackRate: 0.4,
    refBonusPerFriend: 0.02,
    refBonusMax: 0.2,
    inspectCost: 3000,
    serviceDays: 7,
    hotCount: 25,
    hotShare: 0.7,
  };

  let seq = 1;
  const uid = (p) => p + (seq++);

  function createServer(opts) {
    opts = opts || {};
    let clock = opts.now || Date.now();
    const processed = new Map();

    const db = {
      users: {},
      cars: {},
      parts: {},
      lots: {},
      partListings: {},
      offers: {},
      orders: {},
      referrals: {},
      ledger: [],
      notifications: [],
      events: [],
      config: Object.assign({}, CONFIG, opts.config || {}),
    };

    const api = {};

    /* ── утилиты ─────────────────────────────────────── */
    const now = () => clock;
    const cfg = () => db.config;
    const user = (id) => db.users[id];
    const car = (id) => db.cars[id];
    const part = (id) => db.parts[id];
    const lot = (id) => db.lots[id];
    const offer = (id) => db.offers[id];

    function uniqueCode() {
      let code;
      do { code = 'R' + Math.random().toString(36).slice(2, 11).toUpperCase(); }
      while (findUserByRef(code));
      return code;
    }

    function ensureUser(id, name) {
      if (!db.users[id]) {
        db.users[id] = {
          id, name: name || id, isSystem: false,
          balance: cfg().startBalance, reserved: 0, locks: {},
          scrap: 0, freeStrips: 0,
          refCode: null, referredBy: null, friends: [], refMilestones: {},
          watch: [], stats: { won: 0, built: 0, trades: 0, spent: 0, earned: 0 },
          createdAt: now(),
        };
        db.users[id].refCode = uniqueCode();
      }
      return db.users[id];
    }

    function ledger(userId, type, amount, ref, note) {
      const e = { id: uid('lg'), at: now(), userId, type, amount, ref: ref || null, note: note || '' };
      db.ledger.push(e);
      return e;
    }

    function notify(userId, type, title, text, ref) {
      const n = { id: uid('nt'), at: now(), userId, type, title, text, ref: ref || null, read: false };
      db.notifications.push(n);
      return n;
    }

    function available(u) { return u.balance - u.reserved; }

    function idem(key, fn) {
      if (!key) return fn();
      if (processed.has(key)) return processed.get(key);
      const res = fn();
      processed.set(key, res);
      return res;
    }

    function fail(code, message) {
      const e = new Error(message);
      e.code = code;
      throw e;
    }

    /* ── создание сущностей ──────────────────────────── */
    function makeCar(modelId, ownerId, condition, parts, source) {
      const model = D.modelById(modelId);
      if (!model) fail('model', 'Неизвестная модель');

      let edition = null;
      if (model.limited) {
        db.editions = db.editions || {};
        const next = (db.editions[modelId] || 0) + 1;
        if (next > model.limited) fail('limited', 'Серия распродана');
        db.editions[modelId] = next;
        edition = next;
      }

      const c = {
        id: uid('car'), modelId, ownerId,
        status: 'garage', condition: Math.max(0, Math.min(100, condition | 0)),
        parts: parts || {}, source: source || 'auction', createdAt: now(),
        edition, limit: model.limited || null,
        servicePaidUntil: model.tier === 'premium' ? now() + cfg().serviceDays * 86400000 : null,
      };
      db.cars[c.id] = c;
      return c;
    }

    function makePart(defId, ownerId, status) {
      const def = D.partById(defId);
      if (!def) fail('part', 'Неизвестная деталь');
      const p = { id: uid('p'), defId, ownerId, status: status || 'inventory', listedPrice: null, lock: null };
      db.parts[p.id] = p;
      return p;
    }

    function carPartDefIds(c) {
      const out = {};
      Object.keys(c.parts || {}).forEach(k => {
        const p = part(c.parts[k]);
        if (p) out[k] = p.defId;
      });
      return out;
    }

    function carView(c) {
      const model = D.modelById(c.modelId);
      const slots = D.requiredSlots(model).map(s => {
        const pid = c.parts[s.key];
        const p = pid ? part(pid) : null;
        const def = p ? D.partById(p.defId) : null;
        return { key: s.key, name: s.name, partId: pid || null,
                 partName: def ? def.name : null, quality: def ? def.quality : null,
                 value: def ? def.value : null };
      });
      const filled = slots.filter(s => s.partId).length;
      const premium = model.tier === 'premium';
      const serviceDue = premium && c.servicePaidUntil != null && now() > c.servicePaidUntil;
      return {
        id: c.id, modelId: c.modelId, ownerId: c.ownerId, status: c.status,
        condition: c.condition, slots, filled, total: slots.length,
        progress: Math.round(filled / slots.length * 100),
        value: D.carValue(c.modelId, c.condition, carPartDefIds(c)),
        edition: c.edition || null, limit: c.limit || null,
        serviceDue, serviceCost: premium ? model.serviceWeek : 0,
        servicePaidUntil: c.servicePaidUntil || null,
        passport: {
          generation: model.generation || 'base',
          years: model.years || [model.year, model.year],
          markets: model.markets || ['global'],
          body: model.body || 'other',
          originalOnly: !!model.originalOnly,
        },
        model: { id: model.id, brand: model.brand, name: model.name, year: model.year,
                 tier: model.tier, platform: model.platform },
      };
    }

    /* ── сид ─────────────────────────────────────────── */
    api.seed = function () {
      db.users = {}; db.cars = {}; db.parts = {}; db.lots = {}; db.partListings = {};
      db.offers = {}; db.orders = {}; db.ledger = []; db.notifications = []; db.events = [];
      db.deliveries = {};
      db.referrals = {};
      db.editions = {};
      processed.clear(); seq = 1; clock = opts.now || Date.now();

      ensureUser('u1', 'Игрок');
      if (opts.testFixtures !== false) {
        ensureUser('u2', 'Тестовый игрок');
        db.users.u2.isDemo = true;
      }

      // системные лоты на старте
      [
        { modelId: 'e36',    condition: 62, parts: { engine: 'engine_de_1' }, price: 45000, step: 5000, mins: 6 },
        { modelId: 'e36',    condition: 38, parts: {},                        price: 28000, step: 2500, mins: 9 },
        { modelId: '2107',   condition: 71, parts: { wheels: 'wheels_all_1' },price: 12000, step: 1000, mins: 4 },
        { modelId: 'civic',  condition: 55, parts: { suspension: 'suspension_jp_1' }, price: 22000, step: 2000, mins: 7 },
        { modelId: 'supra',  condition: 44, parts: { engine: 'engine_jp_2' }, price: 96000, step: 10000, mins: 12 },
      ].forEach(l => api.devCreateLot(l));

      // первые премиальные лоты — открытые торги, чтобы рынок завертелся
      [
        { modelId:'bmw7g70', condition:88, parts:{}, price:4200000, step:250000, mins:45 },
        { modelId:'rolls_cullinan', condition:92, parts:{}, price:9000000, step:500000, mins:60 },
        { modelId:'taycan', condition:84, parts:{ engine:'engine_premium_1' }, price:2600000, step:150000, mins:35 },
      ].forEach(l => api.devCreateLot(l));

      // системные детали на продажу
      ['kuzov_ru_1', 'engine_ru_1', 'gearbox_ru_1', 'suspension_ru_1', 'wheels_all_1',
       'engine_de_2', 'gearbox_jp_1', 'interior_all_1']
        .forEach((defId) => {
          const p = makePart(defId, 'system');
          const def = D.partById(defId);
          const listing = {
            id: uid('pl'), partId: p.id, sellerId: 'system', price: Math.round(def.value * 0.75),
            status: 'open', createdAt: now(),
          };
          db.partListings[listing.id] = listing;
        });

      // заказы гаража (низкий онлайн)
      db.orders['o1'] = { id: 'o1', userId: null, slot: 'suspension', qty: 1,
                          reward: 18000, title: 'Заказ гаража: подвеска', status: 'open' };

      api.refreshDeliveries('u1', 3);
      if (user('u2')) api.refreshDeliveries('u2', 3);

      // привоз недели: три лота из ротации
      const rot = computeRotation();
      rot.hot.slice(0, 3).forEach((id, i) => {
        const m = D.modelById(id);
        api.devCreateLot({
          modelId: id, condition: 45 + i * 10, parts: {},
          price: Math.max(8000, Math.round(m.value * 0.08 / 1000) * 1000),
          step: 5000, mins: 30 + i * 10,
        });
      });

      return api.metrics();
    };

    /* ── ставки ──────────────────────────────────────── */
    function currentBid(l) {
      const last = l.bids[l.bids.length - 1];
      return last ? last.amount : null;
    }

    function minBid(l) {
      const cur = currentBid(l);
      return cur === null ? l.startPrice : cur + l.step;
    }

    function lotView(l, viewerId) {
      const bids = l.bids;
      const last = bids[bids.length - 1] || null;
      const sellerName = l.sellerId === 'system' ? 'Разборка' : (user(l.sellerId) ? user(l.sellerId).name : 'Игрок');
      const spec = l.carId ? (car(l.carId) ? carView(car(l.carId)) : null) : {
        modelId: l.spec.modelId,
        model: D.modelById(l.spec.modelId),
        condition: l.spec.condition,
        slots: Object.keys(l.spec.parts || {}).map(k => ({ key: k, partName: D.partById(l.spec.parts[k]).name })),
      };
      const mine = viewerId && last && last.userId === viewerId;
      return {
        id: l.id, event: l.event || null, kind: 'car', sellerId: l.sellerId, sellerName,
        isSystem: l.sellerId === 'system',
        model: D.modelById(l.spec ? l.spec.modelId : (car(l.carId) ? car(l.carId).modelId : '')),
        spec, condition: spec ? spec.condition : null,
        startPrice: l.startPrice, step: l.step,
        current: last ? last.amount : null,
        minBid: minBid(l), bidsCount: bids.length,
        leaderId: last ? last.userId : null,
        leaderName: last ? (user(last.userId) || {}).name : null,
        endsAt: l.endsAt, createdAt: l.createdAt,
        status: l.status, winnerId: l.winnerId || null,
        finalPrice: l.finalPrice != null ? l.finalPrice : null,
        extensions: l.extensions || 0,
        mine, reservedForMe: viewerId && user(viewerId) ? (user(viewerId).locks[l.id] || 0) : 0,
        myBids: viewerId ? bids.filter(b => b.userId === viewerId).map(b => b.amount) : [],
      };
    }

    api.placeBid = function (p) {
      const { userId, lotId, amount, key } = p;
      return idem(key, () => {
        const u = user(userId);
        const l = lot(lotId);
        if (!u) fail('user', 'Нет игрока');
        if (!l) fail('lot', 'Лот не найден');
        if (l.status !== 'open') fail('closed', 'Торги уже завершены');
        if (now() >= l.endsAt) fail('expired', 'Время торгов истекло');
        if (l.sellerId === userId) fail('self', 'Нельзя ставить на свой лот');

        const target = Math.round(Number(amount));
        if (!isFinite(target) || target <= 0) fail('amount', 'Некорректная ставка');
        const minimum = minBid(l);
        if (target < minimum) fail('low', `Минимальная ставка — ${minimum.toLocaleString('ru-RU')} ₽`);
        if (available(u) < target) fail('money', 'Недостаточно свободных средств');

        const prev = l.bids[l.bids.length - 1];
        if (prev && prev.userId === userId) fail('leader', 'Вы уже лидируете');

        // снять резерв с предыдущего лидера
        if (prev) {
          const pl = user(prev.userId);
          if (pl) {
            pl.reserved = Math.max(0, pl.reserved - prev.amount);
            delete pl.locks[l.id];
            notify(prev.userId, 'outbid', 'Ставку перебили',
              `Лот ${D.modelById(lotModelId(l)).brand} ${D.modelById(lotModelId(l)).name}: ваша ставка ${prev.amount.toLocaleString('ru-RU')} ₽ перебита.`, l.id);
          }
          prev.status = 'outbid';
        }

        // антиснайп
        const left = l.endsAt - now();
        if (left < cfg().antiSnipeWindow) {
          const used = l.extensions || 0;
          const add = Math.min(cfg().antiSnipeExtend, cfg().maxExtension - used);
          if (add > 0) { l.endsAt += add; l.extensions = used + add; }
        }

        const bid = { id: uid('b'), userId, amount: target, at: now(), status: 'leading' };
        l.bids.push(bid);
        u.reserved += target;
        u.locks[l.id] = target;

        notify(userId, 'leading', 'Вы лидируете',
          `Ставка ${target.toLocaleString('ru-RU')} ₽ принята. Средства зарезервированы.`, l.id);

        return { ok: true, lot: lotView(l, userId), reserved: u.reserved };
      });
    };

    function lotModelId(l) {
      return l.spec ? l.spec.modelId : (l.carId && car(l.carId) ? car(l.carId).modelId : '');
    }

    /* ── закрытие лотов ──────────────────────────────── */
    api.closeDueLots = function () {
      const closed = [];
      Object.values(db.lots).forEach(l => {
        if (l.status !== 'open' || now() < l.endsAt) return;
        l.status = 'closed';
        const last = l.bids[l.bids.length - 1] || null;

        if (!last) {
          if (l.carId && car(l.carId)) {
            const returned = car(l.carId);
            returned.status = l.previousStatus || 'garage';
            returned.lock = null;
          }
          l.status = 'expired';
          closed.push({ lotId: l.id, winnerId: null });
          return;
        }

        const winner = user(last.userId);
        const price = last.amount;
        if (!winner || winner.balance < price) {
          if (winner) {
            winner.reserved = Math.max(0, winner.reserved - price);
            delete winner.locks[l.id];
          }
          if (l.carId && car(l.carId)) {
            car(l.carId).status = l.previousStatus || 'garage';
            car(l.carId).lock = null;
          }
          l.status = 'failed';
          closed.push({ lotId: l.id, winnerId: null, error: 'no funds' });
          return;
        }

        winner.balance -= price;
        winner.reserved = Math.max(0, winner.reserved - price);
        delete winner.locks[l.id];
        winner.stats.spent += price;
        ledger(winner.id, 'bid_win', -price, l.id, 'Оплата лота');

        let acquired;
        if (l.carId && car(l.carId)) {
          acquired = car(l.carId);
          acquired.ownerId = winner.id;
          acquired.status = l.previousStatus || 'garage';
          acquired.lock = null;
          for (const id of Object.values(acquired.parts)) {
            if (part(id)) part(id).ownerId = winner.id;
          }
        } else {
          acquired = makeCar(l.spec.modelId, winner.id, l.spec.condition, {}, 'auction');
          Object.keys(l.spec.parts || {}).forEach(slotKey => {
            const np = makePart(l.spec.parts[slotKey], winner.id, 'installed');
            acquired.parts[slotKey] = np.id;
          });
        }
        winner.stats.won += 1;
        l.winnerId = winner.id;
        l.finalPrice = price;

        if (l.sellerId !== 'system') {
          const seller = user(l.sellerId);
          if (seller) {
            const fee = Math.round(price * cfg().commission);
            const brigade = Math.min(cfg().refBonusMax, (seller.friends || []).length * cfg().refBonusPerFriend);
            const payout = Math.round((price - fee) * (1 + brigade));
            seller.balance += payout;
            seller.stats.earned += payout;
            ledger(seller.id, 'sale', payout, l.id,
              `Продажа, комиссия ${fee} ₽${brigade ? `, бригада +${Math.round(brigade * 100)}%` : ''}`);
            notify(seller.id, 'sold', 'Машина продана',
              `Лот ушёл за ${price.toLocaleString('ru-RU')} ₽. Комиссия ${fee.toLocaleString('ru-RU')} ₽${brigade ? `, бригада +${Math.round(brigade * 100)}%` : ''}.`, l.id);
          }
        }

        notify(winner.id, 'won', 'Машина в гараже',
          `${D.modelById(acquired.modelId).brand} ${D.modelById(acquired.modelId).name} ждёт в гараже.`, acquired.id);
        l.bids.slice(0, -1).forEach(b => {
          if (b.userId !== winner.id) {
            notify(b.userId, 'lost', 'Лот завершён',
              `Экземпляр ${D.modelById(acquired.modelId).brand} ${D.modelById(acquired.modelId).name} ушёл другому игроку.`, l.id);
          }
        });

        closed.push({ lotId: l.id, winnerId: winner.id, price, carId: acquired.id });
      });
      return closed;
    };

    /* ── установка детали ────────────────────────────── */
    api.installPart = function (p) {
      const { userId, carId, slotKey, partId, key } = p;
      return idem(key, () => {
        const u = user(userId);
        const c = car(carId);
        const pt = part(partId);
        if (!u || !c || !pt) fail('notfound', 'Объект не найден');
        if (c.ownerId !== userId) fail('owner', 'Машина не ваша');
        if (c.status !== 'garage') fail('locked', 'Машина недоступна для работ');
        if (pt.ownerId !== userId) fail('owner', 'Деталь не ваша');
        if (pt.status !== 'inventory') fail('busy', 'Деталь уже занята');

        const model = D.modelById(c.modelId);
        if (c.servicePaidUntil != null && now() > c.servicePaidUntil) {
          fail('service', 'Просрочен сервис: сначала оплатите обслуживание');
        }
        if (!D.requiredSlots(model).some(s => s.key === slotKey)) fail('slot', 'Этой машине такой слот не нужен');
        if (c.parts[slotKey]) fail('occupied', 'Слот уже занят');
        const def = D.partById(pt.defId);
        if (model.originalOnly && def.platform !== 'premium') {
          fail('original', 'Этой машине нужны только оригинальные детали');
        }
        if (!D.fits(def, model)) fail('incompatible', 'Деталь несовместима с этой моделью');

        pt.status = 'installed';
        pt.lock = c.id;
        c.parts[slotKey] = pt.id;
        c.condition = Math.min(100, c.condition + (def.quality === 2 ? 6 : 3));

        const cv = carView(c);
        if (cv.filled === cv.total && c.status !== 'built') {
          c.status = 'built';
          u.stats.built += 1;
          qualifyReferral(u);
          notify(userId, 'built', 'Проект завершён', `${cv.model.brand} ${cv.model.name} собрана полностью.`, c.id);
        }
        ledger(userId, 'install', 0, c.id, `Установлено: ${def.name}`);
        return { ok: true, car: cv };
      });
    };

    /* ── сервис премиум-машин ────────────────────────── */
    api.payService = function (p) {
      const { userId, carId, key } = p;
      return idem(key, () => {
        const u = user(userId);
        const c = car(carId);
        if (!u || !c) fail('notfound', 'Машина не найдена');
        if (c.ownerId !== userId) fail('owner', 'Машина не ваша');
        const model = D.modelById(c.modelId);
        if (model.tier !== 'premium') fail('premium', 'Машина не премиальная');
        const cost = model.serviceWeek;
        if (available(u) < cost) fail('money', 'Не хватает на сервис: ' + cost.toLocaleString('ru-RU') + ' ₽');
        u.balance -= cost;
        ledger(userId, 'service', -cost, c.id, 'Сервис: ' + model.brand + ' ' + model.name);
        const base = Math.max(now(), c.servicePaidUntil || now());
        c.servicePaidUntil = base + cfg().serviceDays * 86400000;
        return { ok: true, paid: cost, until: c.servicePaidUntil, balance: u.balance };
      });
    };

    /* ── стартовый заказ (низкий онлайн) ─────────────── */
    api.claimStarter = function (p) {
      const { userId, modelId, slotKey, key } = p;
      return idem(key, () => {
        const u = user(userId);
        if (!u) fail('user', 'Нет игрока');
        if (u.starterTaken) fail('once', 'Стартовый заказ уже получен');
        const model = D.modelById(modelId);
        if (!model) fail('model', 'Нет модели');
        if (model.value > 500000) fail('expensive', 'Стартовый заказ только для бюджетных моделей');

        const c = makeCar(modelId, userId, 55, {}, 'starter');
        u.starterTaken = true;
        u.starterCarId = c.id;
        ledger(userId, 'starter', 0, c.id, 'Стартовый заказ: машина');

        let installed = null;
        if (slotKey) {
          const defs = D.PART_LIST.filter(d => d.slot === slotKey && d.quality === 1 && D.fits(d, model));
          const def = defs[0];
          if (def) {
            const pt = makePart(def.id, userId);
            pt.status = 'installed'; pt.lock = c.id;
            c.parts[slotKey] = pt.id;
            installed = def.name;
          }
        }
        notify(userId, 'starter', 'Стартовый заказ', `В гараже: ${model.brand} ${model.name}.`, c.id);
        return { ok: true, car: carView(c), installed };
      });
    };

    /* ── рынок деталей ───────────────────────────────── */
    api.buyPart = function (p) {
      const { userId, listingId, key } = p;
      return idem(key, () => {
        const u = user(userId);
        const l = db.partListings[listingId];
        if (!u || !l) fail('notfound', 'Лот не найден');
        if (l.status !== 'open') fail('sold', 'Уже продано');
        if (l.sellerId === userId) fail('self', 'Это ваша деталь');
        if (available(u) < l.price) fail('money', 'Недостаточно средств');
        const pt = part(l.partId);
        if (!pt) fail('part', 'Деталь не найдена');

        u.balance -= l.price;
        u.stats.spent += l.price;
        if (l.sellerId !== 'system') {
          const seller = user(l.sellerId);
          if (seller) {
            const bonus = Math.min(cfg().refBonusMax, (seller.friends || []).length * cfg().refBonusPerFriend);
            const payout = Math.round(l.price * (1 + bonus));
            seller.balance += payout;
            seller.stats.earned += payout;
            ledger(seller.id, 'part_sale', payout, l.id, 'Продажа детали');
            notify(seller.id, 'sold', 'Деталь продана', D.partById(pt.defId).name + ': +' + payout.toLocaleString('ru-RU') + ' ₽', l.id);
          }
        }
        pt.ownerId = userId; pt.status = 'inventory'; pt.lock = null;
        l.status = 'sold';
        ledger(userId, 'part_buy', -l.price, l.id, D.partById(pt.defId).name);
        notify(userId, 'part', 'Деталь куплена', D.partById(pt.defId).name + ' в инвентаре.', pt.id);
        return { ok: true, partId: pt.id, balance: u.balance };
      });
    };

    api.listCar = function (p) {
      const { userId, carId, price, step, minutes, key } = p;
      return idem(key, () => {
        const u = user(userId);
        const c = car(carId);
        if (!u || !c) fail('notfound', 'Машина не найдена');
        if (c.ownerId !== userId) fail('owner', 'Машина не ваша');
        if (c.status !== 'garage' && c.status !== 'built') fail('locked', 'Машина занята');
        const pr = Math.round(Number(price));
        if (!isFinite(pr) || pr <= 0) fail('price', 'Некорректная цена');

        const lotId = api.devCreateLot({
          carId, sellerId: userId, price: pr,
          step: Math.max(500, Math.round(Number(step) || 5000)),
          mins: Math.min(24 * 60, Math.max(1, Math.round(Number(minutes) || 30))),
        });
        const model = D.modelById(c.modelId);
        const fee = Math.round(pr * cfg().commission);
        notify(userId, 'listed', 'Машина выставлена на торги',
          `${model.brand} ${model.name}: старт ${pr.toLocaleString('ru-RU')} ₽. Комиссия ${fee.toLocaleString('ru-RU')} ₽.`, lotId);
        return { ok: true, lotId, commission: fee, payout: pr - fee };
      });
    };

    api.listPart = function (p) {
      const { userId, partId, price, key } = p;
      return idem(key, () => {
        const u = user(userId);
        const pt = part(partId);
        if (!u || !pt) fail('notfound', 'Деталь не найдена');
        if (pt.ownerId !== userId) fail('owner', 'Деталь не ваша');
        if (pt.status !== 'inventory') fail('busy', 'Деталь занята');
        const pr = Math.round(Number(price));
        if (!Number.isSafeInteger(pr) || pr <= 0) fail('price', 'Некорректная цена');
        const l = { id: uid('pl'), partId, sellerId: userId, price: pr, status: 'open', createdAt: now() };
        db.partListings[l.id] = l;
        pt.status = 'listed'; pt.listedPrice = pr; pt.lock = l.id;
        return { ok: true, listingId: l.id };
      });
    };

    api.buyback = function (p) {
      const { userId, partId, key } = p;
      return idem(key, () => {
        const u = user(userId);
        const pt = part(partId);
        if (!u || !pt) fail('notfound', 'Деталь не найдена');
        if (pt.ownerId !== userId || pt.status !== 'inventory') fail('busy', 'Деталь недоступна');
        const def = D.partById(pt.defId);
        const price = Math.round(def.value * cfg().buybackRate);
        pt.ownerId = 'system'; pt.status = 'sold';
        u.balance += price;
        u.stats.earned += price;
        ledger(userId, 'buyback', price, pt.id, 'Выкуп дубликата');
        return { ok: true, price, balance: u.balance };
      });
    };

    /* ── привоз и разбор ─────────────────────────────── */
    function makeDeliveryFor(modelId, ownerId) {
      const pool = D.MODELS.filter(m => m.tier !== 'premium');
      const model = modelId ? D.modelById(modelId) : pool[Math.floor(Math.random() * pool.length)];
      const slots = D.requiredSlots(model);
      const spec = {};
      let sum = 0;

      slots.forEach(s => {
        const r = Math.random();
        const state = r < 0.45 ? 'good' : r < 0.8 ? 'worn' : 'broken';
        const defs = D.PART_LIST.filter(d => d.slot === s.key && d.rarity !== 'unique' && D.fits(d, model));
        const def = defs.find(d => d.quality === (state === 'good' ? 2 : 1)) || defs[0];
        if (!def) return;
        spec[s.key] = { defId: def.id, state };
        if (state !== 'broken') sum += def.value;
      });

      const condition = 30 + Math.floor(Math.random() * 55);
      const price = Math.max(4000, Math.round(sum * 0.6 / 500) * 500);

      const d = {
        id: uid('dl'), modelId: model.id, condition, price,
        ownerId: ownerId || null,
        spec, createdAt: now(), status: 'waiting',
      };
      db.deliveries[d.id] = d;
      return d;
    }

    api.refreshDeliveries = function (userId, target) {
      const want = target || 3;
      const waiting = Object.values(db.deliveries)
        .filter(d => d.status === 'waiting' && d.ownerId === userId);
      const created = [];
      for (let i = waiting.length; i < want; i++) created.push(makeDeliveryFor(null, userId));
      return created;
    };

    function deliveryView(d) {
      const model = D.modelById(d.modelId);
      return {
        id: d.id, modelId: d.modelId,
        model: { id: model.id, brand: model.brand, name: model.name, year: model.year,
                 tier: model.tier, platform: model.platform },
        condition: d.condition, price: d.price,
        inspected: !!d.inspected,
        inspectCost: cfg().inspectCost,
        slots: Object.keys(d.spec).map(k => ({
          key: k, name: D.SLOT_INFO[k].name,
          state: d.inspected ? d.spec[k].state : 'unknown',
          partName: d.inspected ? D.partById(d.spec[k].defId).name : null,
        })),
        canAfford: true,
      };
    }

    api.inspect = function (p) {
      const { userId, deliveryId, key } = p;
      return idem(key, () => {
        const u = user(userId);
        const d = db.deliveries[deliveryId];
        if (!u || !d) fail('notfound', 'Биток не найден');
        if (d.ownerId !== userId) fail('owner', 'Это чужой привоз');
        if (d.status !== 'waiting') fail('state', 'Биток уже разобран');
        if (!d.inspected) {
          const cost = cfg().inspectCost;
          if (available(u) < cost) fail('money', 'Осмотр стоит ' + cost + ' ₽');
          u.balance -= cost;
          ledger(userId, 'inspect', -cost, d.id, 'Диагностика донора');
          d.inspected = true;
        }
        return { ok: true, delivery: deliveryView(d), balance: u.balance };
      });
    };

    api.deliveries = function (viewerId) {
      const u = viewerId ? user(viewerId) : null;
      return Object.values(db.deliveries)
        .filter(d => d.status === 'waiting' && d.ownerId === viewerId)
        .sort((a, b) => a.price - b.price)
        .map(d => {
          const v = deliveryView(d);
          v.canAfford = !u || available(u) >= d.price;
          return v;
        });
    };

    api.stripCar = function (p) {
      const { userId, deliveryId, hits, key } = p;
      return idem(key, () => {
        const u = user(userId);
        const d = db.deliveries[deliveryId];
        if (!u || !d) fail('notfound', 'Биток не найден');
        if (d.ownerId !== userId) fail('owner', 'Это чужой привоз');
        if (d.status !== 'waiting') fail('state', 'Биток уже разобран');
        if (available(u) < d.price) fail('money', 'Не хватает на выкуп битка');

        u.balance -= d.price;
        u.stats.spent += d.price;
        ledger(userId, 'donor', -d.price, d.id, 'Выкуп битка');

        const model = D.modelById(d.modelId);
        const keys = Object.keys(d.spec);
        const n = keys.length;
        const accurate = Math.round(hits || 0) >= Math.ceil(n * 0.6);

        const out = [];
        let scrap = 0;

        keys.forEach(k => {
          const s = d.spec[k];
          if (s.state === 'broken') { scrap += 1; return; }
          if (!d.inspected && Math.random() < 0.25) { scrap += 1; return; }
          if (Math.random() < 0.1) { scrap += 1; return; }

          const base = D.partById(s.defId);
          const q = accurate ? 2 : 1;
          const defs = D.PART_LIST.filter(x => x.slot === base.slot && x.platform === base.platform && x.rarity !== 'unique');
          const def = defs.find(x => x.quality === q) || base;
          const instance = makePart(def.id, userId);
          out.push({ id: instance.id, name: def.name, slot: def.slot, slotName: def.slotName,
                     quality: def.quality, value: def.value });
        });

        u.scrap += scrap;
        d.status = 'stripped';
        d.strippedBy = userId;
        d.strippedAt = now();

        notify(userId, 'strip', 'Биток разобран',
          `${model.brand} ${model.name}: ${out.length} деталей, лома ${scrap}.`, d.id);

        return { ok: true, parts: out, scrap, paid: d.price,
                 balance: u.balance, accurate, hits: Math.round(hits || 0), totalSlots: n };
      });
    };

    api.callDelivery = function (p) {
      const { userId, key } = p;
      return idem(key, () => {
        const u = user(userId);
        if (!u) fail('user', 'Нет игрока');
        const cost = 5000;
        if (available(u) < cost) fail('money', 'Вызов донора стоит 5 000 ₽');
        const waiting = Object.values(db.deliveries).filter(d => d.status === 'waiting' && d.ownerId === userId);
        if (waiting.length >= 6) fail('full', 'Привоз и так забит');
        u.balance -= cost;
        ledger(userId, 'call', -cost, null, 'Вызов донора');
        const d = makeDeliveryFor(null, userId);
        return { ok: true, delivery: deliveryView(d), balance: u.balance };
      });
    };

    api.sellScrap = function (p) {
      const { userId, key } = p;
      return idem(key, () => {
        const u = user(userId);
        if (!u) fail('user', 'Нет игрока');
        if (!u.scrap) fail('empty', 'Лома нет');
        const price = u.scrap * 1500;
        const amount = u.scrap;
        u.scrap = 0;
        u.balance += price;
        u.stats.earned += price;
        ledger(userId, 'scrap', price, null, `Сдан лом: ${amount}`);
        return { ok: true, amount, price, balance: u.balance };
      });
    };

    /* ── бригада (рефералка) ─────────────────────────── */
    // Immediate code redemption keeps its old rates. Verified first builds pay more.
    const REF = { welcome: opts.deferReferralRewards ? 30000 : 15000,
      reward: opts.deferReferralRewards ? 50000 : 5000, milestones: [3, 5, 10],
      payouts: {3: 50000, 5: 100000, 10: 350000}, bonusPerFriend: 0.02, bonusMax: 0.2 };
    const channelReward = 25000;
    api.creditSubscription = function (id) {
      const u = user(id);
      if (!u || u.channelClaimedAt != null) fail('claimed', 'Бонус за подписку уже получен');
      u.channelClaimedAt = now();
      u.balance += channelReward;
      u.stats.earned += channelReward;
      ledger(id, 'channel', channelReward, null, 'Подписка на канал');
      notify(id, 'channel', 'Подписка подтверждена', '+25 000 ₽ за подписку на канал', null);
      return {reward:channelReward};
    };

    function findUserByRef(code) {
      const normalized = String(code || '').trim().toUpperCase();
      return Object.values(db.users).find(u => u.refCode === normalized) || null;
    }

    function nextMilestone(count) {
      return REF.milestones.find(m => m > count) || null;
    }

    api.invite = function (userId) {
      const u = user(userId);
      if (!u) fail('user', 'Нет игрока');
      const friends = (u.friends || []).map(id => user(id)).filter(Boolean)
        .map(f => ({ id: f.id, name: f.name, since: f.joinedAt }));
      return {
        channel: { claimed: u.channelClaimedAt != null, reward: channelReward },
        awaitingBuild: !!db.referrals[userId] && db.referrals[userId].qualifiedAt == null,
        milestones: REF.milestones.map(count => ({count, amount:REF.payouts[count], done:!!u.refMilestones['m'+count]})),
        code: u.refCode,
        link: `https://t.me/${opts.botUsername || 'Razborkaapp'}?startapp=${u.refCode}`,
        botLink: `https://t.me/${opts.botUsername || 'Razborkaapp'}?start=${u.refCode}`,
        pending: Object.values(db.referrals).filter(r => r.inviterId === userId && r.qualifiedAt == null)
          .map(r => ({ id: r.inviteeId, name: user(r.inviteeId)?.name || 'Игрок' })),
        count: friends.length,
        bonus: Math.min(REF.bonusMax, friends.length * REF.bonusPerFriend),
        friends,
        next: nextMilestone(friends.length),
        rewards: { welcome: REF.welcome, reward: REF.reward },
      };
    };

    api.applyRef = function (p) {
      const { userId, code, key } = p;
      return idem(key, () => {
        const u = user(userId);
        if (!u) fail('user', 'Нет игрока');
        if (u.referredBy) fail('once', 'Приглашение уже применено');
        const inviter = findUserByRef(code);
        if (!inviter || (opts.testFixtures === false && inviter.isDemo)) fail('code', 'Код не найден');
        if (inviter.id === userId) fail('self', 'Свой код использовать нельзя');

        u.referredBy = inviter.id;
        u.joinedAt = now();
        db.referrals[userId] = { inviterId: inviter.id, inviteeId: userId, joinedAt: now(), qualifiedAt: null };
        if (opts.deferReferralRewards) return { ok: true, pending: true };
        return qualifyReferral(u);
      });
    };

    function qualifyReferral(u) {
        const record = db.referrals[u.id];
        if (!record || record.qualifiedAt != null) return null;
        const inviter = user(record.inviterId);
        if (!inviter) return null;
        const userId = u.id;
        record.qualifiedAt = now();
        u.balance += REF.welcome;
        u.stats.earned += REF.welcome;
        ledger(userId, 'ref_welcome', REF.welcome, inviter.id, 'Бонус за приглашение');

        inviter.balance += REF.reward;
        inviter.stats.earned += REF.reward;
        inviter.friends = inviter.friends || [];
        inviter.friends.push(userId);
        ledger(inviter.id, 'ref_reward', REF.reward, userId, 'Награда за друга');
        notify(inviter.id, 'friend', 'Новый в бригаде',
          `${u.name} присоединился по вашему коду. +${REF.reward.toLocaleString('ru-RU')} ₽.`, userId);
        notify(userId, 'ref', 'Добро пожаловать в бригаду',
          `+${REF.welcome.toLocaleString('ru-RU')} ₽ за первую сборку.`, inviter.id);

        // вехи бригады
        const count = inviter.friends.length;
        inviter.refMilestones = inviter.refMilestones || {};
        const amount = REF.payouts[count];
        const flag = 'm' + count;
        if (amount && !inviter.refMilestones[flag]) {
          inviter.refMilestones[flag] = true;
          if (count === 10) inviter.title = 'БРИГАДИР';
          inviter.balance += amount;
          inviter.stats.earned += amount;
          ledger(inviter.id, 'ref_milestone', amount, null, 'Бригада: ' + count);
          notify(inviter.id, 'friend', count === 10 ? 'Звание: БРИГАДИР' : 'Бригада растёт',
            `Активных друзей: ${count}. +${amount.toLocaleString('ru-RU')} ₽.`, null);
        }

        return { ok: true, inviter: inviter.name, welcome: REF.welcome, bonus: Math.min(REF.bonusMax, count * REF.bonusPerFriend) };
    }

    /* демо: имитация друга по вашей ссылке */
    api.devInvite = function (p) {
      const { userId, key } = p;
      return idem(key, () => {
        const inviter = user(userId);
        if (!inviter) fail('user', 'Нет игрока');
        const name = 'Друг ' + ((inviter.friends || []).length + 1);
        const id = uid('u');
        ensureUser(id, name);
        api.applyRef({ userId: id, code: inviter.refCode, key: 'devref:' + id });
        return { ok: true, friendId: id, count: (inviter.friends || []).length };
      });
    };


    function normalizeSide(side) {
      side = side || {};
      return {
        cars: (side.cars || []).slice(),
        parts: (side.parts || []).slice(),
        money: Math.max(0, Math.round(side.money || 0)),
      };
    }

    function sideValue(side) {
      let v = side.money;
      side.cars.forEach(id => { const c = car(id); if (c) v += D.carValue(c.modelId, c.condition, carPartDefIds(c)); });
      side.parts.forEach(id => { const p = part(id); if (p) v += D.partById(p.defId).value; });
      return v;
    }

    api.createExchange = function (p) {
      const { fromId, toId, give, want, key, parentId } = p;
      return idem(key, () => {
        const from = user(fromId), to = user(toId);
        if (!from || !to) fail('user', 'Игрок не найден');
        if (fromId === toId) fail('self', 'Обмен с собой невозможен');
        const g = normalizeSide(give), w = normalizeSide(want);
        if (!g.cars.length && !g.parts.length && !g.money && !w.cars.length && !w.parts.length && !w.money) {
          fail('empty', 'Добавьте хотя бы один предмет');
        }
        if (available(from) < g.money) fail('money', 'Не хватает средств на свою часть');

        // проверка владения
        g.cars.forEach(id => { const c = car(id); if (!c || c.ownerId !== fromId || c.status !== 'garage') fail('owner', 'Машина недоступна'); });
        g.parts.forEach(id => { const pt = part(id); if (!pt || pt.ownerId !== fromId || pt.status !== 'inventory') fail('owner', 'Деталь недоступна'); });
        w.cars.forEach(id => { const c = car(id); if (!c || c.ownerId !== toId || c.status !== 'garage') fail('owner', 'Машина второй стороны недоступна'); });
        w.parts.forEach(id => { const pt = part(id); if (!pt || pt.ownerId !== toId || pt.status !== 'inventory') fail('owner', 'Деталь второй стороны недоступна'); });

        const o = {
          id: uid('of'), fromId, toId, give: g, want: w,
          status: 'pending', version: 1,
          createdAt: now(), expiresAt: now() + cfg().offerTtl,
          history: [{ at: now(), actor: fromId, action: 'created', version: 1 }],
          parentId: parentId || null,
        };
        db.offers[o.id] = o;

        // мягкая блокировка предметов
        g.cars.forEach(id => { car(id).status = 'exchange'; car(id).lock = o.id; });
        g.parts.forEach(id => { part(id).status = 'exchange'; part(id).lock = o.id; });

        if (parentId && db.offers[parentId] && db.offers[parentId].status === 'pending') {
          db.offers[parentId].status = 'countered';
          releaseOffer(db.offers[parentId]);
        }

        notify(toId, 'offer', 'Новое предложение обмена',
          `${from.name} предлагает обмен. Состав: ${g.cars.length + g.parts.length} предметов, ${g.money.toLocaleString('ru-RU')} ₽.`, o.id);
        return { ok: true, offer: offerView(o, fromId) };
      });
    };

    function releaseOffer(o) {
      o.give.cars.forEach(id => { const c = car(id); if (c && c.lock === o.id) { c.status = 'garage'; c.lock = null; } });
      o.give.parts.forEach(id => { const pt = part(id); if (pt && pt.lock === o.id) { pt.status = 'inventory'; pt.lock = null; } });
    }

    api.respondExchange = function (p) {
      const { userId, offerId, action, key } = p;
      return idem(key, () => {
        const o = offer(offerId);
        const u = user(userId);
        if (!o || !u) fail('notfound', 'Предложение не найдено');
        if (o.toId !== userId) fail('rights', 'Это предложение не вам');
        if (o.status !== 'pending') fail('state', 'Предложение уже закрыто');
        if (now() > o.expiresAt) { o.status = 'expired'; releaseOffer(o); fail('expired', 'Срок предложения истёк'); }

        if (action === 'decline') {
          o.status = 'declined';
          o.history.push({ at: now(), actor: userId, action: 'declined', version: o.version });
          releaseOffer(o);
          notify(o.fromId, 'offer_declined', 'Обмен отклонён', 'Второй игрок отказался.', o.id);
          return { ok: true, status: 'declined' };
        }

        // accept — атомарная проверка и передача
        const from = user(o.fromId);
        if (!from) fail('user', 'Продавец не найден');
        if (available(from) < o.give.money) fail('money', 'У инициатора не хватает денег');
        if (available(u) < o.want.money) fail('money', 'У вас не хватает денег');

        o.give.cars.forEach(id => { const c = car(id); if (!c || c.ownerId !== o.fromId) fail('owner', 'Машина уже не у инициатора'); });
        o.want.cars.forEach(id => { const c = car(id); if (!c || c.ownerId !== o.toId) fail('owner', 'Машина уже не у вас'); });
        o.give.parts.forEach(id => { const pt = part(id); if (!pt || pt.ownerId !== o.fromId) fail('owner', 'Деталь уже не у инициатора'); });
        o.want.parts.forEach(id => { const pt = part(id); if (!pt || pt.ownerId !== o.toId) fail('owner', 'Деталь уже не у вас'); });

        // деньги
        if (o.give.money) {
          from.balance -= o.give.money;
          u.balance += o.give.money;
          ledger(from.id, 'trade_out', -o.give.money, o.id, 'Обмен');
          ledger(u.id, 'trade_in', o.give.money, o.id, 'Обмен');
        }
        if (o.want.money) {
          u.balance -= o.want.money;
          from.balance += o.want.money;
          ledger(u.id, 'trade_out', -o.want.money, o.id, 'Обмен');
          ledger(from.id, 'trade_in', o.want.money, o.id, 'Обмен');
        }

        // машины и детали
        o.give.cars.forEach(id => { const c = car(id); c.ownerId = u.id; c.status = 'garage'; c.lock = null; });
        o.want.cars.forEach(id => { const c = car(id); c.ownerId = from.id; c.status = 'garage'; c.lock = null; });
        o.give.parts.forEach(id => { const pt = part(id); pt.ownerId = u.id; pt.status = 'inventory'; pt.lock = null; });
        o.want.parts.forEach(id => { const pt = part(id); pt.ownerId = from.id; pt.status = 'inventory'; pt.lock = null; });

        from.stats.trades += 1; u.stats.trades += 1;
        o.status = 'accepted';
        o.history.push({ at: now(), actor: userId, action: 'accepted', version: o.version });

        notify(o.fromId, 'trade_done', 'Обмен завершён', `Сделка с ${u.name} выполнена.`, o.id);
        notify(u.id, 'trade_done', 'Обмен завершён', `Сделка с ${from.name} выполнена.`, o.id);
        return { ok: true, status: 'accepted' };
      });
    };

    function offerView(o, viewerId) {
      const side = s => ({
        money: s.money,
        cars: s.cars.map(id => car(id) ? carView(car(id)) : null).filter(Boolean),
        parts: s.parts.map(id => {
          const pt = part(id);
          if (!pt) return null;
          const def = D.partById(pt.defId);
          return { id: pt.id, defId: pt.defId, name: def.name, slot: def.slot, slotName: def.slotName, quality: def.quality, value: def.value };
        }).filter(Boolean),
        total: sideValue(s),
      });
      return {
        id: o.id, fromId: o.fromId, toId: o.toId,
        fromName: (user(o.fromId) || {}).name, toName: (user(o.toId) || {}).name,
        give: side(o.give), want: side(o.want),
        status: o.status, version: o.version,
        createdAt: o.createdAt, expiresAt: o.expiresAt,
        mine: viewerId ? (o.fromId === viewerId && o.toId !== viewerId) : false,
        incoming: viewerId ? o.toId === viewerId : false,
        history: o.history,
      };
    }

    /* ── заказы гаража ───────────────────────────────── */
    api.completeOrder = function (p) {
      const { userId, orderId, key } = p;
      return idem(key, () => {
        const o = db.orders[orderId];
        const u = user(userId);
        if (!o || !u) fail('notfound', 'Заказ не найден');
        if (o.userId && o.userId !== userId) fail('owner', 'Заказ занят');
        if (o.status !== 'open' && o.status !== 'claimed') fail('state', 'Заказ закрыт');

        const pt = Object.values(db.parts).find(x =>
          x.ownerId === userId && x.status === 'inventory' &&
          D.partById(x.defId).slot === o.slot);
        if (!pt) fail('part', 'Нет подходящей детали в инвентаре');

        pt.ownerId = 'system'; pt.status = 'sold';
        u.balance += o.reward;
        u.stats.earned += o.reward;
        o.status = 'done'; o.userId = userId;
        ledger(userId, 'order', o.reward, o.id, o.title);
        notify(userId, 'order', 'Заказ выполнен', `${o.title}: +${o.reward.toLocaleString('ru-RU')} ₽.`, o.id);
        return { ok: true, reward: o.reward, balance: u.balance };
      });
    };

    /* ── наблюдение ──────────────────────────────────── */
    api.watch = function (p) {
      const { userId, modelId } = p;
      const u = user(userId);
      if (!u) fail('user', 'Нет игрока');
      u.watch = u.watch || [];
      const i = u.watch.indexOf(modelId);
      if (i >= 0) u.watch.splice(i, 1);
      else u.watch.push(modelId);
      return { ok: true, watch: u.watch.slice() };
    };

    /* ── представления ───────────────────────────────── */
    api.snapshot = function (userId) {
      const u = user(userId);
      if (!u) fail('user', 'Нет игрока');
      const myCars = Object.values(db.cars).filter(c => c.ownerId === userId).map(carView);
      const myParts = Object.values(db.parts)
        .filter(p => p.ownerId === userId && p.status !== 'sold' && p.status !== 'installed')
        .map(p => {
          const def = D.partById(p.defId);
          return { id: p.id, defId: p.defId, name: def.name, slot: def.slot, slotName: def.slotName,
                   quality: def.quality, platform: def.platform, value: def.value, status: p.status };
        });
      const myLots = Object.values(db.lots).filter(l => l.sellerId === userId)
        .map(l => lotView(l, userId));
      const offers = Object.values(db.offers)
        .filter(o => o.fromId === userId || o.toId === userId)
        .map(o => offerView(o, userId));
      const notifications = db.notifications.filter(n => n.userId === userId);
      const listings = Object.values(db.partListings).filter(l => l.sellerId === userId);

      return {
        userId, name: u.name, nicknameSet: !!u.nicknameSet,
        nicknameChanges: u.nicknameChanges || 0, tutorialDone: !!u.tutorialDone,
        balance: u.balance, reserved: u.reserved, available: available(u),
        scrap: u.scrap || 0,
        title: u.title || null,
        watch: (u.watch || []).slice(),
        starterTaken: !!u.starterTaken,
        cars: myCars,
        parts: myParts,
        lots: myLots,
        offers,
        listings,
        notifications,
        orders: Object.values(db.orders),
        deliveries: api.deliveries(userId),
        invite: api.invite(userId),
        rotation: api.rotation(),
        stats: Object.assign({}, u.stats),
        config: { commission: cfg().commission, antiSnipeWindow: cfg().antiSnipeWindow,
                  antiSnipeExtend: cfg().antiSnipeExtend, maxExtension: cfg().maxExtension },
        now: now(),
      };
    };

    api.lots = function (filter) {
      filter = filter || {};
      return Object.values(db.lots)
        .filter(l => l.status === 'open' && now() < l.endsAt)
        .filter(l => !filter.modelId || lotModelId(l) === filter.modelId)
        .filter(l => !filter.max || l.startPrice <= filter.max)
        .filter(l => !filter.minCondition || (l.spec ? l.spec.condition : 0) >= filter.minCondition)
        .sort((a, b) => a.endsAt - b.endsAt)
        .map(l => lotView(l, filter.viewerId));
    };

    api.partListings = function (filter) {
      filter = filter || {};
      return Object.values(db.partListings)
        .filter(l => l.status === 'open')
        .map(l => {
          const pt = part(l.partId);
          const def = pt ? D.partById(pt.defId) : null;
          return {
            id: l.id, price: l.price, sellerId: l.sellerId,
            sellerName: l.sellerId === 'system' ? 'Разборка' : (user(l.sellerId) || {}).name,
            isSystem: l.sellerId === 'system',
            partId: l.partId, defId: def ? def.id : null,
            name: def ? def.name : '', slot: def ? def.slot : '', slotName: def ? def.slotName : '',
            quality: def ? def.quality : 1, platform: def ? def.platform : 'all',
            value: def ? def.value : 0,
          };
        })
        .filter(x => !filter.slot || x.slot === filter.slot)
        .filter(x => !filter.max || x.price <= filter.max);
    };

    api.markNotificationsRead = function (userId) {
      db.notifications.forEach(n => { if (n.userId === userId) n.read = true; });
      return { ok: true };
    };

    api.leaderboard = function () {
      return Object.values(db.users).filter(u => !u.isDemo).map(u => ({
        id: u.id, name: u.name,
        built: u.stats.built, won: u.stats.won, trades: u.stats.trades,
        cars: Object.values(db.cars).filter(c => c.ownerId === u.id && c.status === 'built').length,
      })).sort((a, b) => (b.built + b.won) - (a.built + a.won));
    };

    api.metrics = function () {
      const users = Object.values(db.users);
      const cars = Object.values(db.cars);
      const parts = Object.values(db.parts);
      return {
        users: users.length,
        balance: users.reduce((s, u) => s + u.balance, 0),
        reserved: users.reduce((s, u) => s + u.reserved, 0),
        cars: cars.length,
        carsInGarage: cars.filter(c => c.status === 'garage').length,
        carsBuilt: cars.filter(c => c.status === 'built').length,
        parts: parts.length,
        openLots: Object.values(db.lots).filter(l => l.status === 'open').length,
        closedLots: Object.values(db.lots).filter(l => l.status === 'closed').length,
        deliveries: Object.values(db.deliveries).filter(d => d.status === 'waiting').length,
        premium: cars.filter(c => D.modelById(c.modelId).tier === 'premium').length,
        editions: Object.keys(db.editions || {}).reduce((s, k) => s + db.editions[k], 0),
        referrals: users.reduce((s, u) => s + (u.friends || []).length, 0),
        ledger: db.ledger.length,
        notifications: db.notifications.length,
      };
    };

    /* ── время и отладка ─────────────────────────────── */
    api.advance = function (ms) { clock += ms; return clock; };
    api.now = now;
    api.users = () => Object.keys(db.users);
    api.user = user;
    api.db = db;

    api.devCreateLot = function (o) {
      if (o.modelId && !D.modelById(o.modelId)) fail('model', 'Нет такой модели: ' + o.modelId);
      const l = {
        id: uid('lot'),
        carId: o.carId || null,
        spec: o.carId ? null : { modelId: o.modelId, condition: o.condition | 0, parts: o.parts || {} },
        sellerId: o.sellerId || 'system',
        startPrice: o.price, step: o.step || cfg().bidStepDefault,
        endsAt: now() + (o.mins != null ? o.mins * 60000 : o.durationMs || 300000),
        createdAt: now(), status: 'open', bids: [], extensions: 0,
      };
      db.lots[l.id] = l;
      if (l.carId && car(l.carId)) {
        const c = car(l.carId);
        l.previousStatus = c.status;
        c.status = 'auction';
        c.lock = l.id;
      }
      return l.id;
    };

    api.devCreateCar = (modelId, ownerId, condition, parts) => carView(makeCar(modelId, ownerId, condition, parts, 'dev'));
    api.devGivePart = (userId, defId, status) => makePart(defId, userId, status).id;
    api.devGiveMoney = (userId, amount) => { user(userId).balance += amount; ledger(userId, 'dev', amount, null, 'dev'); };

    /* ── ротация «привоз недели» ─────────────────────── */
    function weekIndex(t) {
      return Math.floor((t - Date.UTC(2024, 0, 1)) / (7 * 86400000));
    }

    function computeRotation() {
      const wk = weekIndex(now());
      if (db.rotation && db.rotation.week === wk) return db.rotation;

      const pool = D.MODELS.filter(m => m.tier !== 'premium').map(m => m.id);
      let seed = (wk * 2654435761) % 2147483647;
      const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
      }
      // в неделю берём 25 моделей: 5 дешёвых, 12 средних, 8 мечты
      const start = pool.filter(id => D.modelById(id).tier === 'start');
      const mid = pool.filter(id => D.modelById(id).tier === 'mid');
      const dream = pool.filter(id => D.modelById(id).tier === 'dream');
      const hot = start.slice(0, 5).concat(mid.slice(0, 12), dream.slice(0, 8));
      db.rotation = { week: wk, hot, since: now() };
      return db.rotation;
    }

    api.rotation = function () {
      const r = computeRotation();
      return { week: r.week, since: r.since, hot: r.hot.slice() };
    };

    api.isHot = function (modelId) {
      return computeRotation().hot.includes(modelId);
    };

    /* ── системные лоты: пополнение рынка ────────────── */
    // One shared timed lot per quarter hour. Persist the key across restarts.
    api.refreshEvent = function () {
      const period = 15 * 60000;
      const round = Math.floor(now() / period);
      if (db.eventRound === round || (round + 1) * period - now() < 60000) return;
      const events = [
        ['Петрович', 'Гаражная находка', 'Забрал из старого бокса. Под восстановление — самое то.', 'ru'],
        ['Вика', 'Контейнер из Японии', 'Контейнер вскрыли. Кто заберёт японца?', 'jp'],
        ['Серёга', 'Срочная продажа', 'Освобождаю место до следующего привоза. Старт ниже обычного!', ''],
      ];
      const [host, title, line, platform] = events[Math.floor(Math.random() * events.length)];
      const pool = D.MODELS.filter(m => (!platform || m.platform === platform) && m.value <= 1800000 && m.tier !== 'premium');
      if (!pool.length) return;
      const model = pool[Math.floor(Math.random() * pool.length)];
      const price = Math.max(5000, Math.round(model.value * (platform ? .07 : .04) / 1000) * 1000);
      const id = api.devCreateLot({modelId: model.id, condition: 40 + Math.floor(Math.random()*46),
        price, step: Math.max(1000, Math.round(price/20000)*1000), durationMs: (round+1)*period-now()});
      db.lots[id].event = { host, title, line };
      db.eventRound = round;
      return id;
    };

    api.refreshSystemLots = function (minOpen) {
      const openCount = Object.values(db.lots).filter(l => l.status === 'open').length;
      if (openCount >= (minOpen || 4)) return [];

      const rot = computeRotation().hot;
      const all = D.MODELS.filter(m => m.tier !== 'premium').map(m => m.id);
      const created = [];

      for (let i = 0; i < 3; i++) {
        const useHot = Math.random() < cfg().hotShare;
        const modelId = useHot
          ? rot[Math.floor(Math.random() * rot.length)]
          : all[Math.floor(Math.random() * all.length)];
        const model = D.modelById(modelId);
        const condition = 35 + Math.floor(Math.random() * 50);
        const parts = {};

        if (Math.random() < 0.55) {
          const slots = D.requiredSlots(model);
          const slot = slots[Math.floor(Math.random() * slots.length)];
          const def = D.PART_LIST.find(d => d.slot === slot.key && d.quality === 1 && D.fits(d, model));
          if (def) parts[slot.key] = def.id;
        }

        const price = Math.max(5000, Math.round(model.value * (0.05 + Math.random() * 0.1) / 1000) * 1000);
        const lotId = api.devCreateLot({
          modelId, condition, parts, price,
          step: Math.max(1000, Math.round(price * 0.05 / 500) * 500),
          mins: 20 + Math.floor(Math.random() * 40),
        });
        created.push(lotId);

        Object.values(db.users).forEach(u => {
          if ((u.watch || []).includes(modelId)) {
            notify(u.id, 'watch', 'Подходящий лот',
              `${model.brand} ${model.name}, состояние ${condition}%. Старт ${price.toLocaleString('ru-RU')} ₽.`, lotId);
          }
        });
      }
      return created;
    };

    api.reset = () => api.seed();

    api.exportState = () => ({
      db: JSON.parse(JSON.stringify(db)),
      seq, clock,
    });

    function normalizeDb() {
      ['cars', 'parts', 'lots', 'partListings', 'offers', 'orders', 'deliveries'].forEach(k => {
        if (!db[k] || typeof db[k] !== 'object') db[k] = {};
      });
      if (!Array.isArray(db.ledger)) db.ledger = [];
      if (!Array.isArray(db.notifications)) db.notifications = [];
      if (!db.editions) db.editions = {};
      if (!db.referrals) db.referrals = {};
      if (!db.users || typeof db.users !== 'object') db.users = {};
      Object.values(db.users).forEach(u => {
        if (u.scrap == null) u.scrap = 0;
        if (!Array.isArray(u.friends)) u.friends = [];
        if (!u.refMilestones) u.refMilestones = {};
        if (!u.refCode) u.refCode = uniqueCode();
        if (!u.stats) u.stats = { won: 0, built: 0, trades: 0, spent: 0, earned: 0 };
      });
      if (!db.config) db.config = Object.assign({}, CONFIG);
    }

    api.importState = (st) => {
      if (!st || !st.db) return false;
      Object.keys(db).forEach(k => delete db[k]);
      Object.assign(db, st.db);
      seq = st.seq || 1;
      clock = st.clock || Date.now();
      normalizeDb();
      return true;
    };
    api.getPart = part;
    api.getCar = car;
    api.getOffer = offer;
    api.login = function (id, name) {
      ensureUser(id, name || id);
      return api.snapshot(id);
    };
    api.setNickname = function (id, input) {
      const u = user(id);
      if (!u) fail('user', 'Нет игрока');
      const name = typeof input === 'string' ? input.normalize('NFC') : '';
      if (!/^[\p{L}\p{Nd}_-]{2,16}$/u.test(name)) {
        fail('nickname', 'Нужно от 2 до 16 символов: буквы, цифры, _ или -');
      }
      const lower = name.toLowerCase();
      if (/(хуй|ху[еяёи]|пизд|бля|[её]бат|fuck|shit)/iu.test(lower.replace(/[_-]/g, ''))) {
        fail('nickname', 'Выбери ник без грубых слов');
      }
      if (u.nicknameSet && u.name === name) return api.snapshot(id);
      if (u.nicknameChanges) fail('nickname', 'Ник уже менялся');
      if (Object.values(db.users).some(person => person.id !== id && !person.isDemo &&
          person.name.toLowerCase() === lower)) fail('nickname', 'Этот ник занят. Попробуй другой');
      if (u.nicknameSet) u.nicknameChanges = 1;
      u.name = name;
      u.nicknameSet = true;
      return api.snapshot(id);
    };
    api.finishTutorial = function (id) {
      user(id).tutorialDone = true;
    };
    api.carView = carView;
    api.offerView = offerView;
    api.lotView = lotView;

    return api;
  }

  root.RazborkaServer = { createServer, CONFIG };
  if (typeof module !== 'undefined' && module.exports) module.exports = { createServer, CONFIG };
})(typeof window !== 'undefined' ? window : globalThis);

