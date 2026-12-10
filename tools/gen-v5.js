/* PROMPTS_V5.md — 30 премиальных моделей */
const fs = require('fs');
const path = require('path');
const P = require('../premium30.js');

const BODY = {
  sedan: 'четыре двери, три объёма, длинная база',
  suv: 'высокий кузов, вертикальная корма, большие колёса',
  hyper: 'низкий клин, широкие арки, большой задний диффузор',
  sport: 'длинный капот, низкая посадка, два места',
  ev: 'закрытая передняя часть без решётки',
  wagon: 'удлинённая крыша до кормы',
};

const marketName = (m) => ({ eu: 'Европа', us: 'США', ru: 'РФ', cn: 'Китай', jp: 'Япония', kr: 'Корея' }[m] || m);

const head = `# РАЗБОРКА — PROMPTS_V5: премиум (30)

30 современных премиальных моделей. **Один ассет = один промпт = один PNG.**
Формат: 1600×1200, прозрачный фон, 3/4 спереди слева, свет и камера как у \`assets/cars/e36.png\`.

## Правила

1. Не рисовать текст, цены, логотипы, рамки, тени на земле.
2. Силуэт задавать по модели и поколению: число дверей, форма крыши, тип решётки.
3. Генерировать партиями по 8–10, прикладывая e36 как reference.
4. После партии проверять прозрачность и вырез в реальной карточке.

## Негатив

\`\`\`
NEGATIVE: multiple cars, collage, grid, text, letters, license plate, brand badge,
watermark, ground shadow, cropped, wrong number of doors, concept car, futuristic,
cartoon, low quality, blurry.
\`\`\`

## Партии

| Партия | Модели |
|---|---|
| 1 | люкс-седаны (8) |
| 2 | премиум-SUV (8) |
| 3 | гиперкары (8) |
| 4 | спорт и электро (6) |
`;

let body = '';
P.raw.forEach((r, i) => {
  const [id, brand, name, gen, y0, y1, markets, bodyType, , , , , , desc] = r;
  body += `\n### \`assets/cars/${id}.png\` — ${brand} ${name} (${gen}, ${y0}–${y1})\n\n`;
  body += `- Рынки: ${markets.map(marketName).join(', ')}\n`;
  body += `- Кузов: ${bodyType}\n`;
  body += `- Проверка силуэта: ${BODY[bodyType] || 'совпадает с описанием'}\n\n`;
  body += '```\nSTYLE-3D\n';
  body += `Subject: ${desc}\n`;
  body += 'Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,\n';
  body += '        wheels straight, full car in frame with 8% margin.\n';
  body += 'Isolated on pure white background, no ground shadow, no floor reflection,\n';
  body += 'no text, no license plate, no brand logos, no people.\n';
  body += 'Output 1600x1200 PNG.\n```\n';
});

const tail = `
## Приёмка партии

- [ ] 3/4 спереди слева, как e36
- [ ] Одинаковая посадка камеры
- [ ] Силуэт совпадает: двери, крыша, решётка
- [ ] Прозрачный фон, без белого прямоугольника
- [ ] Нет текста, номеров, логотипов
- [ ] 1600×1200, вес до 2 МБ

## Куда класть

\`assets/cars/<id>.png\` — имя файла равно ID из заголовка.
`;

fs.writeFileSync(path.join(__dirname, '..', 'PROMPTS_V5.md'), head + body + tail, 'utf8');
console.log('PROMPTS_V5.md:', P.raw.length, 'models');
