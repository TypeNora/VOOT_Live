'use strict';
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1600,height:1012}});
 await page.route('https://**',r=>r.abort());
 await page.addInitScript(()=>localStorage.setItem('show-voice','false'));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||'web','index.html')).href);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const result=await page.evaluate(async()=>{
  const ok=(v,msg)=>{if(!v)throw Error(msg)};
  const green=[8,188,94],orange=[189,96,8];
  const frame=(nameSwap,rowSwap,dim=false)=>{
   const data=new Uint8ClampedArray(480*270*4);
   for(let p=3;p<data.length;p+=4)data[p]=255;
   const paint=(x,y,w,h,c)=>{for(let i=y;i<y+h;i++)for(let j=x;j<x+w;j++)data.set(c,(480*i+j)*4)};
   if(!dim){
    paint(0,42,78,16,nameSwap?green:orange);paint(402,42,78,16,nameSwap?orange:green);
   }
   paint(204,17,88,10,rowSwap?green:orange);paint(204,30,130,5,rowSwap?orange:green);
   return data;
  };
  const data=frame(false,false);
  const top=readViewColours(data);ok(top.side===0&&top.top===1,'orange player');
  const view={};updateViewColours(view,top,1);updateViewColours(view,top,1.26);
  const reversed=readViewColours(frame(true,false));
  ok(!updateViewColours(view,reversed,2),'single frame');
  ok(!updateViewColours(view,readViewColours(frame(false,false,true)),2.3),'no names hold');
  ok(!updateViewColours(view,reversed,2.6)&&updateViewColours(view,reversed,2.9),'names switched');
  ok(!updateViewColours(view,reversed,3.2),'no repeat');
  const other=readViewColours(frame(true,true));
  ok(other.side===0&&other.top===2,'green player');
  ok(!updateViewColours(view,other,3.6)&&updateViewColours(view,other,3.9),'rows changed');
  ok(measureBars(frame(true,true),false,false).good,'reverse row colours');
  const card=new Uint8ClampedArray(480*270*4);
  for(const [side,c] of [green,orange].entries()){
   for(let x=183;x<290;x++)for(let y=73;y<=76;y++)card.set(c,(480*y+x)*4);
   ok(briefingSeat(card,['テムジン','バルシリーズ'])===side,'briefing '+side);
  }
  vid='I8DW4i2XQAw';camera={id:vid,seat:1};playing=true;t=28;
  $('me').value='バルシリーズ';$('foe').value='テムジン';$('stage').value='BLANK_FRANK';
  $('autoStage').checked=false;newMatch();roundInfo.started=true;roundInfo.start=22;roundInfo.active=true;roundInfo.timerMoved=true;
  const scores=[];
  for(const p of [[96,100],[96,87],[76,87]]){
   life=p;seen=Date.now();barTime=t;render();scores.push($('score').textContent);
   for(const animation of $('panel').getAnimations({subtree:true}))animation.finish();
   await Promise.resolve();
   // Table A gives Temjin 20 points even when Bal leads on life.
   const points='−'+(20-p[0]+p[1])+'点';
   ok($('score').textContent==='バルバドス '+points&&$('leadPoints').textContent===points&&$('bar').parentElement.getAttribute('aria-valuetext')===$('score').textContent,'fixed matchup '+p+' '+$('score').textContent);
  }
  const v=document.createElement('canvas');v.width=480;v.height=270;
  Object.defineProperties(v,{videoWidth:{value:480},videoHeight:{value:270}});
  const context=v.getContext('2d');
  const viewAt=(at,nameSwap,rowSwap,dim=false)=>{
    t=at;
    context.putImageData(new ImageData(frame(nameSwap,rowSwap,dim),480,270),0,0);
    return viewFrame(v,{x:0,y:0,w:480,h:270,c:{x:0,y:0,w:1,h:1},side:0,flip:false,classic:false},true);
  };
  viewAt(28.1,false,false);viewAt(28.4,false,false);
  ok(viewAt(28.65,true,false).pair===null&&machine('me')==='バルバドス','hold transition');
  viewAt(28.9,false,false,true);
  ok(machine('me')==='バルバドス','hold without tags');
  viewAt(29.2,true,false);viewAt(29.5,true,false);render();
  ok(machine('me')==='テムジン'&&life[0]===87&&$('score').textContent.startsWith('テムジン'),'perspective '+JSON.stringify([machine('me'),life,val('stage'),$('score').textContent,arena.plates?.[0]?.side,camera.switched]));
  ok(!roundInfo.reaction&&!event,'camera impact');
  const same=viewAt(29.8,true,false);
  ok(same.pair[0]<same.pair[1]&&machine('me')==='テムジン','colour confirmation');
  viewAt(30.1,true,true);const restored=viewAt(30.4,true,true);
  ok(restored.pair[0]<restored.pair[1]&&machine('me')==='バルバドス','swapped rows');
  $('programMode').click();
  const b=$('screen').getBoundingClientRect();
  ok(b.left>=-1&&b.right<=innerWidth+1&&Math.abs(b.left+b.width/2-innerWidth/2)<1,'OBS centred');
  const blank=new Uint8ClampedArray(480*270*4);
  ok(!CardNames.read(blank,0)&&!CardNames.read(blank,1),'black name strips');
  ok(!CardNames.onField(blank,false)&&!CardNames.onField(blank,true),'no visible robots');
  $('resetCard').click();
  const pair=['アファームドBT','テムジン'];
  confirmCardNames(['',''],0);
  t+=.2;confirmCardNames(pair,0);confirmCardNames(pair,0);
  ok(!val('me')&&!val('foe')&&waitingForNames(),'do not confirm the same frame twice');
  t+=.2;confirmCardNames(pair,0);
  ok(val('me')===pair[0]&&val('foe')===pair[1]&&!waitingForNames(),'stable briefing');
  $('resetCard').click();
  const readField=CardNames.onField;
  CardNames.onField=(pixels,far)=>pair[Number(far)];
  const shot={data:blank,pair:[82,91],ready:true};
  const step=()=>{t+=.2;checkField(shot)};
  step();step();
  ok(val('me')===pair[0]&&!val('foe'),'foreground only during READY');
  shot.ready=false;step();step();
  ok(val('foe')===pair[1],'opponent after READY');
  $('resetCard').click();shot.flip=true;
  step();step();
  ok(val('me')===pair[1]&&val('foe')===pair[0],'reversed view');
  $('resetCard').click();shot.flip=false;step();
  $('me').value='ライデン';$('me').onchange();step();step();
  ok(val('me')==='ライデン'&&val('foe')===pair[1],'manual change wins');
  CardNames.onField=readField;
  const say=SpeechOutput.say;
  let audio;
  SpeechOutput.say=msg=>audio=msg;
  $('voice').checked=true;
  const caption={headline:'リードを守る番です。',analysis:''};
  speak(caption,{t:t+1,kind:'play'});
  ok(audio==='リードをまもるばんです。'&&caption.headline==='リードを守る番です。','pronunciation '+audio);
  const spoken={headline:'差が縮まります。間に合うか！',analysis:'この物量がバルの強みです。'};
  SpeechOutput.say=(a,b)=>audio=[a,b];
  speak(spoken,{t:t+2,kind:'play'});
  ok(audio[0]==='さがちぢまります。まにあうか！'&&audio[1]==='このぶつりょうがバルの強みです。','readings '+audio);
  ok(spoken.headline==='差が縮まります。間に合うか！'&&spoken.analysis.includes('物量'),'keep kanji');
  SpeechOutput.say=say;
  return scores;
 });
 console.log(result);
 if(process.argv[3]){
  const dir=process.argv[3];
  const png=fs.readdirSync(dir).filter(f=>/^view\d+.jpg$/.test(f)).filter((_,i)=>i%10===0).map(f=>'data:image/jpeg;base64,'+fs.readFileSync(path.join(dir,f)).toString('base64'));
  const report=await page.evaluate(async files=>{
   let found=0,flips=0,brief=0;const state={};
   for(const [i,path] of files.entries()){
    const image=new Image();image.src=path;await image.decode();
    ctx.drawImage(image,0,0,1600,900,0,0,480,270);
    const f=ctx.getImageData(0,0,480,270).data;
    const m=readViewColours(f);
    if(m)found++;
    const c=cardFrom(f,false);
    if(c.seat===1&&c.names[0]==='バルシリーズ'&&c.names[1]==='テムジン')brief++;
    if(updateViewColours(state,m,i*.8))flips++;
   }
   return {found,flips,brief,total:files.length};
  },png);
  console.log(report);assert(report.brief>=1&&report.found>50&&report.flips===0);
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
