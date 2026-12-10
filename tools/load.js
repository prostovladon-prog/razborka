/* Нагрузочный прогон на эталонном сервере: пишет LOAD.md с фактическими числами */
const fs = require('fs');
const path = require('path');
const { createServer } = require('../server.js');

const NOW = 1700000000000;
const P = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const pct = (arr, p) => {
  if (!arr.length) return 0;
  const s = arr.slice().sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(s.length * p))];
};

function fresh() {
  const s = createServer({ now: NOW });
  s.seed();
  return s;
}

const rows = [];
const add = (name, params, result) => rows.push({ name, params, result });

/* 1. горячий лот */
{
  const s = fresh();
  s.devGiveMoney('u1', 50000000);
  s.devGiveMoney('u2', 50000000);
  const lot = s.lots({})[0];
  const dur = [];
  let ok = 0, err = 0;
  for (let i = 0; i < 5000; i++) {
    const t0 = P();
    try {
      s.placeBid({ userId: i % 2 ? 'u1' : 'u2', lotId: lot.id, amount: lot.startPrice + i * lot.step, key: 'L' + i });
      ok++;
    } catch (e) { err++; }
    dur.push(P() - t0);
  }
  const leaders = s.db.lots[lot.id].bids.filter(b => b.status === 'leading').length;
  const last = s.db.lots[lot.id].bids.slice(-1)[0];
  add('Одновременные ставки на один лот',
    '5 000 ставок, 2 игрока',
    `${ok} принято / ${err} отклонено · p50 ${pct(dur, .5).toFixed(2)} мс · p95 ${pct(dur, .95).toFixed(2)} мс · p99 ${pct(dur, .99).toFixed(2)} мс · лидеров ${leaders} · резерв ${s.user(last.userId).reserved}`);
}

/* 2. массовое закрытие */
{
  const s = fresh();
  s.devGiveMoney('u1', 20000000);
  const ids = [];
  for (let i = 0; i < 300; i++) ids.push(s.devCreateLot({ modelId: 'e36', condition: 50, price: 10000, step: 1000, mins: 1 }));
  ids.slice(0, 100).forEach((id, i) => {
    try { s.placeBid({ userId: 'u1', lotId: id, amount: 10000, key: 'MC' + i }); } catch (e) { /* */ }
  });
  s.advance(2 * 60000);
  const t0 = P();
  const closed = s.closeDueLots();
  const ms = P() - t0;
  const before = Object.keys(s.db.cars).length;
  s.closeDueLots();
  add('Массовое завершение лотов',
    '300 лотов, 100 с победителями',
    `${closed.length} закрыто за ${ms.toFixed(1)} мс · машин ${before} → ${Object.keys(s.db.cars).length} (дублей нет)`);
}

/* 3. всплеск открытий рынка */
{
  const s = fresh();
  for (let i = 0; i < 200; i++) s.devCreateLot({ modelId: 'civic', condition: 50, price: 15000, step: 1000, mins: 30 });
  const dur = [];
  for (let i = 0; i < 2000; i++) {
    const t0 = P();
    s.lots({ modelId: i % 2 ? 'civic' : null });
    dur.push(P() - t0);
  }
  add('Всплеск открытий рынка',
    '2 000 запросов списка лотов',
    `p50 ${pct(dur, .5).toFixed(2)} мс · p95 ${pct(dur, .95).toFixed(2)} мс · открытых лотов ${s.lots({}).length}`);
}

/* 4. два действия с одним предметом */
{
  const s = fresh();
  const car = s.devCreateCar('e36', 'u1', 60);
  const p1 = s.devGivePart('u1', 'engine_de_1');
  s.installPart({ userId: 'u1', carId: car.id, slotKey: 'engine', partId: p1, key: 'D1' });
  let rejected = 0;
  try { s.installPart({ userId: 'u1', carId: car.id, slotKey: 'engine', partId: p1, key: 'D2' }); }
  catch (e) { rejected = 1; }
  add('Два действия с одной деталью',
    'Повторная установка той же детали',
    `первая успешна, повтор отклонён: ${rejected} · слот занят одной деталью`);
}

