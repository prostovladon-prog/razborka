/* Проверка каталога: дубликаты, годы, рынки, кузова, пути к PNG */
const fs = require('fs');
const path = require('path');
const D = require('../data.js');

const VALID_BODY = ['sedan', 'coupe', 'hatch', 'wagon', 'suv', 'pickup', 'van', 'roadster', 'hyper', 'sport', 'ev', 'other'];
const VALID_MARKET = ['global', 'eu', 'us', 'jp', 'ru', 'cn', 'kr'];
const root = path.join(__dirname, '..');

const ids = new Set();
const problems = [];
const missingAssets = [];

D.MODELS.forEach(m => {
  if (ids.has(m.id)) problems.push(`дубликат ID: ${m.id}`);
  ids.add(m.id);

  const [y0, y1] = m.years || [];
  if (!y0 || !y1 || y0 > y1) problems.push(`${m.id}: некорректные годы ${y0}–${y1}`);
  if (y0 < 1900 || y1 > 2027) problems.push(`${m.id}: годы вне диапазона ${y0}–${y1}`);

  if (!VALID_BODY.includes(m.body)) problems.push(`${m.id}: неизвестный кузов "${m.body}"`);
  (m.markets || []).forEach(mk => {
    if (!VALID_MARKET.includes(mk)) problems.push(`${m.id}: неизвестный рынок "${mk}"`);
  });

  if (!m.generation) problems.push(`${m.id}: нет поколения`);
  if (!m.source) problems.push(`${m.id}: нет источника`);

  const file = path.join(root, m.asset || `assets/cars/${m.id}.png`);
  if (!fs.existsSync(file)) missingAssets.push(m.id);
});

const byTier = D.MODELS.reduce((a, m) => { a[m.tier] = (a[m.tier] || 0) + 1; return a; }, {});
const byBody = D.MODELS.reduce((a, m) => { a[m.body] = (a[m.body] || 0) + 1; return a; }, {});
const withArt = D.MODELS.length - missingAssets.length;

const report = `# Каталог: проверка

| Проверка | Результат |
|---|---|
| Моделей | ${D.MODELS.length} |
| Уникальных ID | ${ids.size} |
| Ошибок | ${problems.length} |
| С готовым PNG | ${withArt} |
| Ждут PNG | ${missingAssets.length} |

## По классам

${Object.keys(byTier).map(k => `- ${k}: ${byTier[k]}`).join('\n')}

## По кузовам

${Object.keys(byBody).map(k => `- ${k}: ${byBody[k]}`).join('\n')}

## Ошибки

${problems.length ? problems.map(p => '- ' + p).join('\n') : 'нет'}

## Без PNG (первые 40)

${missingAssets.slice(0, 40).join(', ')}${missingAssets.length > 40 ? ' …' : ''}
`;

fs.writeFileSync(path.join(root, 'CATALOG_REPORT.md'), report, 'utf8');
console.log(report);
