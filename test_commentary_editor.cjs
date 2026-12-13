'use strict';
// Pass an optional second argument with the native reader's JSON fixture.
// All edits are sent to an in-memory host, never to a user's CSV files.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1340,height:900}});
  page.setDefaultTimeout(5000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',r=>r.abort());
  await page.addInitScript(()=>{
   localStorage.setItem('show-voice','false');
   window.fetch=async u=>({ok:true,json:async()=>u==='/stage-table'?{headers:shortNames,rows:Object.fromEntries(stages.map(({name})=>[name,{}]))}:[]});
   window.chrome.webview={postMessage:o=>{if(o.saveCommentary)window.pending=o.saveCommentary},addEventListener:(event,fn)=>window.deliver=fn};
  });
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||'web','index.html')).href);
  const native=process.argv[3]?JSON.parse(read(process.argv[3])):null;
  const seed=read('templates/言い換え.csv').trim().split(/\r?\n/).slice(1).map(s=>s.split(','));
  await page.evaluate(async ({native,seed})=>{
   const table=(name,rows)=>({file:'状況説明/'+name+'.csv',revision:'initial',rows:rows.map((values,i)=>({values,line:i+2}))});
   const data=native||{commentaryTables:[...machines.map(name=>table(name,[['全ステージ',''],...stages.map(s=>[s.name,''])])),
     table('距離別',['共通',...machines].map(s=>[s,'','','',''])),table('言い換え',seed)]};
   window.tables=structuredClone(data.commentaryTables);
   await deliver({data});
   $('me').value='バルシリーズ';$('stage').value='UNDERSEA_PLANT';
  },{native,seed});
  assert.equal(await page.locator('.tabHeader [role=tab]').count(),4);
  await page.click('#csvTab');
  assert(await page.isHidden('#history'));
  for(const id of ['editCommentary','openDiagram','refreshScores','refreshMoves','showLaunchPoints'])
    assert.equal(await page.locator('#csvSettings #'+id).count(),1);
  await page.uncheck('#meter');
  assert.equal(await page.evaluate(()=>localStorage.getItem('show-meter')),'false');
  await page.check('#meter');
  await page.locator('#settingsRail').screenshot({path:'verification/csv-settings.png'});
  await page.click('#editCommentary');
  assert.equal(await page.inputValue('#scriptScope'),'バルシリーズ');
  const byRow=name=>page.locator('#scriptTable tbody tr').filter({hasText:name}).locator('textarea');
  const kind=name=>page.click('[data-script-kind="'+name+'"]');
  const choose=name=>page.selectOption('#scriptScope',{label:name});
  const intro='初手はどう攻めるか。\n開幕から弾幕を厚くしていく。';
  await byRow('UNDERSEA_PLANT').fill(intro);
  await choose('テムジン');assert.equal(await byRow('UNDERSEA_PLANT').inputValue(),'');
  await choose('バルシリーズ');assert.equal(await byRow('UNDERSEA_PLANT').inputValue(),intro);
  await kind('distance');await choose('中距離');
  await byRow('バルシリーズ').fill('この距離で、物量を生かします。');
  await kind('phrases');
  assert.equal(await page.locator('#scriptTable tbody tr').count(),seed.length);
  for(const width of [940,1340,1800]){
   await page.setViewportSize({width,height:width===940?670:900});
   const overflow=await page.evaluate(()=>['commentaryDialog','settingsRail','controlBar','csvSettings'].map(id=>{
    const el=$(id);return [id,el.scrollWidth-el.clientWidth];
   }));
   for(const [id,x] of overflow)assert(x<=1,id+' overflow '+width+' '+x);
   assert(await page.locator('#saveCommentary').isVisible());
  }
  await page.setViewportSize({width:1340,height:900});
  await choose('読み方');
  await page.fill('#scriptSearch','間に合うか');
  assert.equal(await page.locator('#scriptTable tbody tr').count(),1);
  await page.fill('#scriptTable [data-column="2"]','届くか');
  await page.fill('#scriptTable [data-column="3"]','とどくか');
  await page.fill('#scriptSearch','');
  await page.locator('#commentaryDialog').screenshot({path:'verification/csv-editor.png'});
  assert.equal(await page.evaluate(()=>SituationLines.display('間に合うか')),'間に合うか');
  await page.keyboard.press('Control+s');
  assert(await page.isDisabled('#saveCommentary'));
  const edits=await page.evaluate(async ()=>{
    const saved=[];
    for(const {sheet,revision,changes} of window.pending){
     const data=tables.find(t=>t.file==='状況説明/'+sheet+'.csv');
     if(!revision||revision!==data.revision)throw Error('revision missing');
     for(const [i,c,v] of changes)data.rows[i].values[c]=v;
     data.revision='r2';saved.push(structuredClone(data));
    }
    await deliver({data:{commentarySaved:saved,commentarySaveError:null}});
    return window.pending.map(p=>[p.sheet,p.changes.map(([i,c,v])=>[c,v])]);
  });
  assert.deepEqual(edits,[['バルシリーズ',[[1,intro.replace('\n','｜')]]],['距離別',[[3,'この距離で、物量を生かします。']]],['言い換え',[[2,'届くか'],[3,'とどくか']]]]);
  assert.deepEqual(await page.evaluate(()=>[SituationLines.display('間に合うか'),SituationLines.pronounce('届くか')]),['届くか','とどくか']);
  assert(intro.split('\n').includes(await page.evaluate(()=>SituationLines.opening(1))));
  assert.match(await page.textContent('#scriptStatus'),/3ファイルを保存/);
  await page.click('#closeCommentary');await page.click('#editCommentary');
  assert.equal(await byRow('UNDERSEA_PLANT').inputValue(),intro);
  await byRow('UNDERSEA_PLANT').fill('新しい候補');
  await page.click('#saveCommentary');
  assert.equal(await page.evaluate(()=>window.pending[0].revision),'r2');
  await page.evaluate(()=>deliver({data:{commentarySaved:[],commentarySaveError:'外部で変更されました。'}}));
  assert.match(await page.textContent('#scriptStatus'),/外部で変更/);
  assert.equal(await byRow('UNDERSEA_PLANT').inputValue(),'新しい候補');
  assert(await page.isEnabled('#saveCommentary'));
  page.once('dialog',d=>d.dismiss());await page.keyboard.press('Escape');
  assert(await page.isVisible('#commentaryDialog'));
  page.once('dialog',d=>d.accept());await page.click('#undoCommentary');
  assert.equal(await byRow('UNDERSEA_PLANT').inputValue(),intro);
  await page.keyboard.press('Escape');assert(await page.isHidden('#commentaryDialog'));
  assert.deepEqual(errors,[]);
  console.log('CSV editor layouts, edits across files, live updates, conflicts and undo OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
