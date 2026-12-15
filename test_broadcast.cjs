'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url'),fs=require('node:fs');
const root=path.resolve(process.argv[2]||'web');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1340,height:862}});
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.route('https://**',r=>r.abort());
 await page.addInitScript(()=>{
   window.results=[];window.heard=[];
   window.fetch=async uri=>({ok:true,json:async()=>uri==='/stage-table'?{error:'test'}:[]});
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
     getVoices:()=>['実況者','解説者'].map(name=>({name,lang:'ja-JP',localService:true})),cancel(){},speak(u){heard.push({line:u.text,rate:u.rate});u.onend()}
   }});
   window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
   window.chrome.webview={postMessage:o=>results.push(o),addEventListener(){}};
 });
 await page.goto(pathToFileURL(path.join(root,'index.html')).href);
 const stats=await page.evaluate(()=>{
   const ok=(value,n)=>{if(!value)throw Error(n+' '+JSON.stringify(results.at(-1)))};
   const sums=[19960,18755,18399,17970,17930,17870,17650,17303,16610,14492,14437,14017,13100,13050,11580,7600];
   let cells=0;
   Durability.names.forEach((a,i)=>{
     const row=Durability.names.map(b=>Durability.max(a,b));
     cells+=row.filter(Boolean).length;
     ok(row.reduce((n,y)=>n+y,0)===sums[i],a+' total');
     for(const b of Durability.names)for(const stage of stages){
       const f=Opening.forMatch(a,b,stage.name),r=Opening.forMatch(b,a,stage.name);
       ok(f.map===-r.map&&f.match===-r.match,'symmetry '+a+' '+b);
     }
   });
   ok(cells===254&&Durability.max('バルバドス','バルバロス')===null,'missing cells');
   ok(Durability.max('ライデン','ドルドレイ')===1550&&Durability.max('アジム','スペシネフ')===425,'5.66');
   ok(Durability.impact(100,800)>Durability.impact(100,1200),'impact');
   ok(Opening.forMatch('ライデン','テムジン','AIRPORT').match===30,'opening');
   ok(Opening.forMatch('テムジン','ライデン','AIRPORT').match===-30,'reverse');
   ok(Opening.forMatch('ライデン','テムジン','SPACE_DOCK').map===0,'blank stage');
   ok(Opening.forMatch('ライデン','','SPACE_DOCK').match===0,'unknown');
   ok(machines.map(abbreviated).join('/')==='ライデン/シュタ/グリ/テム/テンパチ/バル/エンジェ/スペ/ストライカー/バトラー/コマンダー/サイファー/フェイ/ドル/アジム','abbreviations');
   const select=(id,v)=>{$(id).value=v;$(id).onchange()};
   select('me','テムジン');select('foe','テムジン');select('stage','AIRPORT');
   ok(results.at(-1).position===50&&$('score').textContent==='0点','even');
   select('foe','ライデン');ok(results.at(-1).position>50&&$('panel').dataset.side==='foe','blue');
   select('me','ライデン');select('foe','テムジン');ok(results.at(-1).position<50&&$('panel').dataset.side==='me','red');
   ok(results.at(-1).value===40&&results.at(-1).position===30,'linear gauge');
   const testRows=Object.fromEntries(stages.map(({name})=>[name,{}]));
   testRows.AIRPORT={ライデン:3,テム:-2};testRows.WATER_FRONT={アジム:0};
   acceptMatrix({rows:testRows,headers:shortNames});render();
   ok(results.at(-1).value===45&&$('matrixStatus').innerText.includes('3 / 240'),'signed stage');
   select('me','テムジン');select('foe','ライデン');ok(results.at(-1).value===-45,'reverse stage');
   select('stage','SPACE_DOCK');ok(results.at(-1).value===-40,'blank row');
   select('stage','AIRPORT');
   $('match').value=0;$('map').value=0;render();ok(results.at(-1).value===-40,'zero corrections preserve the diagram and opening');
   select('me','バルシリーズ');select('foe','スペシネフ');select('stage','SANCTUARY');
   $('match').value=2;$('map').value=1;
   vid='cFqGB3krb9U';playing=true;$('voice').checked=true;$('guide').checked=false;
   const out=()=>results.at(-1);
   function step(at,hp,clockValue){
     t=at;autoSec=clockValue;autoAt=Date.now();clockTime=t;
     observe(hp);observe(hp);followRounds(hp,clockValue);prior=clockValue;render();
     return out().headline+' '+out().analysis;
   }
   newMatch();life=last=null;stable=0;
   const intro=step(0,[100,100],80);
   ok(intro.includes('サンクチュアリ')&&intro.includes('バル視点')&&intro.includes('相手はスペ')&&intro.split('バル').length===2&&intro.includes('相性')&&out().value===-2,'intro');
   for(let n=1;n<20;n++)step(n,[100,100],80-n);
   const sixty=step(20,[100,100],60);
   ok(sixty.includes('60秒'),'sixty');
   for(let n=21;n<=40;n++)step(n,[100,100],80-n);
   ok(!heard.some(x=>/ドロー|引き分け/.test(x.line)),'no draw at 40');
   const firstDraw=step(41,[100,100],39);
   ok(firstDraw.includes('ドロー'),'draw only after half');
   step(42,[100,100],38);
   ok(heard.filter(x=>/ドロー|引き分け/.test(x.line)).length===1,'only once');
   const changed=step(43,[90,100],37);
   ok(changed.includes('試合が動いた。'),'static to active');
   for(let n=44;n<50;n++)step(n,[90,100],80-n);
   const thirty=step(50,[90,100],30);
   ok(thirty.includes('30秒')&&!thirty.includes('バル')&&thirty.includes('攻め'),'trailing side');
   step(51,[90,100],30);step(52,[90,100],29);
   ok(heard.filter(x=>x.line.includes('30秒')).length===1,'no repeat');
   const at29=out().value;
   step(71,[90,100],9);ok(out().value<at29&&!out().final,'pressure');
   step(79,[70,98],1);ok(!out().final,'in play');
   step(80,[70,98],0);step(80.3,[70,98],0);
   ok(!out().final,'unconfirmed zero');
   finishByTime(life);render();
   ok(out().value===-100&&out().position===100&&out().score==='スペシネフ 勝利','time up');
   for(let i=0;i<4;i++)step(86+i*.25,[100,100],80);
   ok(out().value===-2&&!out().final,'end cleared');
   ok(out().headline.includes('第2ラウンド')&&!/スペ|先に取られ|先取|一本|勝利/.test(out().analysis),'no second call at next opening');
   newMatch(); // A first-winner cue with no preceding result still has context.
   const winning=introduce(87,2,'me',evaluate(null));
   ok(!winning.msg[1].includes('バル')&&winning.msg[1].includes('先取')&&winning.msg[1].includes('連取'),'round two leading');
   const uncertain=introduce(87,2,'unknown',evaluate(null));
   ok(!/先取|連取/.test(uncertain.msg.join('')),'unknown result');
   newMatch();life=last=null;stable=0;
   step(90,[100,100],80);step(91,[99,100],79);
   for(let n=92;n<=132;n++)step(n,[99,100],170-n);
   ok(heard.filter(x=>/ドロー|引き分け/.test(x.line)).length===1,'no draw at 99');
   step(138,[74,90],32);step(139,[72,88],31);
   const busy=step(140,[68,88],30);
   ok(!busy.includes('30秒'),'do not call time over action');
   step(141,[68,88],29);
   step(145,[68,88],25);
   const next=step(146,[68,80],24);step(150,[68,80],20);
   const another=step(151,[68,78],19);step(152,[68,70],18);
   ok(next!==out().headline+' '+out().analysis,'line variation');
   const all=results.map(o=>[o.left,o.right,o.reason,o.headline,o.detail,o.analysis].join(' ')).join(' ');
   ok(!/残り体力|体力|%|％/.test(all+$('history').textContent),'no HP display');
   ok(heard.length>6&&heard.every(o=>o.rate===1.5&&!/体力|％|%|テムジン|スペシネフ|バルバドス/.test(o.line)),'voice and aliases');
   const repeat=heard.length,entries=$('history').childElementCount;
   for(let i=0;i<12;i++)render();
   ok(heard.length===repeat&&$('history').childElementCount===entries,'no duplicates');
   return {cells,intro,sixty,firstDraw,changed,thirty,winning:winning.msg[1],entries};
 });
 console.log(stats);
 const shots=JSON.parse(fs.readFileSync(path.join(root,'../match-data/cFqGB3krb9U.json'),'utf8').replace(/^\uFEFF/,''));
 console.log(await page.evaluate(data=>{
   const ok=(value,n)=>{if(!value)throw Error(n+' '+JSON.stringify(results.at(-1)))};
   newMatch();life=last=null;stable=0;
   resetHistory();segments=data;$('autoTech').checked=true;
   $('url').value='https://youtu.be/cFqGB3krb9U?t=41';
   $('empty').style.display='none';
   const show=at=>{t=at;render();const o=results.at(-1);return o.headline+' '+o.analysis};
   const fired=show(41.34);ok(fired.includes('スペ')&&fired.includes('大玉'),'orb');
   const received=show(41.88);ok(received.includes('バル')&&received.includes('スペの大玉')&&!received.includes('推定')&&received.includes('ダウン'),'impact');
   ok($('history').childElementCount===2,'two events');
   show(42);show(42.2);ok($('history').childElementCount===2,'same event');
   const video=$('screen').getBoundingClientRect(),caption=$('cast').getBoundingClientRect();
   ok(caption.width>200&&caption.top>video.y+video.height/2&&caption.bottom<=video.bottom+1&&parseFloat(getComputedStyle($('analysis')).fontSize)>=20,'overlay');
   const clicks=[];ready=true;player={seekTo:x=>clicks.push(x),playVideo(){},getCurrentTime(){return t}};
   $('history').querySelector('button').click();
   ok(clicks[0]===41.8,'seek');
   ready=false;
   return {fired,received};
 },shots));
 await page.waitForTimeout(300);
 await page.screenshot({path:'verification/broadcast.png'});
 await page.setViewportSize({width:931,height:630});
 assert.equal(await page.evaluate(()=>document.body.scrollWidth>innerWidth||$('journal').getBoundingClientRect().bottom>innerHeight),false);
 await page.screenshot({path:'verification/broadcast-small.png'});
 console.log(await page.evaluate(()=>{
   const ok=(v,name)=>{if(!v)throw Error(name+' '+JSON.stringify(results.at(-1)))};
   $('clearHistory').click();render();ok(!$('history').childElementCount,'clear');
   const test=(labels,drop,step=1)=>{
     newMatch();segments=[];t=209;life=last=null;stable=0;$('bullets').value=labels;
     observe([100,100]);observe([100,100]);render();
     t+=step;$('bullets').value='';observe(drop);observe(drop);render();
     return results.at(-1).analysis;
   };
   const single=test('敵大玉',[87,100]);ok(single.includes('大玉')&&!single.includes('推定'),'single');
   ok(!test('敵大玉、敵鬼火',[87,100]).includes('大玉'),'ambiguous');
   ok(!test('敵大玉',[100,87]).includes('大玉'),'own');
   ok(!test('敵大玉',[87,100],2).includes('大玉'),'expired');
   newMatch();life=[42,63];seen=Date.now();t=218;autoAt=Date.now();autoSec=2;
   segments=[{from:218,to:219,me:{lastChanceMissed:true}}];
   render();ok(results.at(-1).value===-100&&results.at(-1).headline.includes('最後の一手'),'confirmed miss');
   t=219.4;render();ok(results.at(-1).value===-100,'confirmed miss stays');
   t=219.5;life=[42,38];render();ok(!results.at(-1).final&&results.at(-1).value>0,'late reversal');
   newMatch();segments=[];life=[75,81];autoSec=5;autoAt=seen=Date.now();
   const toggle=()=>window.dispatchEvent(new KeyboardEvent('keydown',{altKey:true,code:'KeyM'}));
   render();const unmarked=results.at(-1).value,priorEntries=$('history').childElementCount;
   toggle();ok(results.at(-1).final&&results.at(-1).value===-100,'manual last miss');
   toggle();ok(results.at(-1).value===unmarked&&!results.at(-1).final&&$('history').childElementCount===priorEntries,'remove manual miss');
   newMatch();segments=[];life=null;vid=sample;$('guide').checked=true;
   for(const [at] of demo){
     t=at;render();const o=results.at(-1);
     ok(!/体力|[％%]|テムジン/.test(o.headline+o.analysis),'cue '+at);
   }
   window.YT={Player:function(){}};
   manual.clear();$('me').value=$('foe').value='';$('autoStage').checked=true;
   openVideo('iqNsamP2bkM');
   ok(!$('history').childElementCount&&$('cast').hidden,'new video');
   return 'Hit attribution, guide, history and video switching passed.';
 }));
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
