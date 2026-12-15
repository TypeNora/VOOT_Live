'use strict';
// Run with node test_cast2.cjs [web directory]. Works offline. No audible output.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]||'web');
const shared=fs.readFileSync('templates/共通実況.csv','utf8').trim().split(/\r?\n/).slice(1).map(row=>row.split(','));
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio']});
 try{
  const page=await browser.newPage({viewport:{width:1340,height:900}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',r=>r.abort());
  await page.addInitScript(()=>{
   window.fetch=async url=>({ok:true,json:async()=>url==='/stage-table'?{headers:shortNames,rows:Object.fromEntries(stages.map(({name})=>[name,{}]))}:[]});
   window.mainQueue=[];window.cues=[];window.frames=[];window.stops=0;
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
    getVoices:()=>['Ayumi','Haruka','Ichiro'].map(n=>({name:'Microsoft '+n+' - Japanese (Japan)',lang:'ja-JP',localService:true})),
    cancel(){window.stops++},speak(u){mainQueue.push(u)}
   }});
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
   window.chrome.webview={
    postMessage:m=>{if(m.rangeVoice!=='list'&&'rangeVoice' in m)cues.push(m.rangeVoice);if('on' in m)frames.push(m)},
    addEventListener:(event,fn)=>window.deliver=fn
   };
  });
  await page.goto(pathToFileURL(path.join(root,'index.html')).href);
  console.log(await page.evaluate(async shared=>{
   const ok=(v,why)=>{if(!v)throw Error(why)};
   const table=(name,rows)=>({file:'状況説明/'+name+'.csv',revision:'test',rows:rows.map((values,i)=>({values,line:i+2}))});
   const pairs=machines.flatMap(a=>machines.map(b=>[a,b,'']));
   const rows=[...machines.map(m=>table(m,[['全ステージ','']])),table('距離別',[['共通','','','','']]),table('組み合わせ別',pairs),table('共通実況',shared),table('言い換え',[])];
   const send=async data=>deliver({data});
   await send({commentaryTables:rows});
   ok(!$('editCommentary').disabled&&pairs.length===225,'all pairings load');
   ok(shared.every(r=>r.length===3&&new Set(r[2].split('｜')).size===8),'eight unique lines');
   for(const [a,b] of pairs){
     const o=Opening.forMatch(a,b);
     ok(o.known&&matchupLines(a,b).join('').length>0,'pair '+a+' '+b);
   }
   ok([-20,-10,-5,0,5,10,20].map(matchupDegree).join()==='-2,-1,-1,0,1,1,2','five grades');
   $('me').value='バルシリーズ';$('foe').value='ドルドレイ';$('autoStage').checked=false;
   for(const {name} of stages){
     $('stage').value=name;
     const trait=stageTrait();
     ok(trait&&SituationLines.common('ステージ',trait.group,1),'stage '+name);
   }
   $('stage').value='SANCTUARY';$('foe').value='エンジェラン';
   ok(openingDetails(2,evaluate(0,80)).includes('エンジェは池でも'),'exception');
   $('foe').value='ドルドレイ';$('stage').value='UNDERSEA_PLANT';
   ok(stageTrait().group==='水中のバル'&&/水中|バル/.test(openingDetails(4,evaluate(0,80))),'Bal in water');
   pairs.find(([a,b])=>a==='バルシリーズ'&&b==='ドルドレイ')[2]='テスト相性。';
   await send({commentaryTables:rows});
   const battle=evaluate(0,80);
   ok(introduce(5,1,'unknown',battle).msg[1].startsWith('テスト相性。'),'custom opening');
   for(let i=2;i<=9;i++)ok(!/テスト相性|水中/.test(introduce(i*10,i,'unknown',battle).msg.join('')),'round '+i);
   const perf=[];
   for(const n of [0,1500]){
     const data=rows.slice(0,-1);
     data.push(table('言い換え',Array.from({length:n},(_,i)=>['検査','テスト'+i,'文'+i,'よみ'+i])));
     const before=performance.now();ok(SituationLines.load(data),'reload');
     const start=performance.now();
     for(let i=0;i<10000;i++){
       const s=SituationLines.display('テスト'+(i%1500)+'です。');
       const out=SituationLines.pronounce(s);
       ok(out===(n?'よみ':'テスト')+(i%1500)+'です。','longest literal');
     }
     perf.push([n,Math.round(start-before),Math.round(performance.now()-start)]);
   }
   await send({commentaryTables:rows});
   await send({rangeSpeakers:['Ayumi','Haruka Desktop','Ichiro','Sayaka'].map((n,id)=>({lang:'ja',id,name:'Microsoft '+n+' - Japanese'}))});
   ok($('rangeSpeaker').options.length===2&&$('rangeSpeaker').value==='2','separate speakers');
   $('foe').value='テムジン';$('stage').value='AIRPORT'; $('guide').checked=false;
   t=11;vid='test_cast_1';playing=true;reset();
   beginRound(1,'unknown',0,[100,100],60);
   const r=roundInfo;r.timerMoved=r.introduced=r.active=true;
   $('voice').checked=true;$('expressive').checked=false;
   SpeechOutput.stop();mainQueue.length=0;cues.length=0;
   SpeechOutput.say('実況を続けます。','次は解説です。');
   const initial=stops;
   $('dist').value='140';render();render();
   ok(mainQueue.length===1&&mainQueue[0].text.includes('実況を続け')&&initial===stops,'main remains speaking');
   ok(cues.length===1&&cues[0].text.includes('近距離')&&cues[0].id===2,'one immediate distance cue '+JSON.stringify(cues));
   ok(rangeKind(evaluate(0,60))==='苦手','tied life range disadvantage');
   // Repeated renders within a second do not re-run recognition or announce.
   t+=.5;$('dist').value='330';render();render();ok(cues.length===1,'sub-second');
   t+=.5;render();ok(cues.length===1,'too soon to speak another range');
   t+=2;$('dist').value='210';render();
   ok(cues.length===2&&cues[1].text.includes('中距離')&&rangeKind(evaluate(0,60))==='得意','mid range');
   $('dist').value='';
   const original=Vision.readDistance;
   let reads=0;
   Vision.readDistance=(data,hint)=>{reads++;hint.color=data.color;return data.d};
   const feed=(d,color)=>{t+=.25;collectBattleFrame({d,color});render()};
   const second=(d,color)=>{for(let i=0;i<4;i++)feed(d,color)};
   second(null);second(320);ok(cues.length===2,'unknown or suppressed');
   second(null);second(320);ok(cues.length===2,'lost and recovered is not a change');
   second(230);second(330);ok(cues.length===3&&cues.at(-1).text.includes('遠距離'),'fresh reading');
   $('rangeCast').click();ok(cues.at(-1)===null&&stops===initial,'only range audio muted');
   second(95);ok(cues.length===4&&!frames.at(-1).headline.includes('近接間合い'),'no main fallback');
   second(110);$('rangeCast').click();second(95);
   ok(cues.at(-1)?.text.includes('近接間合い'),'enabled');
   const countNear=cues.length;
   second(120);second(95);second(null,'blue');second(null,'red');
   ok(cues.length===countNear&&!frames.at(-1).headline.includes('近接間合い'),'boundary chatter');
   const before=reads;
   for(let i=0;i<12;i++)second(95);
   ok(cues.length===countNear&&reads-before===12,'one read per stable second, no periodic repetition');
   second(205);second(205);second(205);second(95);
   ok(cues.length===countNear+2&&cues.at(-1).text.includes('近接間合い'),'later genuine re-entry');
   // The white label is a live observation. It can disappear while the
   // scoring input and the other fixed rows remain unchanged.
   $('foe').value='ライデン';
   life=[70,80];seen=Date.now();barTime=t;
   second(95);
   const beforeLoss=frames.at(-1);
   ok(beforeLoss.gains.join().includes('近接間合い'),'confirmed melee gain');
   second(null);
   const lost=frames.at(-1);
   ok(!lost.gains.join().includes('近接間合い')&&lost.gains.join().includes('機体相性')&&
      beforeLoss.value===lost.value&&cues.length===countNear+2,'remove only the unreadable text');
   second(95);
   ok(frames.at(-1).gains.join().includes('近接間合い')&&cues.length===countNear+2,'silent recovery');
   const outside=reads;
   for(const flag of ['awaitingStart','done','pendingEnd','replay','finish']){
     r[flag]=true;collectBattleFrame({d:120});t++;ok(!checkBattleSecond(34),flag+' idle');delete r[flag];
   }
   playing=false;second(115);playing=true;
   ok(reads===outside&&cues.length===countNear+2,'no reads or calls outside active play');
   Vision.readDistance=original;
   $('voice').click();ok(cues.at(-1)===null&&stops>initial,'master mute');
   const count=cues.length;t+=1;$('dist').value='330';render();ok(cues.length===count,'no leaked audio');
   $('voice').click();t+=1;finishRound('me','ko');render();ok(frames.at(-1).final,'victory');
   const prior=gainEpoch;
   t+=.2;readRoundReady(true,null,80);render();
   ok(gainEpoch===prior+1&&!frames.at(-1).final&&roundInfo.number===2&&val('dist')==='','immediate READY');
   t+=.2;readRoundReady(true,null,80);render();ok(gainEpoch===prior+1,'single reset');
   t+=.2;readRoundReady(false,[100,100],80);t+=1.99;render();ok(!evaluate(0,80).openingDone,'hold 2 s');
   t+=.02;render();ok(evaluate(0,80).openingDone,'opening bonus expired');
   // A timer crossing is announced from the same check, never an old
   // cached value or the milestone already passed by the actual clock.
   beginRound(1,'unknown',t,[67,63],63);
   Object.assign(roundInfo,{introduced:true,active:true,timerMoved:true});
   $('autoTime').checked=true; $('dist').value='';camera.told=abbreviated(machine('me'));
   const tick=(n,step=1)=>{
     t+=step;seen=Date.now();barTime=t;
     if(n!=null){autoSec=n;autoAt=Date.now();clockTime=t}
     render();
   };
   tick(61);
   tick(60,.25);tick(60,.25);ok(!clockCalls.size,'do not speak between checks');
   tick(59,.5);ok(lastCall?.seconds===59&&clockCalls.has(60),'actual second on crossing');
   const firstClock=lastCall;
   tick(59,.25);ok(lastCall===firstClock,'no double clock');
   tick(null,9.75);ok(!lastCall&&prevTime==null,'no stale idle clock');
   tick(50,.75);collectBattleFrame(null,false);tick(null,.25);ok(!lastCall,'unreadable recent frame');
   collectBattleFrame({},true);tick(49);ok(lastCall?.seconds===49&&lastCall.idle,'fresh idle clock');
   delete roundInfo.battleHudAt;
   tick(31,18);tick(null);tick(29);
   ok(!clockCalls.has(30)&&lastCall?.seconds!==30,'do not guess a missing second');
   $('timeMode').value='death';tick(28,10);ok(lastCall?.kind!=='clock','no countdown for death match');
   $('timeMode').value='auto';
   let events;
   window.YT={Player:class{constructor(id,opts){events=opts.events} playVideo(){} loadVideoById(id){window.loaded=id}getCurrentTime(){return t}getDuration(){return 90}}};
   const A='11111111111',B='22222222222',C='33333333333';
   const order=[{id:A,title:'first'},{id:B,title:'second'}];
   acceptURL('https://youtu.be/'+A,order);
   events.onReady({target:player});const state=data=>events.onStateChange({data,target:player});
   state(1);await send({nextVideo:C});ok(vid===A,'no unsolicited switch');
   state(0);ok(!$('nextVideo').hidden&&$('screen').classList.contains('videoEnded')&&!frames.at(-1).on,'end screen');
   await send({nextVideo:'https://invalid'});ok(vid===A,'invalid video');
   $('nextVideo').click();ok(vid===B&&window.loaded===B&&$('nextVideo').hidden,'next in list');
   state(1);state(0);ok($('nextVideo').textContent==='動画を選ぶ','end of list');
   await send({nextVideo:C});ok(vid===C&&window.loaded===C&&$('nextVideo').hidden,'end link');
   state(1);state(0);state(1);ok(!endedVideo&&$('nextVideo').hidden,'resume');
   return {groups:shared.length,pairs:pairs.length,stages:stages.length,msForLoadAnd10000Conversions:perf};
  },shared));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
