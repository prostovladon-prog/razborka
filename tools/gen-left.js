/* Промпты только для моделей без PNG */
const fs = require('fs');
const path = require('path');
const D = require('../data.js');

const root = path.join(__dirname, '..');
const missing = D.MODELS.filter(m => !fs.existsSync(path.join(root, 'assets/cars', m.id + '.png')));

const PLATFORM = { ru: 'СССР / РФ', jp: 'Япония', de: 'Европа', us: 'США', premium: 'Премиум' };
const TIER = { start: 'старт', mid: 'средние', dream: 'мечта', premium: 'премиум' };
const BODY = {
  sedan: 'четыре двери, три объёма, длинная база',
  coupe: 'две двери, покатая крыша',
  hatch: 'короткая корма, дверь сзади',
  wagon: 'крыша до кормы',
  suv: 'высокий кузов, большие колёса',
  pickup: 'кабина и открытый кузов',
  van: 'высокий фургон',
  roadster: 'без крыши, два места',
  hyper: 'низкий клин, широкие арки',
  sport: 'длинный капот, низкая посадка',
  ev: 'закрытая передняя часть без решётки',
  other: 'по описанию',
};
const MARKET = { global: 'все', eu: 'Европа', us: 'США', jp: 'Япония', ru: 'РФ', cn: 'Китай', kr: 'Корея' };

const order = { ru: 0, jp: 1, de: 2, us: 3, premium: 4 };
missing.sort((a, b) => (order[a.platform] - order[b.platform]) || a.value - b.value);

const byPlatform = {};
missing.forEach(m => { (byPlatform[m.platform] = byPlatform[m.platform] || []).push(m); });

const counts = Object.keys(byPlatform).map(p => `${PLATFORM[p] || p}: ${byPlatform[p].length}`).join(' · ');

const head = `# РАЗБОРКА — промпты для оставшихся машин

Сгенерировано по текущему каталогу: **${missing.length} моделей без PNG**.
${counts}

Правило: один ассет = один промпт = один PNG. 1600×1200, прозрачный фон.
Ракурс, свет и камера — как у \`assets/cars/e36.png\`.

## Негатив (в каждый промпт)

\`\`\`
NEGATIVE: multiple cars, collage, grid, text, letters, license plate, brand badge,
watermark, ground shadow, cropped, wrong number of doors, concept car, futuristic,
cartoon, low quality, blurry.
\`\`\`

## Партии по 10

${Array.from({ length: Math.ceil(missing.length / 10) }, (_, i) => `- партия ${i + 1}: ${missing.slice(i * 10, i * 10 + 10).map(m => m.id).join(', ')}`).join('\n')}

---
`;

let body = '';
Object.keys(byPlatform).forEach(p => {
  body += `\n## ${PLATFORM[p] || p} (${byPlatform[p].length})\n\n`;
  byPlatform[p].forEach(m => {
    const years = m.years || [m.year, m.year];
    const desc = m.body_desc || `${m.brand} ${m.name}, ${m.body || 'car'}`;
    body += `### \`assets/cars/${m.id}.png\` — ${m.brand} ${m.name} (${years[0]}–${years[1]})\n\n`;
    body += `- Класс: ${TIER[m.tier] || m.tier} · кузов: ${m.body || 'other'}\n`;
    body += `- Рынки: ${(m.markets || ['global']).map(x => MARKET[x] || x).join(', ')}\n`;
    body += `- Поколение: ${m.generation || 'base'} · источник: ${m.source || 'internal'}\n`;
    body += `- Проверка силуэта: ${BODY[m.body] || BODY.other}\n\n`;
    body += '```\nSTYLE-3D\n';
    body += `Subject: ${desc}\n`;
    body += 'Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,\n';
    body += '        wheels straight, full car in frame with 8% margin.\n';
    body += 'Isolated on pure white background, no ground shadow, no floor reflection,\n';
    body += 'no text, no license plate, no brand logos, no people.\n';
    body += 'Output 1600x1200 PNG.\n```\n\n';
  });
});

const tail = `
## Приёмка

- [ ] 3/4 спереди слева, как e36
- [ ] Прозрачный фон, без белого прямоугольника
- [ ] Силуэт совпадает с проверкой
- [ ] Нет текста, номеров, логотипов
- [ ] 1600×1200

## Куда класть

\`assets/cars/<id>.png\` — имя файла равно ID из заголовка.
`;

fs.writeFileSync(path.join(root, 'PROMPTS_LEFT.md'), head + body + tail, 'utf8');
console.log('PROMPTS_LEFT.md:', missing.length, 'models');
console.log('by platform:', counts);
