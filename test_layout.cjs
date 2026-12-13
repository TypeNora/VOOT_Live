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
 const old=await box('screen');
 assert(await box('panel'));
 await page.click('#detailTab');await page.selectOption('#meterLayout','sides');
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
 await page.click('#showLaunchPoints');assert.equal(await page.locator('#launchScores tbody tr').count(),12);
 for(const term of ['＋1点','＋3点','＋5点','＋10点','デスモード','15％以下','変形','アファームドBT','手動のみ'])
   assert.ok((await page.locator('#launchScores').textContent()).includes(term),term);
 await page.mouse.move(4,4);
 await shot('layout-vertical');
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
 let payload={...sample,caption:await saved(),gains:['開幕 ＋5','マイン ＋1']};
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
 payload={...payload,value:-100,final:true,position:100};
 await obs.waitForFunction(()=>document.querySelector('#sideFoe .sideScore').textContent==='勝利');
 payload.caption.layout.mode='float';await obs.waitForSelector('#panel.floatMeter');
 assert(!await obs.locator('#sideFoe').isVisible());
 payload.caption.layout.mode='top';payload.caption.layout.transparency=45;
 await obs.waitForSelector('#panel.topMeter');
 assert.equal(await obs.locator('#panel').evaluate(el=>getComputedStyle(el).opacity),'0.55');
 const upper=await obs.locator('#panel').boundingBox();
 assert(upper.y>=0&&upper.y+upper.height<1080*.06,JSON.stringify(upper));
 assert.equal(await obs.locator('#gainMe').evaluate(el=>getComputedStyle(el).flexDirection),'column');
 payload.caption.layout.transparency=0;
 payload={...payload,final:false,on:true,left:'バルバドス',right:'ライデン',headline:'',analysis:'',detail:'',position:88.21,value:-76.42,gains:['',''],gainEpoch:92};
 await obs.waitForFunction(()=>document.querySelector('#leadPoints').textContent==='−76.42点');
 payload={...payload,position:76.65,value:-53.30,gains:['体力差 ＋23.12','']};
 await obs.waitForFunction(()=>document.querySelector('.reservedGain').getAnimations().length>0);
 const preview=await obs.evaluate(()=>{
   const track=document.querySelector('.track'),band=track.querySelector('.reservedGain');
   for(const a of document.getAnimations()){a.pause();a.currentTime=1449}
   const r=band.getBoundingClientRect(),t=track.getBoundingClientRect();
   return [(r.left-t.left)/t.width,r.width/t.width,getComputedStyle(band).opacity,document.querySelector('#leadPoints').textContent];
 });
 assert(Math.abs(preview[0]-.1179)<.001&&Math.abs(preview[1]-.1156)<.001&&preview[2]==='1'&&preview[3]==='−76.42点',JSON.stringify(preview));
 await obs.locator('#panel').screenshot({path:'verification/gauge-reserved.png'});
 payload={...payload,caption:{...payload.caption,gainPins:[4,1]},gains:['機体相性 ＋10\n中距離 ＋5\n機体補正 ＋2\n武装補正 ＋1\n体力差 ＋9','ステージ ＋3\n体力差 −9']};
 await obs.waitForFunction(()=>document.querySelectorAll('#gainMe>.pinned').length===4);
 assert(await obs.evaluate(()=>{
   for(const a of document.getAnimations())a.finish();
   const nodes=[...document.querySelectorAll('#gainMe>.pinned')];
   return nodes.every((n,i)=>getComputedStyle(n).opacity==='1'&&n.getBoundingClientRect().bottom<=innerHeight&&n.getBoundingClientRect().left>innerWidth*.22&&
     (!i||nodes[i-1].getBoundingClientRect().bottom<=n.getBoundingClientRect().top+.1))&&
     document.querySelector('#gainFoe>.pinned').textContent==='ステージ ＋3';
 }));
 payload.on=false;await obs.waitForSelector('#panel',{state:'hidden'});
 assert.equal(await obs.locator('.reservedGain').evaluate(n=>n.getAnimations().length),0);
 payload.caption.layout.mode='bottom';
 for(const [value,position,label] of [[-112,100,'−112点'],[-.5,50.25,'−0.5点'],[0,50,'互角'],[.5,49.75,'＋0.5点'],[112,0,'＋112点']]){
   payload={...payload,on:true,value,position,gains:['','']};
   await obs.waitForFunction(label=>document.querySelector('#leadPoints').textContent===label,label);
   assert.equal(await obs.locator('.track').evaluate(el=>parseFloat(el.style.getPropertyValue('--red-share'))),100-position);
 }
 await obs.close();
 await page.selectOption('#meterLayout','top');await page.click('#editLayout');
 // A previous floating gauge or a moved bottom stack must not displace the top layout.
 assert((await box('gainMe')).y<(await box('screen')).y+large.height*.52);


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
 await drag('panel',0,-.3);assert(Math.abs((await box('panel')).x-frame.x)<1);
 await drag('gainMe',0,0);assert.deepEqual((await saved()).layout.points['top-gainMe'],{x:0,y:0});
 await drag('gainMe',.20,.13);assert((await saved()).layout.points['top-gainMe'].y>10);
 await page.keyboard.press('Escape');
 const upperSaved=await saved();await page.reload();assert.deepEqual(await saved(),upperSaved);
 await page.click('#detailTab');await page.selectOption('#meterLayout','sides');
 await page.click('#resetLayout');assert.deepEqual(await saved(),{x:50,y:100,layout:{mode:'sides',points:{}}});
 await page.selectOption('#meterLayout','bottom');assert.deepEqual(await saved(),{x:50,y:100});
 assert(await page.locator('article > #panel').isVisible());
 await label();await page.selectOption('#meterLayout','float');
 await shot('layout-floating');
 await page.selectOption('#meterLayout','top');
 const moves=await page.evaluate(()=>{
   const bounds=$('screen').getBoundingClientRect(),target=$('bar').parentElement.getBoundingClientRect().top;
   return ['gainMe','gainFoe'].flatMap((id,side)=>{
     const el=$(id);
     GainLines.draw(el,'体力差 ＋26\nマイン ＋2\nウニ ＋1\nバルカン ＋1\nハウス ＋1',901);
     return [...el.children].map(row=>{
       const [a]=row.getAnimations(),{delay,duration}=a.effect.getTiming();
       a.pause();
       const read=ms=>{
         a.currentTime=delay+ms;
         const b=row.getBoundingClientRect();
         return {x:b.left+b.width/2,y:b.top,opacity:+getComputedStyle(row).opacity,h:b.height};
       };
       const start=read(0),mid=read((duration-250)/2),hold=read(duration-205),fade=read(duration-55),end=read(duration);
       a.finish();
       return {side,start,mid,hold,fade,end,target,x:bounds.left+(.25+side*.5)*bounds.width,y:bounds.top+bounds.height/2};
     });
   });
 });
 assert.equal(moves.length,10);
 for(const {side,start,mid,hold,fade,end,target,x,y} of moves){
   assert(Math.abs(start.y+start.h/2-y)<1&&Math.abs(start.x-x)<5,JSON.stringify({side,start,x,y}));
   assert(start.y>mid.y&&mid.y>hold.y&&hold.opacity===1&&fade.opacity>0&&fade.opacity<1&&end.opacity===0);
   for(const p of [mid,hold,fade,end])assert(Math.abs(p.x-start.x)<.1&&Math.abs(p.h-start.h)<.1);
   for(const p of [hold,fade,end])assert(Math.abs(p.y-target)<.2);
 }
 await page.evaluate(()=>{for(const [i,id] of ['gainMe','gainFoe'].entries())GainLines.draw($(id),latest.gains[i],latest.gainEpoch,latest.caption.gainPins?.[i])});
 await shot('layout-top');
 const screen=await box('screen');
 const unit=Math.floor(screen.height/3);
 await page.screenshot({path:'verification/layout-top-4x3.png',animations:'disabled',
   clip:{x:Math.round(screen.x+screen.width/2)-2*unit,y:Math.ceil(screen.y),width:unit*4,height:unit*3}});
 assert.equal(await page.locator('#leadPoints').textContent(),'＋'+sample.value+'点');
 const center=await box('leadPoints'),panel=await box('panel');
 assert(Math.abs(center.x+center.width/2-panel.x-panel.width/2)<1);
 assert.equal(await page.locator('.meterNames').textContent().then(s=>(s.match(/＋/g)||[]).length),1);
 const spans=async ()=>(await box('bar')).width/(await page.locator('#panel .track').boundingBox()).width;
 assert(Math.abs(await spans()-(.5+sample.value/200))<.001);
 const zero=await page.locator('#panel .zero').boundingBox();
 assert(Math.abs(zero.x+zero.width/2-panel.x-panel.width/2)<1);
 const filters=async()=>page.evaluate(()=>[getComputedStyle($('bar')).filter,getComputedStyle($('bar').parentElement,'::before').filter,getComputedStyle($('leadPoints')).filter,getComputedStyle($('left')).filter]);
 const settle=()=>page.evaluate(async()=>{
   // Dimming starts when the label disappears, so it can outlast the width change.
   for(let pass=0;pass<3;pass++){
     const active=$('panel').getAnimations({subtree:true}).filter(a=>a.playState==='running');
     if(!active.length)break;
     await Promise.allSettled(active.map(a=>a.finished));
   }
 });
 await settle();assert.deepEqual(await filters(),['none','brightness(0.82)','none','none']);
 assert.equal(await page.isChecked('#mergeBar'),false);
 await page.check('#mergeBar');
 const join=await page.evaluate(()=>{
   const rail=$('bar').parentElement,old=$('bar').getBoundingClientRect().width;
   life=[52,78];seen=Date.now();render();
   const segment=document.querySelector('.mergePiece');
   const animations=$('panel').getAnimations({subtree:true});for(const a of animations){a.pause();a.currentTime=480}
   const current=$('bar').getBoundingClientRect().width;
   const gain=rail.getBoundingClientRect().width*parseFloat(rail.style.getPropertyValue('--red-share'))/100;
   const result={old,current,expected:Math.abs(old-gain),width:segment.offsetWidth,
     blue:segment.classList.contains('blue'),flying:segment.getBoundingClientRect().top>rail.getBoundingClientRect().bottom};
   for(const a of animations)a.currentTime=1220;
   const band=rail.querySelector('.reservedGain'),b=band.getBoundingClientRect();
   result.preview=getComputedStyle(band).opacity==='1'&&Math.abs(b.width-result.expected)<1&&Math.abs(b.right-$('bar').getBoundingClientRect().right)<1;
   for(const a of animations)a.play();return result;
 });
 assert(join.blue&&join.flying&&join.preview&&Math.abs(join.expected-join.width)<1&&Math.abs(join.old-join.current)<1,JSON.stringify(join));
 await settle();assert.deepEqual(await filters(),['brightness(0.82)','none','none','none']);
 assert(await page.evaluate(()=>latest.gains[0].includes('体力差 −26')&&latest.gains[1].includes('体力差 ＋26')));
 assert.equal(await page.locator('#leadPoints').textContent(),'−'+Math.abs(await page.evaluate(()=>latest.value))+'点');
 assert(await spans()<.5);
 await page.evaluate(()=>{life=[78,78];seen=Date.now();render()});
 await settle();assert.deepEqual(await filters(),['none','none','none','none']);
 assert.equal(await page.locator('#leadPoints').textContent(),'互角');
 assert(await page.evaluate(()=>latest.gains.every(s=>!s.includes('体力差'))));
 await page.uncheck('#mergeBar');
 await page.evaluate(()=>{life=[78,70];seen=Date.now();render()});
 assert(await page.locator('.mergePiece').isHidden());
 assert.equal(await page.locator('#leadPoints').textContent(),'互角');
 assert((await page.locator('#gainMe').innerText()).includes('体力差 ＋8'));
 assert((await page.locator('#gainFoe').innerText()).includes('体力差 −8'));
 assert.equal((await saved()).layout.merge,false);
 const sync=await page.evaluate(async()=>{
   const text=[...$('gainMe').children].find(e=>e.textContent==='体力差 ＋8');
   const animations=[...$('panel').getAnimations({subtree:true}),...text.getAnimations()];
   const sample=async ms=>{
     for(const a of animations){
       if(ms>=a.effect.getComputedTiming().endTime)a.finish();else{a.pause();a.currentTime=ms}
     }
     await Promise.resolve();
     const white=document.querySelector('.reservedGain'),r=white.getBoundingClientRect(),bar=$('bar').getBoundingClientRect();
     return {alpha:+getComputedStyle(text).opacity,label:$('leadPoints').textContent,width:bar.width,
       reserve:+getComputedStyle(white).opacity*r.width,gap:r.left-bar.right};
   };
   const steps=[];
   for(const ms of [0,1210,1395,1449,1450,1467,1690])steps.push(await sample(ms));
   return steps;
 });
 assert(sync[1].alpha===1&&sync[2].alpha>0&&sync[2].alpha<1&&sync[3].alpha>0);
 assert(sync[0].reserve===0&&sync[1].reserve>1&&sync[6].reserve===0&&sync[5].reserve<sync[4].reserve);
 assert(sync.slice(1,6).every(v=>Math.abs(v.gap)<1&&Math.abs(v.width+v.reserve-sync[6].width)<1),JSON.stringify(sync));
 assert(sync.slice(0,4).every(v=>v.label==='互角'&&v.width===sync[0].width),JSON.stringify(sync));
 assert(sync[4].alpha===0&&sync[4].label!=='互角'&&sync[4].width===sync[0].width&&sync[5].width>sync[4].width,JSON.stringify(sync));
 await settle();
 assert.equal(await page.locator('#leadPoints').textContent(),'＋'+await page.evaluate(()=>latest.value)+'点');
 await page.check('#mergeBar');
 assert(await page.evaluate(()=>{
   const segment=document.querySelector('.mergePiece');
   life=[88,67];seen=Date.now();render();
   const red=!segment.hidden&&!segment.classList.contains('blue');
   life=[92,65];render();
   const single=segment.getAnimations().length===1;
   life=[68,79];render();
   const blue=segment.classList.contains('blue');
   gainEpoch++;render();
   const white=document.querySelector('.reservedGain');
   return red&&single&&blue&&segment.hidden&&!segment.getAnimations().length&&!white.getAnimations().length&&getComputedStyle(white).opacity==='0';
 }),'changes of lead, concurrent updates and round reset');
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
