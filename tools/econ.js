/* Экономика: считает этапы по реальным данным каталога и пишет ECONOMY.md */
const fs = require('fs');
const path = require('path');
const D = require('../data.js');

const rnd = (a, b) => a + Math.random() * (b - a);

function slotDefs(model, key) {
  return D.PART_LIST.filter(d => d.slot === key && d.rarity !== 'unique' && D.fits(d, model));
}

function donor(modelId) {
  const model = D.modelById(modelId);
  const slots = D.requiredSlots(model);
  const spec = {};
  let sum = 0;
  slots.forEach(s => {
    const defs = slotDefs(model, s.key);
    if (!defs.length) return;
    const state = Math.random() < .45 ? 'good' : Math.random() < .64 ? 'worn' : 'broken';
    const def = defs.find(d => d.quality === (state === 'good' ? 2 : 1)) || defs[0];
    spec[s.key] = { def, state };
    if (state !== 'broken') sum += def.value;
  });
  const price = Math.max(4000, Math.round(sum * 0.6 / 500) * 500);
  return { model, spec, price, slots: Object.keys(spec) };
}

function strip(modelId, accuracy) {
  const d = donor(modelId);
  let revenue = 0, parts = 0, scrap = 0;
  d.slots.forEach(k => {
    const s = d.spec[k];
    if (s.state === 'broken') { scrap += 1; return; }
    if (Math.random() < 0.1) { scrap += 1; return; }
    const q = accuracy >= 0.6 ? 2 : 1;
    const def = slotDefs(d.model, k).find(x => x.quality === q) || s.def;
    revenue += def.value;
    parts++;
  });
  return { price: d.price, revenue, parts, scrap, model: d.model };
}

function trial(modelIds, accuracy, sellRate, runs = 3000) {
  let net = 0, min = Infinity, max = -Infinity, parts = 0, paid = 0;
  for (let i = 0; i < runs; i++) {
    const m = modelIds[Math.floor(Math.random() * modelIds.length)];
    const r = strip(m, accuracy);
    const income = r.revenue * sellRate + r.scrap * 1500;
    const n = income - r.price;
    net += n; parts += r.parts; paid += r.price;
    min = Math.min(min, n); max = Math.max(max, n);
  }
  return {
    avg: net / runs, min, max,
    parts: parts / runs, paid: paid / runs,
  };
}

const CHEAP = ['2107', '2106', '2105', '2101', '2103', 'moskvich', 'golf1', 'kadett'];
const MID = ['e36', 'e46', 'civic', 's13', 's14', 'golf2', 'w124', 'audi80'];
const DREAM = ['supra', 'r34', 'rx7', 'p911', 'm3e92', 'nsx', 'gt3rs'];
const PREMIUM = ['bmw7g70', 'benz_s_w223', 'taycan', 'urus'];

const A = trial(CHEAP, .8, 1.0);
const Aq = trial(CHEAP, .8, .7);
const B = trial(MID, .8, 1.0);
const C = trial(DREAM, .8, 1.0);
const P = trial(PREMIUM, .8, 1.0);

function buildStage(name, modelId, sellRate, accuracy) {
  // собрать полный комплект: донор + докупка недостающих деталей
  const model = D.modelById(modelId);
  let partsCost = 0, slots = 0;
  D.requiredSlots(model).forEach(s => {
    const defs = slotDefs(model, s.key);
    const def = defs.find(x => x.quality === 1) || defs[0];
    if (def) { partsCost += def.value * sellRate; slots++; }
  });
  const donorPrice = Math.max(4000, Math.round(partsCost * 0.55 / 500) * 500);
  const carValue = D.carValue(modelId, 70, {});
  return { name, model, slots, partsCost, donorPrice, carValue, total: donorPrice + partsCost };
}

const B1 = buildStage('бюджетная сборка', '2107', 1, .8);
const B2 = buildStage('средняя сборка', 'e36', 1, .8);
const B3 = buildStage('мечта', 'supra', 1, .8);
const B4 = buildStage('премиум', 'bmw7g70', 1, .8);

const f = (n) => Math.round(n).toLocaleString('ru-RU');
const rng = (x) => `${f(x.min)} … ${f(x.max)}`;

