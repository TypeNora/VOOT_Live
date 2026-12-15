'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]||'web');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:931,height:630}}),errors=[];
 page.setDefaultTimeout(5000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://**',r=>r.abort());
 await page.addInitScript(()=>{
   window.fetch=async path=>({ok:true,json:async()=>path==='/stage-table'?{headers:shortNames,rows:Object.fromEntries(stages.map(s=>[s.name,{}]))}:[]});
   window.heard=[];window.seeks=[];
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
     getVoices:()=>['jp1','jp2','en1','en2'].map(name=>({name,lang:name.startsWith('jp')?'ja-JP':'en-US',localService:true})),
     cancel(){},speak(u){heard.push([u.voice.name,u.text]);u.onend()}
   }});
   window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
   window.chrome.webview={postMessage:o=>window.latest=o,addEventListener(){}};
   window.surface='window';
   Object.defineProperty(navigator.mediaDevices,'getDisplayMedia',{configurable:true,value:async opts=>{
     if(surface==='denied')throw new DOMException('Denied','NotAllowedError');
     window.inputOptions=opts;
     const canvas=window.frame=document.createElement('canvas');
     canvas.width=640;canvas.height=480;
     const stream=canvas.captureStream(15);
     const track=window.inputTrack=stream.getVideoTracks()[0];
     track.getSettings=()=>({displaySurface:surface});
     const ctx=canvas.getContext('2d');
     ctx.fillStyle='#304050';ctx.fillRect(0,0,640,480);
     setTimeout(()=>ctx.fillRect(0,0,640,480),70);
     return stream;
   }});
 });
 await page.goto(pathToFileURL(path.join(root,'index.html')).href);
 await page.evaluate(()=>{
   const ok=(v,msg)=>{if(!v)throw Error(msg+' at '+t+' : '+latest.value)};
   let now=0;
   $('voice').checked=$('autoTime').checked=$('autoStage').checked=$('guide').checked=false;
   $('me').value=$('foe').value='テムジン';$('stage').value='AIRPORT';
   player={getCurrentTime:()=>now,seekTo:s=>{now=s},playVideo(){}};
   vid='rewind_demo';ready=playing=true;camera={id:vid,told:'テム'};
   beginRound(2,'unknown',6);roundInfo.timerMoved=true;
   const read=(time,me,foe)=>{
     now=t=time;life=last=[me,foe];barTime=t;seen=Date.now();render();return latest.value;
   };
   const original=read(10,66,96);
   writeHistory(10,{headline:'復元対象'},'ordinary');
   const jump=$('history').querySelector('button');
   const atTarget=read(12,68,96);read(14.8,70,96);read(15,70,50);
   ok(!$('toSwing').disabled,'swing');
   $('toSwing').click();pollPlayback();
   ok(t===12&&!life&&latest.value===atTarget&&roundInfo.number===2,'swing restore');
   now=12.3;pollPlayback();ok(latest.value===atTarget,'hold on missing frame');
   ok(read(13,88,60)>0,'resume fresh life');
   jump.click();pollPlayback();
   ok(t===10&&!life&&latest.value===original,'history restore');
   read(19,82,60);jump.click();$('resetCard').click();pollPlayback();
   ok(!$('me').value&&!$('stage').value&&!roundInfo.assessment&&latest.value===0,'reset cancels queued restore');
   read(21,80,50);jump.click();pollPlayback();
   ok(!roundInfo.assessment&&latest.value===0,'reset invalidates old history');
   ready=playing=false;vid='';player=null;cardReset=null;resetHistory();Playback.resetMarks();
   clearRoundReadings();newMatch();
 });
 await page.evaluate(()=>{
   const ok=(v,msg)=>{if(!v)throw Error(msg+' at '+t+' '+JSON.stringify([latest.value,latest.gains,roundInfo.openingUntil]))};
   $('voice').checked=$('guide').checked=$('autoStage').checked=false;
   $('autoTime').checked=true;
   $('me').value='バルシリーズ';$('foe').value='テムジン';$('stage').value='AIRPORT';
   $('match').value=$('map').value=0;
   vid='ready_cutoff';playing=true;
   const verify=(shown,where)=>{
     render();
     ok(latest.value===(shown?-25:-20),where+' points');
     ok(latest.gains.join().includes('：開幕')===shown,where+' overlay');
     ok($('gainFoe').textContent.includes('：開幕')===shown,where+' visible row');
     ok(latest.gains.every(s=>s.includes('機体相性')),where+' base points');
   };
   for(const mode of ['timed','hidden','death']){
     $('timeMode').value=mode==='death'?'death':'timed';
     clearRoundReadings();newMatch();t+=10;
     const num=mode==='timed'?80:null;
     readRoundReady(true,[0,0],num);verify(true,mode+' ready');
     t+=.8;readRoundReady(false,[100,100],num);verify(true,'brief gap');
     t+=.25;readRoundReady(true,[100,100],num);verify(true,'visible again');
     t+=.75;const off=t;readRoundReady(false,[100,100],num);
     if(mode!=='hidden'){life=last=[100,100];seen=Date.now();barTime=t}
     if(mode==='timed'){autoSec=79;autoAt=Date.now();clockTime=t}
     verify(true,mode+' first hidden');
     if(mode==='timed')ok(roundInfo.timerMoved,'clock already running');
     t=off+1.999;verify(true,mode+' just before cutoff');
     playing=false;verify(true,mode+' paused');playing=true;
     t=off+2;verify(false,mode+' cutoff');
     clearRoundReadings();t+=20;verify(false,mode+' no revival during dropout');
   }
   $('timeMode').value='auto';playing=false;vid='';resetHistory();Playback.resetMarks();
   clearRoundReadings();newMatch();
 });
 await page.evaluate(()=>{
   const ok=(v,msg)=>{if(!v)throw Error(msg+' at '+t+' R'+roundInfo.number)};
   const pin=n=>$('toRound'+n);
   const enabled=()=>[1,2,3].filter(n=>!pin(n).disabled).join('');
   let now=0;
   player={getCurrentTime:()=>now,seekTo:s=>{now=s},playVideo(){}};
   $('voice').checked=$('guide').checked=false;
   $('autoStage').checked=true;
   $('me').value='バルシリーズ';$('foe').value='テムジン';$('stage').value='AIRPORT';
   $('match').value=$('map').value=0;
   vid='rounds';ready=playing=true;camera={id:vid};Playback.resetMarks();
   const start=(n,at)=>{
     now=t=at;readRoundReady(true,[0,0],80);render();
     now=t=at+.75;readRoundReady(true,[100,100],80);render();
     ok(roundInfo.number===n&&pin(n).getAttribute('aria-current')==='true','current pin');
     now=t=at+2;readRoundReady(false,[100,100],80);render();
     now=t=at+10;finishRound('me','ko');render();
   };
   start(1,0);ok(enabled()==='1','zero timestamp, future buttons disabled');
   start(2,32);ok(enabled()==='12','second detected');
   start(3,71);ok(enabled()==='123','all detected');
   const go=(n,at)=>{
     pin(n).click();pollPlayback();
     ok(t===at&&roundInfo.number===n&&!roundInfo.done&&roundInfo.awaitingStart,'jump '+n);
     ok(!latest.final&&latest.value===-25&&val('stage')==='AIRPORT','opening, not old win');
     now=t=at+.45;readRoundReady(true,null,80);render();
     ok(roundInfo.start===at&&roundInfo.number===n,'same READY');
     ok(enabled()==='123','remember other rounds');
   };
   go(1,0);go(3,71);go(2,32);
   $('toRound').click();pollPlayback();ok(t===32&&roundInfo.number===2,'current start');
   now=t=50;finishRound('foe','ko');render();start(3,71);
   now=t=96;beginRound(4,'me',94);render();
   ok(enabled()==='123'&&!$('toRound').disabled&&!$('toRound4'),'existing fourth round');
   now=t=125;beginRound(1,'unknown',122);render();
   ok(enabled()==='1','new match clears old rounds');
   $('roundNumber').value='2';$('roundNumber').oninput();
   ok(enabled()==='2','manual round correction');
   $('resetCard').click();render();ok(!enabled(),'reset clears all pins');
   now=t=140;beginRound(1,'unknown',137);render();ok(enabled()==='1','record again');
   vid='another';render();ok(!enabled(),'new video clears pins');
   ready=playing=false;vid='';player=null;cardReset=null;resetHistory();Playback.resetMarks();
   clearRoundReadings();newMatch();
 });
 const check=await page.evaluate(()=>{
   const ok=(v,msg)=>{if(!v)throw Error(msg+' '+JSON.stringify(latest))};
   $('autoStage').checked=$('autoTime').checked=$('guide').checked=false;
   $('voice').checked=true;$('me').value='バルシリーズ';$('foe').value='テムジン';$('stage').value='AIRPORT';
   playing=ready=true;vid='manual_test';t=20;camera={id:vid,told:'バル'};
   player={getCurrentTime:()=>t,seekTo:s=>seeks.push(s),playVideo(){},destroy(){}};
   beginRound(1,'unknown',20,[100,100],80,true);render();
   const mark=(time,score,final=false)=>{t=time;Playback.track({score,end:{final}},true)};
   mark(34.4,2);mark(34.7,9);mark(34.8,100,true);
   ok($('toSwing').disabled,'small delta or forced score');
   mark(35,12);$('toSwing').click();$('toRound').click();
   ok(seeks.join()==='32,20','seek '+seeks);
   $('language').value='en';$('language').onchange();heard.length=0;
   $('testSpeech').click();
   ok(heard.map(x=>x[0]).join()==='en1,en2'&&$('voiceEngine').disabled,'English voice pair');
   const btn=[...$('techMe').children].find(b=>b.value==='デルタエンド');
   const result=mode=>{btn.click();$('techOutcome').querySelector('[data-outcome="'+mode+'"]').click()};
   for(const [key,re] of [['ready',/looking for/i],['ready',/lining up/i],['ready',/aiming for/i],['miss',/miss|wide|no connection/i],['hit',/hit|connect|target/i]]){
     t+=1;result(key);
     ok(!latest.headline&&latest.analysis.includes('Delta End')&&re.test(latest.analysis)&&heard.at(-1)[0]==='en2','move '+key);
   }
   for(const i of [0,1]){
     t+=1;$('techOutcome').querySelector('[data-down="'+i+'"]').click();
     ok(!latest.headline&&latest.analysis.includes(i?'Temjin is down':'Down.'),'down '+i);
   }
   $('commentary').click();$('insight').click();heard.length=0;
   t+=2;result('hit');
   ok(!latest.headline&&!latest.analysis&&$('cast').hidden&&heard.some(([name,s])=>name==='en2'&&s.includes('Delta End')),'English speech with hidden subtitles');
   const utterances=heard.length;$('commentary').click();$('insight').click();
   ok(heard.length===utterances,'do not read the same line twice');
   ok(namedMoves.filter(x=>!['ハウス','🍈'].includes(x)).every(x=>EnglishCast.terms[x]),'missing English labels');
   const translate=c=>EnglishCast.lines(c,{band:2},splitCommentary(c)).join(' ');
   ok(/16 seconds/.test(translate(timeCall(16,{}))),'time');
   ok(/holds on/.test(translate(edgeCall(1,'held',t,{band:2}))), 'stage edge');
   finishRound('me','time',t);render();ok(/Bal takes round 1/.test(latest.headline),'winner');
   $('language').value='ja';$('language').onchange();heard.length=0;$('testSpeech').click();
   ok(heard.map(x=>x[0]).join()==='jp1,jp2'&&!$('voiceEngine').disabled,'restore JA');
   ok(document.documentElement.scrollWidth<=innerWidth+1,'horizontal overflow');
   return Playback.sampleRect();
 });
 await page.click('#screenTab');await page.click('#selectRegion');
 const select=async b=>{
   await page.mouse.move(b.x+b.w*.15,b.y+b.h*.12);await page.mouse.down();
   await page.mouse.move(b.x+b.w*.85,b.y+b.h*.82,{steps:4});await page.mouse.up();
   const area=await page.evaluate(()=>Playback.sampleRect());
   assert(Math.abs(area.w/b.w-.7)<.015&&Math.abs(area.h/b.h-.7)<.015,'selected ratio');
 };
 await select(check);
 await page.click('#selectRegion');await page.keyboard.press('Escape');
 assert(await page.isHidden('#cropLayer'));await page.click('#fullRegion');
 assert(Math.abs((await page.evaluate(()=>Playback.sampleRect())).w-check.w)<1);
 await page.click('#programMode');assert(await page.isHidden('header'));assert(await page.isHidden('.rail'));
 await page.mouse.click(300,230);assert(await page.isVisible('header'));
 for(const surface of ['denied','monitor']){
   await page.evaluate(v=>window.surface=v,surface);await page.click('#windowSource');
   await page.waitForFunction(()=>!$('windowSource').disabled);
   assert(await page.evaluate(()=>!Playback.local&&vid==='manual_test'&&(surface==='denied'||inputTrack.readyState==='ended')));
 }
 await page.evaluate(()=>window.surface='window');await page.click('#windowSource');
 await page.waitForFunction(()=>Playback.local&&playing&&$('localPreview').videoHeight===480);
 assert(await page.evaluate(()=>!inputOptions.audio&&[1,2,3].every(i=>$('toRound'+i).disabled)&&$('toRound').disabled&&$('toSwing').disabled&&!$('localPreview').hidden));
 const local=await page.evaluate(()=>Playback.sampleRect());assert(Math.abs(local.w/local.h-4/3)<.01);
 await page.click('#selectRegion');await select(local);
 await page.click('#selectRegion2');await page.click('#matchTab');
 assert(await page.evaluate(()=>{let reads=0;const old=readDisplay;
   try{readDisplay=()=>reads++;Playback.localFrame()}finally{readDisplay=old}
   return !Playback.editing&&reads===1&&Playback.sampleViews().length===1;
 }),'resume local analysis on last confirmed region');
 await page.evaluate(()=>{inputTrack.dispatchEvent(new Event('ended'))});
 assert(await page.evaluate(()=>!Playback.local&&inputTrack.readyState==='ended'&&$('localPreview').hidden&&!vid));
 assert.deepEqual(errors,[]);
 console.log('OK replay, OBS, rectangle, local stream, permissions, English, DOWN, voice pair');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
