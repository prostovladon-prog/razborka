/* Собирает список моделей, у которых есть PNG: art.js */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dir = path.join(root, 'assets', 'cars');
const ids = fs.readdirSync(dir).filter(f => f.endsWith('.png')).map(f => f.replace('.png', '')).sort();

const out = `/* автогенерация: модели с готовым PNG */
(function (root) {
  var DATA = ${JSON.stringify({ ids }, null, 0)};
  root.RAZBORKA_ART = DATA;
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
`;
fs.writeFileSync(path.join(root, 'art.js'), out, 'utf8');
console.log('art.js:', ids.length, 'models');