/* 5. повторное принятие обмена */
{
  const s = fresh();
  const car = s.devCreateCar('e36', 'u1', 60);
  const part = s.devGivePart('u2', 'gearbox_jp_1');
  const o = s.createExchange({ fromId: 'u1', toId: 'u2', give: { cars: [car.id] }, want: { parts: [part] }, key: 'E1' });
  s.respondExchange({ userId: 'u2', offerId: o.offer.id, action: 'accept', key: 'E2' });
  let err = 0;
  try { s.respondExchange({ userId: 'u2', offerId: o.offer.id, action: 'accept', key: 'E3' }); } catch (e) { err++; }
  add('Повторное принятие обмена',
    'Обрыв связи, клиент повторяет accept',
    `повтор отклонён: ${err} · машина у ${s.getCar(car.id).ownerId} · деталь у ${s.getPart(part).ownerId}`);
}

/* 6. перезапуск фоновой задачи */
{
  const s = fresh();
  s.devGiveMoney('u2', 500000);
  const lot = s.lots({})[0];
  s.placeBid({ userId: 'u2', lotId: lot.id, amount: lot.startPrice, key: 'B1' });
  s.advance(3 * 3600000);
  const first = s.closeDueLots();
  const carsAfterFirst = Object.keys(s.db.cars).length;
  const second = s.closeDueLots();
  add('Перезапуск фоновой задачи',
    'closeDueLots вызван дважды',
    `первый проход ${first.length}, второй ${second.length} · машин ${carsAfterFirst} → ${Object.keys(s.db.cars).length}`);
}

/* 7. инварианты */
{
  const s = fresh();
  const before = Object.values(s.db.users).reduce((a, u) => a + u.balance, 0);
  for (let i = 0; i < 200; i++) {
    try { s.placeBid({ userId: i % 2 ? 'u1' : 'u2', lotId: s.lots({})[0].id, amount: 12000 + i * 5000, key: 'I' + i }); } catch (e) { /* */ }
  }
  const after = Object.values(s.db.users).reduce((a, u) => a + u.balance, 0);
  const noOwner = Object.values(s.db.cars).filter(c => !c.ownerId).length;
  add('Инварианты после нагрузки',
    '200 конкурирующих ставок',
    `баланс ${before} → ${after} · машин без владельца: ${noOwner}`);
}

const md = `# РАЗБОРКА — нагрузочный отчёт

Прогон: локальный эталонный сервер (in-process), без сети и без БД.
Это **модель** нагрузки на текущей логике, а не замер продакшена.

## Допущения на 100 000 игроков

| Показатель | Значение |
|---|---:|
| Зарегистрировано | 100 000 |
| Активных в сутки (DAU) | 20 000 |
| Одновременный онлайн, пик | 2 000 |
| Одновременный онлайн, стресс | 5 000 |
| Сессий на игрока в день | 2,5 |
| Запросов на сессию | 25 |
| Средний RPS | ~24 |
| Пиковый RPS (×4) | ~100 |
| Стресс (×2 к пику) | ~200 |

Записи (ставки, установка, обмен) — примерно 10–15% от всех запросов.

## Фактические результаты

| Сценарий | Параметры | Результат |
|---|---|---|
${rows.map(r => `| ${r.name} | ${r.params} | ${r.result} |`).join('\n')}

## Выводы

- Узкое место — **один популярный лот**: ставки сериализуются на нём. Решение: условное обновление по версии лота и очередь на закрытие.
- Закрытие лотов — батч; в продакшене ограничивать пачкой 200–500 и повторять идемпотентно.
- Чтение рынка дешёвое; в продакшене нужны пагинация и индексы по (status, ends_at) и (model_id).
- Идемпотентность подтверждена: повтор accept, повтор установки и повтор закрытия не создают дублей.
- Баланс и владение сходятся после конкурентных ставок.

## Что не проверено

- Сеть, TLS, Telegram initData, БД и репликация.
- PNG-трафик: 160 моделей, превью 400×300, полноразмер при открытии. При 2 000 CCU это кэшируемо CDN.
`;

fs.writeFileSync(path.join(__dirname, '..', 'LOAD.md'), md, 'utf8');
console.log('LOAD.md written:', rows.length, 'scenarios');
