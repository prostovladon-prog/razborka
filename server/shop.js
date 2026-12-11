'use strict';
const { randomUUID } = require('node:crypto');
const catalog = [];
function group(type, rows) {
  for (const [sku, name, price, extra] of rows) catalog.push({ type, sku, name, price, ...extra });
}
group('plate', [
  ['p1','А123АА 77',250], ['p2','В555ВВ 77',500], ['p3','М777ММ 77',750],
  ['p4','А001АА 77',1500], ['p5','Е777КХ 77',2500], ['p6','А777АА 777',5000], ['p7','А001АА 001',10000],
]);
group('vip', [
  ['silver','Silver',500,{days:30}], ['gold','Gold',1000,{days:30}],
  ['diamond','Diamond',2000,{days:30}], ['legend','Легенда разборки',7500],
]);
group('garage', [
  ['studio','Мастерская',750], ['neon','Ночной паркинг',1500], ['museum','Автомузей',3500],
]);
group('car', [
  ['e36','BMW M3 · German Edition',1500], ['r34','Skyline · JDM Edition',3000],
  ['g63','G63 · Black Edition',5000], ['rolls_cullinan','Cullinan · Luxury',7500],
  ['chiron','Chiron · Основатель',15000,{limit:100}],
]);
const product = sku => catalog.find(p => p.sku === sku);
const error = message => { throw new Error(message); };

