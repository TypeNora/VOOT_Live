'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={};
vm.runInNewContext(fs.readFileSync((process.argv[2]||'web')+'/battle.js','utf8')+
  '\nthis.readers={Battle,Opening,Durability,Comeback}',ctx);
const {Battle,Durability,Opening,Comeback}=ctx.readers;
const foe={name:'テムジン'};
const calc=(name,t,opts={},opp=foe,gap=20)=>Comeback.evaluate(-gap,-gap,t,[{name,...opts},opp]);
const weak='アファームドST';
for(const name of [...Durability.names,'バルシリーズ']){
  assert.ok(Comeback.options({name},foe,20).known);
  let prior=0;
  for(let t=80;t>=0;t--){
    const next=calc(name,t);
    if(t>30)assert.equal(next.score,-20,name+' no early weighting at '+t);
    else assert.ok(next.score<prior,name+' '+t);
    prior=next.score;
    assert.equal(Comeback.evaluate(20,20,t,[foe,{name}]).score,-prior,'reversed '+name);
    if(t>0)assert.ok(prior>-100&&!next.final);
  }
  assert.equal(prior,-100);
  const strength=t=>calc(name,t).score;
  assert.equal(strength(30.01),-20);
  assert.ok(strength(30)<strength(31)&&strength(29)<strength(30));
  assert.equal(Comeback.evaluate(6,0,14,[foe,{name}]).score,6);
  assert.equal(Comeback.evaluate(6,0,0,[foe,{name}]).score,0);
}
for(const name of ['ライデン','グリスボック'])assert.ok(calc(name,10).score>calc(weak,10).score);
assert.ok(calc(weak,10,{inMelee:true}).score>calc(weak,10,{inMelee:false}).score);
assert.ok(calc('ライデン',10,{bigReady:true}).score>calc('ライデン',10,{bigReady:false}).score);
assert.ok(calc('ライデン',10,{cwFired:false}).score>calc('ライデン',10,{cwFired:true}).score);
assert.ok(calc('エンジェラン',10,{wings:true,inMelee:true}).score>calc('エンジェラン',10,{inMelee:true}).score);
assert.ok(calc('シュタインボック',10,{melonHit:true}).score>calc('シュタインボック',10,{shots:{melon:1}}).score);
assert.ok(calc('シュタインボック',10,{}, {...foe,hitBy:'メロン'}).choice.includes('前ビ'));
assert.ok(!calc('シュタインボック',10,{}, {...foe,hitBy:'メロン',estimated:true}).choice.includes('前ビ'));
assert.ok(calc('アジム',10,{firepowerUp:true}).score>calc('アジム',10).score);
assert.ok(calc('フェイイェンKn',10,{heartHit:true}).score>calc('フェイイェンKn',10).score);
assert.ok(calc('ライデン',10,{netHit:true}).choice.includes('ダッシュ'));
assert.equal(calc(weak,null).score,-20);
assert.equal(calc('',15).score,-20);
assert.equal(calc(weak,1,{lastChanceMissed:true}).score,-100);
assert.equal(calc(weak,1,{missed:'近接コンボ',lockedFor:1.1}).score,-100);
for(const extra of [{estimated:true,lastChanceMissed:true},{missed:'近接コンボ',lockedFor:.2},
 {pendingHit:true,missed:'近接コンボ',lockedFor:1.5}, {bigReady:false,inMelee:false}]){
 assert.ok(calc(weak,1,extra).score>-100);
}
assert.ok(calc(weak,1,{}, {...foe,lastChanceMissed:true}).score>-100);
assert.ok(calc(weak,10,{moveDamage:{近接コンボ:40}}).score<calc(weak,10,{moveDamage:{近接コンボ:400}}).score);
assert.equal(Battle.read({now:1,me:{name:'バルバドス'},foe,labels:'自ラピッドレーザー'}).attacks[0][0].label,'ラピッドレーザー');
assert.equal(Opening.forMatch('ライデン','テムジン','AIRPORT',{AIRPORT:{ライデン:3,テムジン:-2}}).map,5);
console.log('All 15 VRs including both Bal forms, every count 80 through 0 in both directions, route conditions, combo, miss and timeout checks passed.');
