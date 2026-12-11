const r = require('../tests.js').run();
console.log(`passed ${r.passed}/${r.total} in ${r.ms.toFixed(0)} ms`);
r.items.filter(i => !i.pass).forEach(i => console.log('FAIL', i.name, i.info));
if (r.failed) process.exitCode = 1;

require('./test-market.js');
require('./test-telegram.js');
require('./test-rewards.js');
require('./test-shop.js');
