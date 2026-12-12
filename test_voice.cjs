// Run locally with installed Japanese voices. Only the test utterance is silenced.
const {chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio']});
 try{
 const p=await b.newPage();
 await p.route('https://**',r=>r.abort());
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||'web','index.html')).href);
 await p.waitForFunction(()=>speechSynthesis.getVoices().some(x=>x.lang.startsWith('ja')&&x.localService),null,{timeout:5000});
 await p.evaluate(()=>{
   vid='test';playing=true;t=4;camera={id:vid,told:'バル'};
   $('me').value='バルシリーズ';$('foe').value='テムジン';$('guide').checked=false;
   $('insight').checked=true;$('commentary').checked=false;$('voice').checked=true;
   window.speechEvents=[];
   const play=speechSynthesis.speak.bind(speechSynthesis);
   speechSynthesis.speak=u=>{
     u.volume=0;
     u.addEventListener('start',()=>speechEvents.push(['start',u.voice.name,u.text]));
     u.addEventListener('end',()=>speechEvents.push(['end',u.text]));
     u.addEventListener('error',e=>speechEvents.push(['error',e.error]));
     play(u);
   };
   newMatch();render();
 });
 await p.evaluate(()=>{window.speechEvents=[];$('testSpeech').click()});
 await p.waitForFunction(()=>speechEvents.filter(e=>e[0]==='end').length===2,null,{timeout:16000});
 const samples=await p.evaluate(()=>speechEvents);
 console.log('preview',samples);
 if(samples.map(e=>e[0]).join(' ')!=='start end start end'||samples[0][1]===samples[2][1])throw Error('voices');
 const analyst=samples[2][1];
 for(const side of [0,1]){
   await p.evaluate(()=>{t+=4;window.speechEvents=[]});
   await p.locator('[data-down="'+side+'"]').click();
   await p.waitForFunction(()=>speechEvents.some(e=>e[0]==='end'||e[0]==='error'),null,{timeout:12500});
   const events=await p.evaluate(()=>speechEvents);
   console.log('down',side,events);
   if(events.length!==2||events[0][1]!==analyst||events[1][0]!=='end'||!events[1][1].includes(side?'相手がダウン':'こちらがダウン'))process.exitCode=1;
 }
 for(const [name,side,hit] of [['ハウス（攻撃）',0,true],['ハウス（防御）',0],['ウニ',0],['マイン',0],['ラピッド',0,true],['リフレ',0,false],['ラピッド',0,'ready'],['高速近接',0,true],['エビ燕',0,false],['近接',0,true],['近接',1,false],['空前ボム',1,true]]){
   await p.evaluate(({side,hit})=>{
     t+=4;window.speechEvents=[];
     const hp=[88,88];life=last=null;stable=0;
     observe(hp);observe(hp);t+=.3;
     const next=hp.slice();if(hit)next[1-side]-=8;
     observe(next);observe(next);
   },{side,hit});
   await p.locator((side?'#techFoe':'#techMe')+' .techButton[value="'+name+'"]').click();
   await p.locator('[data-outcome="'+(hit==='ready'?'ready':hit===false?'miss':'hit')+'"]').click();
   await p.waitForFunction(()=>speechEvents.some(e=>e[0]==='start'||e[0]==='error'),null,{timeout:12500});
   await p.waitForFunction(()=>speechEvents.some(e=>e[0]==='end'||e[0]==='error'),null,{timeout:12500});
   const events=await p.evaluate(()=>speechEvents);
   console.log(name,events);
   const label={'エビ燕':'エビつばめ','ハウス（攻撃）':'ハウスがヒットォ','ハウス（防御）':'ハウスでしのいでぇ','近接':hit?'近接がヒット':'近接、ここは外れた','空前ボム':'くうまえボムがヒット'}[name]||name;
   if(events.length!==2||events[0][1]!==analyst||events[0][0]!=='start'||events[1][0]!=='end'||!events[1][1].includes(label))process.exitCode=1;
   if(hit==='ready'&&!events[1]?.[1]?.includes('準備完了'))process.exitCode=1;
 }
 }finally{await b.close()}
})().catch(e=>{console.log(e); process.exitCode=1});
