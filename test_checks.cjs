'use strict';
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const web=path.resolve(process.argv[2]||'web');
function read(file){
 const [header,...rows]=fs.readFileSync(path.resolve(web,'..',file),'utf8').trim().split(/\r?\n/).map(line=>line.split(','));
 return {file,header,rows:rows.map((values,i)=>({line:i+2,values}))};
}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:940,height:750}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(8000);
  await page.route('**/*',r=>{
   const url=new URL(r.request().url()),name=url.pathname.slice(1);
   if(url.origin!=='http://127.0.0.1:6754'||!/^[-\w.]+$/.test(name)||!fs.existsSync(path.join(web,name)))return r.abort();
   return r.fulfill({path:path.join(web,name)});
  });
  await page.addInitScript(()=>{
   localStorage.setItem('show-voice','false');
   window.edits=[];window.badState=false;
   window.chrome.webview={
    postMessage:m=>{if(Object.keys(m).some(k=>/^(save|speak|voice|capture)/i.test(k)))edits.push(m)},
    addEventListener:(type,f)=>window.receive=data=>f({data})
   };
   window.fetch=async u=>({ok:true,json:async()=>u==='/state'?(badState?{}:{value:0,on:false,headline:''}):
    u==='/stage-table'?{headers:shortNames,rows:Object.fromEntries(stages.map(({name})=>[name,{}]))}:[]});
  });
  await page.goto('http://127.0.0.1:6754/index.html');
  const moves=read('攻撃.csv').rows,tables=['機体相性.csv','機体評価.csv','状況評価.csv'].map(read);
  await page.evaluate(({moves,tables})=>{
   const table=(name,list)=>({file:'状況説明/'+name+'.csv',revision:'test',rows:list.map((values,i)=>({values,line:i+2}))});
   receive({moveRows:moves,sustainColumn:true});
   receive({scoreTables:tables});
   receive({commentaryTables:[...machines.map(name=>table(name,[['全ステージ',''],...stages.map(s=>[s.name,''])])),
    table('距離別',['共通',...machines].map(s=>[s,'','','',''])),table('言い換え',[])]});
  },{moves,tables});
  const done=async()=>{await page.waitForFunction(()=>['pass','fail'].includes(document.getElementById('openChecks').dataset.result))};
  await done();
  assert.equal(await page.textContent('#openChecks'),'デバッグ 合格');
  assert.equal(await page.textContent('#checkTotal'),'8 / 8 項目が合格',await page.textContent('#checkRows'));
  for(const width of [940,1080,1280,1440]){
   await page.setViewportSize({width,height:720});
   assert.ok(await page.evaluate(()=>document.querySelector('header').scrollWidth<=innerWidth&&$('url').offsetWidth>70));
  }
  await page.click('#openChecks');
  assert.ok(await page.isVisible('#checkDialog'));
  assert.equal(await page.textContent('#checkTitle'),'デバッグ用の自動テスト');
  await page.evaluate(()=>{
   $('me').value='ライデン';$('foe').value='テムジン';window.edits=[];
   window.badState=true;receive({moveRows:[]});
  });
  await page.click('#rerunChecks');await done();
  assert.equal(await page.textContent('#openChecks'),'デバッグ 要確認');
  assert.equal(await page.locator('#checkRows [data-result=fail]').count(),2);
  assert.match(await page.textContent('#checkRows'),/攻撃.csv が空です/);
  await page.evaluate(moves=>{
    window.badState=false;receive({moveRows:moves,sustainColumn:true});
    $('matrixStatus').dataset.missing='true';
  },moves);
  await page.click('#rerunChecks');await done();
  assert.match(await page.textContent('#checkTotal'),/7 \/ 7 項目が合格（任意 1 件）/);
  assert.deepEqual(await page.evaluate(()=>[$('me').value,$('foe').value,window.edits]),['ライデン','テムジン',[]]);
  await page.click('#closeChecks');assert.ok(!await page.isVisible('#checkDialog'));
  assert.deepEqual(errors,[]);
  console.log('Startup checks, failures, recovery, optional table and layout passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
