'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]||'web');
const fixture=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8').replace(/^\uFEFF/,'')):null;
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio']});
 try{
 const page=await b.newPage({viewport:{width:931,height:630}});
 const problems=[];page.on('pageerror',e=>problems.push(e.message));
 await page.route('https://**',r=>r.abort());
 await page.addInitScript(()=>{
   const log=window.log=[];
   window.mocks={};
   window.fetch=async (url,opt={})=>{
     if(url==='/stage-table')return {ok:true,json:async()=>mocks.table||{headers:shortNames,rows:Object.fromEntries(stages.map(({name})=>[name,{}]))}};
     if(!String(url).startsWith('http://127.0.0.1:50021/'))return {ok:true,json:async()=>[]};
     const addr=new URL(url);
     log.push([addr.pathname,addr.searchParams.get('speaker'),opt.body&&JSON.parse(opt.body)]);
     if(mocks.offline)throw Error('offline');
     if(addr.pathname==='/speakers')return {ok:true,json:async()=>[{name:'音声',speaker_uuid:'first',styles:[{name:'標準',id:0},{name:'別',id:7}]},{name:'声2',speaker_uuid:'second',styles:[{name:'標準',id:8}]}]};
     if(addr.pathname==='/audio_query'){
       if(mocks.slow)await new Promise(resolve=>mocks.delayed=resolve);
       return {ok:true,json:async()=>({speedScale:1,text:addr.searchParams.get('text')})};
     }
     return {ok:true,blob:async()=>new Blob(['RIFF'])};
   };
   window.Audio=class{
     async play(){log.push(['play']);mocks.playing=this}
     pause(){log.push(['pause'])}
     removeAttribute(){}
   };
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
     getVoices:()=>[{name:'クラウド',lang:'ja-JP',localService:false},{name:'A',lang:'ja-JP',localService:true},
       {name:'B',lang:'ja-JP',localService:true},{name:'予備',lang:'ja-JP',localService:true},{name:'C',lang:'en-US',localService:true}],
     speak(u){
       log.push(['win',u.voice.name,u.text]);mocks.last=u;
       if(mocks.fail===u.voice.name)u.onerror({error:'synthesis-failed'});else u.onstart();
     },cancel(){}
   }});
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
   window.chrome.webview={addEventListener:(k,fn)=>window.receive=fn,postMessage:o=>{
     if(o.listing){mocks.catalog=o;return}
     if(o.openStageTable){log.push(['open']);return}
     if(o.editMatrix){queueMicrotask(()=>receive({data:{matrixEditor:mocks.table}}));return}
     if(o.saveMatrix){mocks.saveMatrix=o.saveMatrix;return}
     if(!o.peak){window.out=o;return}
     const {id,action,speaker,text}=o.peak;
     log.push([action,speaker,text]);
     if(action==='stop')return;
     const data={peakId:id,...(mocks.legacy?{error:'VOICEPEAKは1.2.1以上が必要です。'}:
       action==='list'?{speakers:['Japanese Female 1','Japanese Male 2']}:{audio:'UklGRg=='})};
     queueMicrotask(()=>receive({data}));
   }};
 });
 await page.goto(pathToFileURL(path.join(root,'index.html')).href);
 const states=()=>page.evaluate(()=>['commentary','insight','voice'].map(id=>$(id).checked));
 assert.deepEqual(await states(),[true,true,true]);
 await page.locator('#voice').uncheck();
 await page.locator('#detailTab').click();await page.selectOption('#meterLayout','top');
 assert.equal(await page.locator('#mergeBar').count(),0);
 await page.reload();
 assert.deepEqual(await states(),[true,true,false]);
 await page.locator('#voice').check();
 await page.locator('#detailTab').click();
 await page.selectOption('#meterLayout','bottom');await page.locator('#matchTab').click();
 const grip=page.locator('#historySplit');
 const moveGrip=async dy=>{
   const r=await grip.boundingBox();
   const x=r.x+r.width/2,y=r.y+r.height/2;
   await page.mouse.move(x,y);await page.mouse.down();
   await page.mouse.move(x,y+dy,{steps:8});await page.mouse.up();
 };
 const offset=()=>page.locator('aside').evaluate(n=>n.offsetHeight);
 const start=await offset();await moveGrip(-70);
 assert.ok(Math.abs((await offset())-start+70)<=1);
 await moveGrip(40);
 const adjusted=await offset();assert.ok(Math.abs(adjusted-start+30)<=1);
 await page.reload();assert.ok(Math.abs((await offset())-adjusted)<=1);
 assert.deepEqual(await states(),[true,true,true]);
 await page.locator('#detailTab').click();assert.ok(await grip.isHidden());
 await page.locator('#screenTab').click();assert.ok(await grip.isHidden());
 await page.locator('#matchTab').click();assert.ok(Math.abs((await offset())-adjusted)<=1);
 await grip.press('ArrowDown');assert.equal(await offset(),adjusted+10);
 await grip.press('End');assert.ok(await page.locator('#journal').evaluate(n=>n.offsetHeight>=92));
 await grip.press('Home');assert.equal(await offset(),180);
 await grip.dblclick();assert.equal(await offset(),start);
 assert.equal(await page.evaluate(()=>localStorage.getItem('voot-match-height-ratio')),null);
 console.log('Speech defaults, saved settings, history divider, keyboard and reset passed');
 const disclosure=page.locator('#matchExtras > summary');
 const height=()=>page.locator('#journal').evaluate(n=>n.clientHeight);
 for(const [width,heightPx,pilot] of [[1630,976,''],[1366,768,'バルシリーズ'],[931,630,'バルシリーズ']]){
   await page.setViewportSize({width,height:heightPx});
   await page.evaluate(me=>{
     $('me').value=me;
     $('foe').value=me?'スペシネフ':'';
     render();
     $('roundLimit').value='5';$('timeMode').value='timed';$('pointControls').open=true;
   },pilot);
   const before=await height();
   await disclosure.click();
   await page.waitForFunction(()=>localStorage.getItem('match-extras-open')==='false');
   const after=await height();
   console.log('History',width,before,'->',after);
   assert.ok(after>before+15);
   await grip.press('End');
   assert.ok(Math.abs(await page.locator('#journal').evaluate(n=>n.offsetHeight)-92)<=1);
   await grip.press('Enter');
   for(const name of ['showMap','profiles','roundNumber','roundLimit','autoTime','timeMode','pointControls'])assert.ok(await page.locator('#'+name).isHidden(),name);
   for(const name of ['me','foe','techOutcome','techList','stage','autoStage','journal'])assert.ok(await page.locator('#'+name).isVisible(),name);
   assert.ok(await disclosure.evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.offsetHeight<43));
   if(width===1630)await page.locator('.rail').screenshot({path:'verification/history-wide.png',animations:'disabled'});
   const entries=await page.locator('#history li').count();
   for(const tab of ['detailTab','screenTab']){
     await page.locator('#'+tab).click();
     assert.ok(await page.locator('#journal').isHidden(),tab+' history hidden');
     assert.ok(await page.locator('aside').evaluate(n=>Math.abs(n.offsetHeight-n.parentElement.clientHeight)<=1),tab+' uses entire rail');
     await page.evaluate(tag=>{
       const original=[vid,playing];vid='review';playing=true;
       writeHistory(t,{headline:tag,analysis:''},'play');
       [vid,playing]=original;
     },tab+width);
   }
   await page.locator('#screenTab').press('Home');
   assert.ok(await page.locator('#journal').isVisible());
   assert.equal(await page.locator('#history li').count(),entries+2);
   assert.equal(await height(),after);
   await disclosure.press('Enter');
   await page.waitForFunction(()=>localStorage.getItem('match-extras-open')==='true');
   assert.equal(await page.inputValue('#roundLimit'),'5');
   assert.equal(await page.inputValue('#timeMode'),'timed');
   assert.ok(await page.locator('#pointControls').evaluate(n=>n.open));
 }
 await disclosure.click();
 await page.waitForFunction(()=>localStorage.getItem('match-extras-open')==='false');
 await page.reload();
 assert.ok(await page.locator('#profiles').isHidden());
 await disclosure.click();
 await page.waitForFunction(()=>localStorage.getItem('match-extras-open')==='true');
 await page.reload();
 assert.ok(await page.locator('#profiles').isVisible());
 assert.ok(!await page.locator('#openMatrix').isVisible());
 await page.locator('#detailTab').click();
 assert.ok(await page.locator('#openMatrix').isVisible());
 const fixtureGrid=await page.evaluate(()=>{
   const rows=()=>Object.fromEntries(stages.map(({name})=>[name,{}]));
   const book={headers:shortNames,rows:rows(),pairs:Object.fromEntries(shortNames.map(n=>[n,rows()])),revision:'old'};
   book.rows.AIRPORT={バル:2,テム:-3};
   $('me').value='バルシリーズ';$('foe').value='テムジン';$('stage').value='AIRPORT';$('map').value='';
   mocks.table=book;
   return book;
 });
 await page.locator('#openMatrix').click();
 await page.waitForSelector('#matrixDialog[open]');
 const cell=page.locator('#matrixTable tbody tr:nth-child(3) td:nth-child(5) button');
 const field=page.locator('#matrixInput'),save=page.locator('#saveMatrix');
 assert.equal(await page.locator('#matrixSheet option').count(),16);
 assert.equal(await page.locator('#matrixTable button').count(),240);
 assert.equal(await page.inputValue('#matrixSheet'),'バル');
 assert.equal(await cell.innerText(),'+5');
 assert(await page.evaluate(()=>['matrixDialog','matrixScroll'].every(id=>$(id).scrollWidth<=$(id).clientWidth+1)));
 await cell.click();await field.fill('＋６．５');
 assert.match(await page.innerText('#matrixPreview'),/\+6.5/);
 assert.equal(await page.evaluate(()=>evaluate(0,60).map),5);
 await page.locator('#swapMatrix').click();
 assert.equal(await page.inputValue('#matrixSheet'),'テム');
 assert.match(await page.innerText('#matrixPreview'),/逆側.*-6.5/);
 await page.locator('#currentMatrix').click();
 await cell.click();await field.fill('12x');assert(await save.isDisabled());
 await field.press('Escape');assert.equal(await cell.innerText(),'+6.5');
 await cell.click();await field.fill('0');assert.equal(await cell.innerText(),'0');
 await field.fill('');assert.equal(await cell.innerText(),'+5');assert(await save.isDisabled());
 await field.fill('3');await page.locator('#resetMatrix').click();assert.equal(await cell.innerText(),'+5');
 await page.selectOption('#matrixSheet','ステージ相性');
 await cell.click();await field.fill('-4');
 await page.locator('#currentMatrix').click();assert.equal(await cell.innerText(),'+6');
 await cell.click();await field.fill('7.5');
 await page.setViewportSize({width:1470,height:900});
 await page.mouse.move(3,3);
 fs.mkdirSync('verification',{recursive:true});
 await page.locator('#matrixDialog').screenshot({path:'verification/stage-editor.png'});
 await save.click();
 assert.deepEqual(await page.evaluate(()=>mocks.saveMatrix),{revision:'old',changes:[['ステージ相性','AIRPORT','テム',-4],['バル','AIRPORT','テム',7.5]]});
 await page.evaluate(()=>receive({data:{matrixSaveError:'保存に失敗'}}));
 assert(await save.isEnabled());assert.equal(await cell.innerText(),'+7.5');
 page.once('dialog',d=>d.dismiss());await page.click('#closeMatrix');
 assert(await page.isVisible('#matrixDialog'));
 await save.click();
 await page.evaluate(()=>{
   mocks.table.rows.AIRPORT['テム']=-4;
   mocks.table.pairs['バル'].AIRPORT['テム']=7.5;
   mocks.table.revision='new';
   receive({data:{matrixSaved:mocks.table}});
 });
 assert.equal(await page.evaluate(()=>evaluate(0,60).map),7.5);
 assert(await save.isDisabled());
 await page.click('#closeMatrix');
 await page.click('#openMatrix');
 await cell.click();await field.fill('');await save.click();
 assert.deepEqual(await page.evaluate(()=>mocks.saveMatrix.changes),[['バル','AIRPORT','テム',null]]);
 await page.evaluate(()=>{delete mocks.table.pairs['バル'].AIRPORT['テム'];receive({data:{matrixSaved:mocks.table}})});
 assert.equal(await page.evaluate(()=>evaluate(0,60).map),6);
 await page.click('#closeMatrix');
 await page.evaluate(({rows,headers})=>{mocks.table={rows,headers,revision:'legacy'}},fixtureGrid);
 await page.click('#openMatrix');
 assert.equal(await page.locator('#matrixSheet option').count(),1);
 await page.click('#closeMatrix');
 await page.setViewportSize({width:931,height:630});
 await page.locator('#openMatrixExcel').click();
 const tested=await page.evaluate(async data=>{
   const ensure=(v,m)=>{if(!v)throw Error(m+' '+JSON.stringify(log.slice(-5)))};
   ensure(log.some(l=>l[0]==='open'),'open');
   const grid=()=>Object.fromEntries(stages.map(({name})=>[name,{}]));
   if(!data){
     data={rows:grid(),headers:shortNames,pairs:Object.fromEntries(shortNames.map(v=>[v,grid()]))};
     for(const [stage,n] of [['AIRPORT',5],['ASCENT_CORRIDOR',0],['AUTOBAHN',-3]])data.pairs['バル'][stage]['テム']=n;
   }
   data.rows['ASCENT_CORRIDOR']={バル:12,テム:3};
   data.rows.WATER_FRONT={バル:2,テム:-3};
   mocks.table=data;await refreshMatrix();
   ensure($('matrixStatus').textContent.includes('3 / 3600'),'3 entered');
   $('autoStage').checked=false;
   $('match').value='0';$('map').value='';
   $('me').value='バルシリーズ';$('foe').value='テムジン';
   for(const [name,n] of [['AIRPORT',5],['ASCENT_CORRIDOR',0],['AUTOBAHN',-3],['WATER_FRONT',5]]){
     $('stage').value=name;render();
     ensure(evaluate(0,55).map===n&&evaluate(0,55).score===n-20,'direct '+name);
     $('swap').click();ensure(evaluate(0,55).map===-n,'reverse '+name);
     $('swap').click();$('match').value=0;
   }
   $('stage').value='AIRPORT';$('map').value='0';ensure(evaluate(0,55).map===0,'manual zero');
   $('map').value='';
   const matrix=structuredClone(data);
   let count=0;
   for(const [i,key] of shortNames.entries())for(const [j,rival] of shortNames.entries())for(const [k,{name}] of stages.entries())
     matrix.pairs[key][name][rival]=(i-j)*(k+1);
   mocks.table=matrix;await refreshMatrix();
   for(const [i,me] of machines.entries())for(const [j,foe] of machines.entries())for(const [k,{name}] of stages.entries()){
     $('me').value=me;$('foe').value=foe;$('stage').value=name;
     ensure(evaluate(0,55).map===(i-j)*(k+1),[me,foe,name]);count++;
   }
   mocks.table={error:'読込失敗'};await refreshMatrix();
   ensure(stageOverride('バルバロス','テムジン','UNDERSEA_PLANT')===matrix.pairs['バル']['UNDERSEA_PLANT']['テム']&&$('matrixStatus').textContent.includes('前回'),'hold');
   mocks.table=data;await refreshMatrix();
   ensure(stageOverride('バルバドス','テムジン','AIRPORT')===5,'refresh');
   $('stage').value='AIRPORT';$('me').value='バルシリーズ';$('foe').value='テムジン';render();
   ensure(!Object.hasOwn(out,'pairs')&&!Object.hasOwn(out,'headers'),'private table');
   return count;
 },fixture);
 await page.screenshot({path:'verification/detail-settings.png'});
 const catalog=await page.evaluate(()=>{
   $('channel').click();
   const {listing,requestId}=mocks.catalog;
   const feed=(catalog,videos)=>receive({data:{catalog,videos}});
   feed(requestId-1,[{title:'古い一覧',id:'deadbeef003'}]);
   const stale=$('videos').children.length;
   feed(requestId,[{title:'最初',id:'deadbeef001'},{title:'次',id:sample}]);
   const names=Array.from($('videos').children,x=>x.textContent);
   $('closeLibrary').click();
   return [listing,stale,names,$('libraryTitle').textContent];
 });
 assert.deepEqual(catalog,['list/PLXli54zHe8qzAwdQE2qhEzeX18i19IEaX',0,['最初','次'],'対戦参考']);
 const select=async engine=>{await page.locator('#voiceEngine').selectOption(engine);await page.waitForFunction(()=>$('speaker').selectedOptions[0].text!=='確認中…')};
 const speak=text=>page.evaluate(text=>SpeechOutput.say(text),text);
 const logs=()=>page.evaluate(()=>log);
 const last=async()=>(await logs()).at(-1);
 assert.deepEqual(await page.locator('#speaker option').allTextContents(),['A','B','予備']);
 assert.equal(await page.inputValue('#analyst'),'B');
 const setVolume=amount=>page.evaluate(n=>{const v=$('voiceVolume');v.value=n;v.dispatchEvent(new Event('input',{bubbles:true}))},amount);
 assert.equal(await page.inputValue('#voiceVolume'),'100');
 await setVolume(0);
 const beforeMute=(await logs()).length;
 await speak('無音');await page.click('#testSpeech');assert.equal((await logs()).length,beforeMute);
 await setVolume(42);
 assert.equal(await page.innerText('#volumePercent'),'42%');
 await page.evaluate(()=>mocks.fail='A');
 await speak('やり直し');
 assert.equal(await page.evaluate(()=>mocks.last.volume),.42);
 assert.deepEqual((await logs()).slice(-2).map(x=>x[1]),['A','予備']);
 await speak('継続');assert.equal((await last())[2],'やり直し');
 await page.evaluate(()=>mocks.last.onend());assert.deepEqual(await last(),['win','予備','継続']);
 await page.evaluate(()=>{mocks.fail='';mocks.old=mocks.last});
 await page.locator('#speaker').selectOption('A');
 await page.locator('#testSpeech').click();
 assert.equal(await page.evaluate(()=>mocks.last.volume),.42);
 assert.equal((await last())[1],'A');
 await page.evaluate(()=>mocks.last.onend());assert.equal((await last())[1],'B');
 await page.evaluate(()=>{mocks.last.onend();SpeechOutput.say('実況1','解説1')});
 await page.evaluate(()=>{const a=mocks.last;SpeechOutput.say('実況2','解説2');a.onend()});
 assert.deepEqual(await last(),['win','B','解説1']);
 await page.evaluate(()=>mocks.last.onend());
 assert.deepEqual(await last(),['win','A','実況2']);
 await page.evaluate(()=>mocks.last.onend());assert.deepEqual(await last(),['win','B','解説2']);
 await page.selectOption('#speaker','B');
 assert.equal(await page.inputValue('#analyst'),'A');
 await page.selectOption('#speaker','A');await page.selectOption('#analyst','予備');
 assert.equal(await page.inputValue('#analyst'),'予備');
 const size=(await logs()).length;
 await page.evaluate(()=>{mocks.old.onerror({error:'synthesis-failed'});mocks.last.onerror({error:'canceled'})});
 assert.equal((await logs()).length,size);
 await select('voicevox');await page.selectOption('#speaker','7');
 assert.deepEqual(await page.locator('#analyst option').allTextContents(),['声2（標準）']);
 await page.evaluate(()=>SpeechOutput.say('取り返した！','解説のテスト'));await page.waitForFunction(()=>log.at(-1)[0]==='play');
 const rows=await logs();
 assert.deepEqual(rows.at(-2),['/synthesis','7',{speedScale:1.5,text:'取り返した！'}]);
 assert.equal(await page.evaluate(()=>mocks.playing.volume),.42);
 await setVolume(28);assert.equal(await page.evaluate(()=>mocks.playing.volume),.28);
 await page.evaluate(()=>mocks.playing.onended());await page.waitForFunction(()=>log.at(-1)[0]==='play');
 assert.deepEqual((await logs()).at(-2),['/synthesis','8',{speedScale:1.5,text:'解説のテスト'}]);
 await page.evaluate(()=>{mocks.playing.onended();mocks.slow=true});
 await speak('中断');
 await select('voicepeak');await page.evaluate(()=>mocks.delayed());
 await page.selectOption('#speaker','Japanese Male 2');
 await page.evaluate(()=>SpeechOutput.say('大技です！','解説です'));await page.waitForFunction(()=>log.at(-1)[0]==='play');
 assert.deepEqual((await logs()).at(-2),['speak','Japanese Male 2','大技です！']);
 assert.equal(await page.evaluate(()=>mocks.playing.volume),.28);
 await page.evaluate(()=>mocks.playing.onended());await page.waitForFunction(()=>log.at(-1)[0]==='play');
 assert.deepEqual((await logs()).at(-2),['speak','Japanese Female 1','解説です']);
 assert.equal((await logs()).filter(x=>x[0]==='play').length,4);
 // Neither pending speech nor a delayed engine reply can resume after muting.
 await page.evaluate(()=>{
   $('commentary').checked=$('insight').checked=$('expressive').checked=false;
   SpeechOutput.say('予約中','解説も予約中');
   const done=mocks.playing.onended;
   $('voice').click();done();
   SpeechOutput.say('オフの実況','オフの解説');
 });
 assert.equal((await last())[0],'pause');
 assert(await page.evaluate(()=>mocks.playing.muted));
 const quiet=(await logs()).length;
 await page.evaluate(()=>{mocks.last.onend();mocks.last.onerror({error:'synthesis-failed'})});
 assert.equal((await logs()).length,quiet);
 await page.check('#voice');
 await select('voicevox');
 await page.evaluate(()=>{mocks.delayed=null;mocks.slow=true;SpeechOutput.say('遅れた実況','解説')});
 await page.waitForFunction(()=>!!mocks.delayed);
 await page.uncheck('#voice');
 const waiting=(await logs()).length;
 await page.evaluate(()=>{mocks.delayed();mocks.slow=false});
 await page.evaluate(()=>new Promise(resolve=>setTimeout(resolve,30)));
 assert.equal((await logs()).length,waiting);
 await page.check('#voice');await select('voicepeak');
 await page.evaluate(()=>mocks.legacy=true);await page.click('#reloadSpeakers');
 await page.waitForFunction(()=>$('voiceStatus').textContent.includes('1.2.1'));
 await speak('旧版');assert.deepEqual(await last(),['win','A','旧版']);
 await page.evaluate(()=>mocks.offline=true);await select('voicevox');
 await speak('接続なし');assert.deepEqual(await last(),['win','A','接続なし']);
 await page.evaluate(()=>{mocks.last.onend();SpeechOutput.say('','解説だけ')});assert.deepEqual(await last(),['win','予備','解説だけ']);
 await page.check('#expressive');
 await page.reload();await page.locator('#detailTab').click();
 assert.equal(await page.isChecked('#expressive'),true);
 await page.uncheck('#expressive');
 assert.equal(await page.inputValue('#voiceEngine'),'voicevox');
 assert.equal(await page.inputValue('#voiceVolume'),'28');
 await page.waitForFunction(()=>$('speaker').value==='7');
 await select('windows');assert.equal(await page.inputValue('#speaker'),'A');
 assert.equal(await page.inputValue('#analyst'),'予備');
 await page.evaluate(()=>{
   speechSynthesis.getVoices=()=>[{name:'A',voiceURI:'one',lang:'ja-JP',localService:true},{name:'A',voiceURI:'two',lang:'ja-JP',localService:true}];
   $('reloadSpeakers').click();
 });
 assert.ok(await page.locator('#analyst').isDisabled());
 const prev=(await logs()).length;
 await page.evaluate(()=>{SpeechOutput.say('一人だけ','二人目');mocks.last.onend()});
 assert.deepEqual((await logs()).slice(prev),[['win','A','一人だけ']]);
 assert.ok(await page.evaluate(()=>$('detailSettings').scrollWidth<=$('detailSettings').clientWidth+1));
 assert.deepEqual(problems,[]);
 console.log(tested,'matchup cells, reverse, common, overrides, bad data, Windows voices, retry, mock VOICEVOX + VOICEPEAK, interrupts and saved settings passed.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
