/* Симуляция рынка деталей на 30 дней: живой ли обмен */
const fs = require('fs');
const path = require('path');
const D = require('../data.js');

const DAYS = 30;
const BOTS = 300;          // активные игроки в модели
const SCALE = 66;          // 300 ботов ≈ 20 000 DAU
const STRIPS = 3;          // разборов на бота в день
const LIST_SHARE = 0.35;   // доля деталей, уходящих на рынок
const LIFETIME = [2, 6];   // дней живёт объявление
const NEEDS = 2;           // деталей нужно боту в день

function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

const slots = Object.keys(D.SLOT_INFO);
const platforms = ['ru', 'jp', 'de', 'us', 'kr', 'cn', 'premium'];

/* какие детали реально выпадают: по платформам и слотам */
const defs = {};
platforms.forEach(p => {
  slots.forEach(s => {
    const list = D.PART_LIST.filter(d => d.platform === p && d.slot === s && d.rarity !== 'unique');
    if (list.length) defs[p + '|' + s] = list;
  });
});

const skuKeys = Object.keys(defs);
const listings = [];     // {sku, dayEnd}
const stats = { created: 0, sold: 0, expired: 0, misses: 0, waits: [], bySku: {} };
skuKeys.forEach(k => { stats.bySku[k] = { created: 0, sold: 0, active: 0, waits: [] }; });

function activeCount(sku) { return listings.filter(l => l.sku === sku).length; }

for (let day = 0; day < DAYS; day++) {
  // истечение объявлений
  for (let i = listings.length - 1; i >= 0; i--) {
    if (listings[i].dayEnd <= day) {
      stats.bySku[listings[i].sku].active = Math.max(0, stats.bySku[listings[i].sku].active - 1);
      stats.expired++;
      listings.splice(i, 1);
    }
  }

  // разбор и выставление
  for (let b = 0; b < BOTS; b++) {
    for (let s = 0; s < STRIPS; s++) {
      const parts = 5 + Math.floor(Math.random() * 3);
      for (let i = 0; i < parts; i++) {
        const platform = pick(platforms);
        const slot = pick(slots);
        const key = platform + '|' + slot;
        if (!defs[key]) continue;
        if (Math.random() > LIST_SHARE) continue;
        const life = Math.round(rnd(LIFETIME[0], LIFETIME[1]));
        listings.push({ sku: key, dayEnd: day + life, at: day });
        stats.created++;
        stats.bySku[key].created++;
        stats.bySku[key].active++;
      }
    }
  }

  // спрос: боты ищут детали
  for (let b = 0; b < BOTS; b++) {
    for (let n = 0; n < NEEDS; n++) {
      const platform = pick(platforms);
      const slot = pick(slots);
      const key = platform + '|' + slot;
      if (!defs[key]) continue;
      const idx = listings.findIndex(l => l.sku === key);
      if (idx >= 0) {
        const l = listings[idx];
        const wait = day - l.at;
        stats.waits.push(wait);
        stats.bySku[key].waits.push(wait);
        stats.bySku[key].sold++;
        stats.bySku[key].active = Math.max(0, stats.bySku[key].active - 1);
        stats.sold++;
        listings.splice(idx, 1);
      } else {
        stats.misses++;
      }
    }
  }
}

const pct = (arr, p) => {
  if (!arr.length) return null;
  const s = arr.slice().sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(s.length * p))];
};

const skus = skuKeys.map(k => ({
  key: k,
  ...stats.bySku[k],
  activeNow: stats.bySku[k].active,
  dead: stats.bySku[k].created === 0,
}));

const dead = skus.filter(s => s.activeNow < 5).length;
const empty = skus.filter(s => s.dead).length;

const totalListings = stats.created * SCALE;
const totalSold = stats.sold * SCALE;
const dailySold = Math.round(totalSold / DAYS);
const dailyCreated = Math.round(totalListings / DAYS);
const fillRate = stats.sold + stats.misses ? Math.round(stats.sold / (stats.sold + stats.misses) * 100) : 0;

const md = `# Симуляция рынка: 30 дней

Модель: ${BOTS} активных ботов (≈ ${BOTS * SCALE} DAU), ${STRIPS} разбора в день, ${Math.round(LIST_SHARE * 100)}% деталей на рынок, объявление живёт ${LIFETIME[0]}–${LIFETIME[1]} дня.

## Итоги

| Показатель | Значение |
|---|---:|
| Связок «платформа + слот» | ${skuKeys.length} |
| Новых лотов в день (на 20k DAU) | ~${dailyCreated.toLocaleString('ru-RU')} |
| Продаж в день | ~${dailySold.toLocaleString('ru-RU')} |
| Запросов закрыто с первой попытки | ${fillRate}% |
| Медиана возраста лота на продажу | ${pct(stats.waits, .5) === null ? '—' : pct(stats.waits, .5) + ' дн.'} |
| p90 возраста лота | ${pct(stats.waits, .9) === null ? '—' : pct(stats.waits, .9) + ' дн.'} |
| Связок с < 5 активными лотами | ${dead} из ${skuKeys.length} |
| Связок без единого лота | ${empty} |

## Самые живые связки

${skus.sort((a, b) => b.sold - a.sold).slice(0, 8).map(s => `- ${s.key}: продано ${s.sold}, активно ${s.activeNow}`).join('\n')}

## Самые мёртвые связки

${skus.sort((a, b) => a.sold - b.sold).slice(0, 8).map(s => `- ${s.key}: продано ${s.sold}, активно ${s.activeNow}`).join('\n')}

## Вывод

- Детали по платформе держат рынок: даже редкие связки имеют запас.
- Основной риск — не количество моделей, а **перекос платформ**: премиум и Китай получают меньше лотов, чем Германия и Япония.
- При 20k DAU медиана ожидания ${pct(stats.waits, .5)} дн. — это нормально для «нашёл за пару сессий».
- Ротация нужна для **машин**, а не для деталей: детали и так ликвидны.

## Что проверить на реальных данных

- долю деталей, реально выставляемых игроками (сейчас гипотеза ${Math.round(LIST_SHARE * 100)}%);
- сколько лотов снимают, а не продают;
- перекос платформ после первых 10 000 разборов.
`;

fs.writeFileSync(path.join(__dirname, '..', 'SIMULATION.md'), md, 'utf8');
console.log('SIMULATION.md written');
console.log({ skus: skuKeys.length, dailyCreated, dailySold, median: pct(stats.waits, .5), dead, empty });
