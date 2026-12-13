const {chromium}=require('playwright'),assert=require('node:assert');
(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true});
try{
const p=await b.newPage({viewport:{width:1300,height:870}});
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
await p.route('https://**',r=>r.abort());
await p.goto(require('url').pathToFileURL(process.cwd()+'/'+(process.argv[2]||'web')+'/index.html').href);
console.log(await p.evaluate(()=>{
 if($('me').options.length!==16||$('foe').options.length!==16||$('stage').options.length!==17)throw Error('lists');
 $('me').value='バルシリーズ';$('foe').value='テムジン';$('stage').value='UNDERSEA_PLANT';$('stage').onchange();
 if(machine('me')!=='バルバロス'||$('autoStage').checked)throw Error('undersea');
 $('match').value=4;$('map').value=-3;
 for(const [k,a,b,p] of [['motion','歩き',null,3],['gauge','撃てる',null,-7],['dist','10','100',2],['sec','','5',4],['bullets','敵マイン',null,-3],['mine','2','',2]])add({k,a,b,p});
 $('save').click();load(key());
 const before=evaluate(null);autoTime.checked=false;
 Object.assign($('sec'),{value:3});$('mine').value=2;$('bullets').value='敵マイン';$('dist').value=50;$('motion').value='歩き';$('gauge').value='撃てる';
 const after=evaluate(10);
 add({k:'sec',a:'1',b:'60',p:6});
 const clockPoints=seconds=>evaluate(10,seconds).items.filter(([name])=>name===fields.sec).reduce((sum,[,n])=>sum+n,0);
 if(clockPoints(31)!==0||clockPoints(30)!==6||clockPoints(3)!==10)throw Error('time rule window');
 reset();
 // Table A -20, life +10, manual and stage +1, other rules +1.
 if(before.score!==-24||after.match!==-20||after.score!==-8)throw Error(JSON.stringify({before,after}));
 return [before,after,parseURL('https://youtube.com/live/I8DW4i2XQAw?si=foo')];
}));
await p.reload();
await p.evaluate(()=>{
 $('profiles').selectedIndex=1;$('profiles').onchange();
 if(evaluate(null).score!==-24||rules().length!==6)throw Error('profile');
 if(parseURL('https://bad.example/live/I8DW4i2XQAw'))throw Error('URL');
 const frame=document.createElement('canvas'); frame.width=480;frame.height=48;
 const g=frame.getContext('2d');
 g.fillStyle='#cf7005';g.fillRect(204,17,100,10);
 g.fillStyle='#00ca65';g.fillRect(204,30,88,6);
 function put(n,x){digits[n].forEach((v,j)=>{if(v)g.fillRect(x+j%10*2,18+Math.floor(j/10)*2,2,2)})}
 put(3,77); put(5,100);
 const data=g.getImageData(0,0,480,48).data;
 detect(data);detect(data);
 if(autoSec!==35||!life)throw Error('read '+autoSec+' '+life);
 observe([50,66]);observe([50,66]);
 if(!event||event.msg.join('').includes('ヒット'))throw Error('event');
});
await p.screenshot({path:'verification/layout-stage.png'});
console.log(await p.evaluate(async()=>{
 function check(ok,msg){if(!ok)throw Error(msg)}
 const select=(id,value)=>{$(id).value=value;$(id).onchange()};
 select('me','シュタインボック');select('foe','テムジン');
 reset(); t=12;
 const baseline=evaluate(null).score;
 segments=[{from:12,to:14,me:{shots:{melon:1}}}];
 render();check(!$('autoTech').checked&& !$('headline').textContent.includes('メロン')&&!$('analysis').textContent.includes('メロン')&&evaluate(null).score===baseline+5,'quiet scoring');
 $('autoTech').click();
 render();check($('reason').textContent.includes('🍈')&&$('headline').hidden&&$('analysis').textContent.includes('メロン')&&$('analysis').textContent.includes('緑')&&evaluate(null).score===baseline+5,'analysis');
 $('commentary').click();check($('headline').hidden&&!$('analysis').hidden,'analysis alone');
 $('insight').click();check($('analysis').hidden&&$('reason').hidden&&!$('panel').hidden,'meter only');
 $('meter').click();check($('panel').hidden,'all off');
 $('commentary').click();check($('panel').hidden&&$('cast').hidden&&$('headline').hidden&&$('analysis').hidden,'no tech in commentary alone');
 $('insight').click();$('meter').click();
 t=14;render();check(evaluate(null).score===baseline&&!$('reason').textContent.includes('🍈'),'expired');
 select('me','ライデン');$('dist').value=200;segments=[];
 const neutral=evaluate(null).score;check(!evaluate(null).factors.length,'unknown CW');segments=[{from:12,to:20,me:{cwFired:false}}];
 check(Math.abs(evaluate(null).score-neutral-3)<.001,'CW ready');
 $('dist').value=201;check(evaluate(null).score===neutral,'range');segments=[];
 $('profiles').selectedIndex=1;$('profiles').onchange();$('autoStage').click();
 check(val('stage')===''&&machine('me')==='バルシリーズ','auto clear');
 applyFloor('SPACE_DOCK');check(machine('me')==='バルバドス','ground');
 applyFloor('UNDERSEA_PLANT');check(machine('me')==='バルバロス'&&rules().length===6,'auto profile');
 $('match').value=6;$('match').dispatchEvent(new Event('input',{bubbles:true}));applyFloor('PUBLIC_PORT');
 check(val('match')==='6','preserve unsaved rule');
 select('stage','VERTEBRATE_SHAFT#05');applyFloor('UNDERSEA_PLANT');
 check(val('stage')==='VERTEBRATE_SHAFT#05','stage locked');
 const legacy=JSON.stringify(['バル・バドス','グリス・ボック','SPACE_DOCK']);
 saved[legacy]={hp:1,map:4,match:4};list();select('profiles',legacy);
 check(val('me')==='バルシリーズ'&&val('foe')==='グリスボック'&&evaluate(null).score===-37,'legacy spelling');
 const oldKey=JSON.stringify(['バル・バドス','グリス・ボック','SPACE_DOCK']);
 check(saved[oldKey]?.map===4,'legacy preserved');
 const storedKeys=Object.keys(saved);check(storedKeys.length===2,'unexpected saved values');
 check(!document.body.innerText.includes('脱衣中')&&!document.body.innerText.includes('巨大化成功'),'private rules');
 $('voice').checked=false;
 const speech=[];
 Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
  getVoices:()=>['実況者','解説者'].map(name=>({name,lang:'ja-JP',localService:true})),cancel(){speech.push('stop')},speak(u){speech.push(u.voice.name+u.text);u.onend()},speaking:false
 }});
 window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
 playing=true;vid='xxxxxxxxxxx';event=makeCall(t,'試合が動いた！','次の一手に注目です。');$('voice').click();
 check(speech.at(-2).startsWith('実況者')&&speech.at(-2).includes('試合が動いた。')&&speech.at(-1).includes('解説者次の一手'),'read enabled');
 for(const read of [true,false]){
   if($('voice').checked!==read)$('voice').click();
   for(const [showA,showB] of [[false,true],[false,false],[true,false],[true,true]]){
     const count=speech.length;
     if($('commentary').checked!==showA)$('commentary').click();
     if($('insight').checked!==showB)$('insight').click();
     check(speech.length===count,'switching captions does not interrupt speech');
     t+=1;event=makeCall(t,'実況テスト。','解説テスト。','impact');render();
     const lines=speech.slice(count).filter(s=>s!=='stop');
     check(lines.join('/')===(read?'実況者実況テスト。/解説者解説テスト。':''),'voice independent of captions '+lines);
     check($('headline').hidden!==showA&&$('analysis').hidden!==showB,'captions independent of voice');
   }
 }
 playing=false;vid='';event=null;
 const calls=[];window.YT={Player:function(node,opts){calls.push(opts);this.playVideo=()=>{};this.getCurrentTime=()=>0;this.loadVideoById=(id,start)=>calls.push({videoId:id,playerVars:{start}})}};
 manual.clear();$('me').value=$('foe').value='';$('autoStage').checked=true;
 acceptURL('https://youtu.be/eN9CPRCcftI?t=27');
 check(val('me')==='バルシリーズ'&&val('foe')==='スペシネフ'&&calls[0].playerVars.start===27,'URL card');
 calls[0].events.onReady();
 acceptURL('https://youtu.be/cEvxQTFycXM?t=59');
 check(val('foe')==='シュタインボック'&&calls[1].playerVars.start===59,'URL changes');
 select('me','アジム');acceptURL('https://youtu.be/DeDnlCQZgFg');
 check(val('me')==='アジム'&&val('foe')==='ライデン','manual priority');
 manual.clear();$('me').value=$('foe').value='';
 acceptURL('https://youtu.be/ALbptcERxiY?t=37');
 check(val('stage')==='UNDERSEA_PLANT'&&machine('me')==='バルバロス','initial chapter');
 acceptURL('https://youtu.be/ALbptcERxiY?t=240');
 check(val('stage')==='AIRPORT'&&machine('me')==='バルバドス','chapter seek');
 select('stage','SPACE_DOCK');acceptURL('https://youtu.be/iqNsamP2bkM?t=39');
 check(val('stage')==='SPACE_DOCK'&&val('foe')==='テムジン','manual stage overrides');
 $('autoStage').click();check(val('stage')==='UNDERSEA_PLANT','return auto mode');
 return 'commentary, speech, chapters, analysis, meter, time windows, legacy profiles, stage switching, URL cards passed';
}));
if(process.argv[2]&&require('node:fs').existsSync(process.argv[2]+'/maps/VERTEBRATE_SHAFT#05.jpg')){
 await p.evaluate(()=>{$('stage').value='VERTEBRATE_SHAFT#05';$('stage').onchange();$('showMap').click()});
 await p.locator('#mapImage').evaluate(img=>img.decode());
 assert.equal(await p.locator('#mapImage').evaluate(img=>img.naturalWidth),3850);
 await p.click('#closeMap');
}
await p.setViewportSize({width:930,height:630});
assert.equal(await p.evaluate(()=>document.body.scrollWidth>innerWidth),false);
const obs=await b.newPage({viewport:{width:1920,height:1080}});
let payload={left:'テムジン',right:'バルバロス',headline:'逆転！',analysis:'水中の攻防です。',reason:'ステージ +3',stageLabel:'UNDERSEA_PLANT（推定）',gains:['＋3：ステージ相性',''],value:3,score:'自機 ＋3点',on:true};
const root=process.cwd()+'/'+(process.argv[2]||'web');
await obs.route('http://127.0.0.1:18746/**',r=>{
  const path=new URL(r.request().url()).pathname;
  if(path==='/state')return r.fulfill({json:payload});
  if(['/obs.html','/obs.js','/style.css','/battle.js'].includes(path))return r.fulfill({path:root+path});
  return r.abort();
});
await obs.goto('http://127.0.0.1:18746/obs.html');
await obs.locator('#analysis').waitFor({state:'visible',timeout:2000});
assert.equal(await obs.locator('#stageLabel').textContent(),payload.stageLabel);
assert.equal(await obs.locator('#stageLabel').isVisible(),false);
assert.equal(await obs.locator('#gainMe').innerText(),'＋3：ステージ相性');
payload={...payload,headline:'',reason:'',analysis:''};
await obs.locator('#analysis').waitFor({state:'hidden',timeout:2000});
assert.equal(await obs.locator('#headline').isVisible(),false);
assert.equal(await obs.locator('#panel').isVisible(),true);
payload={...payload,on:false};
await obs.locator('#panel').waitFor({state:'hidden',timeout:2000});
console.log('OBS overlay checks passed.');
assert.deepStrictEqual(errors,[]);
}finally{await b.close()}
})()
