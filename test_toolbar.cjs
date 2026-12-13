'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1800,height:1000}}),errors=[];
 page.setDefaultTimeout(4000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://**',r=>r.abort());
 await page.addInitScript(()=>localStorage.setItem('show-voice','false'));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||'web','index.html')).href);
 await page.evaluate(()=>{
  vid='test_stream';ready=playing=true;window.end=500;
  window.seekLog=[];window.live=false;
  player={getCurrentTime:()=>t,getDuration:()=>end,getVideoData:()=>({isLive:live}),seekTo:(x)=>seekLog.push(x),playVideo:()=>{}};
  t=122;camera={id:vid};$('me').value='テムジン';$('foe').value='バルシリーズ';$('stage').value='AIRPORT';
  $('autoStage').checked=false;life=[100,100];seen=Date.now();newMatch();roundInfo.started=true;roundInfo.number=2;
  render();
 });
 for(const width of [1800,1340,1220,1080,940]){
   await page.setViewportSize({width,height:width>=1340?950:750});
   const positions=()=>page.evaluate(()=>[...document.querySelectorAll('#controlBar button,#controlBar label,#controlBar select,#status')].map(n=>[n.offsetLeft,n.offsetTop,n.offsetWidth,n.offsetHeight]));
   const before=await positions();await page.click('#moveCaption');
   assert.equal(await page.textContent('#moveCaption'),'完了');assert.deepEqual(await positions(),before);
   await page.click('#moveCaption');assert.deepEqual(await positions(),before);
   assert.equal(await page.locator('#controls #screenLayout').count(),1);
   assert.equal(await page.locator('#controls #meter').count(),1);
   assert.equal(await page.locator('.tabHeader #meter').count(),0);
   assert.equal(await page.locator('#screen #screenLayout').count(),0);
   await page.click('#screenLayout');
   assert.equal(await page.textContent('#screenLayout'),'配置を完了');assert.deepEqual(await positions(),before);
   await page.click('#screenLayout');
   assert.equal(await page.textContent('#screenLayout'),'配置を編集');assert.deepEqual(await positions(),before);
   const size=await page.evaluate(()=>{
    const box=$('controlBar'),overlap=[...box.querySelectorAll('button,select,label')].filter(e=>e.offsetWidth&&Math.abs(e.getBoundingClientRect().top+e.offsetHeight/2-box.getBoundingClientRect().top-box.offsetHeight/2)>2);
    return [innerWidth,box.clientWidth,box.scrollWidth,overlap.length,$('status').clientWidth,document.documentElement.scrollWidth,document.querySelector('.track').offsetHeight];
   });
   console.log(size.join('/'));
   if(width===1340||width===940)await page.locator('#toolSpace').screenshot({path:'verification/tools'+width+'.png'});
   assert(size[2]<=size[1]+1&&size[3]===0&&size[5]<=width+1&&size[6]>=18,'layout');
 }
 await page.click('#expandVideo');assert(await page.locator('.rail').isHidden());
 await page.click('#expandVideo');assert(await page.locator('.rail').isVisible());
 assert(await page.isDisabled('#toLive'));
 await page.evaluate(()=>{live=true;render()});await page.click('#toLive');
 assert.deepEqual(await page.evaluate(()=>seekLog),[500]);
 await page.evaluate(()=>{live=false;end=501;render();end=502;render()});
 assert(await page.isEnabled('#toLive'));
 await page.evaluate(()=>{window.speech=[];SpeechOutput.say=(...args)=>speech.push(args);$('voice').checked=true});
 await page.selectOption('#me','ライデン');await page.selectOption('#foe','テムジン');await page.selectOption('#stage','AUTOBAHN');
 assert(await page.isHidden('#cardNotice'));
 await page.evaluate(()=>{roundInfo.noticeFrom=1;render()});
 assert.match(await page.textContent('#cardNotice'),/対戦情報を更新.*ライデン vs テムジン.*AUTOBAHN/);
 assert.equal(await page.evaluate(()=>roundInfo.number),2);
 await page.selectOption('#stage','AIRPORT');
 assert.match(await page.textContent('#cardNotice'),/AIRPORT/);
 assert.equal(await page.locator('#cardNotice').count(),1);
 await page.selectOption('#language','en');assert.match(await page.textContent('#cardNotice'),/Match updated.*Raiden.*Temjin.*AIRPORT/);
 assert.doesNotMatch(await page.textContent('#history'),/対戦情報を更新|訂正します|Correction|Match updated/);
 assert.doesNotMatch(await page.evaluate(()=>speech.flat().join()),/対戦情報を更新|訂正します|Correction|Match updated|AIRPORT|AUTOBAHN/);
 await page.evaluate(()=>{roundInfo.noticeUntil=1;render()});assert(await page.isHidden('#cardNotice'));
 assert.deepEqual(errors,[]);
 console.log('Single toolbar, live jump, gauge, card correction OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
