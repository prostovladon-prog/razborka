/* РАЗБОРКА — тесты домена: сценарии, инварианты, идемпотентность, нагрузка */
(function (root) {
  'use strict';

  const isNode = typeof module !== 'undefined' && !!module.exports;
  const D = isNode ? require('./data.js') : root.RazborkaData;
  const Srv = isNode ? require('./server.js') : root.RazborkaServer;

  const NOW = 1700000000000;

  function fresh() {
    const s = Srv.createServer({ now: NOW });
    s.seed();
    return s;
  }

  const carsOf = (s, uid, modelId) =>
    Object.values(s.db.cars).filter(c => c.ownerId === uid && c.modelId === modelId);

  function run() {
    const res = [];
    const t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());

    const add = (name, pass, info) =>
      res.push({ name, pass: !!pass, info: info === undefined ? '' : String(info) });

    /* ── A. два игрока борются за лот ───────────────── */
    {
      const s = fresh();
      const lotId = Object.keys(s.db.lots)[0];       // первый лот сида: BMW E36
      const l = s.db.lots[lotId];

      s.placeBid({ userId: 'u1', lotId, amount: l.startPrice, key: 'A1' });
      add('A: резерв лидера списан в резерв', s.user('u1').reserved === l.startPrice, s.user('u1').reserved);

      s.placeBid({ userId: 'u2', lotId, amount: l.startPrice + l.step, key: 'A2' });
      add('A: резерв перебитого вернулся', s.user('u1').reserved === 0, s.user('u1').reserved);
      add('A: резерв нового лидера', s.user('u2').reserved === l.startPrice + l.step, s.user('u2').reserved);

      s.advance(20 * 60000);
      const closed = s.closeDueLots();
      add('A: лот закрыт', closed.some(c => c.lotId === lotId));

      add('A: победителю ровно 1 экземпляр', carsOf(s, 'u2', 'e36').length === 1, carsOf(s, 'u2', 'e36').length);
      add('A: у проигравшего 0 экземпляров', carsOf(s, 'u1', 'e36').length === 0, carsOf(s, 'u1', 'e36').length);
      add('A: оплата списана', s.user('u2').balance === 90000 - (l.startPrice + l.step), s.user('u2').balance);
      add('A: резерв обнулён', s.user('u2').reserved === 0, s.user('u2').reserved);
      add('A: проигравший получил уведомление',
        s.db.notifications.some(n => n.userId === 'u1' && n.type === 'outbid'));

      const before = Object.keys(s.db.cars).length;
      s.closeDueLots();
      add('A: повторное закрытие не дублирует машины', Object.keys(s.db.cars).length === before,
        `${before} → ${Object.keys(s.db.cars).length}`);
    }

    /* ── A2. антиснайп ──────────────────────────────── */
    {
      const s = fresh();
      const lotId = Object.keys(s.db.lots)[0];
      const l = s.db.lots[lotId];
      s.advance((l.endsAt - s.now()) - 30000);       // осталось 30 секунд
      const before = l.endsAt;
      s.placeBid({ userId: 'u1', lotId, amount: l.startPrice, key: 'S1' });
      add('A2: торги продлены на минуту', l.endsAt === before + 60000, l.endsAt - before);
      for (let i = 2; i <= 12; i++) {
        try {
          s.placeBid({ userId: i % 2 ? 'u1' : 'u2', lotId, amount: l.startPrice + i * l.step, key: 'S' + i });
        } catch (e) { /* пропускаем */ }
      }
      add('A2: продление ограничено 5 минутами', l.extensions <= 300000, l.extensions);
    }

    /* ── B. идемпотентность ставки ──────────────────── */
    {
      const s = fresh();
      const lotId = Object.keys(s.db.lots)[1];
      const l = s.db.lots[lotId];
      s.placeBid({ userId: 'u1', lotId, amount: l.startPrice, key: 'same-key' });
      s.placeBid({ userId: 'u1', lotId, amount: l.startPrice + l.step, key: 'same-key' });
      add('B: повторный запрос не создаёт вторую ставку', s.db.lots[lotId].bids.length === 1,
        s.db.lots[lotId].bids.length);
    }

    /* ── C. конкурирующие ставки ────────────────────── */
    {
      const s = fresh();
      const lotId = Object.keys(s.db.lots)[0];
      const l = s.db.lots[lotId];
      const base = s.user('u1').balance + s.user('u2').balance;

      for (let i = 0; i < 40; i++) {
        const uid = i % 2 ? 'u2' : 'u1';
        try {
          s.placeBid({ userId: uid, lotId, amount: l.startPrice + i * l.step, key: 'C' + i });
        } catch (e) { /* ставка ниже шага — ожидаемо */ }
      }

      const leaders = l.bids.filter(b => b.status === 'leading');
      add('C: ровно один лидер', leaders.length === 1, leaders.length);
      const last = l.bids[l.bids.length - 1];
      add('C: резерв равен ставке лидера', s.user(last.userId).reserved === last.amount,
        `${s.user(last.userId).reserved} / ${last.amount}`);
      const bal = s.user('u1').balance + s.user('u2').balance;
      add('C: суммы балансов не изменились', bal === base, `${base} → ${bal}`);
      const resv = s.user('u1').reserved + s.user('u2').reserved;
      add('C: резервы не превышают баланс', resv <= bal, `${resv} ≤ ${bal}`);
      add('C: лидер только один из двух', new Set(leaders.map(b => b.userId)).size === 1);
    }

    /* ── D. установка детали ────────────────────────── */
    {
      const s = fresh();
      const car = s.devCreateCar('e36', 'u1', 60);
      const good = s.devGivePart('u1', 'engine_de_1');
      const bad = s.devGivePart('u1', 'engine_jp_1');

      s.installPart({ userId: 'u1', carId: car.id, slotKey: 'engine', partId: good, key: 'D1' });
      add('D: деталь закреплена за машиной', s.getCar(car.id).parts.engine === good);
      add('D: деталь ушла из инвентаря', s.getPart(good).status === 'installed');

      let err = null;
      try { s.installPart({ userId: 'u1', carId: car.id, slotKey: 'engine', partId: good, key: 'D2' }); }
      catch (e) { err = e; }
      add('D: повторная установка запрещена', !!err, err && err.message);

      err = null;
      try { s.installPart({ userId: 'u1', carId: car.id, slotKey: 'gearbox', partId: bad, key: 'D3' }); }
      catch (e) { err = e; }
      add('D: несовместимая платформа отклонена', !!err, err && err.message);
    }

    /* ── E. обмен одной транзакцией ─────────────────── */
    {
      const s = fresh();
      const car1 = s.devCreateCar('e36', 'u1', 60);
      const p1 = s.devGivePart('u1', 'engine_de_1');
      const car2 = s.devCreateCar('civic', 'u2', 50);
      const p2 = s.devGivePart('u2', 'gearbox_jp_1');
      const b1 = s.user('u1').balance, b2 = s.user('u2').balance;

      const o = s.createExchange({
        fromId: 'u1', toId: 'u2',
        give: { cars: [car1.id], parts: [p1], money: 5000 },
        want: { cars: [], parts: [p2], money: 0 },
        key: 'E1',
      });

      add('E: предметы заблокированы на время сделки', s.getCar(car1.id).status === 'exchange');

      s.respondExchange({ userId: 'u2', offerId: o.offer.id, action: 'accept', key: 'E2' });
      add('E: машина перешла покупателю', s.getCar(car1.id).ownerId === 'u2');
      add('E: деталь перешла инициатору', s.getPart(p2).ownerId === 'u1');
      add('E: деньги перешли', s.user('u1').balance === b1 - 5000 && s.user('u2').balance === b2 + 5000,
        `${s.user('u1').balance} / ${s.user('u2').balance}`);
      add('E: сумма балансов сохранилась', s.user('u1').balance + s.user('u2').balance === b1 + b2);

      let err = null;
      try { s.respondExchange({ userId: 'u2', offerId: o.offer.id, action: 'accept', key: 'E3' }); }
      catch (e) { err = e; }
      add('E: повторное принятие отклонено', !!err, err && err.message);
      add('E: история сделки доступна', s.getOffer(o.offer.id).history.length >= 2);
    }

    /* ── F. блокировки при продаже ──────────────────── */
    {
      const s = fresh();
      const car = s.devCreateCar('e36', 'u1', 60);
      const part = s.devGivePart('u1', 'engine_de_1');
      s.devCreateLot({ carId: car.id, sellerId: 'u1', price: 10000, step: 1000, mins: 5 });

      add('F: машина на торгах заблокирована', s.getCar(car.id).status === 'auction');

      let err = null;
      try { s.installPart({ userId: 'u1', carId: car.id, slotKey: 'engine', partId: part, key: 'F1' }); }
      catch (e) { err = e; }
      add('F: нельзя ставить деталь в лот', !!err, err && err.message);

      err = null;
      try { s.createExchange({ fromId: 'u1', toId: 'u2', give: { cars: [car.id] }, want: {}, key: 'F2' }); }
      catch (e) { err = e; }
      add('F: нельзя обменять лот', !!err, err && err.message);
    }

    /* ── G. низкий онлайн: старт → сборка ───────────── */
    {
      const s = fresh();
      const st = s.claimStarter({ userId: 'u1', modelId: '2107', slotKey: 'kuzov', key: 'G1' });
      add('G: стартовая машина выдана', !!(st && st.car));
      add('G: один слот закрыт сразу', st.car.filled === 1, st.car.filled);

      ['engine', 'gearbox', 'suspension', 'wheels'].forEach((slot, i) => {
        const model = D.modelById('2107');
        const listing = Object.values(s.db.partListings).find(l => {
          if (l.status !== 'open') return false;
          const def = D.partById(s.getPart(l.partId).defId);
          return def.slot === slot && D.fits(def, model);
        });
        if (listing) s.buyPart({ userId: 'u1', listingId: listing.id, key: 'G_buy' + i });
        const p = Object.values(s.db.parts).find(x =>
          x.ownerId === 'u1' && x.status === 'inventory' && D.partById(x.defId).slot === slot);
        if (p) s.installPart({ userId: 'u1', carId: st.car.id, slotKey: slot, partId: p.id, key: 'G_inst' + i });
      });

      const built = s.getCar(st.car.id);
      add('G: проект собран полностью', built.status === 'built', built.status);
      add('G: прогресс 100%', s.carView(built).progress === 100, s.carView(built).progress);
      add('G: счётчик проектов вырос', s.user('u1').stats.built === 1, s.user('u1').stats.built);
    }

    /* ── H. заказ гаража и выкуп дубликата ──────────── */
    {
      const s = fresh();
      const p = s.devGivePart('u1', 'suspension_ru_1');
      const b = s.user('u1').balance;
      s.completeOrder({ userId: 'u1', orderId: 'o1', key: 'H1' });
      add('H: заказ оплачен', s.user('u1').balance === b + 18000, s.user('u1').balance);

      const p2 = s.devGivePart('u1', 'engine_ru_1');
      const before = s.user('u1').balance;
      const r = s.buyback({ userId: 'u1', partId: p2, key: 'H2' });
      add('H: выкуп дубликата зачислен', s.user('u1').balance === before + r.price, r.price);
    }

    /* ── J. продажа машины игроком ──────────────────── */
    {
      const s = fresh();
      const car = s.devCreateCar('e36', 'u1', 60);
      const b1 = s.user('u1').balance;
      const r = s.listCar({ userId: 'u1', carId: car.id, price: 20000, step: 1000, minutes: 5, key: 'J1' });
      add('J: комиссия показана заранее', r.commission === 1000, r.commission);
      add('J: машина заблокирована на торгах', s.getCar(car.id).status === 'auction');

      s.placeBid({ userId: 'u2', lotId: r.lotId, amount: 20000, key: 'J2' });
      s.advance(10 * 60000);
      s.closeDueLots();

      add('J: продавец получил цену минус комиссию', s.user('u1').balance === b1 + 19000, s.user('u1').balance - b1);
      add('J: машина у покупателя', s.getCar(car.id).ownerId === 'u2');
      add('J: лот закрыт один раз', s.db.lots[r.lotId].status === 'closed', s.db.lots[r.lotId].status);
    }

    /* ── K. привоз и разбор ──────────────────────────── */
    {
      const s = fresh();
      const wait = s.deliveries('u1');
      add('K: привоз не пустой', wait.length >= 3, wait.length);

      const d = wait[0];
      const before = s.user('u1').balance;

      const insp = s.inspect({ userId: 'u1', deliveryId: d.id, key: 'K0' });
      add('K: диагностика платная', s.user('u1').balance === before - 3000, before - s.user('u1').balance);
      add('K: после диагностики состояние видно', insp.delivery.slots.every(x => x.state !== 'unknown'));

      const res = s.stripCar({ userId: 'u1', deliveryId: d.id, hits: d.slots.length, key: 'K1' });

      add('K: биток оплачен', s.user('u1').balance === before - 3000 - d.price, d.price);
      add('K: детали ушли в инвентарь', res.parts.length > 0, res.parts.length);
      add('K: биток убран с привоза', !s.deliveries('u1').some(x => x.id === d.id));
      add('K: привоз личный', s.deliveries('u2').every(x => x.id !== d.id), s.deliveries('u2').length);
      add('K: точный разбор даёт идеал', res.accurate && res.parts.every(p => p.quality === 2));

      let err = null;
      try { s.stripCar({ userId: 'u1', deliveryId: d.id, hits: 1, key: 'K2' }); }
      catch (e) { err = e; }
      add('K: повторный разбор запрещён', !!err, err && err.message);

      s.refreshDeliveries('u1', 3);
      add('K: привоз пополняется', s.deliveries('u1').length === 3, s.deliveries('u1').length);
    }

    /* ── L. бригада (рефералка) ──────────────────────── */
    {
      const s = fresh();
      const code = s.user('u1').refCode;
      const r = s.applyRef({ userId: 'u2', code, key: 'L1' });

      add('L: новичок получил бонус', s.user('u2').balance === 90000 + 15000, s.user('u2').balance);
      add('L: пригласивший получил награду', s.user('u1').balance === 95000, s.user('u1').balance);
      add('L: друг в бригаде', s.user('u1').friends.length === 1);

      let err = null;
      try { s.applyRef({ userId: 'u2', code, key: 'L2' }); } catch (e) { err = e; }
      add('L: повторно код не применяется', !!err, err && err.message);

      err = null;
      try { s.applyRef({ userId: 'u1', code, key: 'L3' }); } catch (e) { err = e; }
      add('L: свой код запрещён', !!err, err && err.message);

      s.devInvite({ userId: 'u1', key: 'L4' });
      s.devInvite({ userId: 'u1', key: 'L5' });
      add('L: веха 3 друга достигнута', s.user('u1').refMilestones.m3 === true);
      add('L: бонус бригады к продажам', s.invite('u1').bonus === 0.06, s.invite('u1').bonus);
    }

    /* ── M. премиум: номер, оригинал, сервис ─────────── */
    {
      const s = fresh();
      s.devGiveMoney('u1', 20000000);
      const prem = s.lots({}).filter(l => l.model.tier === 'premium');
      add('M: премиальные лоты на старте', prem.length >= 3, prem.length);

      const limitedLot = prem.find(l => l.model.id === 'rolls_cullinan');
      s.placeBid({ userId: 'u1', lotId: limitedLot.id, amount: limitedLot.startPrice, key: 'M1' });
      s.advance(2 * 3600000);
      s.closeDueLots();

      const car = Object.values(s.db.cars).find(c => c.ownerId === 'u1');
      add('M: премиум-экземпляр получен', !!car && car.modelId === 'rolls_cullinan');
      add('M: номерной экземпляр', car.edition === 1 && car.limit === 150, car.edition + '/' + car.limit);

      car.servicePaidUntil = s.now() - 1000;
      const premPart = s.devGivePart('u1', 'engine_premium_1');
      let err = null;
      try { s.installPart({ userId: 'u1', carId: car.id, slotKey: 'engine', partId: premPart, key: 'M2' }); }
      catch (e) { err = e; }
      add('M: просроченный сервис блокирует работы', !!err, err && err.message);

      const pay = s.payService({ userId: 'u1', carId: car.id, key: 'M3' });
      add('M: сервис оплачен', pay.paid === 800000, pay.paid);

      const foreign = s.devGivePart('u1', 'engine_de_2');
      err = null;
      try { s.installPart({ userId: 'u1', carId: car.id, slotKey: 'engine', partId: foreign, key: 'M4' }); }
      catch (e) { err = e; }
      add('M: неоригинал отклонён', !!err, err && err.message);

      s.installPart({ userId: 'u1', carId: car.id, slotKey: 'engine', partId: premPart, key: 'M5' });
      add('M: оригинал встал после сервиса', s.getCar(car.id).parts.engine === premPart);
    }

    /* ── I. нагрузка: горячий лот и массовое закрытие ─ */    {
      const s = fresh();
      s.devGiveMoney('u1', 20000000);
      s.devGiveMoney('u2', 20000000);
      for (let i = 0; i < 199; i++) {
        s.devCreateLot({ modelId: 'e36', condition: 50, price: 10000, step: 1000, mins: 30 });
      }
      const ids = Object.keys(s.db.lots);
      const hot = ids[0];

      const t0b = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      let ok = 0, fail = 0;
      for (let i = 0; i < 5000; i++) {
        try {
          s.placeBid({
            userId: i % 2 ? 'u1' : 'u2',
            lotId: hot,
            amount: 12000 + i * 5000,
            key: 'LOAD' + i,
          });
          ok++;
        } catch (e) { fail++; }
      }
      const bidMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0b;

      const last = s.db.lots[hot].bids[s.db.lots[hot].bids.length - 1];
      add('I: под нагрузкой один лидер', s.db.lots[hot].bids.filter(b => b.status === 'leading').length === 1);
      add('I: резерв под нагрузкой сходится', s.user(last.userId).reserved === last.amount);
      add('I: 5000 ставок обработаны', ok + fail === 5000, `${ok} ok / ${fail} отклонено · ${bidMs.toFixed(0)} мс`);

      const t1 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      s.advance(60 * 60000);
      const closed = s.closeDueLots();
      const closeMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t1;
      add('I: массовое закрытие', closed.length > 0, `${closed.length} лотов · ${closeMs.toFixed(0)} мс`);

      const cars = Object.values(s.db.cars);
      const dup = cars.length !== new Set(cars.map(c => c.id)).size;
      add('I: дублей экземпляров нет', !dup, cars.length);
    }

    const total = res.length;
    const failed = res.filter(r => !r.pass).length;

    return {
      items: res,
      total, failed, passed: total - failed,
      ms: (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0,
    };
  }

  root.RazborkaTests = { run };
  if (isNode) module.exports = { run };
})(typeof window !== 'undefined' ? window : globalThis);
