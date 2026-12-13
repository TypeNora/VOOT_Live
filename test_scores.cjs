'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const web=path.resolve(process.argv[2]||'web');
function read(file){
 const [header,...rows]=fs.readFileSync(path.resolve(web,'..',file),'utf8').trim().split(/\r?\n/).map(line=>line.split(','));
 return {file,header,rows:rows.map((values,i)=>({line:i+2,values}))};
}
const moves=read('攻撃.csv'),tables=['機体相性.csv','機体評価.csv','状況評価.csv'].map(read);
assert.equal(moves.header[8],'持続点');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1470,height:900}});
 page.setDefaultTimeout(5000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://**',r=>r.abort());
 await page.addInitScript(()=>{
   window.chrome.webview={postMessage(m){if(m.left)window.latest=m;if(m.saveDiagram)window.sent=m.saveDiagram;if(m.saveDurations)window.timing=m.saveDurations},addEventListener(type,f){window.receive=m=>f({data:m})}};
   window.fetch=async()=>({ok:true,json:async()=>({rows:{},headers:shortNames})});
   localStorage.setItem('show-voice','false');
 });
 await page.goto(pathToFileURL(path.join(web,'index.html')).href);
 await page.evaluate(({tables,moves})=>{
   const before=Opening.names.flatMap(a=>Opening.names.map(b=>Opening.forMatch(a,b,'')));
   const rows=PositionPoints.rows;
   receive({scoreTables:tables,diagramRevision:'test-A'});receive({moveRows:moves.rows,sustainColumn:true,moveRevision:'times-A'});
   if(!ScoreData.current||$('moveStatus').dataset.error==='true')throw Error($('scoreStatus').textContent+$('moveStatus').textContent);
   const after=Opening.names.flatMap(a=>Opening.names.map(b=>Opening.forMatch(a,b,'')));
   if(JSON.stringify(before)!==JSON.stringify(after))throw Error('shipped pair values');
   for(const [name,points] of Object.entries(rows)){
     if(String(PositionPoints.rows[name])!==String([...points,10]))throw Error(name);
   }
   for(const [k,v] of Object.entries(ScoreData.defaults))if(ScoreData.points(k)!==v)throw Error(k);
   $('me').value='ライデン';$('foe').value='テムジン';
 },{tables,moves});
 await page.click('#csvTab');await page.click('#openDiagram');
 await page.waitForSelector('#diagramTable tbody tr');
 assert.equal(await page.locator('#diagramTable button').count(),225);
 assert.match(await page.innerText('#diagramScore'),/5 対 5.*互角/);
 assert.equal(await page.locator('#diagramMe').inputValue(),'バルシリーズ');
 assert.equal(await page.locator('#diagramFoe').inputValue(),'アファームドC');
 assert(await page.evaluate(()=>[...$('diagramTable').querySelectorAll('button')].every((btn,k)=>{
   const i=Math.floor(k/15),j=k%15,keys=Opening.names,pair=Opening.forMatch(keys[i],keys[j],'');
   return btn.textContent===(i===j?'—':String(pair.left))&&btn.className.includes(pair.match>0?'plus':pair.match<0?'minus':'even');
 })));
 fs.mkdirSync('verification',{recursive:true});
 await page.mouse.move(4,4);
 await page.locator('#diagramDialog').screenshot({path:'verification/diagram.png'});
 const at=(r,c)=>page.locator('#diagramTable').locator('tbody tr:nth-child('+r+') td:nth-child('+(c+1)+') button');
 const balCom=at(9,12),comBal=at(12,9),field=page.locator('#diagramInput'),save=page.locator('#saveDiagram');
 await at(1,1).click();assert.equal(await field.count(),0);
 await balCom.click();await field.fill('6.5');
 assert.equal(await comBal.innerText(),'3.5');
 assert.match(await page.innerText('#diagramScore'),/6.5 対 3.5.*＋30点/);
 assert.equal(await page.evaluate(()=>Opening.forMatch('バルシリーズ','アファームドC','').match),0);
 await page.mouse.move(4,4);
 await page.locator('#diagramDialog').screenshot({path:'verification/diagram-edit.png'});
 await field.press('Enter');
 await comBal.click();await field.fill('９．９');
 assert.equal(await balCom.innerText(),'0.1');
 await field.press('Escape');assert(await page.locator('#diagramDialog').isVisible());
 assert.equal(await balCom.innerText(),'6.5');
 await comBal.click();
 for(const bad of ['-1','10.1','1.55','abc','']){
   await field.fill(bad);assert(await save.isDisabled());assert.equal(await balCom.innerText(),'6.5');
 }
 await field.fill('0');assert.equal(await balCom.innerText(),'10');
 await page.click('#resetDiagram');assert(await save.isDisabled());
 assert.equal(await balCom.innerText(),'5');assert.equal(await comBal.innerText(),'5');
 await at(1,5).click();await field.press('Enter');
 assert(await save.isDisabled());assert.equal(await at(5,1).innerText(),'3.5');
 await comBal.click();await field.fill('3.6');
 await balCom.click();await field.fill('6.5');await save.click();
 assert(await save.isDisabled());
 assert.deepEqual(await page.evaluate(()=>window.sent),{revision:'test-A',pairs:[['バルシリーズ','アファームドC',65]]});
 await page.evaluate(()=>receive({diagramSaveError:'保存できません'}));
 assert(await save.isEnabled());assert.match(await page.innerText('#diagramStatus'),/保存できません/);
 assert.equal(await comBal.innerText(),'3.5');
 page.once('dialog',d=>d.dismiss());
 await page.click('#closeDiagram');assert(await page.locator('#diagramDialog').isVisible());
 await save.click();
 await page.evaluate(t=>{
   t.rows[8].values[12]='6.5';t.rows[11].values[9]='3.5';
   receive({diagramSaved:t,diagramRevision:'test-B'});
 },tables[0]);
 assert(await save.isDisabled());assert.match(await page.innerText('#diagramStatus'),/1組.*保存/);
 assert.equal(await page.evaluate(()=>Opening.forMatch('バルシリーズ','アファームドC','').match),30);
 await page.click('#closeDiagram');await page.click('#openDiagram');
 assert.equal(await balCom.innerText(),'6.5');assert.equal(await comBal.innerText(),'3.5');
 await page.evaluate(tables=>receive({scoreTables:tables,diagramRevision:'test-A'}),tables);
 await page.selectOption('#diagramFoe','ドルドレイ');assert.match(await page.innerText('#diagramScore'),/6 対 4.*＋20点/);
 await page.click('#diagramSwap');assert.match(await page.innerText('#diagramScore'),/4 対 6.*−20点/);
 await page.click('#diagramTable tbody tr:first-child td:nth-child(6) button');
 assert.match(await page.innerText('#diagramScore'),/6 対 3.5.*＋25点/);
 await page.click('#currentPair');assert.match(await page.innerText('#diagramScore'),/6.5 対 3.5.*＋30点/);
 await page.setViewportSize({width:940,height:630});
 assert(await page.evaluate(()=>['diagramDialog','diagramScroll'].every(id=>$(id).scrollWidth<=$(id).clientWidth+1)));
 await page.keyboard.press('Escape');
 assert.deepEqual(await page.evaluate(()=>[val('me'),val('foe')]),['ライデン','テムジン']);
 await page.setViewportSize({width:1600,height:960});
 await page.click('#showLaunchPoints');
 const secondsFor=n=>page.getByLabel('バル '+n+'の持続秒数',{exact:true});
 const timeSave=page.locator('#saveDurations');
 for(const bad of ['0','-4','a']){
   await secondsFor('デルタエンド').fill(bad);
   assert(await timeSave.isDisabled());
 }
 await page.click('#undoDurations');
 await secondsFor('デルタエンド').fill('１．２５');
 await secondsFor('ブラックホール').fill('7');
 await page.mouse.move(4,4);
 await secondsFor('デルタエンド').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.locator('aside').screenshot({path:'verification/durations.png'});
 await timeSave.click();
 const delta=moves.rows.findIndex(r=>r.values[1]==='デルタエンド'),hole=moves.rows.findIndex(r=>r.values[1]==='ブラックホール');
 assert.deepEqual(await page.evaluate(()=>timing),{revision:'times-A',changes:[[delta,1.25],[hole,7]]});
 await page.evaluate(()=>receive({durationError:'保存できません'}));
 assert(await timeSave.isEnabled());assert.equal(await secondsFor('ブラックホール').inputValue(),'7');
 await timeSave.click();
 await page.evaluate(rows=>{
   for(const [index,value] of timing.changes)rows[index].values[9]=String(value);
   receive({durationsSaved:rows,sustainColumn:true,moveRevision:'times-B'});
 },moves.rows);
 assert(await timeSave.isDisabled());
 await secondsFor('ブラックホール').fill('');await timeSave.click();
 assert.deepEqual(await page.evaluate(()=>timing),{revision:'times-B',changes:[[hole,null]]});
 await page.evaluate(()=>receive({durationError:'保存できません'}));await page.click('#undoDurations');
 await page.locator('#showLaunchPoints').click();
 await page.locator('#soundOptions').evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.locator('aside').screenshot({path:'verification/volume.png'});
 await page.evaluate(()=>{
   const ok=(x,m)=>{if(!x)throw Error(m+' '+JSON.stringify(latest.gains)+' '+latest.value)};
   $('me').value=$('foe').value='バルシリーズ';$('autoStage').checked=false;$('stage').value='AIRPORT';
   newMatch();vid='test_stream';playing=true;t=10;life=[80,80];seen=autoAt=Date.now();autoSec=51;barTime=clockTime=t;roundInfo.timerMoved=true;render();
   const first=$('techMe').querySelector('[value="デルタエンド"]'),second=$('techFoe').querySelector('[value="ブラックホール"]');
   const base=latest.value;
   ok(first.title.includes('1.25秒')&&second.title.includes('7秒'),'titles');
   first.click();second.click();
   ok(latest.value===base+2&&latest.gains[0].includes('デルタエンド')&&latest.gains[1].includes('ブラックホール'),'combined');
   t=11;render();$('techOutcome').querySelector('[data-outcome=hit]').click();
   ok(latest.value===base+2,'HIT retains original time and points');
   t=11.25;render();ok(latest.value===base-3&&!latest.gains[0].includes('デルタエンド'),'1.25s');
   t=16.99;render();ok(latest.value===base-3&&latest.gains[1].includes('ブラックホール'),'7s still active');
   t=17;render();ok(latest.value===base&&!latest.gains[1].includes('ブラックホール'),'7s expired');
   playing=false;vid='';newMatch();
 });
 console.log(await page.evaluate(({moves,tables})=>{
   const ok=(v,label)=>{if(!v)throw Error(label+' '+$('scoreStatus').textContent+' '+$('moveStatus').textContent)};
   const [match,position,situations]=structuredClone(tables),bal='バルシリーズ',com='アファームドC';
   const set=(table,name,col,v)=>{table.rows.find(r=>r.values[0]===name).values[table.header.indexOf(col)]=v};
   const load=()=>receive({scoreTables:[match,position,situations]});
   set(match,bal,com,'6');set(position,bal,'開幕','9');set(position,bal,'中距離','16');
   set(position,com,ScoreData.longLead,'18');set(situations,'背後を取った','点数','7');
   set(situations,'デスモード（相手15％以下）','点数','12');
   match.rows.reverse();position.rows.reverse();load();
   ok(Opening.forMatch(bal,com,'').match===10&&Opening.forMatch(com,bal,'').match===-10,'one directional cell edit');
   ok(PositionPoints.difference(bal,com,0)===9&&PositionPoints.difference(bal,com,3,-5)===16&&PositionPoints.difference(bal,com,4,-30)===-8,'opening and range');
   ok(Battle.measure({me:{name:bal,behind:true},foe:{name:com}})[0][1]===7,'situation');
   ok(Battle.launchValue('スペシネフ','デスモード',{},{hp:14})===12,'conditional bonus');
   const last=ScoreData.current;
   set(match,bal,com,'8');set(position,bal,'中距離','???');load();
   ok(ScoreData.current===last&&$('scoreStatus').textContent.includes('機体評価.csv'),'atomic reload');
   set(position,bal,'中距離','16');match.rows.pop();load();
   ok(ScoreData.current===last&&$('scoreStatus').textContent.includes('機体相性.csv'),'reject missing row');
   receive({scoreTables:tables});
   const rows=structuredClone(moves.rows);
   const rule=(name,value)=>rows.find(r=>r.values[1]===name).values[8]=value;
   rule('デルタエンド','');rule('ブラックホール','8');rule('マイン','0');rule('ウニ','4');
   rows.push({line:100,values:[bal,'試験技','','攻撃','','','','','7']});
   const send=()=>receive({moveRows:rows,sustainColumn:true});
   $('me').value=$('foe').value=bal;
   newMatch();vid='test_stream';playing=true;t=4;life=[80,80];seen=Date.now();send();
   const btn=(i,label)=>[...$(i?'techFoe':'techMe').children].find(b=>b.value===label);
   for(const i of [0,1]){
     for(const label of ['デルタエンド','マイン'])ok(!btn(i,label).classList.contains('launchMove'),'made normal');
     const b=btn(i,'試験技'),before=latest.value;
     ok(b.classList.contains('launchMove')&&b.title.includes('＋7点'),'new move colour and title');
     b.click();ok(latest.value===before+(i?-7:7),'signed bonus for new move');
     b.click();ok(latest.value===before,'cancel new move');
   }
   ok($('launchScores').textContent.includes('試験技')&&Battle.launchRule(bal,'ブラックホール')===8,'updated reference');
   ok(Battle.measure({me:{name:bal,launchedMoves:['マイン','ウニ']},foe:{name:com}}).filter(x=>x[1]===4).length===1,'single barrage');
   rule('ブラックホール','abc');send();
   ok($('moveStatus').dataset.error==='true'&&Battle.launchRule(bal,'ブラックホール')===8,'keep last supported rules');
   receive({moveRows:moves.rows.map(r=>({...r,values:r.values.slice(0,8)})),sustainColumn:false});
   ok(Battle.launchRule(bal,'デルタエンド')===5&&Battle.launchRule(bal,'ブラックホール')===3,'legacy CSV');
   return 'PASS all pairings, CSV defaults, edits, custom moves, legacy format, invalid input and recovery';
 },{moves,tables}));
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