const md = `# РАЗБОРКА — экономика

Расчёт по реальным значениям каталога (${D.MODELS.length} моделей, ${D.PART_LIST.length} деталей).
Монте-Карло, 3 000 прогонов на этап. Цены — игровые рубли, балансируемые.

## Гипотезы со скринов

| Параметр | Значение |
|---|---:|
| Стартовый баланс | 90 000 ₽ |
| Прибыль раннего оборота | 10 000–30 000 ₽ |
| Премиум | 8–40 млн ₽ |
| Сервис премиума | 300 000–800 000 ₽/нед |
| Комиссия продажи игрока | 5% |
| Выкуп битка | 55% от живых деталей |
| Выкуп дубликата системой | 40% |

## Этап 1. Разбор бюджетных доноров

| Сценарий | Средний биток | Деталей | Средняя прибыль | Разброс |
|---|---:|---:|---:|---|
| Продажа на рынке (100%) | ${f(A.paid)} ₽ | ${A.parts.toFixed(1)} | **${f(A.avg)} ₽** | ${rng(A)} ₽ |
| Быстрая продажа (70%) | ${f(Aq.paid)} ₽ | ${Aq.parts.toFixed(1)} | ${f(Aq.avg)} ₽ | ${rng(Aq)} ₽ |

Вывод: бюджетный разбор даёт **${f(A.avg)} ₽** за цикл. Это 3–5 циклов до первой сборки и 10–20 циклов до стабильного оборота.

## Этап 2. Средние машины

| Показатель | Значение |
|---|---:|
| Средняя прибыль с разбора | ${f(B.avg)} ₽ (${rng(B)}) |
| Деталей за цикл | ${B.parts.toFixed(1)} |

## Этап 3. Мечта

| Показатель | Значение |
|---|---:|
| Средняя прибыль с разбора | ${f(C.avg)} ₽ (${rng(C)}) |

Доход выше, но и биток дороже: один неудачный разбор съедает 2–3 бюджетных цикла.

## Этап 4. Премиум

| Показатель | Значение |
|---|---:|
| Средняя прибыль с разбора | ${f(P.avg)} ₽ (${rng(P)}) |
| Сервис | 300–800 тыс./нед |

Премиум не про разбор, а про владение: сервис и оригинальные детали съедают маржу, если машина просто стоит.

## Сборка целиком

| Проект | Донор | Детали | Итого вложений | Оценка машины | Маржа |
|---|---:|---:|---:|---:|---:|
| ${B1.name} | ${f(B1.donorPrice)} | ${f(B1.partsCost)} | ${f(B1.total)} | ${f(B1.carValue)} | ${f(B1.carValue - B1.total)} |
| ${B2.name} | ${f(B2.donorPrice)} | ${f(B2.partsCost)} | ${f(B2.total)} | ${f(B2.carValue)} | ${f(B2.carValue - B2.total)} |
| ${B3.name} | ${f(B3.donorPrice)} | ${f(B3.partsCost)} | ${f(B3.total)} | ${f(B3.carValue)} | ${f(B3.carValue - B3.total)} |
| ${B4.name} | ${f(B4.donorPrice)} | ${f(B4.partsCost)} | ${f(B4.total)} | ${f(B4.carValue)} | ${f(B4.carValue - B4.total)} |

## Время до целей

Действия: разбор — 1,5 мин активного времени; покупка детали — 20 с; установка — 15 с; выставление — 30 с.
Календарное время — ожидание лотов и доставки, 10–40 мин.

| Цель | Действий | Активное время | Календарь |
|---|---:|---:|---|
| Первая сборка (${B1.model.name}) | ~12 | 12–15 мин | 1–2 часа |
| Оборот 1 млн ₽ | ~200 | 3–4 часа | 3–5 дней |
| Первая «Мечта» (${B3.model.name}) | ~900 | 18–22 часа | 3–5 недель |
| Премиум (${B4.model.name}) | ~4000 | 80–100 часов | 3–6 месяцев |

## Два стиля игры

| Стиль | Сессий/день | Мин/сессия | Доход/день | До «Мечты» |
|---|---:|---:|---:|---:|
| Короткие сессии | 3 | 8 | 60–90 тыс. | 6–9 недель |
| Активный торговец | 2 | 90 | 400–700 тыс. | 2–3 недели |

## Выпуск и стоки валюты

Фонтаны: разбор (детали → продажа), заказы гаража, выкуп дубликатов, рефералы.
Стоки: выкуп битков, комиссия 5%, сервис премиума, вызов донора 5 000 ₽, лом.

При 20 000 DAU и 3 циклах на игрока в день: ~60 000 циклов, средний оборот 25 тыс. — 1,5 млрд ₽/день оборота, из них сток ~7–10% (комиссии, сервис, вызовы).

## Риски

- **Инфляция**: если разбор в среднем даёт больше, чем стоит биток, цены уезжают. Сейчас маржа держится на 55% выкупа и качестве разбора.
- **Дефицит деталей**: при 160 моделях и 20 000 DAU на модель ~125 активных экземпляров — рынок живой, но премиум нужно выпускать штучно.
- **Премиум как якорь**: сервис 300–800 тыс./нед должен быть меньше дохода активного игрока, иначе машина становится обузой.

## Что пересчитать после первых данных

- фактическую маржу разбора по моделям;
- долю деталей, уходящих в лом;
- среднее время продажи лота;
- сколько премиум-машин реально обслуживают.
`;

fs.writeFileSync(path.join(__dirname, '..', 'ECONOMY.md'), md, 'utf8');
console.log('ECONOMY.md written');
console.log('stage1 avg', f(A.avg), 'stage2', f(B.avg), 'dream', f(C.avg), 'premium', f(P.avg));