function makeShop(game, save, now = Date.now) {
  const db = game.db.shop ||= {orders:{}, charges:{}, displays:{}, tickets:[]};
  let call;
  const valid = o => o.status === 'paid' && (!o.until || o.until > now());
  const key = v => ':' + v;
  function orders() { return Object.values(db.orders); }
  function canBuy(id, p, skip) {
    if (!p) error('Товар не найден');
    const active = orders().filter(o => o !== skip && o.sku === p.sku &&
      (valid(o) || (o.status === 'checking' && o.expires > now())));
    if (active.some(o => o.id === id)) error('Уже куплено или ожидает оплаты');
    if (p.type === 'plate' && active.length) error('Номер уже занят');
    if (p.limit && active.length >= p.limit) error('Тираж закончился');
  }
  function display(id) {
    const owned = orders().filter(o => o.id === id && valid(o));
    const d = db.displays[id] || {};
    const cars = Object.values(game.db.cars).filter(c => c.ownerId === id && ['garage','built'].includes(c.status))
      .map(c => ({key:c.id, model:c.modelId}));
    for (const o of owned) if (product(o.sku).type === 'car') {
      cars.push({key:'edition-'+o.sku, model:o.sku, edition:product(o.sku).name, serial:o.serial});
    }
    const vip = owned.find(o => o.sku === d.vip) || owned.filter(o=>product(o.sku).type==='vip').at(-1);
    const garage = owned.some(o=>o.sku===d.garage) ? d.garage : '';
    for (const c of cars) {
      const plate = owned.find(o => d.plates?.[o.sku] === c.key && product(o.sku).type === 'plate');
      if (plate) c.plate = product(plate.sku).name;
    }
    return { name:game.user(id).name, cars, garage, vip:vip?.sku, title:product(vip?.sku)?.name,
      featured:cars.find(c=>c.key===d.featured)?.key || cars[0]?.key };
  }
  function view(id) {
    const owned = orders().filter(o=>o.id===id && valid(o));
    return {ready:!!call, display:display(id), items:catalog.map(p=>{
      const mine=owned.find(o=>o.sku===p.sku);
      let unavailable=false;
      try { canBuy(id,p); } catch { unavailable=true; }
      return {...p, owned:!!mine, until:mine?.until, unavailable};
    })};
  }
  function equip(id,{sku,car}={}) {
    const d = db.displays[id] ||= {};
    if (car && !display(id).cars.some(c=>c.key===car)) error('Машина недоступна');
    if (sku === 'standard') d.garage='';
    else if (sku === 'feature' && car) d.featured=car;
    else {
      const p = product(sku);
      if (!p || !orders().some(o=>o.id===id && o.sku===sku && valid(o))) error('Нет покупки');
      if (p.type==='plate') {
        d.plates ||= {};
        for (const k in d.plates) if (d.plates[k]===car) delete d.plates[k];
        if (car) { d.plates[sku]=car; d.featured=car; }
        else delete d.plates[sku];
      } else if (p.type==='car') d.featured='edition-'+sku;
      else d[p.type]=sku;
    }
    save();
  }
  async function invoice(id,sku) {
    if (!call || !/^tg\d+$/.test(id)) error('Оплата временно недоступна');
    const p=product(sku);
    canBuy(id,p);
    for (const [k,o] of Object.entries(db.orders)) {
      if (o.status==='new' && o.expires<=now()) delete db.orders[k];
      else if (o.id===id && o.sku===sku && o.status==='new') {
        if (o.url) return o.url;
        error('Счёт создаётся');
      }
    }
    const payload=randomUUID();
    const order=db.orders[payload]={id,sku,price:p.price,status:'new',expires:now()+900000};
    try {
      const url=await call('createInvoiceLink',{title:p.name,description:
        'РАЗБОРКА · Оформление без игровых преимуществ. '+(p.days?'30 дней, без автопродления.':'Бессрочно.'),
        payload,currency:'XTR',provider_token:'',prices:[{label:p.name,amount:p.price}]});
      if (!/^https:\/\/t\.me\//.test(url)) error('Нет счёта');
      order.url=url;
      save();
      return url;
    } catch { delete db.orders[payload]; error('Не удалось создать счёт Telegram'); }
  }
  function matching(id,payment) {
    const o=db.orders[payment.invoice_payload];
    return o && o.id===id && payment.currency==='XTR' && payment.total_amount===o.price ? o : null;
  }
  function check(id,q) {
    const o=matching(id,q);
    if (!o || o.expires<=now() || (o.status!=='new' && o.query!==q.id) ||
        !['new','checking'].includes(o.status)) error('Счёт недействителен');
    canBuy(id,product(o.sku),o);
    o.status='checking'; o.query=q.id; o.expires=now()+900000;
    save();
  }
  async function handle(update,api) {
    const q=update.pre_checkout_query;
    if (q) {
      let message;
      try { check('tg'+q.from.id,q); } catch { message='Товар занят или счёт истёк. Открой магазин заново.'; }
      try {
        await api('answerPreCheckoutQuery',{pre_checkout_query_id:q.id,ok:!message,error_message:message});
      } catch (err) {
        if (err.code !== 400) throw err;
        // Expired or previously answered queries cannot be acknowledged twice.
      }
      return true;
    }
    const m=update.message;
    if (!m || m.chat.type!=='private') return false;
    const id='tg'+m.chat.id;
    const pay=m.successful_payment || m.refunded_payment;
    if (pay) {
      const charge=key(pay.telegram_payment_charge_id);
      const o=matching(id,pay);
      if (m.refunded_payment) {
        if (o && o.charge===charge) o.status='refunded';
        db.charges[charge]='refunded'; save(); return true;
      }
      if (db.charges[charge]) { save(); return true; }
      let accept=o?.status==='checking';
      const p=product(o?.sku);
      try { canBuy(id,p,o); } catch { accept=false; }
      if (!accept) {
        try {
          await api('refundStarPayment',{user_id:m.chat.id,telegram_payment_charge_id:pay.telegram_payment_charge_id});
        } catch (err) {
          if (err.code !== 400) throw err;
          db.tickets.push({id,message:m.message_id,issue:'Проверить возврат',charge,at:now()});
          db.charges[charge]='review'; save();
          console.warn('Stars: требуется проверка возврата №'+db.tickets.length);
          return true;
        }
        db.charges[charge]='refunded'; save(); return true;
      }
      o.status='paid'; o.charge=charge; o.at=now();
      if (p.days) o.until=o.at+p.days*86400000;
      if (p.limit) {
        const used=new Set(orders().filter(x=>x.sku===p.sku && valid(x)).map(x=>x.serial));
        o.serial=1; while (used.has(o.serial)) o.serial++;
      }
      db.charges[charge]=pay.invoice_payload;
      const d=db.displays[id] ||= {};
      if (p.type==='car') d.featured='edition-'+p.sku;
      if (['vip','garage'].includes(p.type)) d[p.type]=p.sku;
      save();
      return true;
    }
    if (m.text === '/terms') {
      await api('sendMessage',{chat_id:m.chat.id,text:'Товары за Stars меняют только оформление. Покупки привязаны к аккаунту, без обмена и перепродажи. VIP Silver, Gold и Diamond действуют 30 дней без автопродления. Остальное — бессрочно. По вопросам оплаты и возврата напиши /paysupport и описание проблемы.'});
      return true;
    }
    if (/^\/paysupport(?:\s|$)/.test(m.text||'')) {
      const issue=m.text.slice(11).trim();
      if (issue && !db.tickets.some(t=>t.id===id && t.message===m.message_id)) {
        db.tickets.push({id,message:m.message_id,issue:issue.slice(0,1000),at:now()}); save();
        console.log('Stars: обращение №'+db.tickets.length);
      }
      await api('sendMessage',{chat_id:m.chat.id,text:issue?'Обращение по оплате сохранено.':
        'Опиши проблему после команды /paysupport, укажи товар и дату покупки. Не отправляй пароли и коды.'});
      return true;
    }
    return false;
  }
  function badges(rows) {
    const map = new Map();
    for (const o of orders()) {
      if (valid(o) && product(o.sku).type==='vip' && (!map.has(o.id) || db.displays[o.id]?.vip===o.sku)) map.set(o.id,o.sku);
    }
    return rows.map(r=>({...r,vip:map.get(r.id),title:product(map.get(r.id))?.name}));
  }
  return {view,display,equip,invoice,handle,badges,connect:fn=>{call=fn;}};
}
module.exports={makeShop};
