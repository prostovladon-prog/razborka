'use strict';
const assert = require('node:assert/strict');
const {makeShop} = require('../server/shop');
const {createServer} = require('../server');
(async()=>{
  let now=Date.now(), stored;
  const g=createServer({testFixtures:false});
  g.seed();
  g.login('tg1','Alex'); g.login('tg2','Ivan');
  const before=g.snapshot('tg1');
  const shop=makeShop(g,()=>{stored=g.exportState();},()=>now);
  assert.equal(shop.view('tg1').items.length,19);
  assert.throws(()=>shop.equip('tg1',{sku:'museum'}));
  const calls=[];
  const api=async (method,data)=>{
    calls.push({method,data});
    if (method==='createInvoiceLink') return 'https://t.me/$'+data.payload;
    return true;
  };
  shop.connect(api);
  const order=async(id,sku)=>{
    const url=await shop.invoice('tg'+id,sku);
    const payload=url.split('$')[1];
    return {id:payload,from:{id},currency:'XTR',invoice_payload:payload,total_amount:stored.db.shop.orders[payload].price};
  };
  async function check(q,ok) {
    await shop.handle({pre_checkout_query:q},api);
    assert.equal(calls.at(-1).data.ok,ok);
  }
  const pay=(q,refund=false)=>shop.handle({message:{chat:{type:'private',id:q.from.id},
    [refund?'refunded_payment':'successful_payment']:{...q,telegram_payment_charge_id:'txn'+q.id}}},api);
  const plate=await order(1,'p6'), rival=await order(2,'p6');
  await check({...plate,total_amount:1},false);
  await check({...plate,from:{id:2}},false);
  await check({...plate,currency:'USD'},false);
  await check(plate,true); await check(rival,false);
  await pay(plate); await pay(plate);
  assert.equal(Object.keys(stored.db.shop.charges).length,1);
  for(const sku of ['diamond','museum','chiron','e36']){
    const q=await order(1,sku);await check(q,true);await pay(q);
  }
  shop.equip('tg1',{sku:'p6',car:'edition-chiron'});
  const d=shop.display('tg1');
  assert.equal(d.garage,'museum');assert.equal(d.vip,'diamond');
  assert.equal(d.cars[0].plate,'А777АА 777');assert.equal(d.cars[0].serial,1);
  assert(!('balance' in d));assert(!('orders' in d));
  assert.throws(()=>shop.equip('tg2',{sku:'feature',car:'edition-e36'}));
  assert.equal(g.snapshot('tg1').balance,before.balance);
  assert.deepEqual(g.snapshot('tg1').stats,before.stats);
  assert.deepEqual(g.snapshot('tg1').cars,before.cars);
  assert.throws(()=>g.listCar({userId:'tg1',carId:'edition-chiron',price:1,key:'blocked'}));
  const restored=createServer({testFixtures:false}); restored.importState(stored);
  assert.deepEqual(makeShop(restored,()=>{}).display('tg1'),d);
  await pay(plate,true);await pay(plate);
  assert(!shop.display('tg1').cars[0].plate);
  assert(!shop.view('tg2').items.find(x=>x.sku==='p6').unavailable);
  now+=31*86400000;
  assert.equal(shop.display('tg1').vip,undefined);
  console.log('Stars: orders, exclusive plates, refunds, VIP expiry, showcase and economy checks passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
