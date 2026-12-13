'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]||'web');

(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const scene={width:1845,height:1027};
 const page=await browser.newPage({viewport:scene}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(4000);
 await page.route('https://**',r=>r.abort());
 await page.addInitScript(()=>{
   window.fetch=async url=>({ok:true,json:async()=>url==='/stage-table'?
     {headers:shortNames,rows:Object.fromEntries(stages.map(({name})=>[name,{}]))}:[]});
   window.chrome.webview={postMessage:o=>{if('value' in o)window.latest=o},addEventListener:(name,fn)=>window.frame=fn};
 });
 await page.addInitScript(()=>localStorage.setItem('show-voice','false'));
 await page.goto(pathToFileURL(path.join(root,'index.html')).href);
 const shot=name=>page.screenshot({path:'verification/'+name+'.png',animations:'disabled'});
 const box=id=>page.locator('#'+id).boundingBox();
 const initial={x:50,y:100,layout:{mode:'top',points:{}}};
 assert.deepEqual(await page.evaluate(()=>latest.caption),initial);
 assert.equal(await page.inputValue('#meterLayout'),'top');
 assert(await page.locator('#screen #panel.topMeter').isVisible());
 await page.click('#detailTab');await page.selectOption('#meterLayout','bottom');
 const old=await box('screen');
 assert(await box('panel'));
 await page.selectOption('#meterLayout','sides');
 assert.equal(await box('panel'),null);
 const large=await box('screen');
 assert(large.height>old.height&&Math.abs(large.width/large.height-16/9)<.01);
 assert(large.width>=1540&&large.height>=866,'reclaim the gap below the video at 1845x1027');
 assert((await box('controlBar')).y+31<scene.height);
 console.log('Video',old.width,old.height,'->',large.width,large.height);
 const label=async()=>page.evaluate(()=>{
   $('empty').style.display='none';
   $('me').value='テムジン';$('foe').value='テムジン';$('stage').value='FLOATING_CARRIER';
   playing=true;vid='manual_test';t=45;camera={id:vid,told:'テム'};
   $('autoStage').checked=false;life=[78,52];seen=autoAt=Date.now();barTime=clockTime=t;autoSec=42;
   roundInfo.timerMoved=true;roundInfo.distanceBand=3;
   event=makeCall(t,'ここで一気にリードを広げました。','残りは42秒。時間も味方につけたいですね。','impact');
   render();
 });
 await label();
 await page.click('#csvTab');
 await page.click('#showLaunchPoints');assert.equal(await page.locator('#launchScores tbody tr').count(),12);
 for(const term of ['＋1点','＋3点','＋5点','＋10点','デスモード','15％以下','変形','アファームドBT','手動のみ'])
   assert.ok((await page.locator('#launchScores').textContent()).includes(term),term);
 await page.mouse.move(4,4);
 await shot('layout-vertical');
 await page.click('#detailTab');
 const sample=await page.evaluate(()=>latest);
 assert.equal(sample.caption.layout.mode,'sides');
 const thickness=(await page.locator('#sideMe .sideTrack').boundingBox()).width;
 assert(Math.abs(thickness-large.width*.0465)<1);
 assert.equal(await page.locator('.provisional,#screen .sideNotice').count(),0);
 assert.equal(await page.locator('#sideMe .sideFill').evaluate(el=>parseFloat(el.style.height)),100-sample.position);
 assert.equal(await page.locator('#sideFoe .sideFill').evaluate(el=>parseFloat(el.style.height)),sample.position);
 await page.click('#programMode');
 const full=await box('screen');
 assert(Math.abs(full.height-scene.height)<1);
 await page.click('#exitProgram');
 await page.click('#meter');assert(!await box('sideFoe')&&!await box('panel'));
 await page.click('#meter');
 await page.reload();await page.click('#detailTab');
 assert(await box('sideFoe'));await page.click('#editLayout');
 assert(await box('captionSample'));
 await shot('layout-edit');
 async function drag(id,x,y,shift=false){
   const r=await box('captionBounds'),b=await box(id);
   const dx=b.width*.5,dy=b.height*.5;
   await page.mouse.move(b.x+dx,b.y+dy);
   if(shift)await page.keyboard.down('Shift');
   await page.mouse.down();
   await page.mouse.move(r.x+dx+(r.width-b.width)*x,r.y+dy+(r.height-b.height)*y,{steps:7});
   await page.mouse.up();if(shift)await page.keyboard.up('Shift');
 }
 const saved=()=>page.evaluate(()=>latest.caption);
 await drag('sideMe',0,0);
 assert.deepEqual((await saved()).layout.points.sideMe,{x:0,y:0});
 assert(Math.abs((await box('sideMe')).y-(await box('screen')).y)<1);
 await drag('sideMe',.195,.488);
 assert.equal((await saved()).layout.points.sideMe.y,50);
 await drag('sideFoe',.998,1.1);
 assert.deepEqual((await saved()).layout.points.sideFoe,{x:100,y:100});
 await drag('gainMe',.43,.505);
 assert.equal((await saved()).layout.points.gainMe.y,50);
 await drag('gainFoe',.764,.506,true);
 assert((await saved()).layout.points.gainFoe.y>50.3);
 await drag('cast',.503,.008);
 assert.equal((await saved()).x,50);assert.equal((await saved()).y,0);
 await page.keyboard.press('ArrowDown');assert.equal((await saved()).y,1);
 await page.keyboard.press('Escape');
 assert(!await box('captionSample'));
 const persisted=await saved();await page.reload();assert.deepEqual(await saved(),persisted);
 for(const {width,height} of [scene,{width:1340,height:810},{width:931,height:630}]){
   await page.setViewportSize({width,height});
   await page.click('#detailTab');await page.click('#editLayout');
   const r=await box('screen');
   for(const id of ['sideMe','sideFoe','gainMe','gainFoe','cast']){
     const b=await box(id);
     assert(b.x>=r.x-1&&b.y>=r.y-1&&b.x+b.width<=r.x+r.width+1&&b.y+b.height<=r.y+r.height+1,JSON.stringify({id,b,r}));
   }
   await page.click('#matchTab');assert.equal(await page.locator('#editLayout').getAttribute('aria-pressed'),'false');
   assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth&&$('controlBar').getBoundingClientRect().bottom<=innerHeight));
 }
 await page.setViewportSize(scene);
 await page.click('#detailTab');await page.locator('#meterTransparency').fill('35');
 const opacity=id=>page.locator('#'+id).evaluate(el=>getComputedStyle(el).opacity);
 assert.equal(await opacity('sideMe'),'0.65');assert.equal(await opacity('sideFoe'),'0.65');
 await page.reload();await page.click('#detailTab');
 assert.equal(await page.locator('#meterTransparency').inputValue(),'35');assert.equal(await opacity('sideMe'),'0.65');
 await page.selectOption('#meterLayout','float');assert.equal(await opacity('panel'),'0.65');
 await page.locator('#meterTransparency').fill('0');assert.equal(await opacity('panel'),'1');
 await page.click('#editLayout');
 assert(await page.locator('#screen #panel').isVisible());
 await drag('panel',.502,.495);assert.deepEqual((await saved()).layout.points.panel,{x:50,y:50});
 await page.click('#programMode');assert.equal(await page.locator('#editLayout').getAttribute('aria-pressed'),'false');
 assert(Math.abs((await box('screen')).height-scene.height)<1);
 await page.click('#exitProgram');await page.selectOption('#meterLayout','sides');
 const obs=await browser.newPage({viewport:{width:1920,height:1080}});
 obs.on('pageerror',e=>errors.push(e.message));obs.setDefaultTimeout(3500);
 let payload={...sample,caption:await saved(),gains:['＋5：開幕','＋1：マイン']};
 await obs.route('http://127.0.0.1:18746/**',r=>{
   const url=new URL(r.request().url()).pathname;
   return url==='/state'?r.fulfill({json:payload}):['/obs.html','/obs.js','/style.css','/battle.js'].includes(url)?r.fulfill({path:root+url}):r.abort();
 });
 await obs.goto('http://127.0.0.1:18746/obs.html');await obs.waitForSelector('#sideMe');
 assert.equal(await obs.locator('.provisional').count(),0);
 assert.equal(await obs.locator('#panel').isVisible(),false);
 const position=async id=>obs.locator('#'+id).evaluate(el=>{
   const b=el.getBoundingClientRect(),r=document.querySelector('.captionBounds').getBoundingClientRect();
   return [(b.x-r.x)/(r.width-b.width),(b.y-r.y)/(r.height-b.height)];
 });
 for(const id of ['sideMe','sideFoe','gainMe','gainFoe']){
   const [x,y]=await position(id),target=payload.caption.layout.points[id];
   assert(Math.abs(x*100-target.x)<.2&&Math.abs(y*100-target.y)<.2,JSON.stringify({id,x,y,target}));
 }
 payload={...payload,value:-100,final:true,position:100,score:payload.right+' 勝利'};
 await obs.waitForFunction(()=>document.querySelector('#sideFoe .sideScore').textContent==='勝利');
 assert.deepEqual(await obs.locator('.sideFill').evaluateAll(nodes=>nodes.map(n=>n.style.height)),['2.5%','97.5%']);
 payload.caption.layout.mode='float';await obs.waitForSelector('#panel.floatMeter');
 assert.equal(await obs.locator('#leadPoints').innerText(),payload.score);
 assert(await obs.locator('#leadPoints').isVisible());
 assert(!await obs.locator('#sideFoe').isVisible());
 payload.caption.layout.mode='top';payload.caption.layout.transparency=45;
 await obs.waitForSelector('#panel.topMeter');
 assert.equal(await obs.locator('#panel').evaluate(el=>getComputedStyle(el).opacity),'0.55');
 const upper=await obs.locator('#panel').boundingBox();
 assert(upper.y>=0&&upper.y+upper.height<1080*.06,JSON.stringify(upper));
 assert.equal(await obs.locator('#gainMe').evaluate(el=>getComputedStyle(el).flexDirection),'column');
 payload.caption.layout.transparency=0;
 payload={...payload,final:false,on:true,left:'バルバドス',right:'ライデン',headline:'',analysis:'',detail:'',position:88.21,value:-76.42,score:'バルバドス −76.42点',gains:['',''],gainEpoch:92};
 await obs.waitForFunction(()=>document.querySelector('#panel .track').getAttribute('aria-valuetext')==='バルバドス −76.42点');
 assert.equal(await obs.locator('#leadPoints').textContent(),'−76.42点');

 // OBS uses the same reserve interval as the preview. Freeze it while white.
 const afterReady=payload;
 payload={...payload,position:78.21,value:-56.42,score:'バルバドス −56.42点'};
 await obs.waitForFunction(()=>{
   const anim=document.querySelector('.track>.reservedGain')?.getAnimations()[0];
   if(!anim)return false;
   anim.pause();anim.currentTime=100;return true;
 });
 const white=await obs.locator('.track>.reservedGain').evaluate(el=>{
   const box=el.getBoundingClientRect(),track=el.parentElement.getBoundingClientRect();
   return [(box.x-track.x)/track.width,box.width/track.width,getComputedStyle(el).backgroundColor,getComputedStyle(el).opacity];
 });
 assert(Math.abs(white[0]-.1179)<.001&&Math.abs(white[1]-.1)<.001);
 assert.deepEqual(white.slice(2),['rgb(255, 255, 255)','1']);
 assert.equal(await obs.locator('#leadPoints').innerText(),'−56.42点');
 await obs.locator('#panel').screenshot({path:'verification/gauge-reserved.png'});
 payload=afterReady;
 await obs.waitForFunction(()=>document.querySelector('#leadPoints').textContent==='−76.42点');
 await obs.waitForFunction(()=>!document.querySelector('.reservedGain').getAnimations().length);
 const verifyReason=async(p,reason,label)=>{
   const result=await p.evaluate(()=>{
     const q=s=>document.querySelector(s);
     const score=q('#leadPoints').getBoundingClientRect(),rail=q('#panel .track').getBoundingClientRect();
     const note=q('#panel .meterNote'),badge=note.getBoundingClientRect(),right=q('#right');
     return {center:(score.left+score.right-rail.left-rail.right)/2,gap:badge.left-score.right,
       margin:right.getBoundingClientRect().left-badge.right,reason:note.textContent,
       amount:[...document.querySelectorAll('.gains .gainChange')].map(n=>n.textContent),
       white:q('#gainMe .gainChange')?.textContent,points:q('#leadPoints').textContent};
   });
   assert(Math.abs(result.center)<1&&result.gap>1&&result.gap<25&&result.margin>=-1,JSON.stringify(result));
   assert.equal(result.reason,reason);assert(!/[\d％＋−]/.test(result.reason));
   assert.deepEqual(result.amount,label?[label]:[]);
   if(label)assert.equal(result.white,label);
   return result.points;
 };
 const intro=['機体相性','ステージ相性','開幕相性'];
 const started=Date.now();
 payload.caption.bar={intro:intro.map((reason,i)=>({reason,until:started+(i+1)*750}))};
 for(const label of intro){
   await obs.waitForFunction(label=>document.querySelector('#panel .meterNote').textContent===label,label);
   assert.equal(await verifyReason(obs,label),'−76.42点');
 }
 await obs.waitForFunction(()=>document.querySelector('#panel .meterNote').hidden);
 const markers='＋20：機体相性\n＋3：ステージ相性\n＋2：機体補正\n＋5：中距離\n＋3：マイン';
 const now=Date.now();
 payload={...payload,position:76.65,value:-53.30,score:'バルバドス −53.3点',gains:[markers,''],caption:{...payload.caption,gainPins:[4,0],bar:{
   notices:[{reason:'体力補正',points:23.12,until:now+1500}],timeBonus:-5.25,timeUntil:now+3000
 }}};
 await obs.waitForFunction(()=>document.querySelector('.meterNames .meterNote').textContent==='体力補正');
 assert.equal(await verifyReason(obs,'体力補正','＋23.12：体力補正'),'−53.3点');
 assert.equal(await obs.locator('#panel .track').getAttribute('aria-valuetext'),payload.score);
 assert.equal(await obs.locator('#right').textContent(),'ライデン');
 assert.equal(await obs.locator('#gainMe>div').count(),5);
 assert.deepEqual((await obs.locator('#gainMe>div').allTextContents()).slice(0,2),markers.split('\n').slice(0,2));
 assert.match(await obs.locator('#gainMe').textContent(),/マイン/);
 await obs.locator('#panel').screenshot({path:'verification/gauge-live.png'});
 await obs.waitForFunction(()=>document.querySelector('.meterNames .meterNote').textContent==='時間補正');
 assert.equal(await verifyReason(obs,'時間補正','−5.25：時間補正'),'−53.3点');
 await obs.locator('#panel').screenshot({path:'verification/gauge-time.png'});
 await obs.waitForFunction(()=>!document.querySelector('.gainChange'));
 assert.equal(await verifyReason(obs,'時間補正'),'−53.3点');
 assert.deepEqual(await obs.locator('#gainMe>div').allTextContents(),markers.split('\n'));
 for(const [reason,points,label] of [['持続技補正',-5,'−5：持続技補正'],['距離補正',10,'＋10：距離補正']]){
   payload.caption.bar={notices:[{reason,points,until:Date.now()+1500}]};
   await obs.waitForFunction(r=>document.querySelector('.meterNames .meterNote').textContent===r,reason);
   assert.equal(await verifyReason(obs,reason,label),'−53.3点');
   assert(await obs.locator('.gainChange').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 }
 delete payload.caption.bar;
 payload={...payload,headline:'ここで一気にリードを広げました。',analysis:'残りは42秒。時間も味方につけたいですね。',caption:{...payload.caption,x:50,y:100,gainPins:[4,1]},gains:['＋10：機体相性\n＋5：中距離\n＋2：機体補正\n＋1：武装補正\n＋9：マイン','＋3：ステージ相性\n＋1：ウニ']};
 await obs.waitForFunction(()=>document.querySelectorAll('#gainMe>.pinned').length===4&&
   document.querySelector('#gainFoe>.pinned')?.textContent==='＋3：ステージ相性');
 await obs.evaluate(()=>{for(const a of document.getAnimations())a.finish()});
 assert(await obs.evaluate(()=>[...document.querySelectorAll('.gains>div')].every(n=>!n.getAnimations().length)));
 assert(await obs.evaluate(()=>{
   const nodes=[...document.querySelectorAll('#gainMe>.pinned')];
   const cast=document.getElementById('cast').getBoundingClientRect();
   const first=nodes[0].getBoundingClientRect(),right=document.querySelector('#gainFoe>.pinned').getBoundingClientRect();
   return first.left>=innerWidth*.125&&right.right<=innerWidth*.875&&
     first.right<cast.left&&right.left>cast.right&&[first,right].every(r=>r.top>=innerHeight*.85)&&
     nodes.every((n,i)=>getComputedStyle(n).opacity==='1'&&n.getBoundingClientRect().bottom<=innerHeight&&
     (!i||nodes[i-1].getBoundingClientRect().bottom<=n.getBoundingClientRect().top+.1))&&
     document.querySelector('#gainFoe>.pinned').textContent==='＋3：ステージ相性';
 }));
 // The same corners must survive a native 4:3 OBS canvas, long captions
 // and the full five rows, even when the points include fractional values.
 const fullStack=['＋12.34：機体相性','−5：ステージ相性','＋3：機体補正','＋5：中距離','＋1：背後'].join('\n');
 payload={...payload,headline:'試合も終盤に入りました。ここで大きく取り返しました。',analysis:'残り時間を考えると、ここからのダメージが大事になります。',
   caption:{...payload.caption,gainPins:[5,5]},gains:[fullStack,fullStack]};
 await obs.waitForFunction(()=>document.querySelectorAll('.gains>.pinned').length===10);
 for(const viewport of [{width:1440,height:1080},{width:1280,height:720},{width:1920,height:1080}]){
   await obs.setViewportSize(viewport);
   await obs.waitForFunction(()=>{
     const caption=document.getElementById('cast').getBoundingClientRect();
     const width=Math.min(innerWidth,innerHeight*4/3),edge=(innerWidth-width)/2;
     return ['gainMe','gainFoe'].every((id,i)=>{
       const el=document.getElementById(id),r=el.getBoundingClientRect();
       return Math.abs((i?innerWidth-r.right:r.left)-edge)<width*.01&&
         (i?r.left>caption.right:r.right<caption.left)&&
         [...el.children].every(n=>{
           const line=n.getBoundingClientRect();
           return line.top>=innerHeight*.85-1&&line.bottom<=innerHeight+1&&n.scrollWidth<=n.clientWidth+1;
         });
     });
   });
 }
 payload.on=false;await obs.waitForSelector('#panel',{state:'hidden'});
 assert.equal(await obs.locator('.meterNote:visible').count(),0);
 payload.caption.layout.mode='bottom';
 for(const [value,position,label,red] of [
   [-112,100,'−112点',2.5],[-100,100,'−100点',2.5],[-95,97.5,'−95点',2.5],[-94,97,'−94点',3],
   [-.5,50.25,'−0.5点',49.75],[0,50,'0点',50],[.5,49.75,'＋0.5点',50.25],
   [94,3,'＋94点',97],[95,2.5,'＋95点',97.5],[100,0,'＋100点',97.5],[112,0,'＋112点',97.5]
 ]){
   payload={...payload,on:true,value,position,score:'',gains:['','']};
   await obs.waitForFunction(label=>document.querySelector('#panel .track').getAttribute('aria-valuetext')===label,label);
   assert.equal(await obs.locator('#leadPoints').textContent(),label);
   const width=await obs.locator('#bar').evaluate(el=>100*el.getBoundingClientRect().width/el.parentElement.getBoundingClientRect().width);
   assert(Math.abs(width-red)<.01,'OBS red width at '+label+' was '+width);
 }
 await obs.close();
 await page.selectOption('#meterLayout','top');await page.click('#editLayout');
 // A previous floating gauge or a moved bottom stack must not displace the top layout.
 const captionCorners=async()=>{
   const screen=await box('screen'),me=await box('gainMe'),foe=await box('gainFoe');
   const left=screen.x+screen.width/8,classic=screen.width*.75;
   for(const [side,r] of [me,foe].entries()){
     const x=(r.x-left)/classic,y=(r.y-screen.y)/screen.height;
     assert(Math.abs(x-(side ? .8 : 0))<.012&&Math.abs(r.width/classic-.2)<.01,JSON.stringify({side,r,screen}));
     assert(Math.abs(y-.85)<.01&&Math.abs(r.y+r.height-screen.y-screen.height)<1,JSON.stringify({screen,r}));
   }
   const caption=await box('cast');
   if(caption)assert(me.x+me.width<caption.x&&foe.x>caption.x+caption.width,JSON.stringify({me,caption,foe}));
 };
 await captionCorners();


 const fitsClassic=async()=>{
   const r=await box('screen');
   for(const id of ['panel','gainMe','gainFoe']){
     const a=await box(id);
     assert(a.x>=r.x+.125*r.width-.5&&a.x+a.width<=r.x+.875*r.width+.5,JSON.stringify({id,a,r}));
   }
 };
 await fitsClassic();
 const frame=await box('screen');
 await drag('panel',.998,.95);assert((await saved()).layout.points['top-panel'].y>85);
 await drag('panel',.998,-.3);assert.deepEqual((await saved()).layout.points['top-panel'],{x:100,y:0});
 const far=await box('panel');
 assert(Math.abs(far.x+far.width-frame.x-frame.width)<1&&Math.abs(far.y-frame.y)<1);
 await captionCorners();
 await drag('panel',0,-.3);assert(Math.abs((await box('panel')).x-frame.x)<1);
 await drag('gainMe',0,0);assert.deepEqual((await saved()).layout.points['top-gainMe'],{x:0,y:0});
 await drag('gainMe',.20,.13);assert((await saved()).layout.points['top-gainMe'].y>10);
 await page.keyboard.press('Escape');
 const upperSaved=await saved();await page.reload();assert.deepEqual(await saved(),upperSaved);
 await page.click('#detailTab');await page.selectOption('#meterLayout','sides');
 await page.click('#resetLayout');assert.deepEqual(await saved(),initial);
 assert.equal(await page.inputValue('#meterLayout'),'top');
 await captionCorners();
 await page.selectOption('#meterLayout','bottom');assert.deepEqual(await saved(),{x:50,y:100,layout:{mode:'bottom',points:{}}});
 await page.reload();assert.equal(await page.inputValue('#meterLayout'),'bottom');
 await page.click('#detailTab');
 assert(await page.locator('article > #panel').isVisible());
 await label();await page.selectOption('#meterLayout','float');
 await shot('layout-floating');
 await page.selectOption('#meterLayout','top');
 await captionCorners();

 assert(await page.evaluate(()=>{
   return ['gainMe','gainFoe'].every((id,i)=>{
     const el=$(id);
     GainLines.draw(el,'＋1：機体相性',901,1);
     const font=getComputedStyle(el.firstChild).fontSize;
     const x=el.querySelector('.gainName').getBoundingClientRect().left;
     const y=el.firstChild.getBoundingClientRect().top;
     GainLines.draw(el,'−12.34：機体相性\n＋2：マイン\n＋1：ウニ\n＋1：バルカン\n＋1：ハウス',901,1);
     const fixed=[...el.children].every(n=>getComputedStyle(n).fontSize===font&&!n.getAnimations().length&&
       n.querySelector('.gainName').getBoundingClientRect().left===x&&n.scrollWidth<=n.clientWidth+1);
     const ok=fixed&&el.children.length===5&&y===el.firstChild.getBoundingClientRect().top;
     GainLines.draw(el,latest.gains[i],latest.gainEpoch,latest.caption.gainPins?.[i]);
     return ok;
   });
 }),'one or five rows, same size, origin and label column');
 await shot('layout-top');
 const screen=await box('screen');
 const unit=Math.floor(screen.height/3);
 await page.screenshot({path:'verification/layout-top-4x3.png',animations:'disabled',
   clip:{x:Math.round(screen.x+screen.width/2)-2*unit,y:Math.ceil(screen.y),width:unit*4,height:unit*3}});
 assert.equal(await page.locator('#leadPoints').textContent(),'＋'+sample.value+'点');
 assert.equal(await page.locator('#panel .track').getAttribute('aria-valuetext'),sample.score);
 const panel=await box('panel');
 const spans=async ()=>(await box('bar')).width/(await page.locator('#panel .track').boundingBox()).width;
 assert(Math.abs(await spans()-(.5+sample.value/200))<.001);
 const zero=await page.locator('#panel .zero').boundingBox();
 assert(Math.abs(zero.x+zero.width/2-panel.x-panel.width/2)<1);
 const filters=async()=>page.evaluate(()=>[getComputedStyle($('bar')).filter,getComputedStyle($('bar').parentElement,'::before').filter,getComputedStyle($('leadPoints')).filter,getComputedStyle($('left')).filter]);
 const settle=()=>page.evaluate(async()=>{
   for(let pass=0;pass<3;pass++){
     const active=$('panel').getAnimations({subtree:true}).filter(a=>a.playState==='running');
     if(!active.length)break;
     await Promise.allSettled(active.map(a=>a.finished));
   }
 });
 await settle();assert.deepEqual(await filters(),['none','brightness(0.82)','none','none']);

 assert.equal(await page.locator('#mergeBar,.mergePiece').count(),0);
 await page.evaluate(()=>{
   const ok=(value,msg)=>{if(!value)throw Error('reserve: '+msg)};
   const band=document.querySelector('.reservedGain'),rail=$('bar').parentElement;
   const sample=(share,mode='top',extra={})=>caption.draw({...latest,position:100-share,value:2*share-100,
       caption:{layout:{mode}},on:true,final:false,gainEpoch:801,...extra});
   const animation=()=>band.getAnimations()[0];
   const bounds=(start,size)=>{
     const r=rail.getBoundingClientRect(),b=band.getBoundingClientRect();
     ok(Math.abs(b.x-r.x-start*r.width/100)<1&&Math.abs(b.width-size*r.width/100)<1,'interval '+start+' / '+size);
   };
   for(const mode of ['top','float','bottom']){
     sample(40,mode);ok(!animation(),'reset on mode or epoch');
     sample(55,mode);
     const a=animation();a.pause();a.currentTime=100;bounds(40,15);
     sample(60,mode);ok(animation()===a,'same burst');bounds(40,20);
     a.currentTime=370;bounds(50,10);
     sample(30,mode);
     const b=animation();ok(b!==a,'reversal');b.pause();b.currentTime=100;bounds(30,30);
     b.currentTime=370;bounds(30,15);
     b.finish();ok(getComputedStyle(band).opacity==='0','filled');
     sample(50,mode);sample(60,mode,{final:true});ok(!animation(),'cancel on result');
     ok(rail.style.getPropertyValue('--red-share')==='97.5%','both colours at victory');
     sample(0,mode,{value:-112});sample(100,mode,{value:112});
     const flip=animation();flip.pause();flip.currentTime=100;bounds(2.5,95);
     ok($('leadPoints').textContent==='＋112点','full score during reversal');
   }
   sample(50,'sides');sample(60,'sides');
   ok(animation()&&band.closest('#sideMe'),'left vertical');
   sample(35,'sides');ok(animation()&&band.closest('#sideFoe'),'right vertical');
   sample(100,'sides',{value:112});
   ok($('sideMe').querySelector('.sideFill').style.height==='97.5%'&&$('sideFoe').querySelector('.sideFill').style.height==='2.5%','vertical colour floor');
   ok($('sideFoe').querySelector('.sideScore').textContent==='−112点','full vertical score');
   sample(45,'sides',{on:false});ok(!animation(),'disabled');
   sample(50);sample(54);sample(56,'top',{gainEpoch:802});ok(!animation(),'new round');
   sample(50);sample(65);sample(70,'top',{right:'別の機体'});ok(!animation(),'new machine');
   caption.draw(latest);
 });
 const statusAt=(pair,seconds)=>page.evaluate(({pair,seconds})=>{
   life=pair;seen=autoAt=Date.now();barTime=clockTime=t;autoSec=seconds;render();
   const rail=$('bar').parentElement;
   return [latest.value,rail.querySelector('.meterNames .meterNote').textContent,$('right').textContent,
     $('leadPoints').textContent,parseFloat(rail.style.getPropertyValue('--red-share')),latest.gains.join(),latest.caption.bar?.timeBonus];
 },{pair,seconds});
 await statusAt([78,52],42);
 const flipped=await statusAt([52,78],42);
 assert.equal(flipped[1],'体力補正');
 assert.equal(flipped[3],'−'+Math.abs(flipped[0])+'点');assert(flipped[0]<0);
 await verifyReason(page,'体力補正','−52：体力補正');
 assert(Math.abs(flipped[4]-(50+flipped[0]/2))<.001);
 assert(!flipped[5].includes('体力差'));
 await settle();assert.deepEqual(await filters(),['brightness(0.82)','none','none','none']);
 await page.waitForFunction(()=>!document.querySelector('.gainChange'));
 const small=await statusAt([52,82],42);
 assert.equal(small[0],-30);assert.equal(small[1],'');
 assert.equal(await page.locator('.gainChange').count(),0);
 await statusAt([52,68],42);await verifyReason(page,'体力補正','＋14：体力補正');
 const tie=await statusAt([52,52],42);
 assert.equal(await verifyReason(page,'体力補正','＋16：体力補正'),'0点');
 assert.equal(tie[0],0);assert.equal(tie[4],50);
 const hit=await statusAt([52,40],20);
 assert.equal(hit[2],'2P テムジン');assert(hit[6]>0);
 assert.equal(hit[0],Number((12+hit[6]).toFixed(2)));
 assert.equal(await verifyReason(page,'体力補正','＋12：体力補正'),'＋'+hit[0]+'点');
 await page.locator('#panel').screenshot({path:'verification/gauge-A.png'});
 await page.waitForFunction(()=>document.querySelector('.meterNames .meterNote').textContent==='時間補正');
 assert.equal(await verifyReason(page,'時間補正','＋'+hit[6]+'：時間補正'),hit[3]);
 await page.locator('#panel').screenshot({path:'verification/gauge-A-time.png'});
 await page.waitForFunction(()=>!document.querySelector('.gainChange'));
 assert.equal(await verifyReason(page,'時間補正'),hit[3]);
 const later=await statusAt([52,40],10);
 assert(later[6]>hit[6]&&later[1]==='時間補正');
 assert.equal(later[2],hit[2]);assert.equal(later[3],'＋'+later[0]+'点');
 assert.equal(later[0],Number((12+later[6]).toFixed(2)));
 await verifyReason(page,'時間補正','＋'+later[6]+'：時間補正');
 await page.evaluate(()=>{gainEpoch++;life=[100,100];seen=autoAt=Date.now();autoSec=80;render()});
 assert.equal(await page.locator('.meterNote:visible').count(),0);
 const checkTop=async()=>{
   await fitsClassic();
   const r=await box('screen'),b=await box('panel');
   assert(b.y>=r.y&&b.y+b.height<=r.y+r.height*.06,JSON.stringify({b,r}));
   assert(await page.locator('#panel').evaluate(el=>[el,...el.querySelectorAll('.meterNames>*')].every(n=>n.scrollWidth<=n.clientWidth+1&&n.scrollHeight<=n.clientHeight+1)));
 };
 await checkTop();await page.click('#programMode');await checkTop();await page.click('#exitProgram');
 await page.click('#matchTab');
 await drag('panel',.5,.42);
 assert((await saved()).layout.points['top-panel'].y>40);
 await drag('panel',.5,-.25);
 await page.hover('#screen');await page.click('#screenLayout');
 assert.equal(await page.getAttribute('#editLayout','aria-pressed'),'true');
 await page.click('#screenLayout');
 await page.click('#detailTab');
 await page.setViewportSize({width:931,height:630});await checkTop();
 await page.setViewportSize({width:1152,height:864});await checkTop();
 await page.selectOption('#meterLayout','sides');await page.click('#matchTab');
 await page.evaluate(()=>{$('me').value='エンジェラン';$('foe').value='ドルドレイ';render()});
 assert(await page.locator('#techList').evaluate(el=>[...el.querySelectorAll('button')].every(b=>b.clientHeight<=40)));
 await page.setViewportSize({width:931,height:630});
 await shot('layout-compact');
 assert.deepEqual(errors,[]);
 console.log('PASS placement, snapping, editor, resize, reset, full-screen and OBS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
