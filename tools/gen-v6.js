/* PROMPTS_V6.md — промпты на 400 новых машин (современные в приоритете) */
const fs = require('fs');
const path = require('path');
const D = require('../data.js');

const root = path.join(__dirname, '..');
const missing = D.MODELS.filter(m => !fs.existsSync(path.join(root, 'assets/cars', m.id + '.png')));

const PLATFORM = { ru: 'СССР / РФ', jp: 'Япония', de: 'Европа', us: 'США', cn: 'Китай', kr: 'Корея', premium: 'Премиум' };
const BODY = {
  sedan: 'четыре двери, три объёма', coupe: 'две двери, покатая крыша', hatch: 'короткая корма, дверь сзади',
  wagon: 'крыша до кормы', suv: 'высокий кузов, большие колёса', pickup: 'кабина и открытый кузов',
  van: 'высокий фургон', roadster: 'без крыши, два места', hyper: 'низкий клин, широкие арки',
  sport: 'длинный капот, низкая посадка', ev: 'закрытая передняя часть', other: 'по описанию',
};
const MARKET = { global: 'все', eu: 'Европа', us: 'США', jp: 'Япония', ru: 'РФ', cn: 'Китай', kr: 'Корея' };

const byP = {};
missing.forEach(m => { (byP[m.platform] = byP[m.platform] || []).push(m); });

const counts = Object.keys(byP).map(p => `${PLATFORM[p] || p}: ${byP[p].length}`).join(' · ');

const batches = [];
for (let i = 0; i < missing.length; i += 10) {
  batches.push(`- партия ${batches.length + 1}: ${missing.slice(i, i + 10).map(m => m.id).join(', ')}`);
}

const head = `# РАЗБОРКА — 400 новых машин: промпты

Сгенерировано из каталога: **${missing.length} моделей без PNG**.
${counts}

Первые партии — современные (2010–2027), дальше классика.
Один ассет = один промпт = один PNG. 1600×1200, прозрачный фон, 3/4 спереди слева, свет и камера как у \`e36.png\`.

## Негатив

\`\`\`
NEGATIVE: multiple cars, collage, grid, text, letters, license plate, brand badge,
watermark, ground shadow, cropped, wrong number of doors, concept car, futuristic,
cartoon, low quality, blurry.
\`\`\`

## Партии

${batches.join('\n')}

---
`;

let body = '';
Object.keys(byP).forEach(p => {
  body += `\n## ${PLATFORM[p] || p} (${byP[p].length})\n\n`;
  byP[p].forEach(m => {
    const years = m.years || [m.year, m.year];
    body += `### \`assets/cars/${m.id}.png\` — ${m.brand} ${m.name} (${years[0]}–${years[1]})\n\n`;
    body += `- Поколение: ${m.generation || 'I'} · кузов: ${m.body || 'other'}\n`;
    body += `- Рынки: ${(m.markets || ['global']).map(x => MARKET[x] || x).join(', ')}\n`;
    body += `- Проверка силуэта: ${BODY[m.body] || BODY.other}\n\n`;
    body += '```\nSTYLE-3D\n';
    body += `Subject: ${m.brand} ${m.name}, ${m.body_desc || ''}\n`;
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
- [ ] Прозрачный фон
- [ ] Силуэт совпадает
- [ ] Нет текста и логотипов
- [ ] 1600×1200

## Куда класть

\`assets/cars/<id>.png\`
`;

fs.writeFileSync(path.join(root, 'PROMPTS_V6.md'), head + body + tail, 'utf8');
console.log('PROMPTS_V6.md:', missing.length, 'models ·', batches.length, 'batches');
console.log(counts);
