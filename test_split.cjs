'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]||'web');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1300,height:870}}),errors=[];
 page.setDefaultTimeout(5000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://**',r=>r.abort());
 await page.addInitScript(()=>localStorage.setItem('show-voice','false'));
  await page.goto(pathToFileURL(path.join(root,'index.html')).href);
 const rect=await page.evaluate(()=>{
   vid='testing_two';t=21;playing=true;$('me').value='テムジン';$('foe').value='バルシリーズ';
   $('autoStage').checked=false;render();$('screenTab').click();
   return Playback.sampleRect();
 });
 const cancelByTab=async (side,target)=>{
   const before=await page.evaluate(()=>Playback.sampleViews().map(v=>v.c));
   await page.click('#screenTab');
   await page.click('#selectRegion'+(side?'2':''));
   assert(await page.evaluate(()=>Playback.editing));
   if(target==='detailTab'){
     await page.mouse.click(rect.x+90,rect.y+70); // too small to commit
     await page.focus('#screenTab');await page.keyboard.press('ArrowLeft');
   }else await page.click('#matchTab');
   assert(await page.evaluate(id=>!Playback.editing&&document.getElementById(id).ariaSelected==='true'&&playing,target),'leaving the tab must resume analysis');
   assert.deepEqual(await page.evaluate(()=>Playback.sampleViews().map(v=>v.c)),before);
   assert(await page.isHidden('#playbackNote'));
   assert.equal(await page.locator('[data-edge],#edgeControls').count(),0);
   await page.click('#screenTab');
   assert.equal(await page.textContent('#selectRegion'+(side?'2':'')),(side+1)+'Pを囲む');
 };
 await cancelByTab(0,'matchTab');
 if(process.argv[3]){
   await page.evaluate(async src=>{
     const img=new Image();img.src=src;await img.decode();
     $('empty').style.display='none';$('screen').style.backgroundImage='url("'+src+'")';
     $('screen').style.backgroundSize='100% 100%';window.fixture=img;
   },'data:image/png;base64,'+require('node:fs').readFileSync(process.argv[3]).toString('base64'));
 }
 const draw=async(i,mode,x,y,w,h)=>{
   const tag=i?'2':'';
   await page.selectOption('#cropAspect'+tag,mode);
   await page.click('#selectRegion'+tag);
   await page.mouse.move(rect.x+x*rect.w,rect.y+y*rect.h);await page.mouse.down();
   await page.mouse.move(rect.x+(x+w)*rect.w,rect.y+(y+h)*rect.h,{steps:4});
   if(i&&process.argv[3])await page.screenshot({path:'verification/split-test.png'});
   await page.mouse.up();
 };
 await draw(0,'classic',6/1346,165/752,652/1346,490/752);
 await draw(1,'classic',689/1346,167/752,652/1346,490/752);
 await cancelByTab(1,'matchTab');
 await cancelByTab(0,'detailTab');
 console.log(await page.evaluate(()=>{
   const check=(v,reason)=>{if(!v)throw Error(reason)};
   const views=Playback.sampleViews();
   check(views.length===2&&views.every(v=>v.classic&&Math.abs(v.w/v.h-4/3)<.001)&&!views[0].flip&&views[1].flip,'two views');
   const test=document.createElement('canvas');test.width=1346;test.height=752;
   const context=test.getContext('2d');
   const read=()=>views.map(v=>viewFrame(test,v,true));
   Object.defineProperties(test,{videoWidth:{value:test.width},videoHeight:{value:test.height}});
   let actual;
   if(window.fixture){
     context.drawImage(window.fixture,0,0);
     const frames=read(),both=combineViews(frames);
     actual=[...frames.map(f=>f.raw),both.raw];
     console.log(JSON.stringify(actual));
     check(both.pair&&both.raw[0]>36&&both.raw[0]<46&&both.raw[1]>29&&both.raw[1]<41,'actual capture '+JSON.stringify(actual));
     readDisplay(test,true);check(stable===1,'one observation per frame');
     t+=.28;readDisplay(test,true);check(life&&Math.abs(life[0]-both.raw[0])<2,'stable pair');
   }
   function hud(i,top,bottom){
     const c=views[i].c;context.save();context.translate(c.x*test.width,c.y*test.height);context.scale(c.w*test.width/360,c.h*test.height/270);
     context.fillStyle='#000';context.fillRect(0,0,360,270);context.fillStyle='#bc6700';context.fillRect(144,17,132*top,10);
     context.fillStyle='#00be66';context.fillRect(144,30,132*bottom,6);context.restore();
   }
   hud(0,.8,.6);hud(1,.6,.8);const frames=read();
   const ok=pair=>pair&&Math.abs(pair[0]-80)<=2&&Math.abs(pair[1]-60)<=2;
   check(frames.every(f=>ok(f.pair)),'opposite gauges '+JSON.stringify(frames.map(f=>f.pair)));
   hud(0,0,0);check(ok(combineViews(read()).pair),'fallback');
   hud(0,.4,.8);check(!combineViews(read()).pair,'conflict');
   camera.switched=true;
   check(Playback.sampleViews()[0].side===1&&!Playback.sampleViews()[0].flip,'camera');
   return {actual,views:views.length};
 }));
 await page.click('#splitViews');
 assert(await page.evaluate(()=>Playback.sampleViews().length===2&&Playback.sampleViews().every(v=>v.classic)));
 const prior=await page.evaluate(()=>Playback.sampleViews().map(v=>v.c));
 for(const cancel of ['Escape','tab','button']){
   await page.click('#singleView');
   await page.mouse.click(rect.x+120,rect.y+100);
   assert(await page.evaluate(()=>Playback.editing&&$('cropBox2').hidden));
   if(cancel==='Escape')await page.keyboard.press('Escape');
   if(cancel==='tab'){await page.click('#matchTab');await page.click('#screenTab')}
   if(cancel==='button')await page.click('#singleView');
   assert.deepEqual(await page.evaluate(()=>Playback.sampleViews().map(v=>v.c)),prior);
   assert(await page.evaluate(()=>!Playback.editing&&$('cropAspect').value==='classic'&&$('cropAspect2').value==='classic'));
 }
 for(const width of [.82,.61]){
   await page.click('#singleView');
   await page.mouse.move(rect.x+rect.w*(width+.06),rect.y+rect.h*.91);await page.mouse.down();
   await page.mouse.move(rect.x+rect.w*.06,rect.y+rect.h*.09,{steps:4});await page.mouse.up();
   const data=await page.evaluate(()=>[Playback.editing,Playback.sampleViews().length,Playback.sampleRect().classic,
     $('clearRegion2').disabled,$('cropAspect').value,$('cropAspect2').value,$('singleView').textContent]);
   assert.deepEqual(data,[false,1,width<.8,true,'auto','auto','1画面を囲む']);
   await page.click('#splitViews');
 }
 if(process.argv[3])console.log('preset',await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=fixture.width;c.height=fixture.height;c.getContext('2d').drawImage(fixture,0,0);
   Object.defineProperties(c,{videoWidth:{value:c.width},videoHeight:{value:c.height}});
   const v=combineViews(Playback.sampleViews().map(r=>viewFrame(c,r,true)));
   if(!v.pair||Math.abs(v.raw[0]-35)>3||Math.abs(v.raw[1]-41)>3)throw Error('reversed preset '+v.raw);
   return v.raw;
 }));
 await page.click('#clearRegion');assert(await page.evaluate(()=>Playback.sampleViews().length===1&&Playback.sampleViews()[0].side===1));
 await page.click('#fullRegion');await draw(0,'wide',.1,.1,.8,.8);
 assert(await page.evaluate(()=>Math.abs(Playback.sampleRect().w/Playback.sampleRect().h-16/9)<.001));
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
