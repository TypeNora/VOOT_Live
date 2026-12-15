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
   t+=1;$('dist').value='210';render();
   ok(cues.length===2&&cues[1].text.includes('中距離')&&rangeKind(evaluate(0,60))==='得意','mid range');
   $('dist').value='';r.distanceBand=4;r.distanceRead={at:t-3,band:4};render();
   ok(cues.length===2,'no stale reading');
   r.distanceRead.at=t;render();ok(cues.length===3,'fresh reading');
   $('rangeCast').click();ok(cues.at(-1)===null&&stops===initial,'only range audio muted');
   t+=1;$('dist').value='110';render();ok(cues.length===4,'individual off');
   $('rangeCast').click();t+=1;$('dist').value='95';render();ok(cues.at(-1)?.text.includes('近接間合い'),'enabled');
   $('voice').click();ok(cues.at(-1)===null&&stops>initial,'master mute');
   const count=cues.length;t+=1;$('dist').value='330';render();ok(cues.length===count,'no leaked audio');
   $('voice').click();t+=1;finishRound('me','ko');render();ok(frames.at(-1).final,'victory');
   const prior=gainEpoch;
   t+=.2;readRoundReady(true,null,80);render();
   ok(gainEpoch===prior+1&&!frames.at(-1).final&&roundInfo.number===2&&val('dist')==='','immediate READY');
   t+=.2;readRoundReady(true,null,80);render();ok(gainEpoch===prior+1,'single reset');
   t+=.2;readRoundReady(false,[100,100],80);t+=1.99;render();ok(!evaluate(0,80).openingDone,'hold 2 s');
   t+=.02;render();ok(evaluate(0,80).openingDone,'opening bonus expired');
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
