'use strict';
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'web'),folder=process.argv[3];
const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1680,height:1050}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',r=>r.abort());
  await page.addInitScript(()=>{
   window.fetch=async u=>({ok:true,json:async()=>u==='/stage-table'?{headers:shortNames,rows:Object.fromEntries(stages.map(({name})=>[name,{}]))}:[]});
   window.chrome.webview={postMessage:o=>{if('value' in o)window.latest=o},addEventListener:(event,fn)=>window.deliver=fn};
  });
  await page.goto(pathToFileURL(path.join(root,'index.html')).href);
  const native=folder?JSON.parse(read(path.join(folder,'lines.json'))):null;
  const matrix=folder?JSON.parse(read(path.join(folder,'matrix.json'))):null;
  // The seed contains no embedded commas. Also exercise the actual CSV reader when supplied.
  const seed=read('templates/言い換え.csv').trim().split(/\r?\n/).slice(1).map(s=>s.split(','));
  const result=await page.evaluate(async ({native,matrix,seed})=>{
   const ok=(v,m)=>{if(!v)throw Error(m+' / '+$('commentaryStatus').textContent+' / '+JSON.stringify(latest?.gains))};
   const rows=()=>Object.fromEntries(stages.map(({name})=>[name,{}]));
   if(!matrix){
     matrix={headers:shortNames,rows:rows(),pairs:Object.fromEntries(shortNames.map(n=>[n,rows()]))};
     for(const m of ['バル','ライデン'])matrix.pairs[m].UNDERSEA_PLANT.テム=5;
   }
   window.fetch=async url=>({ok:true,json:async()=>url==='/stage-table'?matrix:[]});
   const table=(name,rows)=>({file:'状況説明/'+name+'.csv',rows:rows.map((values,i)=>({values,line:i+2}))});
   const data=native||{commentaryTables:[...machines.map(name=>table(name,[['全ステージ',''],...stages.map(s=>[s.name,''])])),
     table('距離別',['共通',...machines].map(s=>[s,'','','',''])),table('言い換え',seed)]};
   const entries=name=>data.commentaryTables.find(o=>o.file==='状況説明/'+name+'.csv').rows;
   if(native)ok(JSON.stringify(entries('言い換え').map(r=>r.values))===JSON.stringify(seed),'seed vs native');
   await deliver({data});
   ok($('commentaryStatus').dataset.error==='false','valid default files');
   ok(SituationLines.pronounce('差が縮まります。間に合うか！この物量がバルの強みです。')===
      'さがちぢまります。まにあうか！このぶつりょうがバルの強みです。','default readings');
   ok(SituationLines.pronounce('縮まります。差が縮みます。')==='ちぢまります。さがちぢみます。','both forms');
   $('autoStage').checked=$('autoTime').checked=$('voice').checked=$('guide').checked=false;
   $('dist').value='';$('sec').value=55;$('map').value='';$('stage').value='UNDERSEA_PLANT';
   $('foe').value='テムジン';$('meter').checked=true;
   playing=true;vid='test_round1';t=50;
   const sample=()=>{
     newMatch();life=[75,70];seen=Date.now();camera={id:vid,told:abbreviated(machine('me'))};
     Object.assign(roundInfo,{started:true,introduced:true,timerMoved:true,start:10,number:1});
     render();
   };
   const totals=[];
   for(const pilot of ['ライデン','バルシリーズ']){
     $('me').value=pilot;sample();
     const zero=structuredClone(matrix);
     delete zero.pairs[aliases.get(pilot)].UNDERSEA_PLANT.テム;
     await deliver({data:{matrixEditor:zero}});
     const base=latest.value;
     seen=0;barTime=0;
     await deliver({data:{matrixSaved:matrix}});
     const weighted=latest.value;
     ok(evaluate(5,55).map===5&&weighted===evaluate(5,55).score&&weighted>base,'no HUD, previous time and health');
     const raw=evaluate(5,null).score;
     $('map').value='0';ok(raw===evaluate(5,null).score+5,'unweighted difference');$('map').value='';
     ok(latest.gains[0].split('\n')[1]==='＋5：ステージ相性'&&latest.gains[1].split('\n')[1]==='−5：ステージ相性','two-sided');
     closeMatrix();totals.push([pilot,base,latest.value]);
     t+=8;delete roundInfo.gains;render();
     ok(latest.gains[0].endsWith('＋5：ステージ相性')&&latest.value===weighted,'held');
     const overrideMap=n=>{$('map').value=n;$('map').dispatchEvent(new Event('input',{bubbles:true}))};
     overrideMap(0);ok(latest.value===base&&latest.gains[1].includes('＋0：ステージ相性'),'manual override');
     overrideMap('');ok(latest.value===weighted,'automatic restored');
     $('autoStage').checked=true;applyFloor('AIRPORT');ok(latest.value===base&&latest.gains[0].includes('＋0：ステージ相性'),'new stage');
     applyFloor('');ok(!latest.gains.join().includes('ステージ相性'),'unknown stage');
     $('autoStage').checked=false;
     $('stage').value='UNDERSEA_PLANT';sample();$('swap').click();
     ok(latest.gains[0].includes('−5：ステージ相性')&&latest.gains[1].includes('＋5：ステージ相性'),'viewpoint');
     $('swap').click();
   }
   const set=(file,key,index,value)=>entries(file).find(e=>e.values[0]===key).values[index]=value;
   set('バルシリーズ','UNDERSEA_PLANT',1,'水中での開幕です。｜どう仕掛けるか。');
   set('バルシリーズ','全ステージ',1,'バルの開幕です。');
   ['近接','近','中','遠'].forEach((s,i)=>set('距離別','バルシリーズ',i+1,s+'の解説。'));
   set('距離別','共通',3,'共通の中距離。');
   entries('言い換え').push({line:666,values:['テスト','注目です','見どころです','みどころです']});
   await deliver({data});
   ok(SituationLines.display('注目です。')==='見どころです。'&&SituationLines.pronounce('見どころです。')==='みどころです。','edited speech');
   ok(introduce(10,1,'unknown',evaluate(0,80)).msg[1].endsWith('水中での開幕です。'),'opening');
   ok(!/水中での開幕|どう仕掛けるか|機体相性/.test(introduce(20,2,'unknown',evaluate(0,80)).msg[1]),'no repeat on round two');
   $('stage').value='AIRPORT';ok(!introduce(30,3,'unknown',evaluate(0,80)).msg[1].includes('バルの開幕'),'no repeat on round three');
   ok(introduce(40,1,'unknown',evaluate(0,80)).msg[1].endsWith('バルの開幕です。'),'next match fallback');
   for(const [dist,tag] of [[99,'近接'],[199,'近'],[200,'中'],[300,'遠']]){
     t+=10;$('dist').value=dist;sample();
     const b=evaluate(0,55);
     t+=2;
     if(!roundInfo.rangeAnnounced)SituationLines.distance(b);
     // Exercise the real dispatch path after a quiet, stable interval.
     delete roundInfo.rangeCue;delete roundInfo.rangeAt;lastCall=null;roundInfo.near=true;
     render();t+=1.25;seen=Date.now();render();
     ok(latest.analysis===tag+'の解説。','band '+dist+' '+latest.analysis);
     ok(SituationLines.distance(b)==='','do not repeat');
     $('stage').value='SPACE_DOCK';sample();roundInfo.rangeCue=undefined;delete roundInfo.rangeAt;
     SituationLines.distance(b);t+=2;ok(SituationLines.distance(b)===tag+'の解説。','same on other stage');
   }
   $('me').value='ライデン';$('dist').value=220;sample();t+=2;render();
   ok(latest.analysis==='共通の中距離。','common distance');
   entries('距離別').push({line:522,values:['バルシリーズ','重複']});await deliver({data});
   ok($('commentaryStatus').dataset.error==='true'&&SituationLines.display('注目です')==='見どころです','atomic rejection');
   $('empty').hidden=true;$('me').value='バルシリーズ';$('stage').value='UNDERSEA_PLANT';$('dist').value='';
   $('sec').value=50;$('match').value='7.5';sample();
   $('meterLayout').value='top';$('meterLayout').onchange?.();render();
   return {totals,rows:seed.length};
  },{native,matrix,seed});
  console.log(result);
  await page.evaluate(()=>{
   const data=['＋5：ステージ相性','−20：機体相性','＋7.5：機体補正','＋0：開幕','＋12.34：体力差'].join('\n');
   window.probeText=data;
   for(const id of ['gainMe','gainFoe'])GainLines.draw($(id),data,55,5);
  });
  const aligned=await page.evaluate(()=>{
   for(const a of document.getAnimations())a.finish();
   return ['gainMe','gainFoe'].map(id=>{
     const cells=[...$(id).querySelectorAll('.gainName')];
     const values=[...$(id).querySelectorAll('.gainValue')];
     const columns=nodes=>new Set(nodes.map(n=>n.getBoundingClientRect().left)).size;
     return [cells.length,columns(cells),columns(values),values.every(n=>getComputedStyle(n).textAlign==='left'),cells.every(n=>n.parentElement.scrollWidth<=n.parentElement.clientWidth+1)];
   });
  });
  assert.deepEqual(aligned,[[5,1,1,true,true],[5,1,1,true,true]]);
  assert.deepEqual(errors,[]);
  console.log('PASS stage scores, timing, readings, CSV overrides, distance ranges, fallback, alignment');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
