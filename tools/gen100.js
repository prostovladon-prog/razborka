/* Генератор PROMPTS_V4.md из cars100.js — один источник данных */
const fs = require('fs');
const path = require('path');
const cars = require('../cars100.js');

const PLATFORM = { ru: 'СССР / РФ', jp: 'Япония', de: 'Европа', us: 'США' };
const byP = {};
cars.raw.forEach(r => {
  const p = r[4];
  (byP[p] = byP[p] || []).push(r);
});

const head = `# РАЗБОРКА — 100+ машин: пакет промптов

**${cars.raw.length} машин**, каждая — отдельная генерация и отдельный PNG.
Никаких контактных листов, сеток и «нарисуй мне каталог».

## Правила

1. Один автомобиль = один промпт = один файл.
2. Размер 1600×1200, прозрачный фон (если модель не умеет — чистый белый, вырежем).
3. Ракурс, свет и камера — как у \`assets/cars/e36.png\`. Это эталон.
4. Без текста, номеров, логотипов и тени на земле.
5. Генерировать партиями по 8–10, прикладывая e36 как reference.
6. Проверять силуэт: число дверей, форма крыши, тип решётки. Иначе получится 100 одинаковых BMW.

## Негатив (добавлять всегда)

\`\`\`
NEGATIVE: BMW kidney grille, Audi rings, Mercedes star, any brand badge,
duplicate of previous car, coupe when sedan is requested, wrong number of doors,
text, license plate, watermark, ground shadow, multiple cars, collage, grid.
\`\`\`

## Куда класть

\`\`\`
assets/cars/<id>.png
\`\`\`

Имя файла = \`id\` из заголовка. Пока PNG нет, в игре показывается чертёж — вёрстка не ломается.

---
`;

let body = '';
Object.keys(byP).forEach(p => {
  body += `\n## ${PLATFORM[p] || p}\n\n`;
  byP[p].forEach(r => {
    const [id, brand, name, year, , , , , desc] = r;
    body += `### \`assets/cars/${id}.png\` — ${brand} ${name} (${year})\n\n`;
    body += '```\n';
    body += 'STYLE-3D\n';
    body += `Subject: ${desc}\n`;
    body += 'Camera: three-quarter front-left view, eye level 1.1 m, 50 mm lens,\n';
    body += '        wheels straight, full car in frame with 8% margin.\n';
    body += 'Isolated on pure white background, no ground shadow, no floor reflection,\n';
    body += 'no text, no license plate, no brand logos, no people.\n';
    body += 'Output 1600x1200 PNG.\n';
    body += '```\n\n';
  });
});

const tail = `
## Порядок работы

1. Сначала \`e36\` (эталон) — если стиль нравится, дальше по нему.
2. Партия 1: СССР/РФ — 14 машин.
3. Партия 2: Япония — 37 машин.
4. Партия 3: Европа — 40 машин.
5. Партия 4: США — 15 машин.
6. После каждой партии проверять: ракурс, масштаб, отсутствие фона.

## Чек-лист партии

- [ ] Все машины 3/4 спереди слева, как e36
- [ ] Одинаковая посадка камеры и высота
- [ ] Нет белого прямоугольника вокруг (фон вырезан или прозрачный)
- [ ] Нет текста, номеров, логотипов
- [ ] Нет тени на земле
- [ ] Силуэт совпадает с описанием (двери, крыша, решётка)
- [ ] Размер 1600×1200
`;

fs.writeFileSync(path.join(__dirname, '..', 'PROMPTS_V4.md'), head + body + tail, 'utf8');
console.log('written PROMPTS_V4.md:', cars.raw.length, 'cars');
