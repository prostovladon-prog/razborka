'use strict';
const assert = require('node:assert/strict');
const {createServer} = require('../server.js');
const {subscriptionChecker} = require('../server/subscription.js');
const game = createServer({testFixtures:false,deferReferralRewards:true});
game.seed();
game.login('tg100','Boss');
const code = game.invite('tg100').code;
assert.throws(()=>game.applyRef({userId:'tg100',code,key:'self'}));
for (let i=1;i<=10;i++) {
  const userId='tg'+(100+i);
  game.login(userId,'Friend'+i);
  game.applyRef({userId,code,key:'link'+i});
  assert.throws(()=>game.applyRef({userId,code,key:'repeat'+i}));
  assert.equal(game.invite('tg100').count,i-1);
  const {car}=game.claimStarter({userId,modelId:'2107',slotKey:'kuzov',key:'starter'+i});
  for (const slotKey of ['engine','gearbox','suspension','wheels']) {
    const def=slotKey+(slotKey==='wheels'?'_all_1':'_ru_1');
    const partId=game.devGivePart(userId,def,'inventory');
    const params={userId,carId:car.id,slotKey,partId,key:partId};
    game.installPart(params);
    game.installPart(params);
  }
  assert.equal(game.user(userId).balance,120000);
  assert.equal(game.invite('tg100').count,i);
}
assert.equal(game.user('tg100').balance,1090000);
assert.equal(game.user('tg100').title,'БРИГАДИР');
assert.equal(game.invite('tg100').bonus,.2);
(async()=>{
  let status='left';
  const claim=subscriptionChecker('test',async(url,req)=>{
    assert.deepEqual(JSON.parse(req.body),{chat_id:'@Razborkaappchanel',user_id:100});
    return {json:async()=>({ok:true,result:{user:{id:100},status}})};
  });
  await assert.rejects(claim(game,'tg100'),/подпишись/);
  await assert.rejects(claim(game,'test-100'),/Telegram/);
  status='member';
  const results=await Promise.allSettled([claim(game,'tg100'),claim(game,'tg100')]);
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
  game.importState(game.exportState());
  await assert.rejects(claim(game,'tg100'),/уже получен/);
  assert.equal(game.user('tg100').balance,1115000);
  console.log('Ten referrals, milestones and single channel payout passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
