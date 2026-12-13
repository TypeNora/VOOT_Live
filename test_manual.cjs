'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]||'web');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:931,height:630}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://**',r=>r.abort());
 await page.addInitScript(()=>{
   window.fetch=async path=>({ok:true,json:async()=>path==='/stage-table'?{headers:shortNames,rows:Object.fromEntries(stages.map(s=>[s.name,{}]))}:[]});
   window.heard=[];
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
     getVoices:()=>['実況者','解説者'].map(name=>({name,lang:'ja-JP',localService:true})),cancel(){},speak(u){heard.push(u.text);u.onend()}
   }});
   window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
   window.chrome.webview={postMessage:o=>window.latest=o,addEventListener(){}};
 });
 await page.goto(pathToFileURL(path.join(root,'index.html')).href);
 console.log(await page.evaluate(()=>{
   const ok=(value,label)=>{if(!value)throw Error(label+' '+JSON.stringify(latest)+' '+heard.slice(-2))};
   const headline=()=>latest.headline,all=()=>headline()+' '+latest.analysis;
   $('autoStage').checked=false;$('autoTime').checked=false;$('guide').checked=false;$('voice').checked=true;
   const resetPair=(me='バルシリーズ',foe='テムジン')=>{
     playing=true;vid='manual_test';t+=10;
     $('me').value=me;$('foe').value=foe;$('stage').value='AIRPORT';
     $('match').value=0;$('map').value=0;$('sec').value=60;$('dist').value='';$('bullets').value='';
     camera={id:vid,told:abbreviated(me)};life=last=null;stable=0;segments=[];vision.clear();newMatch();resetHistory();
     scriptLines=new ScriptLines();clearTime();render();heard.length=0;
   };
   const sampleBars=(values,dt=.25)=>{
     t+=dt;observe(values);observe(values);render();
   };
   // The detailed controls still use the automatic HP-based path.
   const check=(i,label)=>{
     queueMove(i,label,'button/'+i+'/'+label);render();
     return latest.analysis;
   };
   const select=(i,label)=>[...$(i?'techFoe':'techMe').children].find(button=>button.value===label).click();
   const confirm=outcome=>$('techOutcome').querySelector('[data-outcome="'+outcome+'"]').click();
   const down=i=>$('techOutcome').querySelector('[data-down="'+i+'"]').click();
   const inactive=()=>[...$('techOutcome').querySelectorAll('[data-outcome]')].every(b=>b.disabled);
   resetPair();sampleBars([80,80]);
   ok([...$('techList').querySelectorAll('legend')].map(el=>el.textContent).join('/')==='自機の攻撃/相手の攻撃','attack labels');
   ok($('techChoice').textContent==='攻撃を選んでから結果を指定','attack prompt');
   ok(inactive()&&!$('techOutcome').querySelector('[data-down]:disabled'),'standalone down');
   const untouched=[latest.value,latest.gainEpoch,latest.gains.join(),life.join()];
   for(const i of [0,1]){
     const calls=new Set();
     for(let j=0;j<8;j++){
       const before=heard.length;
       down(i);
       ok(!headline()&&latest.analysis.includes('ダウン')&&!/(相手|こちら|自分|自機)/.test(latest.analysis)&&
          heard.length===before+1&&heard.at(-1).includes('ダウン'),'single down '+i+' '+j);
       calls.add(latest.analysis);
       ok(!roundInfo.done&&!latest.final&&!checkedMoves(i).length&&inactive()&&
          JSON.stringify(untouched)===JSON.stringify([latest.value,latest.gainEpoch,latest.gains.join(),life.join()]),'down no score or KO');
     }
     ok(calls.size===8,'down rotation');
   }
   const before=heard.length,previous=latest.analysis;
   select(1,'バスター');select(0,'ラピッド');
   ok(!inactive()&&$('techChoice').textContent.includes('自機')&&$('techChoice').textContent.includes('ラピッド')&&
      $('techList').querySelectorAll('[aria-pressed="true"]').length===1&&heard.length===before&&latest.analysis===previous,'select and change silently');
   select(0,'ラピッド');ok(inactive()&&heard.length===before,'cancel silently');
   select(0,'マイン');down(1);
   ok(!inactive()&&roundInfo.selectedMove.label==='マイン'&&latest.analysis.includes('ダウン'),'down during selection');
   confirm('ready');
   ok(inactive()&&readyMove(0)==='マイン'&&!checkedMoves(0).length&&!latest.gains[0]&&
      /狙って/.test(latest.analysis)&&!/弾|散ら|ヒット|外れ/.test(latest.analysis)&&latest.gainEpoch===untouched[1],'ready only');
   select(0,'マイン');confirm('hit');
   ok(checkedMoves(0).includes('マイン')&&!readyMove(0)&&/ヒット/.test(latest.analysis)&&latest.gains[0].includes('マイン'),'hit without hp loss');
   sampleBars([80,60]);
   select(0,'マイン');confirm('miss');
   ok(!checkedMoves(0).length&&latest.analysis.includes('外れ')&&!latest.analysis.includes('ヒット')&&!latest.gains[0].includes('マイン'),'miss overrides drop');
   select(1,'バスター');confirm('hit');
   ok(latest.analysis.includes('テム、バスターがヒット')&&!headline(),'enemy hit');
   select(1,'サーフィンラム');confirm('ready');
   ok(readyMove(1)==='サーフィンラム'&&!latest.analysis.includes('ヒット'),'other ready');
   select(1,'サーフィンラム');confirm('miss');ok(!readyMove(1),'miss consumes ready');
   select(0,'リフレ');confirm('ready');ok(conditions().me.readyMoves.includes('リフレクトレーザー'),'reflect route');
   select(0,'近接');$('swap').click();ok(inactive()&&readyMove(1)==='リフレ','swap discards selection only');
   select(0,'前ビ');beginRound(2,'me');render();ok(inactive()&&!readyMove(1),'round clears selection and ready');
   resetPair();select(0,'近接');confirm('hit');
   ok(latest.analysis.includes('近接がヒット'),'manual HIT without bars');
   resetPair();sampleBars([80,80]);t+=.2;observe([80,50]);select(0,'近接');confirm('miss');
   ok(!roundInfo.waitingMove&&latest.analysis.includes('外れた'),'explicit outcome bypasses pending read');
   resetPair();sampleBars([80,80]);select(0,'近接');playing=false;render();
   ok([...$('techOutcome').querySelectorAll('button')].every(b=>b.disabled),'pause guards');
   playing=true;roundInfo.replay=makeCall(t,'リプレイ');render();
   ok([...$('techOutcome').querySelectorAll('button')].every(b=>b.disabled),'replay guards');
   delete roundInfo.replay;finishRound('me','ko');render();
   ok([...$('techOutcome').querySelectorAll('button')].every(b=>b.disabled),'round result guards');
   const attack=(i,first,second,label)=>{
     resetPair();sampleBars(first);sampleBars(second);
     return check(i,label);
   };
   ok(attack(0,[80,80],[80,79],'近接').startsWith('近接がヒット。'),'one point');
   ok(heard.at(-1).includes('近接がヒット。'),'spoken');
   ok(check(0,'前ビ').includes('外れた'),'same damage not counted twice');
   ok(attack(1,[80,80],[76,80],'空前ボム').startsWith('テム、空前ボムがヒット。'),'other hits');
   ok(attack(0,[80,80],[76,80],'デルタエンド').includes('外れた'),'wrong bar');
   ok(attack(1,[80,80],[80,78],'前スラ').includes('外れた'),'reverse wrong bar');
   ok(attack(0,[80,80],[73,70],'ハウス（攻撃）').includes('ハウスがヒット'),'both hit');
   ok(check(1,'バスター').includes('ヒット'),'other hit still available');
   ok(attack(0,[80,80],[80,80],'ハウス（攻撃）').includes('外れた'),'house whiff');
   ok(attack(0,[80,80],[80,73],'ハウス（防御）').includes('しのいで'),'defense');
   $('techMe').querySelector('[value="ラピッド"]').click();
   $('techOutcome').querySelector('[data-outcome="ready"]').click();
   ok(latest.analysis.includes('狙って')&&!all().includes('ヒット'),'ready');
   ok(check(0,'ウニ').includes('ヒット')&&latest.analysis.includes('弾'),'spread');
   resetPair();ok(check(0,'デルタエンド').startsWith('デルタエンド。'),'unreadable bars');
   resetPair();sampleBars([77,66]);ok(check(0,'近接').startsWith('近接。'),'first visible pair is a baseline');
   resetPair();sampleBars([80,80]);sampleBars([80,74]);sampleBars([80,74],.75);sampleBars([80,74],.76);
   ok(check(0,'近接').includes('外れた'),'expired hit');
   resetPair();sampleBars([80,80]);sampleBars([80,74]);t+=1.6;
   ok(check(0,'近接').startsWith('近接。'),'stale bars');
   resetPair();sampleBars([80,80]);sampleBars([80,74]);$('swap').click();
   ok(!check(1,'近接').includes('ヒット'),'swap reset');
   resetPair();sampleBars([80,80]);sampleBars([80,74]);beginRound(2,'me');render();
   ok(!check(0,'近接').includes('ヒット'),'round reset');
   resetPair();sampleBars([80,80]);t+=.3;observe([80,60]);check(0,'近接');
   ok(!all().includes('外れ')&&roundInfo.waitingMove,'wait for confirmation');
   t+=.25;observe([80,60]);render();
   ok(!headline()&&latest.analysis.startsWith('近接がヒット。')&&heard.filter(s=>s.includes('近接がヒット')).length===1,'confirmed delayed');
   resetPair();sampleBars([80,80]);t+=.3;observe([80,64]);check(0,'近接');beginRound(2,'me');render();
   sampleBars([80,64]);ok(!heard.some(s=>s.includes('近接がヒット')),'new round clears pending hit');
   for(const [name,hp] of [['フェイイェンKn',30]]){
     resetPair('テムジン',name);sampleBars([80,80]);sampleBars([80,hp]);
     ok(check(0,'バスター').startsWith('バスター。'),'guarded health change '+name);
   }
   resetPair();sampleBars([80,80]);sampleBars([74,80]);
   select(1,'近接');confirm('hit');
   ok(!headline()&&latest.analysis.includes('近接がヒット'),'detail action');
   ok(!$('autoTech').checked,'default off');
   resetPair();sampleBars([80,80]);
   segments=[{from:t,to:t+5,me:{used:'デルタエンド',deltaTrapped:true},foe:{used:'カッター'}}];
   roundInfo.deltaInput={i:0,at:t};render();sampleBars([80,73]);
   ok(!/デルタ|カッター/.test(all()+heard.join('')),'no automatic announcements');
   ok(check(0,'デルタエンド').includes('ヒット'),'manual Delta not suppressed');
   resetPair();sampleBars([80,80]);segments=[{from:t,to:t+1,me:{fieldCount:5,estimated:true}}];render();
   ok(headline().includes('弾')&&!/ウニ|マイン/.test(all()),'spread without names');
   resetPair('スペシネフ','テムジン');sampleBars([80,80]);
   segments=[{from:t,to:t+1,me:{shots:{orb:1},estimated:true}}];render();
   sampleBars([80,75]);ok(!/大玉/.test(all()+heard.join('')),'no autolinked hit');
   segments=[{from:t,to:t+1,foe:{hitBy:'大玉',situation:'大玉が当たりました。'}}];render();
   ok(!/大玉/.test(all()+heard.join('')),'no stored hit name');
   resetPair();$('dist').value=99;sampleBars([80,80]);
   ok(headline().includes('近接間合い')&&!latest.analysis&&!heard.join('').includes('旋回'),'range only');
   const recaps=(duration,dist,gap=false)=>{
     resetPair();$('dist').value=dist;sampleBars([90,90]);
     const start=t+.25;
     for(let j=0;j<=duration*4;j++){
       $('dist').value=gap&&j===10?151:dist;
       sampleBars([90,86-4*Math.floor(j/4)],.25);
     }
     ok(t===start+duration,'seconds');
     t+=1.7;render();
     ok(lastCall.kind==='recap','recap');
     return headline().includes('いろいろありましたが');
   };
   ok(!recaps(4.75,120)&&recaps(5,150)&&recaps(5,100),'5s boundary');
   ok(!recaps(6,151)&&!recaps(6,'')&&!recaps(6,120,true),'no long range or broken exchange');
   let pools=0,variantsTested=0;
   for(const me of machines){
     resetPair(me,me);
     for(const label of [...commonMoves,...quickMoves[me]]){
       const status=['強化','防御'].includes(moveKind(0,label));
       for(const i of [0,1])for(const outcome of status?['status','failed','ready']:['hit','miss','seen','ready']){
         const heads=new Set(),notes=new Set();
         for(let n=0;n<8;n++){
           stable=2;life=[70,70];barTime=t;seen=Date.now();
           const drops=[];if(outcome==='hit')drops[1-i]={at:t};
           roundInfo.moveLife=outcome==='seen'?null:{at:t,drops,compared:true};
           const [head,note]=checkedCall(i,label,outcome==='ready'?'ready':outcome==='failed'?'miss':undefined).msg;
           ok(head.includes(label.split('（')[0])&&note&&!head.includes('#')&&!note.includes('#'),'label '+label);
           if(outcome==='hit')ok(/ヒット|命中|入った|入りました|当て|捉え|決まった|通し|通りました|当たった/.test(head),'hit '+head);
           if(outcome==='miss')ok(/外れ|当た|届か|捉えきれ|入らない|ダメージなし/.test(head),'miss '+head);
           if(status||outcome==='ready')ok(!/外れ|ヒット/.test(head),'status');
           if(outcome==='ready')ok(/狙って/.test(head)&&!/散ら|まき|展開/.test(head),'ready '+head);
           heads.add(head);notes.add(note);
         }
         const variants=outcome==='ready'?3:8;
         ok(heads.size===variants&&notes.size===variants,'individual rotation '+me+label+' '+outcome);
         pools++;variantsTested+=variants;
       }
     }
   }
   return {pools,variants:variantsTested};
 }));
 const ratings=await page.evaluate(()=>{
   const valid=(b,s)=>{if(!b)throw Error(s+' '+JSON.stringify(latest))};
   $('me').value='バルシリーズ';$('foe').value='ドルドレイ';$('stage').value='AIRPORT';
   $('dist').value='';$('sec').value=65;life=last=null;stable=0;newMatch();load(key());
   valid(val('weapon')===''&&evaluate(0).score===20,'unset');
   valid(evaluate(0).match===20&&matchNote(t,evaluate(0)).includes('有利'),'Table A');
   $('swap').click();valid(evaluate(0).match===-20&&matchNote(t,evaluate(0)).includes('バル'),'Table A reversed');$('swap').click();
   $('weapon').value=20;$('weapon').dispatchEvent(new Event('input',{bubbles:true}));
   valid(evaluate(0).score===40&&latest.gains[0].includes('武装補正 ＋20'),'signed addition');
   for(const seconds of [65,21,20,19,1]){
     $('sec').value=seconds;
     for(const lifeDelta of [-1,1]){
       const result=evaluate(lifeDelta);
       valid(result.items.find(([label])=>label==='ダイヤ')[1]===20,'fixed Table A');
       valid(result.items.find(([label])=>label==='武装補正')[1]===.5,'limited weapon bonus');
       if(seconds===65)valid(result.score===20.5+lifeDelta,'life and Table A');
     }
   }
   $('sec').value=65;
   $('swap').click();
   valid(val('weapon')==='-20'&&evaluate(0).score===-40,'draft reverse');$('save').click();
   $('stage').value='UNDERSEA_PLANT';load(key());
   valid(val('weapon')==='-20'&&evaluate(0).score===-40,'underwater form');$('swap').click();
   valid(val('weapon')==='20'&&evaluate(0).score===40,'opposite');
   $('foe').value='テムジン';load(key());valid(val('weapon')==='','other pair');
   return 'Weapon effects, stage independence, opposite views and fixed Table A passed.';
 });
 console.log(ratings);
 await page.reload();
 assert.equal(await page.evaluate(()=>{
   $('me').value='バルシリーズ';$('foe').value='ドルドレイ';load(key());
   return val('weapon');
 }),'20');
 const obs=await browser.newPage({viewport:{width:1920,height:1080}});
 obs.on('pageerror',e=>errors.push(e.message));
 await obs.route('http://127.0.0.1:18746/**',r=>{
   const url=new URL(r.request().url()).pathname;
   if(url==='/state')return r.fulfill({json:{on:true,gains:['','']}});
   return ['/obs.html','/style.css','/battle.js'].includes(url)?r.fulfill({path:root+url}):r.abort();
 });
 await obs.goto('http://127.0.0.1:18746/obs.html');
 await obs.evaluate(()=>busy=true);
 for(const p of [page,obs]){
   console.log(await p.evaluate(async()=>{
     const valid=(b,s)=>{if(!b)throw Error(s)};
     const wait=d=>new Promise(r=>setTimeout(r,d));
     const left=document.getElementById('gainMe'),right=document.getElementById('gainFoe');
     const targets=[left,right],paint=s=>targets.forEach(n=>GainLines.draw(n,s));
     const opacity=n=>+getComputedStyle(n).opacity;
     const pos=n=>n.getBoundingClientRect().top;
     const a='ダイヤ ＋3',b='ステージ ＋1',c='開幕 ＋2',d='体力差 ＋4';
     const rect=document.getElementById('screen')?.getBoundingClientRect()??{top:0,height:innerHeight};
     const mid=rect.top+rect.height/2;
     paint(a);
     for(const box of targets){
       const first=box.firstChild;
       valid(opacity(first)<.3,'transparent at first');
       valid(Math.abs(pos(first)+first.offsetHeight/2-mid)<2,'starts at middle');
     }
     await wait(170);
     for(const box of targets)valid(opacity(box.firstChild)>0&&opacity(box.firstChild)<1,'fade in');
     // Wait for the actual fade, which can start late on a busy renderer.
     await Promise.all(targets.flatMap(box=>box.firstChild.getAnimations()
       .filter(a=>a.effect.getKeyframes().some(k=>'opacity' in k)).map(a=>a.finished)));
     const y=targets.map(n=>pos(n.firstChild));
     paint([a,b].join('\n'));paint([a,b,c].join('\n'));
     for(const [i,box] of targets.entries()){
        const [first,next,last]=box.children;
        valid(pos(first)===y[i]&&pos(first)>pos(next)&&y[i]>mid,'fall in progress');
        valid(opacity(first)===1&&opacity(last)<.3,'only animate new text');
     }
     await wait(2480);
     for(const [i,box] of targets.entries()){
       const [first,next,last]=box.children;
       valid(pos(first)>y[i]&&pos(next)>pos(last)&&pos(first)>pos(next),'stack up');
       valid(Math.abs(first.getBoundingClientRect().bottom-box.getBoundingClientRect().bottom)<2,'land at bottom');
     }
     const overflow=[b,c,d].join('\n');
     paint(overflow);await wait(160);paint(overflow);
     for(const box of targets)valid(box.childElementCount===3&&opacity(box.firstChild)>0&&opacity(box.firstChild)<1,'fade out');
     await wait(360);
     for(const box of targets)valid([...box.children].map(n=>n.textContent).join('\n')===overflow&&box.childElementCount===3,'cap and order');
     for(const box of targets){
       const prev=box.lastChild;
       GainLines.draw(box,overflow,42);
       valid(!prev.isConnected&&opacity(box.firstChild)<.3,'new round resets even identical rows');
     }
     paint('');await wait(520);
     for(const box of targets)valid(!box.childElementCount,'clear');
     return 'Fall from center, bottom-up pile, fade in/out, no animation restart and max three rows per side passed.';
   }));
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
