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
   window.chrome.webview={postMessage(m){if(m.left)window.latest=m},addEventListener(type,f){window.receive=m=>f({data:m})}};
   window.fetch=async()=>({ok:true,json:async()=>({rows:{},headers:shortNames})});
   localStorage.setItem('show-voice','false');
 });
 await page.goto(pathToFileURL(path.join(web,'index.html')).href);
 await page.evaluate(({tables,moves})=>{
   const before=Opening.names.flatMap(a=>Opening.names.map(b=>Opening.forMatch(a,b,'')));
   const rows=PositionPoints.rows;
   receive({scoreTables:tables});receive({moveRows:moves.rows,sustainColumn:true});
   if(!ScoreData.current||$('moveStatus').dataset.error==='true')throw Error($('scoreStatus').textContent+$('moveStatus').textContent);
   const after=Opening.names.flatMap(a=>Opening.names.map(b=>Opening.forMatch(a,b,'')));
   if(JSON.stringify(before)!==JSON.stringify(after))throw Error('shipped pair values');
   for(const [name,points] of Object.entries(rows)){
     if(String(PositionPoints.rows[name])!==String([...points,10]))throw Error(name);
   }
   for(const [k,v] of Object.entries(ScoreData.defaults))if(ScoreData.points(k)!==v)throw Error(k);
   $('me').value='ライデン';$('foe').value='テムジン';
 },{tables,moves});
 await page.click('#detailTab');await page.click('#openDiagram');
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
 await page.selectOption('#diagramFoe','ドルドレイ');assert.match(await page.innerText('#diagramScore'),/6 対 4.*＋20点/);
 await page.click('#diagramSwap');assert.match(await page.innerText('#diagramScore'),/4 対 6.*−20点/);
 await page.click('#diagramTable tbody tr:first-child td:nth-child(6) button');
 assert.match(await page.innerText('#diagramScore'),/6 対 3.5.*＋25点/);
 await page.click('#currentPair');assert.match(await page.innerText('#diagramScore'),/6.5 対 3.5.*＋30点/);
 await page.setViewportSize({width:940,height:630});
 assert(await page.evaluate(()=>['diagramDialog','diagramScroll'].every(id=>$(id).scrollWidth<=$(id).clientWidth+1)));
 await page.keyboard.press('Escape');
 assert.deepEqual(await page.evaluate(()=>[val('me'),val('foe')]),['ライデン','テムジン']);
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
