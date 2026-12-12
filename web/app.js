'use strict';
const $=id=>document.getElementById(id), val=id=>$(id).value.trim(), text=(id,s)=>$(id).textContent=s;
const bridge=window.chrome?.webview, sample='I8DW4i2XQAw', testing=location.search==='?test';
const options=(node,list)=>list.forEach(s=>node.append(new Option(s||'不明',s)));
const machines=['ライデン','シュタインボック','グリスボック','テムジン','10／80SP','バルシリーズ','エンジェラン','スペシネフ','アファームドST','アファームドBT','アファームドC','サイファー','フェイイェンKn','ドルドレイ','アジム'];
const shortNames=['ライデン','シュタ','グリ','テム','テンパチ','バル','エンジェ','スペ','ストライカー','バトラー','コマンダー','サイファー','フェイ','ドル','アジム'];
const aliases=new Map(machines.map((n,i)=>[n,shortNames[i]]));
for(const form of ['バルバドス','バルバロス'])aliases.set(form,'バル');
const castNames=new RegExp([...aliases.keys()].join('|'),'g');
const abbreviated=s=>(s||'').replace(castNames,n=>aliases.get(n));
for(const id of ['me','foe'])options($(id),['',...machines]);
options($('stage'),stages.map(s=>s.name));
let stagePoints={},pairPoints={},matrixSignature='',matrixBusy=false;
function acceptMatrix({rows,headers,pairs={},error}){
 if(error)throw new Error(error);
 if(!Array.isArray(headers)||headers.length!==shortNames.length||shortNames.some(x=>!headers.includes(x)))
   throw new Error('表の機体名を確認してください');
 const next={};let count=0;
 for(const {name} of stages){
   const row=rows?.[name];
   if(!row)throw new Error('表のステージ名を確認してください');
   count+=Object.keys(row).length;
   next[name]=Object.fromEntries([...aliases].map(([n,key])=>[n,row[key]??0]));
 }
 const multi=Object.keys(pairs).length>0;
 let filled=0;
 if(multi)for(const me of shortNames)for(const {name} of stages){
   const scores=pairs[me]?.[name];
   if(!scores||Object.entries(scores).some(([foe,n])=>!shortNames.includes(foe)||!Number.isFinite(n)))
     throw new Error('「'+me+'」の入力を確認してください');
   filled+=Object.keys(scores).length;
 }
 stagePoints=next;pairPoints=pairs;
 const size=shortNames.length*stages.length;
 text('matrixStatus',multi?'相手別 '+filled+' / '+size*shortNames.length+'　共通 '+count+' / '+size:count+' / '+size+' 入力済み');
 $('matrixStatus').classList.remove('invalid');
}
function stageOverride(me,foe,stage){
 const a=aliases.get(me),b=aliases.get(foe);
 if(!a||!b||!stage)return null;
 const value=pairPoints[a]?.[stage]?.[b],reverse=pairPoints[b]?.[stage]?.[a];
 return value??(reverse==null?null:-reverse);
}
async function refreshMatrix(){
 if(matrixBusy)return;
 matrixBusy=true;
 try{
   const res=await fetch('/stage-table',{cache:'no-store'});
   if(!res.ok)throw new Error('相性表を読み込めません');
   const data=await res.json(),signature=JSON.stringify(data);
   if(matrixSignature!==signature){
     acceptMatrix(data);matrixSignature=signature;render();
   }
 }catch(e){
   $('matrixStatus').classList.add('invalid');
   text('matrixStatus',(e instanceof TypeError?'相性表を確認中です':e.message)+(Object.keys(stagePoints).length?'。前回の値を使用':'。補正なし'));
   matrixSignature='';
 }finally{matrixBusy=false}
}
$('openMatrix').onclick=()=>bridge?.postMessage({openStageTable:true});
let visionFlipped=false;
const tracker=new Floor.Tracker(),vision=new Vision.Reader(),perimeter=new Vision.Perimeter();
function machine(id){
 const name=val(id);
 if(name!=='バルシリーズ'||!stages.some(s=>s.name===val('stage')))return name;
 return val('stage')==='UNDERSEA_PLANT'?'バルバロス':'バルバドス';
}
function canonical(name){
 const short=name.normalize('NFKC').replace(/[・\s]/g,'');
 if(['バル','バルバドス','バルバロス'].includes(short))return 'バルシリーズ';
 if(short==='フェイイェン')return 'フェイイェンKn';
 return machines.find(n=>n.normalize('NFKC')===short)||name;
}
options($('motion'),['','ニュートラル','歩き','ダッシュ中','ダッシュ攻撃中','ジャンプ中','空中ダッシュ中','空中ダッシュ攻撃中','着地硬直','ダウン中']);
const fields={motion:'相手の状態',gauge:'相手の大技',myGauge:'自機の大技',sec:'残り秒数',dist:'距離',mine:'自分の弾数',theirs:'相手の弾数',bullets:'弾・使用技'};
function add(r={k:'motion',p:0}){
 const row=document.createElement('div');
 row.innerHTML='<select aria-label="評価項目"></select><input type=number aria-label="加点" title="点数（自機有利が＋）" step=any><button title="削除">×</button><div class=cond></div>';
 const [k,p,x,c]=row.children;
 for(const key in fields)k.add(new Option(fields[key],key));
 k.value=r.k;p.value=r.p;x.onclick=()=>{row.remove();dirty=true;render()};
 function setup(data){
 c.replaceChildren();
 if(['motion','gauge','myGauge'].includes(k.value)){
 const sel=$(k.value).cloneNode(true);sel.removeAttribute('id');sel.remove(0);c.append(sel);
 }else if(k.value==='bullets') c.innerHTML='<input placeholder="例：敵カッター">';
 else c.innerHTML='<input type=number min=0 step=any placeholder="下限を含む">〜<input type=number min=0 step=any placeholder="上限を含む">';
 if(data?.a!=null)c.firstChild.value=data.a;
 if(data?.b!=null)c.lastChild.value=data.b;
 }
 setup(r);k.onchange=()=>{setup();render()};
 row.read=()=>({k:k.value,p:+p.value,a:c.firstChild.value.trim(),b:c.children.length>1?c.lastChild.value:null});
 $('rules').append(row);
}
let dirty=false;const manual=new Set();
$('add').onclick=()=>{dirty=true;add()};
for(const id of ['rules','map','match','hp'])$(id).addEventListener('input',()=>{dirty=true});
const rules=()=>Array.from($('rules').children,n=>n.read());
const saved=JSON.parse(localStorage.profiles||'{}');
const key=()=>JSON.stringify(['me','foe','stage'].map(val));
// Weapon matchup is shared by the pair on every stage. Store a single
// signed entry so reversing the viewpoint cannot create conflicting values.
const weaponScores=JSON.parse(localStorage.getItem('voot-weapon-pairs')||'{}');
const weaponDrafts=new Map();
function weaponPair(){
 const me=val('me'),foe=val('foe');
 if(!me||!foe||me===foe)return null;
 const sign=machines.indexOf(me)<machines.indexOf(foe)?1:-1;
 return {id:JSON.stringify(sign>0?[me,foe]:[foe,me]),sign};
}
function syncWeapon(){
 const p=weaponPair(),input=$('weapon');
 const identity=p?p.id+p.sign:'';
 if(input.dataset.pair!==identity){
   input.dataset.pair=identity;
   input.disabled=!p;
   input.placeholder='未設定';
   const value=p&&(weaponDrafts.has(p.id)?weaponDrafts.get(p.id):weaponScores[p.id]);
   input.value=Number.isFinite(value)?p.sign*value:'';
 }
 return p?override('weapon'):null;
}
$('weapon').addEventListener('input',()=>{
 const p=weaponPair(),v=override('weapon');
 if(p)weaponDrafts.set(p.id,v==null?null:p.sign*v);
});
function saveWeapon(){
 const p=weaponPair();
 if(!p||!weaponDrafts.has(p.id))return;
 const v=weaponDrafts.get(p.id);
 if(v==null)delete weaponScores[p.id];else weaponScores[p.id]=v;
 localStorage.setItem('voot-weapon-pairs',JSON.stringify(weaponScores));
 weaponDrafts.delete(p.id);
}

function list(){
 $('profiles').length=1;
 for(const k in saved){const [a,b,s]=JSON.parse(k);$('profiles').add(new Option(a+' vs '+b+' / '+(s||'全ステージ'),k))}
}
function savedKey(k){
 if(saved[k])return k;
 const [a,b,stage]=JSON.parse(k);
 // Older spellings remain available without rewriting the user's stored profiles.
 return Object.keys(saved).find(old=>{
   const [m,f,s]=JSON.parse(old);
   return s===stage&&canonical(m)===a&&canonical(f)===b;
 });
}
function load(k){
 vision.clear();
 const actual=savedKey(k)||savedKey(JSON.stringify([val('me'),val('foe'),'']));
 const data=saved[actual]||{};
 dirty=false;
 for(const id of ['match','map','hp']){
   const legacyDefault=!data.autoVersion&&id!=='hp'&&data[id]===0;
   $(id).value=legacyDefault?'':data[id]??(id==='hp'?1:'');
 }
 $('rules').replaceChildren();(data.rules||[]).forEach(add);
 $('profiles').value=actual||'';render();
}
list();
$('save').onclick=()=>{
 if(!val('me')||!val('foe'))return alert('自機と相手の機体名を入力してください');
 saveWeapon();
 saved[key()]={autoVersion:2,match:override('match'),map:override('map'),hp:+val('hp'),rules:rules()};
 localStorage.profiles=JSON.stringify(saved);drafts.delete(key());dirty=false;list();$('profiles').value=key();text('save','保存済み');setTimeout(()=>text('save','保存'),1500);
};
function choose(id,v){
 const select=$(id);
 if(v&&![...select.options].some(o=>o.value===v))select.add(new Option(v+'（旧設定）',v));
 select.value=v;
}
$('profiles').onchange=()=>{
 const k=val('profiles');if(!k)return;
 const [a,b,s]=JSON.parse(k);
 newMatch();manual.add('me');manual.add('foe');choose('me',canonical(a));choose('foe',canonical(b));choose('stage',s);
 $('autoStage').checked=false;clearReading();load(k);
};
for(const id of ['me','foe'])$(id).onchange=()=>{if(val(id))manual.add(id);else manual.delete(id);newMatch();load(key())};
// PLAYER stays the upper gauge. The button changes the selected viewpoint
// and the two machines, not the pixels or the video's playback position.
let camera={};
const drafts=new Map();
$('swap').onclick=()=>{
 if(!val('me')&&!val('foe'))return;
 if(dirty)drafts.set(key(),{match:val('match'),map:val('map'),hp:val('hp'),rules:rules()});
 for(const [a,b] of [['me','foe'],['mine','theirs'],['myGauge','gauge']]){
   const v=val(a);$(a).value=val(b);$(b).value=v;
 }
 for(const id of ['me','foe'])manual.add(id);
 $('motion').value='';
 $('bullets').value=val('bullets').replace(/(^|[、,，])(\s*)(自機|自分|自|敵機|相手|敵)/gu,
   (_,sep,space,side)=>sep+space+(side.startsWith('自')?'敵':'自'));
 camera={id:vid,switched:!camera.switched,changed:!!vid};
 // A large change of viewpoint is not an attack. Start the next live
 // comparison from the new camera's first stable pair.
 if(life)life=[life[1],life[0]];
 last=null;stable=0;
 vision.clear();
 const old=roundInfo;
 newMatch(true);
 if(old.quickActions)roundInfo.quickActions=[old.quickActions[1],old.quickActions[0]];
 // Keep the same round and clock when the operator corrects the sides.
 for(const k of ['number','start','started','timerMoved','active','full','mark','introduced','dangerCalled','manualNumber','wasDamaged','awaitingStart','readyAt','openingSeconds'])roundInfo[k]=old[k];
 if(old.done){
   roundInfo.done=true;
   roundInfo.winner=old.winner==='draw'?'draw':old.winner==='me'?'foe':'me';
   roundInfo.resultCall=old.resultCall;
   roundInfo.spokenWin=old.spokenWin;
 }
 roundInfo.changingView=true;
 const draft=drafts.get(key());
 if(draft){
   for(const id of ['match','map','hp'])$(id).value=draft[id];
   $('rules').replaceChildren();draft.rules.forEach(add);dirty=true;$('profiles').value='';render();
 }else load(key());
};
function viewpoint(call){
 if(!playing||!vid||!machine('me')||!$('commentary').checked||Object.hasOwn(cupClips,vid)&&!camera.changed)return call;
 if(camera.id!==vid)camera={id:vid};
 const name=abbreviated(machine('me'));
 if((!camera.told||camera.told!==name||camera.changed)&&!['win','replay','last'].includes(call?.kind)&&
   (camera.changed||!['special','tech','near','impact','burst','change','edge','danger'].includes(call?.kind))){
   const switching=camera.changed||!!camera.told;
   const label=name+'視点'+(switching?'':'で実況します。');
   camera.told=name;camera.changed=false;
   if(!switching&&['play','round','briefing'].includes(call?.kind)){
     // The opening and the camera announcement can arrive on the same frame.
     const pair=sideName(0)+' 対 '+sideName(1);
     const intro=call.kind==='play'?call.msg[0]:call.msg[0]
       .replace(pair,'相手は'+sideName(1)).replace('自機は'+name+'！','');
     call.viewIntro=true;call.msg[0]=label+(intro?'　'+intro:'');
     return call;
   }
   return lastCall=makeCall(t,label,'','view');
 }
 return call;
}
function applyFloor(name){
 if(!$('autoStage').checked||name===val('stage'))return;
 clearEdge();
 $('stage').value=name;
 if(!dirty)load(key());
 else{$('profiles').value='';render()}
}
// A positive briefing read takes precedence over chapter hints for this match.
// A new chapter, a seek or a different video must not inherit the old stage.
let arena={};
function clearReading(){
 tracker.clear();
 arena={name:'',source:'',cardAt:-Infinity,hudAt:-Infinity,inBattle:false};
}
clearReading();
function clearFloor(){clearReading();applyFloor('')}
function identifyStage(data,pair,card){
 const listed=Links.stage(vid,t);
 if(card!==null){
   if(arena.inBattle||t-arena.cardAt>2||t<arena.cardAt){
     clearReading();
     arena.cardStart=t;
     if(roundInfo.started||life||roundInfo.assessment?.live||roundInfo.finish){
       clearRoundReadings();newMatch();
     }
   }
   arena.cardAt=t;
   if(card){arena.name=card;arena.source='ブリーフィング'}
   applyFloor(arena.name||listed);
   return;
 }
 if(!pair)return;
 // A long transition may include an edited-out briefing.
 if(arena.inBattle&&t-arena.hudAt>18&&pair.every(n=>n>=97)){
   clearReading();applyFloor(listed);
 }
 arena.hudAt=t;arena.inBattle=true;
 if(!$('autoStage').checked||arena.name||listed)return;
 if(pair.every(n=>n>=97)){
   const name=Briefing.opening(data);
   if(name){arena.name=name;arena.source='開幕の背景';applyFloor(name);return}
 }
 const guess=tracker.update(data,true,t*1000);
 if(guess)applyFloor(guess);
}

$('stage').onchange=()=>{$('autoStage').checked=false;clearEdge();clearReading();load(key())};
$('autoStage').onchange=()=>{clearEdge();clearReading();applyFloor(Links.stage(vid,t));render()};
$('showMap').onclick=()=>{
 if(!stages.some(s=>s.name===val('stage')))return;
 text('mapTitle',val('stage'));
 $('mapImage').onerror=()=>{
   $('mapImage').hidden=$('zoomMap').hidden=true;
   text('mapTitle',val('stage')+'　俯瞰図がありません。web/maps に対応する JPG を置いてください。');
 };
 $('mapImage').hidden=$('zoomMap').hidden=false;
 $('mapImage').src='maps/'+encodeURIComponent(val('stage'))+'.jpg';
 $('mapView').classList.remove('large');text('zoomMap','拡大');
 $('mapDialog').showModal();
};
$('zoomMap').onclick=()=>{
 const zoom=$('mapView').classList.toggle('large');text('zoomMap',zoom?'全体':'拡大');
 if(zoom)$('mapView').scrollTop=$('mapImage').clientHeight*.24;
};
$('closeMap').onclick=()=>$('mapDialog').close();
let playing=false,t=0,vid='',player,pending='',ready=false,clock=null,life=null,last=null,stable=0,seen=0,spoken='',event=null;
let autoSec=null,autoAt=0,prior=null,barTime=-Infinity,clockTime=-Infinity;
const MAX_ROUNDS=9;
const roundLimit=()=>+val('roundLimit')||MAX_ROUNDS;
const roundWord=n=>['','一','二','三','四','五','六','七','八','九'][n]||'一';
let clockRead={};
const deathMatch=()=>val('timeMode')==='death'||val('timeMode')==='auto'&&!!clockRead.death;
for(let n=1;n<=MAX_ROUNDS;n++){
 $('roundLimit').add(new Option(n+'ラウンド',n));
 $('roundNumber').add(new Option('第'+n+'ラウンド',n));
}
function updateRoundControls(){
 const r=roundInfo,untimed=deathMatch();
 const label=r.number?'第'+r.number+'ラウンド':'判別待ち';
 const status=untimed?'デスマッチ':remaining()!=null?'通常':'';
 if($('roundStatus').textContent!==status)text('roundStatus',status);
 const current=$('roundNumber');
 const title='自動（'+label+'）';
 if(current.options[0].text!==title)current.options[0].text=title;
 for(const option of current.options)option.disabled=+option.value>roundLimit();
 current.value=r.manualNumber?String(r.number):'';
 for(const id of ['autoTime','sec'])$(id).disabled=untimed;
}
$('roundLimit').onchange=()=>{
 if(roundInfo.number>roundLimit())roundInfo.number=roundLimit();
 render();
};
$('roundNumber').oninput=()=>{
 const n=+val('roundNumber');
 if(n&&roundInfo.done&&n!==roundInfo.number)beginRound(n,roundInfo.winner);
 if(n)roundInfo.number=n;
 roundInfo.manualNumber=!!n;
 render();
};
function switchClock(){
 clearTime();clock=null;
 prevTime=null;
 if(!deathMatch())return;
 $('sec').value='';
 const r=roundInfo;
 if(r.pendingEnd?.reason==='time')delete r.pendingEnd;
 if(!r.done){delete r.finish;delete r.manualMiss;delete r.missAnnounced}
 if(lastCall?.kind==='clock'||lastCall?.kind==='last')lastCall=null;
}
$('timeMode').oninput=()=>{clockRead={};switchClock();render()};
function battleTime(data,pair,num=readClock(data)){
 if(val('timeMode')==='auto'&&pair){
   const untimed=num==null&&Vision.deathMatch(data);
   if(untimed||num!=null){
     const same=clockRead.candidate===untimed&&t-clockRead.at<=1&&t>=clockRead.at;
     clockRead.hits=same?clockRead.hits+1:1;
     clockRead.at=t;clockRead.candidate=untimed;
     if(clockRead.hits>=2&&!!clockRead.death!==untimed){
       clockRead.death=untimed;switchClock();
     }
   }
 }
 return deathMatch()?null:num;
}
const haveBars=()=>!!life&&(Date.now()-seen<1800||t>=barTime&&t-barTime<=2.4);
const haveTime=()=>autoSec!=null&&(Date.now()-autoAt<1800||t>=clockTime&&t-clockTime<=2.4);
let segments=[],loadingSegments=false;
async function readSegments(){
 if(!bridge||!vid||Playback.local||loadingSegments)return;
 const id=vid;loadingSegments=true;
 try{
   const response=await fetch('/match-data/'+id+'.json',{cache:'no-store'});
   const data=await response.json();
   if(vid===id)segments=Array.isArray(data)?data.filter(r=>Number.isFinite(r?.from)&&Number.isFinite(r.to)&&r.to>r.from):[];
 }catch{if(vid===id)segments=[]}
 finally{loadingSegments=false}
}
setInterval(()=>{if(playing)readSegments()},1000);
function conditions(){
 const observed=vision.atTime(t);
 const [me,foe]=visionFlipped?[observed[1],observed[0]]:observed;
 const state={now:t,me:{...me},foe:{...foe}};
 for(const s of segments){
   if(s.from>t||s.to<=t||roundInfo.awaitingStart&&s.from<roundInfo.start)continue;
   if(Number.isFinite(s.distance))state.distance=s.distance;
   for(const id of ['me','foe']){
     const source=vid===sample&&camera.switched?(id==='me'?'foe':'me'):id;
     if(!s[source]||typeof s[source]!=='object')continue;
     const a=state[id],b=s[source];
     if(b.name&&machine(id)&&b.name!==machine(id)&&b.name!==val(id))continue;
     const shots={...a.shots};
     if(b.shots?.orb||b.shots?.smallOrb||['大玉','小玉'].includes(b.used)){
       delete shots.orb;delete shots.smallOrb;
     }
     state[id]={...a,...b,shots:{...shots,...b.shots}};
     if(b.hitBy)state[id].hitAt=s.from;
   }
 }
 for(const [i,id] of ['me','foe'].entries()){
   state[id].name=machine(id)||state[id].name;
   state[id].checkedMoves=checkedMoves(i);
   const gauge=val(i?'gauge':'myGauge');
   if(gauge)state[id].bigReady=gauge==='撃てる';
   const available=readyMoves(i);
   if(available.length){
     state[id].readyMoves=available.map(label=>readyRoutes[label]||label);
     if(state[id].name==='ライデン'&&available.includes('高速レーザー'))state[id].cwFired=false;
   }
   if(haveBars())state[id].hp=life[i];
   if(roundInfo.manualMiss===i)state[id].confirmedMiss=true;
 }
 if(val('dist')!=='')state.distance=+val('dist');
 state.labels=val('bullets');
 state.counts=['mine','theirs'].map(id=>val(id)===''?null:+val(id));
 return state;
}
function clearTime(){autoSec=prior=null;autoAt=0;clockTime=-Infinity}
// Only the distance band is reliable across compressed frames. Require
// two consistent reads in video time and keep the last confirmed band on a gap.
function trackDistance(data){
 const band=PositionPoints.band(Vision.readDistance(data));
 if(!band)return;
 const r=roundInfo,prev=r.distanceRead;
 if(prev?.band===band&&t>prev.at&&t-prev.at<=.8)r.distanceBand=band;
 r.distanceRead={at:t,band};
}
// Read the score before the replay removes the live gauges. A bar can
// blink or round to the same length as its opponent. Prefer new win lights
// and the game's result lettering over an uncertain difference.
function readDecision(data,pair,num,view){
 const r=roundInfo;
 if(!playing||!vid||r.done)return false;
 const word=view?view.word:Vision.resultText(data),lights=view?view.lights:Vision.lights(data);
 if(!word&&!r.replay)trackFinalSliver(pair,num);
 if(word&&num===0&&pair&&!deathMatch()&&!r.pendingEnd&&r.started)r.pendingEnd={at:t,reason:'time'};
 if(word==='win'||word==='lose'){
   r.confirmed=word==='win'?'me':'foe';
   resolveDecision();
   return true;
 }
 if(word==='replay'){
   if(!r.replay){
     const count=r.number||1;
     const heading=scriptLines.pick('replay',t,[count+'本目を取ったのは……',count+'本目、取ったのは……','さあ、'+count+'本目を制したのは……']);
     r.replay=makeCall(t,heading,'','replay');
     r.reaction=event=null;
   }
   resolveDecision();return true;
 }
 if(r.replay){
   // Don't trap the next round if the camera cut away from the result.
   if(num>=75&&pair?.every(n=>n>=97)&&t-r.replay.t>1.3){
     r.replay=null;r.active=true;r.start=Math.min(t-6,r.start??t);
   }else return true;
 }
 if((num>0||deathMatch())&&pair){
   if(!r.tally)r.tally=[0,0];
   for(const i of [0,1])r.tally[i]=Math.max(r.tally[i],lights[i]);
   const observed=1+r.tally[0]+r.tally[1];
   if(!r.manualNumber&&observed<=roundLimit()&&(!r.started||!r.active))
     r.number=Math.max(r.number,observed);
   if(r.pendingEnd&&num!=null&&num<75){r.pendingEnd=null;r.litWinner=null;r.validEnd=0}
 }else if(r.active||r.started){
   const gained=r.tally?lights.map((v,i)=>v>r.tally[i]):[false,false];
   const zero=rawBars.indexOf(0);
   const single=zero>=0&&rawBars[1-zero]>=4;
   if(gained[0]!==gained[1]&&(single||r.pendingEnd||num===0||remaining()===0)){
     const i=Number(gained[1]);
     if(!single||i!==zero){
       r.litWinner=i?'foe':'me';
       r.pendingEnd??={at:t,reason:single?'ko':!deathMatch()&&(num===0||remaining()===0)?'time':'recorded'};
       if(single)rememberFinalHit(zero);
     }
   }
 }
 return false;
}
function resolveDecision(){
 const r=roundInfo;
 if(r.done||r.replay&&t-r.replay.t<1.35)return;
 const pending=r.pendingEnd;
 const winner=r.confirmed||r.litWinner||pending?.winner;
 if(!winner)return;
 if(!r.replay&&!r.confirmed&&pending&&t-pending.at<(pending.reason==='time'?1.55:2.8))return;
 finishRound(winner,pending?.reason||(remaining()===0?'time':r.replay?'ko':'recorded'));
}
function detect(data,hud,card=Briefing.read(data),visibleReady,view){
 if(view)rawBars=view.raw;
 const auto=$('autoStage').checked;
 const pair=card===null?(view?view.pair:bars(data)):null;
 if(data.length===480*270*4&&(auto||card!==null||Number.isFinite(arena.cardAt)))identifyStage(data,pair,card);
 if(card!==null){vision.clear();clearEdge();stable=0;return card}
 const num=battleTime(data,pair,view?.seconds);
 if(playing&&vid&&readRoundReady(visibleReady??Vision.roundReady(data),pair,num))return;
 if(roundInfo.done&&!(pair?.every(n=>n>=97)&&(num>=75||deathMatch())))return;
 if(readDecision(data,pair,num,view)){vision.clear();stable=0;return}
 const flip=!!view?.flip;
 if(visionFlipped!==flip){vision.clear();visionFlipped=flip}
 seeMoves(data,pair,hud,flip);
 observe(pair);
 if(pair)vision.read(data,flip?[machine('foe'),machine('me')]:[machine('me'),machine('foe')],t);
 else vision.clear();
 // The first decrement is still visible when a flash hides a life bar.
 if(num!=null&&prior!=null&&prior>=num&&prior-num<=1&&(autoSec==null||num<=autoSec&&autoSec-num<=Math.ceil((Date.now()-autoAt)/600)+1||Date.now()-autoAt>2000||num===80)){
 autoSec=num;autoAt=Date.now();clockTime=t;
 }
 // The clock reader reports whole seconds. Even if one bar blinks
 // out on the first 00.xx frame, keep the final fraction playable.
 if(num===0&&autoSec===0&&$('autoTime').checked&&!roundInfo.done){
   const end=roundInfo.pendingEnd??={at:t,reason:'time'};
   if(end.reason==='time'&&haveBars()&&Math.abs(life[0]-life[1])>=2)
     end.winner=life[0]>life[1]?'me':'foe';
 }
 followRounds(pair,num);
 if($('autoTime').checked&&num===autoSec&&clockTime===t&&timerHasMoved(num))roundInfo.timerMoved=true;
 if(pair&&machine('me')&&machine('foe'))trackDistance(data);
 if(playing&&vid&&val('stage')==='UNDERSEA_PLANT'){
   // The HUD can flash during a hit. The edge is independent of the value
   // of the gauges, as long as a recent live HUD confirms we are in play.
   if(pair)roundInfo.edgeHudAt=t;
   const usable=t-(roundInfo.edgeHudAt??-Infinity)<=2.4&&!roundInfo.done&&!roundInfo.finish;
   if(perimeter.read(usable?data:null,t)&&t-(roundInfo.edgeManual?.at??-Infinity)>6){
     roundInfo.edgeInput={i:Number(flip),phase:'near',at:t};
   }
 }
 prior=num;
}
function reset(){
 clearRoundReadings();newMatch();render();
}
const override=id=>val(id)===''?null:Number(val(id));
const remaining=()=>deathMatch()?null:$('autoTime').checked?(haveTime()?autoSec:null):override('sec');
const timerHasMoved=seconds=>!roundInfo.awaitingStart&&Number.isFinite(seconds)&&seconds>=0&&seconds<(roundInfo.openingSeconds??80);
function evaluate(diff,seconds=null){
 if(deathMatch())seconds=null;
 const items=[];
 const put=(name,p)=>{if(p&&Number.isFinite(p))items.push([name,p])};
 const opening=Opening.forMatch(machine('me'),machine('foe'),val('stage'),stagePoints);
 const custom=stageOverride(machine('me'),machine('foe'),val('stage'));
 if(custom!==null)opening.map=Opening.round(custom);
 const match=opening.match,map=override('map')??opening.map;
 const manualMatch=override('match')??0,weapon=syncWeapon();
 const matchLabel='ダイヤ',stageLabel='ステージ';
 $('map').placeholder='自動 '+(opening.map>0?'+':'')+opening.map;
 const diagram=opening.known?
   '表A　'+sideName(0)+' '+opening.left.toFixed(1)+' 対 '+sideName(1)+' '+opening.right.toFixed(1)+'　'+(match>0?'＋':'')+match+'点':
   '表A　両機を選択すると相性を表示します。';
 if($('diagram').textContent!==diagram)text('diagram',diagram);
 put(matchLabel,match);put('機体補正',manualMatch);put('武装補正',weapon);put(stageLabel,map);
 const state=conditions();
 const running=roundInfo.timerMoved||timerHasMoved(seconds??remaining());
 if(running)opening.start=0;
 const {start}=opening;
 put('開幕',start);
 const band=state.distance==null?roundInfo.distanceBand:PositionPoints.band(state.distance);
 const label=PositionPoints.labels[band];
 const range=running?PositionPoints.difference(state.me.name,state.foe.name,band,diff):0;
 const inferred=state.distance==null&&!!band;
 $('dist').placeholder=inferred?label:state.distance!=null?String(state.distance):'自動判別待ち';
 put(label,range);
 const battle=Battle.read(state);
 const {factors}=battle;
 for(const [label,p] of factors)put(label,p);
 for(const {k,p,a,b} of rules()){
 let v=k==='sec'?String(remaining()??''):val(k);
 if(k==='bullets'){
   const names=v.split(/[、,，]/).map(x=>x.trim());
   if(a&&(names.includes(a)||[0,1].some(i=>checkedMoves(i).some(label=>a===(i?'敵':'自')+label))))put(a,p);
   continue;
 }
 if(!v)continue;
 if(b!==null){
 if((a||b)&&(!a||+v>=+a)&&(!b||+v<=+b))put(fields[k],p);
 }else if(v===a)put(a,p);
 }
 // At the opening or equal life, preserve Table A's direction. Scale
 // opposing corrections together so the displayed parts still add up.
 // After a real gauge lead, keep the previous half-lead limit.
 const openingFrame=!running&&(seconds===80||roundInfo.started&&!roundInfo.active&&roundInfo.full);
 const lead=openingFrame?0:diff;
 const live=lead==null?0:lead*Math.max(0,override('hp')??1);
 const base=lead?0:match;
 const extra=items.reduce((n,x)=>n+x[1],0)-base;
 function weight(n){
   if(lead)return n===0 ? .5:Math.min(.5,Math.abs(live/n)*.5);
   if(base&&Math.sign(base)*n<1-Math.abs(base))return (Math.abs(base)-1)/Math.abs(n);
   return 1;
 }
 const scale=weight(extra);
 const adjustment=base+extra*scale;
 const openEffect=extra*scale-(extra-start)*weight(extra-start);
 for(const item of items)if(lead||item[0]!==matchLabel)item[1]*=scale;
 const raw=live+adjustment;
 const end=Comeback.evaluate(raw,lead,seconds,battle.sides,roundInfo.peaks);
 const score=Opening.round(end.score);
 const active=items.filter(([label])=>![matchLabel,'機体補正','武装補正',stageLabel].includes(label));
 const parts=(!start&&active.length?active:items).map(([s,n])=>abbreviated(s)+' '+(n>0?'+':'')+Opening.round(n));
 if(end.reason)parts.unshift(end.reason);
 if(live&&score*live>0&&!end.reason)parts.unshift(live>0?'自機がリード':'相手がリード');
 const reason=end.final?end.reason:parts.join('　');
 put('ゲージ差',live);
 return {score,reason,...battle,opening,match,weapon,map,start,openEffect,range,band,distance:state.distance,items,scale,end};
}
// Reuse a line for one occurrence, including a rewind to that occurrence.
// Different occurrences rotate through the pool without rerolling on each frame.
class ScriptLines {
 constructor(){this.cues=new Map();this.manual=new Map()}
 next(subject,count){
   const index=this.manual.get(subject)??0;
   this.manual.set(subject,(index+1)%count);
   return index;
 }
 pick(subject,at,variants){
   let list=this.cues.get(subject);
   if(!list)this.cues.set(subject,list=[]);
   const same=list.findLast(x=>Math.abs(x.at-at)<.8);
   if(same)return variants[same.index%variants.length];
   const index=((list.at(-1)?.index??-1)+1)%variants.length;
   list.push({at,index});
   return variants[index];
 }
}
const sideName=i=>{
 const label=abbreviated(machine(i?'foe':'me'));
 if(!label)return i?'相手':'自機';
 return machine('me')===machine('foe')?(i?'相手の':'自分の')+label:label;
};
// Omit the subject only for the announced camera. Keep names for the
// opponent, the matchup, a new point of view and a confirmed round result.
const ownView=i=>i===0&&!!camera.told&&camera.told===abbreviated(machine('me'));
const subjectOf=(i,particle='、')=>ownView(i)?'':sideName(i)+particle;
const stamp=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
let scriptLines=new ScriptLines(),lastChange=-Infinity;
let prevTime=null,lastGuide=null,lastResult='',lastSituation='',lastCall=null;
let recentShots=[new Map(),new Map()],shownHit='',changeStarted=0;
const clockCalls=new Set();
function clearAction(keepVoice=false){
 clearEdge();
 roundInfo.reaction=roundInfo.lastImpact=roundInfo.changes=null;
 delete roundInfo.moveLife;delete roundInfo.waitingMove;delete roundInfo.closeBattle;
 event=lastCall=prevTime=lastGuide=null;lastResult=lastSituation=shownHit='';quiet={};
 lastChange=-Infinity;recentShots=[new Map(),new Map()];clockCalls.clear();
 changeStarted=t;
 if(!keepVoice){spoken='';SpeechOutput.stop()}
}
function makeCall(at,headline,analysis='',kind='play'){
 return {t:at,msg:[abbreviated(headline),abbreviated(analysis)],kind};
}
// The picture sometimes shows a group without enough detail to name each shot.
const isSpread=w=>['mine','urchin','field'].includes(w.key);
function spreadLine(who,at){
 if(camera.told&&who===sideName(0))return scriptLines.pick('self/spread',at,[
   '弾をバラまいていく！','どんどん弾をまいていきます','さあ、広く弾を散らします',
   'ここで弾をバラまきます！','次々と弾をまいていく！','弾を散らしていきます',
   '広い範囲に弾をまいていく！','次々に弾をバラまきます！'
 ]);
 return scriptLines.pick('spread',at,[
   who+'、弾をバラまいていく！',
   who+'、どんどん弾をまいていきます',
   'さあ、'+who+'が広く弾を散らします',
   who+'、ここで弾をバラまきます！',
   who+'、次々と弾をまいていく！',
   who+'、弾を散らしていきます',
   who+'、広い範囲に弾をまいていく！',
   who+'、次々に弾をバラまきます！'
 ]);
}
function spreadNotes(i){
 const notes=['弾幕を厚くしていく。','できるだけ弾をまいておきたいところ。','ここはどんどん弾を重ねたいですね。','もう一枚、弾幕を重ねていきます。','弾数で押していきますね。'];
 if(seriesName(machine(i?'foe':'me'))==='バルシリーズ')notes.splice(1,0,'この物量がバルの強みです。');
 return notes;
}
function describeFactor([label,points],at){
 const i=Number(points<0),who=sideName(i);
 const fact=label.slice(3);
 const variants=[
  ['多数展開',spreadNotes(i)],
  ['閉じ込め',['囲いの中では逃げ道が限られます。','出口を探す間に、次の攻めを重ねられます。','移動先を絞ったところに追撃を狙えます。']],
  ['温存',[subjectOf(1-i,'は')+'近い距離でレーザーを警戒する必要があります。','撃たずに構えているだけでも、正面を通りづらい距離です。','この間合いでの切り札が、まだ残っています。']],
  ['近接間合い',['両者の間合いが詰まっています。','近い距離で向き合っています。','近接間合いです。']],
  ['ダッシュ攻撃',['相手を見失わずにかわしました。反撃の機会です。','攻撃の終わり際を正面から狙えます。','かわした先で相手を捉えています。','視界に残してかわしました。振り向く手間がいりません。']],
  ['背後',['振り向かれる前に攻めたい場面です。','相手の視界の外から先手を取れます。','ここは振り向き際が狙い目です。']],
  ['しびれ',['動けない間に追撃できる距離です。','射程内です。動き出す前に追撃を狙えます。','すでに射程内。ここは攻めを重ねる機会です。']],
  ['無敵',['無敵の間に射線を外せます。','無敵が続くうちに、先手を取りたいところです。','無敵の間に位置を取り直せますね。']],
  ['脱衣',['装甲を外しました。ここからは動きの速さに注目です。','身軽になったライデン、どこから回り込むか。','機動力を生かして、どこから狙うか。']],
  ['巨大化',['大きくなったドル。近くを通るのは危険です。','体の大きさを生かして進路をふさげます。','この大きさでどこまで相手を追い込めるか。']],
  ['エクロージョン',['エンジェに羽が生えました。次の攻めに注目です。','羽を広げたエンジェ。ここで仕掛けるか。','エンジェの羽が見えます。ここからの動きに注目。']],
  ['ハイパー',['ここからは強化後の動きに注目です。','ここで強化を生かしたいところです。','ハイパー中。相手はいつ仕掛けるか。']]
 ].find(([word])=>fact.includes(word))?.[1]||['次の動きに注目です。','ここからどちらが先に動くか。','このあと、どんな手を選ぶでしょうか。'];
 const headline=fact.includes('多数展開')?spreadLine(who,at):subjectOf(i,'　')+fact;
 return makeCall(at,headline,scriptLines.pick('situation/'+fact,at,variants));
}
function describeShot(i,list,at){
 const names=list.map(w=>w.key==='field'?'弾幕':w.label).join('と'),who=sideName(i);
 const spread=list.find(isSpread);
 const line=spread?spreadLine(who,at):i===0&&camera.told?scriptLines.pick('self/launch',at,[
   'ここで'+names+'！',names+'が出ました！',names+'で仕掛ける！','選んだのは'+names+'！','さあ、'+names+'！'
 ]):scriptLines.pick('launch',at,[
   who+'、ここで'+names,who+'の'+names+'が出た！',who+'が'+names+'で仕掛ける',who+'が選んだのは'+names+'！','さあ、'+who+'の'+names+'！'
 ]);
 const alternatives={
  orb:['紫の大玉を避けた先にも注意が必要です。','大玉が残っています。どちら側から回り込むか。'],
  smallOrb:[closing()?'小玉が届くか、時間がありません。':scriptLines.pick('small-orb-chip',at,['小玉でじわじわ削りたいところです。','小玉で少しずつダメージを取りたいですね。','小玉で着実に削っていきたいところ。']),'小玉が残っています。どこでかわすか。'],
  melon:['緑の大きな球。これを避ける動きが狙われます。','メロンが通る間は、正面から踏み込みにくい形です。'],
  flames:['鬼火の間を抜けられるか。次の進路が限られます。','一つかわしても、まだ鬼火が残っています。'],
  ring:['連なる輪が次の移動先を狙います。','輪の出どころと本体、両方に注意が必要です。'],
  cutter:['青い弧が横に広がります。どこでかわすか。','横の移動先まで広く狙える一撃です。'],
  field:spreadNotes(i),
  mine:['マインの少ない側へ動きを誘えます。','足元のマインに注意。次の進路が限られます。'],
  urchin:['ウニを避けた先に攻めを重ねられます。','ウニが残って、まっすぐ進みにくい形です。'],
  ice:['大氷柱の脇を抜ける動きに注目です。','大きな氷柱。回り込む方向を絞れます。'],
  dragons:['一方をかわしても、もう一方の竜に注意です。','二つの竜が通ります。どちらに動くか。'],
  delta:['囲いの外に出られるか。ビットの位置が鍵です。','光の線で囲い、相手の進路を絞る狙いです。']
 };
 const w=spread||list[0];
 const note=spread&&list.length>1
   ?scriptLines.pick('spread/mixed',at,[names+'を絡めます。どこを抜けるか。',names+'を合わせて、動ける場所を絞ります。',names+'が重なりました。どちらにかわすか。'])
   :scriptLines.pick('explain/'+w.key,at,w.key==='field'?alternatives.field:[w.note,...(alternatives[w.key]||[])]);
 return {...makeCall(at,line,note,'shot'),shot:list.map(w=>w.label),shooter:i,spread:!!spread};
}
function describeImpact(i,weapon,at,note=''){
 const who=sideName(i),other=sideName(1-i);
 if(ownView(0)){
   const move=weapon?.label;
   const phrases=i
     ?move?[move+'がヒット！',move+'で捉えました！',move+'が'+who+'に届いた！']:['一撃を通しました！','ここで当てた！',who+'が一撃を受けた！']
     :move?[other+'の'+move+'で被弾！',other+'の'+move+'が届いた！',move+'を受けた！']:['一撃を受けました！',other+'が攻めを通す！','ここで被弾！'];
   return makeCall(at,scriptLines.pick('impact/view/'+i,at,phrases),
     note||weapon?.note||(i?'続けて仕掛けられるか。':'ここで間合いを取り直せるか。'),'impact');
 }
 if(weapon){
   const name=weapon.label;
   const headline=scriptLines.pick('received',at,[
     who+'が'+other+'の'+name+'を受ける',other+'の'+name+'が'+who+'に届いた',
     who+'、'+other+'の'+name+'で被弾',other+'の'+name+'が'+who+'を捉えた'
   ]);
   return makeCall(at,headline,note||weapon.note,'impact');
 }
 const headline=scriptLines.pick('exchange',at,[
   who+'が攻撃を受ける',other+'が攻めを通す',who+'が一撃を受けた',other+'、ここで一撃'
 ]);
 const detail=scriptLines.pick('followup',at,[
   other+'が続けて仕掛けるか、'+who+'が間合いを取り直すか。',
   who+'はここからどう距離を取り直すか。',
   '次の動き出し、どちらが先手を取るか。'
 ]);
 return makeCall(at,headline,note||detail,'impact');
}
// Use the measured change in the two gauges. Only a player who was behind
// can take back ground. An unconfirmed move must not be named as the cause.
const largeDrop=10;
function farLeader(pair=haveBars()?life:null){
 const diff=pair?pair[0]-pair[1]:roundInfo.assessment?.diff;
 if(!diff)return null;
 const i=Number(diff<0);
 return PositionPoints.prefersFar(machine(i?'foe':'me'))?i:null;
}
function distanceNote(i,at,far=false){
 const who=sideName(i),other=sideName(1-i);
 const notes=ownView(i)?[
   'リードを生かして、間合いを保てますね。','ここは待てます。'+other+'はどの角度から狙うか。',
   deathMatch()?'得意な距離を保ったまま、次を狙えます。':'距離を空けたまま時間を使えます。'
 ]:[
   who+'がリード。距離を保って待てます。',
   who+'はこのまま待てます。'+subjectOf(1-i,'は')+'どの角度から狙うか。',
   'リードは'+who+(deathMatch()?'。得意な距離から次を狙えます。':'。間合いを空けて時間を使えます。')
 ];
 if(far)notes.unshift(subjectOf(i,'は')+'得意の遠距離。このまま距離を保ちたいところです。');
 if(seriesName(machine(i?'foe':'me'))==='バルシリーズ')notes.push(subjectOf(i,'は')+'ビットを置いて、相手が来るのを待てます。');
 return scriptLines.pick('wait/'+who+(far?'/far':''),at,notes);
}
const closing=()=>remaining()!=null&&remaining()<=15;
function lateCall(type,other,at){
 const choices={
   firstSmall:[other+'が先に取った！',other+'、ここで先手です！',other+'がわずかにリード！'],
   chip:[other+'、ここで差を広げました！',other+'、残りわずかでリードを広げます',other+'、ここでもう一発！'],
   catch:[other+'、差を縮めた！',other+'が追い上げる！　間に合うか！',other+'、あと一歩届くか！'],
   pass:[other+'、ここで逆転！',other+'が追い越した！',other+'、最後にひっくり返した！'],
   level:[other+'、ここで並んだ！','残りわずか、並びました！',other+'が追いついた！']
 };
 return scriptLines.pick('late/'+type,at,choices[type]);
}
// Keep the clock in video seconds so pausing or seeking cannot trigger a delayed line.
function reactToChange(at){
 const r=roundInfo,previous=r.lastImpact;
 r.lastImpact=at;
 // A single hit is described immediately. Group overlapping exchanges
 // into one recap after the action settles.
 if(previous==null||at-previous>1.45){r.reaction=null;return}
 r.reaction={at,detail:event,feature:r.reaction?.feature};
}
// Measure active exchanges in video time. The pause before the recap does
// not count towards the five seconds, nor does a held distance after HUD loss.
function trackCloseBattle(battle,action){
 const r=roundInfo,rx=r.reaction;
 const known=battle.distance!=null||r.distanceRead&&r.distanceRead.band===r.distanceBand&&t-r.distanceRead.at<=.8;
 const close=known?battle.band===1||battle.band===2:
   t-(r.closeAt??-Infinity)<.6||battle.sides.some(side=>side.inMelee===true);
 const run=r.closeBattle;
 if(!close||!run||t<run.seen||t-run.seen>.9||t-run.last>1.65)delete r.closeBattle;
 if(!close)return;
 if(action||rx?.at===t||r.lastImpact===t){
   const active=r.closeBattle??={from:t};
   active.last=t;
   if(rx&&t-active.from>=5)rx.longClose=true;
 }
 if(r.closeBattle)r.closeBattle.seen=t;
}
function afterExchange(rx){
 const diff=life[0]-life[1],leader=subjectOf(Number(diff<0),'が'),behind=Number(diff>0);
 const status=!diff?'両者、並んでいます！':Math.abs(diff)<5?leader+'わずかにリード！':leader+'リードしています。';
 const headline=rx.longClose?scriptLines.pick('recap',rx.at,[
   'いろいろありましたが、今は'+status,'目まぐるしい攻防でした。現在は'+status,
   'ここで一息。今は'+status,'攻防が続きましたが、ここは'+status
 ]):status;
 const i=farLeader();
 const note=i!=null?distanceNote(i,t):!diff?'次の一撃でリードが動きます。':
   closing()?subjectOf(behind)+'時間内に追いつけるか。':subjectOf(behind,'は')+'ここからどう取り返すか。';
 return makeCall(t,headline,rx.feature?rx.feature.msg[0]+'　'+note:note,'recap');
}
function exchangeLine(i,at,previous,loss,weapon,pair){
 const who=sideName(i),other=sideName(1-i);
 const gap=previous[i]-previous[1-i],big=loss>=largeDrop;
 const first=roundInfo.full&&previous.every(n=>n===100);
 const type=first?(big?'firstBig':'firstSmall'):big?(gap>0?'recover':gap===0?'lead':'extend'):
   gap>0?(loss>gap?'pass':loss===gap?'level':'catch'):'chip';
 // 2024 finals 4:53:14 / 5:19:51. Name a change of leader only
 // after the measured gain has actually overtaken the deficit.
 const lines={
   firstBig:[other+'が先手！　大きく取った！','最初に大きく取ったのは'+other+'！',other+'が開幕から大きくリード。'],
   firstSmall:[other+'が先手、じわじわ削ります',other+'、まずは少し削りました',other+'が先に当てて、わずかにリード。'],
   recover:loss>gap?[other+'、一気に取り返した！　ここで逆転！',other+'が取り返した！　リードは'+other+'！',other+'、一気に取り返して逆転です。']:
     [other+'、大きく取り返した！',other+'がここで一気に取り返した！',other+'、今のは大きい！　一気に取り返しました'],
   lead:[other+'、大きく取った！',other+'が一気にリード！',other+'、ここで大きく前に出ました。'],
   extend:[other+'、リードを大きく広げた！',other+'がここで大きく取った！',other+'、今の一撃でさらに差を広げました。'],
   catch:[other+'、じわじわ差を詰めます',other+'がゆっくり追い上げます。',other+'、少しずつ差を縮めています。',other+'が着実に差を詰めてきました。',other+'、一発ずつ差を縮めます。'],
   pass:[other+'、じわじわ詰めて逆転！',other+'がゆっくり追いつき、ここで逆転。',other+'、こつこつ取って逆転です。',other+'、少しずつ詰めてついに逆転です。'],
   level:[other+'、じわじわ詰めて並んだ！',other+'がゆっくり差を詰めて追いつきました。',other+'が着実に取って、ここで並びました。',other+'、少しずつ差を詰めて横並びです。'],
   chip:[other+'、じわじわ削ります',other+'がゆっくりリードを広げます。',other+'、少しずつ削っていきます。',other+'、着実に削っています。',other+'がこつこつとダメージを取ります。']
 };
 let headline=!big&&closing()?lateCall(type,other,at):scriptLines.pick('damage/'+type,at,lines[type]);
 if(i===1&&camera.told){
   const own={
     firstBig:['先手を取りました！','開幕、いい一撃です！','先に大きく取りました！'],
     firstSmall:['まずは少し取りました！','ここで先手です！','先に当てました！'],
     recover:loss>gap?['取り返した！　ここで逆転！','一気に取り返して逆転です！','取り返した！　リードを奪いました！']:
       ['取り返した！','ここで一気に取り返しました！','今のは大きい、取り返した！','大きく取り返しました！'],
     lead:['大きく取った！','ここでリードを奪いました！','先に出ました！'],
     extend:['リードを広げた！','ここで大きく取りました！','さらに差を広げました！'],
     catch:['じわじわ差を詰めます','ゆっくり差を詰めます。','少しずつ差を縮めています。','着実に追い上げています。','一発ずつ差を詰めてきました。'],
     pass:['じわじわ詰めて逆転！','ゆっくり追いついて、ここで逆転。','少しずつ取り返して逆転です。','こつこつ削って、ついに逆転。'],
     level:['じわじわ詰めて並んだ！','少しずつ詰めて、ここで追いつきました。','ゆっくり差を縮めて、ついに並びました。','着実に削って、これで互角です。'],
     chip:['じわじわ削ります','少しずつリードを広げます。','ゆっくり差を広げています。','着実に削っています。','こつこつダメージを取っています。']
   };
   headline=!big&&closing()?lateCall(type,'',at).replace(/^[、が]/,''):scriptLines.pick('self/'+type,at,own[type]);
 }
 let notes;
 if(gap>0&&loss===gap)notes=['これで両者、横並びです。次に取るのはどちらでしょうか。','差がなくなりました。次の一手に注目です。','これで互角。次の一撃でリードが動きます。'];
 else if(gap>loss)notes=['まだ'+subjectOf(i,'が')+'リードしています。'+other+'はどう追いつくか。','差は縮まりました。'+subjectOf(i,'は')+'ここで距離を取りたいところです。','まだ逆転には届きません。次の一手はどうでしょうか。'];
 else if(gap>0)notes=[subjectOf(i,'は')+'ここからどう取り返すか。',other+'はここからどうリードを守るか。','今度は'+other+'がリードを守る番です。'];
 else notes=[(i?who+'は':'')+'ダメージを取る手段を考えたいところです。','ここからどうダメージを取るか。','次は何を当てていくか。','どこで一発を狙うかですね。'];
 if(i===1&&camera.told){
   if(gap>loss)notes=['まだ'+who+'がリード。ここからどうダメージを取るか。','差が縮まりました。次に何を当てるか。','差が詰まってきましたね。次はどこで狙うか。'];
   else if(gap<loss)notes=[who+'はここからどう取り返すか。','ここからどうリードを守るか。','今のリードを生かしたいところです。'];
 }
 const remote=farLeader(pair);
 if(remote!=null)notes=[distanceNote(remote,at)];
 const scene=makeCall(at,headline,scriptLines.pick('outlook/'+type+'/'+Math.sign(gap-loss),at,notes),'impact');
 scene.impact={i,type,loss,gap};
 if(weapon){
   scene.msg[0]=headline+'　'+(i&&camera.told?'':other+'の')+weapon.label;
   scene.msg[1]=weapon.note||scene.msg[1];
 }
 return scene;
}
function movementCall(at){
 const who=sideName(1),move=val('motion');
 const table={
   '着地硬直':[['ここで'+who+'が着地！',who+'、着地に隙！','着地際、ここはチャンス！'],['着地した直後は動けません。ここを狙えるか。','狙うなら今です。間合いが合っているか。','着地の隙に届く一手を選べるでしょうか。']],
   'ダウン中':[[who+'がダウン！','ダウンを取った！','ここで'+who+'が倒れた！'],['ダウン中にどこまで距離が変わるか。','ここで障害物を挟むか、射線を通すか。','ここは位置を取り直す時間です。']],
   'ダッシュ攻撃中':[[who+'がダッシュから撃った！',who+'、ダッシュ攻撃！',who+'が動いた！'],['かわした後も相手が見えていれば、反撃を狙えます。','攻めの終わり際に隙ができます。そこに届くか。','まずは射線を外して、次に相手を視界に残したい。']],
   '空中ダッシュ攻撃中':[[who+'、空中から仕掛けた！','上から来るのは'+who+'！',who+'が空中ダッシュ攻撃！'],['かわした後は着地点を見失わないことが大事です。','攻撃を避けた先から、着地を狙えるでしょうか。','着地を狙うか、空中で捉えるか。']],
   'ジャンプ中':[[who+'が跳んだ！',who+'が空中へ！',who+'、ここでジャンプ。'],['上を向くと足元が見えにくくなります。','高さを変えました。着地点を先に押さえられるか。','上からの動きに注目です。']],
   'ダッシュ中':[[who+'が一気に動いた！',who+'、ダッシュ！',who+'がダッシュに移ります。'],['このまま撃つか、位置を変えるだけか。','ダッシュの終わりを狙われないように動きたいところ。','どこでダッシュを止めるか、注目です。']],
   '空中ダッシュ中':[[who+'、空中ダッシュ！',who+'が空中を走ります！','空中ダッシュに移ったのは'+who+'。'],['地上から着地点を狙えるか。','上を通って相手の視界を外せるか。','降りる位置が気になりますね。']],
   '歩き':[[who+'は歩きで様子見',who+'、歩いて間合いを調整',who+'、今は歩きです。'],['すぐに動ける形を残しています。','ここからダッシュを切るタイミングに注目です。','歩きながら次の手を選べます。']]
 };
 const lines=table[move];
 return lines?makeCall(at,scriptLines.pick(move+'/play',at,lines[0]),scriptLines.pick(move+'/note',at,lines[1])):null;
}
const boosts={
 'フェイイェンKn':{limit:30,label:'ハイパー化'},
 'ライデン':{limit:10,label:'装甲パージ'}
};
function seeMoves(data,pair,hud,flip=false){
 if(data.length<480*270*4||!pair&&t-(quiet.at??-Infinity)>.75||roundInfo.done)return;
 const r=roundInfo,names=[machine('me'),machine('foe')];
 const {close,hit}=hud||Vision.melee(data);
 if(close)r.closeAt=t;
 const melee=close||t-(r.closeAt??-Infinity)<.4||
   (val('dist')?PositionPoints.band(+val('dist'))===1:r.distanceBand===1&&t-(r.distanceRead?.at??-Infinity)<.6);
 if(hit&&melee){
   if(t-(r.hitSeen??-Infinity)>.8)r.hitInput=t;
   r.hitSeen=t;
 }
 const bal=names.map(n=>seriesName(n)==='バルシリーズ'&&n!=='バルバロス');
 if($('autoTech').checked&&bal.some(Boolean)&&Vision.delta(data)){
   if(t>r.triangleAt&&t-r.triangleAt<.8){
     if(t-(r.deltaAt??-Infinity)>2.5)r.deltaInput={i:bal[0]===bal[1]?null:Number(bal[1]),at:t};
     r.deltaAt=t;
   }
   r.triangleAt=t;
 }
 for(const [i,name] of names.entries()){
   if(!boosts[name])continue;
   const a=Vision.powerSample(data,flip?1-i:i);
   if(!a)continue;
   const list=(r.signals??=[[],[]])[i];
   while(list.length&&t-list[0].t>3)list.shift();
   if(list.at(-1)?.t!==t)list.push({...a,t});
 }
}
function boostSignal(i,name){
 const a=roundInfo.signals?.[i]||[],now=a.at(-1);
 if(!now||t-now.t>.65)return false;
 if(name==='フェイイェンKn'){
   const pink=a.find(v=>v.pink>(i ? .025:.045));
   return !!pink&&a.filter(v=>v.t>pink.t&&v.pink<pink.pink*.55&&v.gold>Math.max(i ? .05:.065,pink.gold+.025)).length>=2;
 }
 // A takeoff burst, a bright separation flash, then exposed grey parts.
 const flash=a.find(v=>v.white>(i ? .18:.45));
 return !!flash&&a.some(v=>v.t<flash.t&&flash.t-v.t<.95&&(v.blue>.04||v.white>.15||i&&val('motion')==='ジャンプ中'))&&
   a.some(v=>v.t>flash.t&&v.grey>.16&&v.lights>.006)&&now.grey>.14;
}
function boostCall(i,name,manual=false){
 const who=i?sideName(i)+'、':'',label=boosts[name].label;
 if(name==='フェイイェンKn'&&!manual&&!$('autoTech').checked)
   return makeCall(t,who+scriptLines.pick('gold',t,['黄色く光りました。','ここで黄色く光ります。','黄色い光をまといました。']),
     scriptLines.pick('gold-note',t,['ここからの動きに注目です。','次の一手は何か。','ここでどう動くか、見ていきましょう。']),'change');
 const list=name==='ライデン'?[
   ['装甲パージ！','身軽になりました。ここからの動きに注目です。'],
   ['装甲をパージした！','機動力を生かしてどの角度から狙うか。'],
   ['ここで装甲パージ！','残りはわずか。ここからの動きに注目です。']
 ]:[
   ['ハイパー化！','黄色く光っています。ここからの一撃に注目です。'],
   ['ここでハイパー化！','強化をどう生かすか。'],
   ['ハイパーに入った！','さあ、ここから何を選ぶか。']
 ];
 const [line,note]=scriptLines.pick('boost/'+label,t,list);
 return makeCall(t,who+line,note,'change');
}
function protectDrop(pair,prev,loss){
 const r=roundInfo;
 for(const i of [0,1]){
   const name=machine(i?'foe':'me'),spec=boosts[name];
   if(!spec||loss[i]<=0||pair[i]<=0)continue;
   const s=conditions()[i?'foe':'me'];
   const confirmed=name==='ライデン'?s.armorOff:s.hyper;
   if(s.hitBy&&!s.estimated&&!confirmed)continue;
   const crossing=prev[i]>spec.limit&&pair[i]<=spec.limit;
   const recent=r.boosts?.[i];
   if(!crossing&&loss[i]<3)continue;
   if(pair[i]>spec.limit){
     // Some videos animate the bar over several frames before it settles.
     if(!confirmed&&loss[i]>=largeDrop&&r.signals?.[i]?.some(v=>t-v.t<1.6&&(v.white>.1||v.blue>.08||v.gold>.08))){
       const pending=(r.drain??=[])[i];
       if(!pending||pending.hp!==pair[i]){
         r.drain[i]={hp:pair[i],at:t};return i;
       }
       if(t-pending.at<.52)return i;
     }
     if(!confirmed)continue;
   }
   if(r.drain)r.drain[i]=null;
   r.impactBase=pair;
   if(recent&&t-recent.at<2&&!crossing)return i;
   const visual=boostSignal(i,name);
   const note=name==='ライデン'?'装甲パージの可能性もあります。':$('autoTech').checked?'ハイパー化にも注目です。':'ここからの動きに注目です。';
   const subject=i?sideName(i)+'、':'';
   const who=scriptLines.pick('low',t,['残りわずかです。','ここからは一撃に注意です。','慎重にいきたい場面です。']);
   event=confirmed||visual?boostCall(i,name):makeCall(t,subject+who,crossing?note:'次の一手に注目です。','change');
   (r.boosts??=[])[i]={at:t,named:!!confirmed||visual};
   for(const w of recentShots[1-i].values())w.consumed=true;
   lastChange=t;
   reactToChange(t);
   return i;
 }
}
function registerImpact(pair,prev){
 // Combine successive tiny drops up to the same three-point noise floor.
 const base=roundInfo.impactBase||prev;
 if(pair.some((n,i)=>n>base[i])){roundInfo.impactBase=pair;return}
 const loss=base.map((v,i)=>v-pair[i]);
 const protectedSide=protectDrop(pair,prev,loss);
 if(protectedSide!=null)return protectedSide;
 const targets=loss.map(n=>n>=3);
 roundInfo.impactBase=targets.some(Boolean)?pair:base;
 if(!targets.some(Boolean))return;
 lastChange=t;
 if(targets.every(Boolean)){
   for(const set of recentShots)for(const w of set.values())w.consumed=true;
   event=makeCall(t,scriptLines.pick('trade',t,['両者の攻撃が交錯','互いに一撃を受けた','ここは相打ちの形']), scriptLines.pick('trade-note',t,['次の動き出しに注目です。','ここから先に動くのはどちらか。','このあと両者の間合いがどう変わるか。']),'impact');
   event.emotion='trade';
   reactToChange(t);
   return;
 }
 const i=Number(targets[1]);
 roundInfo.peaks??=[0,0];
 const singleDrop=prev[i]-pair[i];
 roundInfo.peaks[1-i]=Math.max(roundInfo.peaks[1-i],singleDrop);
 // Only a single plausible *opposing* projectile from before the drop can be a candidate.
 const choices=[...recentShots[1-i].values()].filter(w=>w.first<=changeStarted&&w.last>=changeStarted-1.15);
 const one=singleDrop>=3&&choices.length===1&&announceMove(choices[0])&&!choices[0].consumed&&!['field','delta','ビット','両腕ビット'].includes(choices[0].key)&&!choices[0].melee;
 event=exchangeLine(i,t,base,loss[i]-loss[1-i],one?choices[0]:null,pair);
 if(base[i]>base[1-i]&&pair[i]<pair[1-i])event.emotion='reverse';
 else if(pair[i]===pair[1-i])event.emotion='equal';
 else if(singleDrop>=largeDrop)event.emotion=i?'big':'received';
 reactToChange(t);
 for(const w of choices)w.consumed=true;
}
const stageReading={
 'AUTOBAHN':'アウトバーン','ASCENT_CORRIDOR':'アセントコリドー','UNDERSEA_PLANT':'アンダーシープラント',
 'UNHOLY_CATHEDRAL':'アンホーリーカテドラル','WATER_FRONT':'ウォーターフロント','AIRPORT':'エアポート',
 'SANCTUARY':'サンクチュアリ','SANCTUARY(EVENING)':'夕方のサンクチュアリ','STORAGE_DEPOT':'ストレージデポ',
 'SPACE_DOCK':'スペースドック','VERTEBRATE_SHAFT#05':'バーテブレードシャフト','PUBLIC_PORT':'パブリックポート',
 'PUBLIC_PORT(NO_FLOOR)':'パブリックポート、床なし','FLOATING_CARRIER':'フローティングキャリア',
 'BLANK_FRANK':'ブランクフランク','ABANDONED_QUARRY':'洞窟'
};
function briefingCall(battle){
 // The stage can arrive a frame later than the layout if an old caption
 // was covering the objective. Give the clear view priority over a chapter.
 if($('autoStage').checked&&!arena.name&&t-arena.cardStart<.85)return null;
 const stage=stageReading[val('stage')]||val('stage');
 const me=machine('me'),foe=machine('foe');
 if(!stage&&!me&&!foe)return null;
 const signature=[vid,stage,me,foe].join('/');
 if(arena.brief?.signature===signature)return arena.brief.call;
 const pairing=me&&foe?sideName(0)+' 対 '+sideName(1):me?'自機は'+sideName(0):foe?'相手は'+sideName(1):'';
 const title=[stage,pairing].filter(Boolean).join('、')+'！';
 const call=makeCall(t,title,me&&foe?matchNote(t,battle):'','briefing');
 arena.brief={signature,call,vid,stage,me,foe};
 return call;
}
function introduce(at,round,winner,battle){
 const me=sideName(0),foe=sideName(1);
 if(round===2){
   if(roundInfo.previousWinCalled&&winner==='foe')return makeCall(at,'第2ラウンド',scriptLines.pick('round2/response',at,['一本先に取られました。ここで取り返したい。','さあ、今度はどう仕掛けるか。','ここは一本、取り返したいですね。']),'round');
   const scripts={
     me:['一本目を先取。このまま二本連取を狙います。','一本先取しています。'+foe+'はどう攻めるか。','先手を取りました。次も続けるか。'],
     foe:[foe+'が先取。ここで取り返したい。','先に一本取られました。'+foe+'にどう仕掛けるか。','ここを取りたい。先取した'+foe+'を捉えられるか。'],
     draw:['一本目は引き分け。今度はどちらが仕掛けるか。','最初の一本は決着がつかず。次はどう動くか。','前のラウンドは互角。先に取るのはどちらか。'],
     unknown:['今度はどちらが先に仕掛けるか。','最初の間合いに注目です。','さあ、開幕の選択は？']
   };
   return makeCall(at,'第2ラウンド',scriptLines.pick('round2/'+winner,at,scripts[winner]||scripts.unknown),'round');
 }
 if(round>=3)return makeCall(at,'第'+round+'ラウンド',scriptLines.pick('later-round',at,[
   '次の一本をめぐる攻防、開幕の一手に注目です。','さあ、開幕の選択は？','開幕、どの手を選ぶか？','さあ、最初の一手は？'
 ]),'round');
 const stage=stageReading[val('stage')]||val('stage');
 const prev=arena.brief;
 const announced=prev?.vid===vid&&t>=prev.call.t&&t-arena.cardAt<12;
 const sameStage=announced&&prev.stage===stage;
 const samePair=announced&&prev.me===machine('me')&&prev.foe===machine('foe');
 const start=scriptLines.pick('round-start',at,['注目の開幕。','さあ、始まります！','最初の一手に注目！','さあ、開幕の選択は？','開幕、どの手を選ぶか？','さあ、最初の一手は？','さあ、どちらが先に動くか！','開幕の攻防です！']);
 const title=[start,sameStage?'':stage,samePair?'':me+' 対 '+foe].filter(Boolean).join('　');
 return makeCall(at,title,samePair&&sameStage&&prev.call.msg[1]?'':matchNote(at,battle),'round');
}
function matchNote(at,battle){
 const edge=sideName(battle.match<0?1:0);
 const known=battle.opening.known;
 const lines=!known?['開幕はどちらが先に間合いを作るか。','まずは両者の位置取りに注目です。','最初はどちらが先に動くか。']:
   !battle.match?['機体相性は五分。最初の一手に注目です。','相性は互角。どちらが先に仕掛けるか。','五分の組み合わせ。開幕、どう動くか。']:
   battle.match>0?['機体相性は有利です。最初の一手に注目です。','相性は有利。どう間合いを作るか。','有利な組み合わせです。開幕、どう動くか。']:
   ['機体相性は'+edge+'寄り。最初の一手に注目です。','相性では'+edge+'が有利。どう間合いを作るか。','この組み合わせは'+edge+'が有利。開幕、どう動くか。'];
 let note=scriptLines.pick('match/'+Math.sign(battle.match),at,lines);
 if(known&&!battle.match&&(battle.map||battle.start)){
   const total=Opening.round(battle.map+battle.start);
   if(total)note='機体相性は五分。'+(battle.start?'開幕は':'このステージでは')+
     (total>0?'こちら':sideName(1))+'に分があります。';
 }
 return note;
}
function timeCall(n,battle){
 const header=scriptLines.pick('countdown',t,['残り'+n+'秒！','あと'+n+'秒です。','ここで残り'+n+'秒。']);
 let explanation='';
 if(n===30&&haveBars()&&Math.abs(life[0]-life[1])>=2){
   const i=life[0]<life[1]?0:1;
   const prefix=subjectOf(i),topic=subjectOf(i,'は');
   const move=readyMove(i)||($('autoTech').checked?battle.end.choice:null);
   explanation=scriptLines.pick('chasing',t,[
     topic+'ここから攻めたいところ。'+(move?move+'を狙うか。':'何を選ぶか。'),
     prefix+'どの角度から狙うか。',
     topic+'待っていられません。次の一手は何か。',
     prefix+'残り時間でどうダメージを取るか。',
     move?prefix+'逆転を狙うなら'+move+'でしょうか。':prefix+'どこで仕掛けるか。'
   ]);
 }
 return {...makeCall(t,header,explanation,'clock'),seconds:n};
}
function timeCheck(busy,battle){
 const seconds=remaining();
 if(seconds==null||!playing)return;
 const before=prevTime;
 prevTime=seconds;
 for(const n of [60,30]){
   if(clockCalls.has(n)||before==null||before<=n||seconds>n||before-seconds>2.5)continue;
   clockCalls.add(n);
   if(!busy&&t-lastChange>=3&&(!lastCall||t-lastCall.t>=3)){
     lastCall=timeCall(n,battle);
   }
 }
}
function idleTimeCall(battle){
 const r=roundInfo;
 const seconds=remaining();
 if(!playing||!vid||!timerHasMoved(seconds)||seconds<=0||r.pendingEnd||r.reaction||
    r.done||r.finish||r.replay||t-lastChange<5||t-r.idleSince<5||t-(r.lastClock??-Infinity)<9)return null;
 const n=Math.ceil(seconds);
 // Leave room for the regular 60 and 30 second calls.
 if(clockCalls.has(n)||[60,30].some(mark=>n>mark&&n<=mark+5))return null;
 clockCalls.add(n);
 return {...timeCall(n,battle),idle:true};
}
function watchQuiet(pair,prev){
 if(!pair.every(v=>v===100))roundInfo.full=false;
 if(!prev||!quiet.base||t-quiet.at>1.8){
   quiet={base:pair,start:t,at:t,announced:false};return;
 }
 quiet.at=t;
 if(pair.some((v,i)=>Math.abs(v-quiet.base[i])>=3)){
   if((quiet.announced||roundInfo.drawCalled&&!roundInfo.broken)&&event?.kind==='impact'&&event.t===t){
     roundInfo.broken=true;
     const exclamation=scriptLines.pick('break',t,['試合が動いた！','ここで均衡が崩れた！','ついに仕掛けた！','静かな展開から一転！']);
     if(event.msg[0].length<=22)event.msg[0]=exclamation+'　'+event.msg[0];
     else event.msg[1]=exclamation+'　'+event.msg[1];
   }
   lastChange=t;
   quiet={base:pair,start:t,at:t,announced:false};
 }
}
function dangerCall(battle){
 const r=roundInfo;
 if(!playing||!vid||r.dangerCalled||r.pendingEnd||r.replay||r.done||r.finish||r.reaction||battle.end.final||
    !haveBars()||!life.every(hp=>hp>0&&hp<=15))return null;
 if(lastCall&&t-lastCall.t<2.6&&!['clock','pause','shot','play'].includes(lastCall.kind))return null;
 r.dangerCalled=true;
 const [line,note]=scriptLines.pick('both-low',t,[
   ['お互い、もう何も食らえない！','小さな一発でも勝負が動きます。'],
   ['どちらも一発が怖い！','両者、残りわずかです。'],
   ['もうお互い、かすっても怖い！','どちらが先に当てるか。'],
   ['両者とも、もう食らえません！','一発一発が重くなってきました。'],
   ['お互いギリギリです！','ほんの少しのダメージも許されません。']
 ]);
 return makeCall(t,line,note,'danger');
}
function quietCall(battle){
 const seconds=$('autoTime').checked||clock?remaining():null;
 if(playing&&roundInfo.full&&!roundInfo.drawCalled&&seconds!=null&&seconds>0&&seconds<40&&
    haveBars()&&life.every(v=>v===100)&&t-lastChange>=3){
   roundInfo.drawCalled=true;quiet.announced=true;
   return makeCall(t,scriptLines.pick('draw-head',t,['お互い、まだ譲りません','ここまで両者とも無傷です。','お互いまだ一発も受けていません。']),scriptLines.pick('draw',t,[
     'このままドロー狙いでしょうか。','残り時間は半分を切りました。両者、引き分けも視野にあるでしょうか。',
     'まだどちらも譲りません。ドローも考えているのでしょうか。'
   ]),'pause');
 }
 if(quiet.announced||!quiet.base||!playing||t-quiet.at>1.5||t-quiet.start<10||t-lastChange<3||
    !haveBars()||prevTime!=null&&prevTime<=2)return null;
 quiet.announced=true;
 const remote=farLeader();
 if(remote!=null)return makeCall(t,scriptLines.pick('holding',t,[
   subjectOf(remote)+'ここはじっと待ちます',subjectOf(remote)+'慌てません',subjectOf(remote)+'我慢していますね'
 ]),distanceNote(remote,t,battle.band===4),'pause');
 if(battle.match){
   const i=battle.match<0?0:1,prefix=subjectOf(i);
   const headline=scriptLines.pick('patience',t,[
     prefix+'ここはじっと我慢しています',prefix+'よく我慢しています',prefix+'落ち着いていますね'
   ]);
   // 2024 finals 6:06:54. Time to wait depends on who leads.
   const leading=life[i]-life[1-i]>=2;
   const notes=leading?
     ['相性は苦しくても、'+subjectOf(i,'が')+'リードしています。慌てないことが大事ですね。',subjectOf(i,'は')+'相手が来るのを待てますね。','リードがあります。ここは無理をせずにいきたいところ。']:
     seconds!=null&&seconds<=30&&life[i]<life[1-i]?
     ['時間が少なくても、慌てずに仕掛ける機会を見つけたいところです。','焦らず、どこで攻めに出るか。','残り時間も気になりますが、落ち着いて一発を狙いたいですね。']:
     ['機体相性は不利です。ここは慌てないことが大事ですね。','苦しい組み合わせです。無理に攻めず、隙を待ちたいところです。','相性を考えると、焦らずに機会をうかがいたいですね。'];
   return makeCall(t,headline,scriptLines.pick('patience/'+(leading?'leading':notes.length),t,notes),'pause');
 }
 const phrase=scriptLines.pick('quiet-play',t,[
   '仕掛けるきっかけを探しているのでしょうか。','なかなか攻めが通りません。次はどこから射線を通すか。','しばらくこう着状態。ここで変化をつけたい。'
 ]);
 return makeCall(t,scriptLines.pick('quiet',t,['静かな展開が続きます','ここは我慢比べ','お互いに様子を見ています']),phrase,'pause');
}
let quiet={},roundInfo={},gainEpoch=0;
function clearRoundReadings(pair=null,num=null){
 // Keep the pair, stage, and scoring preferences. Nothing sampled from the
 // previous round may supply the next round's first score or HIT decision.
 life=last=pair;
 stable=pair?2:0;seen=pair?Date.now():0;barTime=pair?t:-Infinity;
 rawBars=pair||[0,0];
 clearTime();
 if(num!=null){autoSec=prior=num;autoAt=Date.now();clockTime=t}
 vision.clear();
 for(const id in fields)$(id).value='';
 clock=null;
}
function newMatch(keepTiming=false){
 if(!keepTiming)clockRead={};
 gainEpoch++;
 roundInfo={number:0,start:null,started:false,done:false,winner:'unknown',active:false,validEnd:0};
 clearAction();
}
function beginRound(number,winner,at=t,pair=null,num=null,fromReady=false){
 const previousWinCalled=!!roundInfo.resultCall;
 gainEpoch++;
 if(fromReady||number>1||roundInfo.done||roundInfo.started||roundInfo.finish)clearRoundReadings(pair,num);
 clearAction(number===1&&lastCall?.kind==='briefing'&&t-lastCall.t<3);
 roundInfo={number,start:at,started:true,done:false,winner,previousWinCalled,active:false,validEnd:0,full:!!life?.every(v=>v===100)};
}
// An operator can confirm a visible last miss when the camera obscures
// the end of a move. The correction only affects the current round.
window.addEventListener('keydown',e=>{
 if(!e.altKey||e.ctrlKey||e.metaKey||e.code!=='KeyM'||e.repeat||!vid||$('library').open||$('mapDialog').open)return;
 const r=roundInfo;
 if(r.manualMiss!=null){
   r.manualMiss=null;r.finish=null;r.missAnnounced=false;lastCall=null;SpeechOutput.stop();
   if(r.undoLog){r.undoLog();r.undoLog=null}
 }else{
   if(!haveBars()||Math.abs(life[0]-life[1])<2||remaining()==null||remaining()<=0||remaining()>30||r.finish)return;
   r.manualMiss=life[0]<life[1]?0:1;
 }
 e.preventDefault();render();
});
// A predicted last miss can be undone. Announce the win only when the
// result itself is known, and keep that decision through the result screen.
// Empty bars stop being usable as a pair. Save the last confirmed amount
// before the replay replaces the HUD. Don't use the largest earlier hit.
function trackFinalSliver(pair,num){
 const r=roundInfo;
 if(pair){delete r.sliver;return}
 // The timer is often blank during the last hit. A blank read is not a timeout.
 if(!r.active||!life||num===0||r.pendingEnd?.reason==='time')return;
 const i=rawBars.findIndex(n=>n>0&&n<4);
 if(i<0||rawBars[1-i]<4||Math.abs(rawBars[1-i]-life[1-i])>3)return;
 const last=r.sliver;
 const matches=last?.loser===i&&t>last.at&&t-last.at<=.65&&Math.abs(rawBars[i]-last.amount)<=1;
 r.sliver={loser:i,at:t,amount:rawBars[i],confirmed:matches};
}
function rememberFinalHit(loser){
 const {pendingEnd:end,sliver}=roundInfo;
 if(!end||!life||end.reason!=='ko')return;
 if(rawBars[1-loser]<4||Math.abs(life[1-loser]-rawBars[1-loser])>3)return;
 if(sliver?.confirmed&&sliver.loser===loser&&t>=sliver.at&&t-sliver.at<=1.2){
   end.lastHit={loser,amount:sliver.amount};return;
 }
 if(t-barTime<=1.9&&barTime<=t&&life[loser]>0)end.lastHit={loser,amount:life[loser]};
}
function winStyle(winner,reason,at){
 const end=roundInfo.pendingEnd,loser=Number(winner==='me');
 if(reason==='time'&&!deathMatch()){
   if(!life||Math.abs((end?.at??at)-barTime)>1.9)return 'time';
   const diff=life[1-loser]-life[loser];
   // A one-point difference can round the other way. Only the game's
   // winner indicator can settle that margin, never the bar lengths alone.
   if(diff>0&&diff<=5||roundInfo.confirmed===winner&&Math.abs(diff)<=1)return 'photo';
   if(diff>=30)return 'clear';
   return 'time';
 }
 if(reason==='ko'&&end?.lastHit?.loser===loser)return end.lastHit.amount>=largeDrop?'heavy':'chip';
 return 'normal';
}
function finishRound(winner,reason,at=t){
 const r=roundInfo;
 if(r.done||!['me','foe','draw'].includes(winner))return;
 r.done=true;r.winner=winner;
 r.reaction=r.moveInput=null;
 event=null;
 const tie=winner==='draw',who=sideName(Number(winner==='foe'));
 const ordinal=roundWord(r.number||1)+'本目';
 const headlines=[who+'が一本。',ordinal+'とったのは'+who+'。','このラウンドは'+who+'が勝利。'];
 if(r.replay?.msg[0].includes('取ったのは'))headlines.splice(1,1);
 const style=winStyle(winner,reason,at);
 const leads={
   heavy:['最後に大きな一撃。','一気に決めました。','大きく取って決着です。'],
   chip:['残りわずかを削り切った。','最後のひと押しが届きました。','あと少しを取り切りました。'],
   photo:['時間切れ、僅差で逃げ切りました。','時間いっぱい、僅差で決着。','ほんのわずかな差で時間切れ。'],
   clear:['大きくリードしたまま時間切れ。','時間いっぱい、差をつけての勝利です。','時間切れ、余裕を残して決めました。'],
   time:['時間切れ。','時間いっぱい、リードを守り切りました。','ここで時間切れです。']
 };
 const line=tie?scriptLines.pick('tie',at,['時間切れ、引き分けです。','時間いっぱい、両者引き分け。','このラウンドは引き分けです。']):
   scriptLines.pick('round-winner',at,headlines);
 const intro=!tie&&leads[style]?scriptLines.pick('win-style/'+style,at,leads[style]):'';
 const note=!tie&&style==='normal'&&reason==='ko'?scriptLines.pick('end/ko',at,['ここで決着です。','最後の一撃が決まりました。','ここで勝負を決めました。']):'';
 r.resultCall={...makeCall(at,intro+line,note,'win'),winStyle:style};
}
function advanceRound(pair,num,fromReady=false){
 const r=roundInfo,next=r.started&&r.number<roundLimit();
 const number=!r.started?r.number||1:next?r.number+1:1;
 if(num===80&&autoSec!==80)clearTime();
 beginRound(number,next&&r.done?r.winner:'unknown',t,pair,num,fromReady);
 if(!r.started&&r.manualNumber)roundInfo.manualNumber=true;
}
// During READY both gauges fill from near zero. Treat them as an equal
// opening, never as damage, a KO, or a second start when the bars fill.
function readRoundReady(visible,pair,num){
 const r=roundInfo;
 if(!visible){
   if(!r.awaitingStart)return false;
   // A caption or a compression glitch can briefly obscure the word.
   if(t-r.readyAt<.65&&!pair?.every(n=>n>=97)&&
      (num==null||num===(r.openingSeconds??80)))return true;
   r.awaitingStart=false;
   return false;
 }
 if(r.readyAt==null||t<r.readyAt||t-r.readyAt>3){
   // A recorded opening or a manual round choice can already own this slot.
   const current=r.started&&!r.done&&!r.finish&&!r.replay&&!r.active&&!r.timerMoved&&t-r.start<3;
   if(!current)advanceRound(null,null,true);
   else {
     const {number,winner,manualNumber,mark,introduced,previousWinCalled}=r;
     beginRound(number,winner,t,null,null,true);
     Object.assign(roundInfo,{manualNumber,mark,introduced,previousWinCalled});
   }
 }
 const live=roundInfo;
 live.readyAt=t;live.awaitingStart=true;live.full=true;
 if([60,70,80,90].includes(num)){
   live.openingSeconds=num;
   autoSec=prior=num;autoAt=Date.now();clockTime=t;
 }
 return true;
}
function followRounds(pair,num){
 if(!playing)return;
 const r=roundInfo;
 if(!pair){
   if(r.done||num>0||!life||t-(quiet.at??-Infinity)>1.9||!r.active&&(!r.started||!r.timerMoved)){
     r.validEnd=0;return;
   }
   const low=rawBars.indexOf(0);
   // A tiny surviving bar is different from a completely empty one.
   if(low!==-1&&rawBars[1-low]>=4&&Math.abs(life[1-low]-rawBars[1-low])<=3){
     if(r.emptySide!==low){r.validEnd=0;r.emptySide=low}
     if(r.emptyAt!==t){r.validEnd++;r.emptyAt=t}
     if(r.validEnd>=2){
       r.pendingEnd??={at:t,reason:'ko'};
       if(r.pendingEnd.reason==='time'&&r.sliver?.confirmed&&r.sliver.loser===low&&t-r.sliver.at<=1.2)r.pendingEnd.reason='ko';
       rememberFinalHit(low);
       r.pendingEnd.winner=low?'me':'foe';
     }
   }else r.validEnd=0;
   return;
 }
 r.validEnd=0;
 const untimed=deathMatch();
 if(stable<2||life!==pair||num==null&&!untimed)return;
 const full=pair.every(n=>n>=97);
 const opening=full&&(num>=75||untimed);
 const restarted=r.active&&t-r.start>5&&(!untimed||r.wasDamaged);
 if(opening&&(!r.started||r.done||restarted)){
   advanceRound(pair,num);
   return;
 }
 if(r.done)return;
 if(!r.started&&(untimed||num<75)){
   r.started=true;r.start=untimed?t:t-(80-num)/1.2;r.introduced=true;
   r.number||=1;
 }
 if(!full)r.wasDamaged=true;
 if(!untimed&&num<=72||pair.some(n=>n<90))r.active=true;
 if(r.pendingEnd?.reason==='time'&&num===0&&prior===0)
   r.pendingEnd.winner=Math.abs(pair[0]-pair[1])<2?null:pair[0]>pair[1]?'me':'foe';
}
function finishByTime(pair){
 finishRound(pair[0]===pair[1]?'draw':pair[0]>pair[1]?'me':'foe','time');
}
function readRecordedRound(){
 if(roundInfo.awaitingStart)return;
 const recorded=segments.find(s=>s.from<=t&&t<s.to&&Number.isInteger(s.round)&&s.round>=1&&s.round<=roundLimit());
 if(recorded&&roundInfo.mark!==recorded.from){
   const alreadySeen=roundInfo.started&&roundInfo.number===recorded.round&&Math.abs(roundInfo.start-recorded.from)<3;
   if(!alreadySeen)beginRound(recorded.round,vid===sample&&recorded.round===2&&machine('me')==='テムジン'?'me':recorded.firstWinner,recorded.from);
   roundInfo.mark=recorded.from;
 }
 const result=segments.find(s=>s.from<=t&&t<s.to&&s.winner);
 const sampleSide=vid===sample&&machine('me')==='テムジン'?'me':'foe';
 if(result&&!(result.timeUp&&deathMatch())&&!(roundInfo.readyAt!=null&&result.from<roundInfo.start))finishRound(vid===sample?sampleSide:result.winner,result.timeUp?'time':'recorded',result.from);
 else if(vid===sample){
   if(t>=90&&t<93)finishRound(sampleSide,'recorded',90);
   if(!deathMatch()&&t>=161&&t<166)finishRound(sampleSide,'time',161);
 }
}
function roundCall(battle){
 const r=roundInfo;
 if(r.introduced||!r.started||t-r.start>6||t<r.start||!vid)return null;
 if(!val('stage')&&$('autoStage').checked&&t-r.start<2.4)return null;
 if(r.number===1&&arena.brief?.vid===vid&&t-arena.brief.call.t<2.5)return null;
 r.introduced=true;
 return introduce(t,r.number,r.winner,battle);
}
// Proximity to the stage edge is a commentary cue only. Never use it to change the assessment
// or infer pressure, a successful defence or an escape.
const edgeButtons=[...document.querySelectorAll('[data-edge]')];
function clearEdge(){
 perimeter.clear();
 delete roundInfo.edgeInput;
 delete roundInfo.edgeManual;
 delete roundInfo.edgeHudAt;
 if(lastCall?.kind==='edge')lastCall=null;
}
function edgeCall(i,phase,at,battle){
 const who=sideName(i),other=sideName(1-i);
 if(phase==='near'){
   const s=battle.sides[i];
   if(canonical(machine(i?'foe':'me'))==='バルシリーズ'&&
      (checkedMoves(i).some(name=>['マイン','ウニ',...houseModes].includes(name))||s.fieldCount>=4||s.shots.mine>0||s.shots.urchin>0||s.used==='ビット'))phase='setUp';
   else if(farLeader()===i||haveBars()&&life[i]-life[1-i]>=largeDrop)phase='protect';
 }
 const [headline,note]=scriptLines.pick('edge/'+phase,at,CupLines[phase](ownView(i)?'':who,ownView(1-i)?'こちら':other));
 const remote=farLeader();
 const wait=remote!=null&&phase!=='setUp'&&phase!=='protect';
 return {...makeCall(at,headline,wait?distanceNote(remote,at,battle.band===4):note,'edge'),edge:{i,phase}};
}
for(const button of edgeButtons)button.onclick=()=>{
 if(!vid||!playing||roundInfo.done||roundInfo.finish)return;
 const i=Number(button.dataset.side),phase=button.dataset.edge;
 const prev=roundInfo.edgeManual;
 if(prev?.i===i&&prev.phase===phase&&t-prev.at<1.2)return;
 roundInfo.edgeInput=roundInfo.edgeManual={i,phase,at:t};
 render();
};
function edgeControls(finished){
 const active=playing&&vid&&!finished&&!roundInfo.done;
 const enabled=active&&($('commentary').checked||$('insight').checked);
 for(const button of edgeButtons)button.disabled=!enabled;
 const status=!active?'対戦の再生中に使えます。':!enabled?'実況か解説をオンにしてください。':
   val('stage')==='UNDERSEA_PLANT'?'自機が端に近づくと自動で実況します。':'このステージでは手動で指定できます。';
 if($('edgeStatus').textContent!==status)text('edgeStatus',status);
}
const tabs=[...document.querySelectorAll('.tabHeader [role=tab]')];
function showSettings(tab){
 for(const button of tabs){
   const active=button===tab;
   button.setAttribute('aria-selected',String(active));
   button.tabIndex=active?0:-1;
   $(button.getAttribute('aria-controls')).hidden=!active;
 }
 document.querySelector('aside').scrollTop=0;
}
for(const [index,tab] of tabs.entries()){
 tab.onclick=()=>showSettings(tab);
 tab.onkeydown=e=>{
   const next={Home:0,End:tabs.length-1,ArrowLeft:(index+tabs.length-1)%tabs.length,ArrowRight:(index+1)%tabs.length}[e.key];
   if(next==null)return;
   e.preventDefault();showSettings(tabs[next]);tabs[next].focus();
 };
}
const houseModes=['ハウス（攻撃）','ハウス（防御）'];
const quickMoves={
 'ライデン':['高速レーザー','ネット'],
 'シュタインボック':['メロン','大メロン'],
 'グリスボック':['ミニ核','S核'],
 'テムジン':['サーフィンラム','メガスピンソード','バスター','空前ボム','スライドRW','カッター'],
 '10／80SP':['グライディングラム'],
 'バルシリーズ':['ラピッド','リフレ','高速近接','エビ燕','デルタエンド','ブラックホール','ウニ','マイン',...houseModes],
 'エンジェラン':['双竜','大氷柱'],
 'スペシネフ':['大玉','小玉','鬼火'],
 'アファームドST':['ハイパー化'],
 'アファームドBT':['ハイパー化'],
 'アファームドC':['ハイパー化'],
 'サイファー':['バックスラCW'],
 'フェイイェンKn':['近接耐性発動'],
 'ドルドレイ':['投げ','バーナー'],
 'アジム':['ABOホールド']
};
const readyRoutes={'高速レーザー':'レーザー','ラピッド':'ラピッドレーザー','リフレ':'リフレクトレーザー'};
const activationMoves=['ハイパー化','近接耐性発動','装甲パージ'];
const isAttack=label=>label!==houseModes[1]&&!activationMoves.includes(label);
const commonMoves=['前ビ','前スラ','斜めスラ','近接'];
const namedMoves=[...new Set([...commonMoves,...Object.values(quickMoves).flat(),'レーザー','ハウス','🍈'])];
// Suppress names before a shot can be linked to a later impact or a recap.
// Still score the original facts and keep generic range / HIT reactions.
function mentionsMove(text){
 if(typeof text!=='string')return false;
 const action=text.replaceAll('近接間合い','');
 return namedMoves.some(label=>action.includes(label));
}
function announceMove(w){
 return w.manual||$('autoTech').checked||!w.big&&!w.melee&&!mentionsMove(w.label)&&!mentionsMove(w.note);
}
$('autoTech').addEventListener('input',()=>{
 const r=roundInfo;
 delete r.triangleAt;delete r.deltaAt;delete r.deltaInput;delete r.trapped;
 recentShots=[new Map(),new Map()];
 lastGuide=null;shownHit='';
 if(!$('autoTech').checked){
   if(!lastCall?.quickId&&lastCall?.msg.some(mentionsMove)){
     lastCall=null;spoken='';SpeechOutput.stop();
   }
   if(event?.msg.some(mentionsMove))event=null;
   if(r.reaction?.feature?.msg.some(mentionsMove))delete r.reaction.feature;
   if(r.reaction?.detail?.msg.some(mentionsMove))delete r.reaction.detail;
 }
});
// Each button press reports a single moment. Its score lasts for the
// same four video seconds as the callout; playback time freezes on pause.
const moveDuration=4;
function recentMoves(i,outcome){
 const actions=roundInfo.quickActions?.[i],names=[];
 if(!actions)return names;
 for(const [label,action] of actions){
   if(t<action.at||t-action.at>=moveDuration){
     actions.delete(label);roundInfo.movesExpired=true;
   }else if(action.outcome===outcome)names.push(label);
 }
 return names;
}
const checkedMoves=i=>recentMoves(i,'hit');
const readyMoves=i=>recentMoves(i,'ready');
const readyMove=i=>readyMoves(i).filter(isAttack).at(-1)||null;
const moveLabels={
 '高速レーザー':['高速','レーザー'],
 'デルタエンド':['デルタ','エンド'],'ブラックホール':['ブラック','ホール'],
 'ハウス（攻撃）':['ハウス','（攻撃）'],'ハウス（防御）':['ハウス','（防御）'],
 'サーフィンラム':['サーフィン','ラム'],
 'メガスピンソード':['メガスピン','ソード'],'スライドRW':['スライド','RW'],
 'バックスラCW':['バックスラ','CW'],'近接耐性発動':['近接耐性','発動'],
 'グライディングラム':['グライディ','ングラム'],'ABOホールド':['ABO','ホールド']
};
const outcomeButtons=[...$('techOutcome').querySelectorAll('button')];
const canReportMove=()=>playing&&!!vid&&!roundInfo.done&&!roundInfo.replay;
function showMoveSelection(){
 const choice=roundInfo.selectedMove,caption=$('techChoice');
 const title=choice?(choice.i?'相手':'自機')+'　'+choice.label+(isAttack(choice.label)?'　／　結果を選択':'　／　HIT 成功・MISS 失敗'):'大技を選んでから結果を指定';
 if(caption.textContent!==title)caption.textContent=title;
 if(choice)caption.dataset.side=choice.i;
 else delete caption.dataset.side;
 for(const btn of outcomeButtons)btn.disabled=!canReportMove()||!!btn.dataset.outcome&&!choice;
 for(const btn of $('techList').querySelectorAll('.techButton')){
   const pressed=!!choice&&Number(btn.dataset.side)===choice.i&&btn.value===choice.label;
   if(btn.getAttribute('aria-pressed')!==String(pressed))btn.setAttribute('aria-pressed',String(pressed));
 }
}
function updateTechButtons(i,name){
 const holder=$(i?'techFoe':'techMe');
 const type=seriesName(name);
 if(holder.dataset.machine!==type){
   holder.dataset.machine=type;
   holder.replaceChildren();
   for(const label of [...commonMoves,...(quickMoves[type]||[])]){
     const button=document.createElement('button');
     button.className='techButton';button.type='button';
     button.value=label;button.dataset.side=i;
     button.setAttribute('aria-label',label);
     button.title=label+'を選択。同じ技を再度押すと選択を解除';
     for(const part of moveLabels[label]||[label]){
       const line=document.createElement('span');
       line.textContent=part;button.append(line);
     }
     holder.append(button);
   }
 }
 for(const button of holder.children)button.disabled=!canReportMove();
}
// Use stable video readings, including hits smaller than the automatic
// commentator's three-point threshold. Keep an independent record per target.
const hitWindow=1.5;
function trackMoveLife(pair,prev,protectedSide){
 const r=roundInfo;
 const history=r.moveLife;
 if(!prev||!history||t<history.at||t-history.at>hitWindow){
   r.moveLife={at:t,drops:[],compared:false};
   return;
 }
 history.at=t;history.compared=true;
 for(const i of [0,1]){
   if(pair[i]>prev[i])delete history.drops[i];
   if(pair[i]<prev[i])history.drops[i]={at:t,protected:i===protectedSide};
 }
}
function moveResult(i){
 const history=roundInfo.moveLife;
 if(!history?.compared||!haveBars()||t<history.at||t-history.at>hitWindow||stable<2)return 'seen';
 const drop=history.drops[1-i];
 if(!drop||t<drop.at||t-drop.at>hitWindow)return 'miss';
 if(drop.protected)return 'seen';
 // One change must not turn two successive operator inputs into two hits.
 delete history.drops[1-i];
 return 'hit';
}
function queueMove(i,label,quickId,outcome){
 const r=roundInfo;
 delete r.waitingMove;
 const attack=isAttack(label)&&outcome!=='ready';
 if(outcome==='hit'&&attack&&r.moveLife)delete r.moveLife.drops[1-i];
 // A drop may be between the first read and the confirming sample.
 if(!outcome&&attack&&stable===1&&haveBars()&&last?.[1-i]<life[1-i]&&t-changeStarted<=.6){
   r.waitingMove={i,label,quickId,at:t};
   return;
 }
 r.moveInput={...checkedCall(i,label,outcome),quickId,attack,tech:{i,label,outcome}};
}
function pendingMove(){
 const r=roundInfo,wait=r.waitingMove;
 if(!wait||stable<2&&t-wait.at<.6)return;
 delete r.waitingMove;
 if(t<wait.at||r.done||r.replay)return;
 return {...checkedCall(wait.i,wait.label),quickId:wait.quickId,attack:true};
}
// Each explicit input advances once. A screen refresh never advances a line.
const moveWords={
 defenseMiss:['ハウスでしのぎきれず！','守りのハウス、間に合わない！','ハウスの守りを抜かれました。','ハウスでも防げません。','ここはハウスで守りきれない！','ハウスを使いましたが、しのげません。','ハウスの守りを突破されます。','ここはハウスも間に合いません。'],
 activateMiss:['#、間に合わず。','#、ここは不発です。','#、うまくいきません。','ここは#が間に合いません。','#を狙いましたが、決まらず。','#、ここは決まらず。','ここで#、しかし不発。','#、ここは決まりません。'],
 hit:['#がヒット！','入った！　#！','ここで#を当てた！','#、命中です！','捉えました、#！','決まったぁ、#！','#が入りました！','#を通しました。'],
 miss:['#、ここは外れた！','#は当たりません！','#は届かず。','ここで#！　これは外れます。','#、捉えきれない！','#を狙った、入らない！','惜しい、#は外れた！','#！　ここはダメージなし。'],
 seen:['#！','ここで#！','さあ、#です！','#で仕掛けた！','選んだのは#！','#が出ました！','ここは#を選択！','出したのは#です！'],
 ready:['#！　これでいつでも使えますが……','さあ、#！　準備が整いました。','#、いつでもいけます！','ここで#！　使える状態です。','#！　準備ができました。','これで#、いつでも出せます！','#！　いつでも狙えるぞ。','さあ、#です。いつでも使えます！'],
 activate:['#！','ここで#！','さあ、#です！','来ました、#！','ここは#！','このタイミングで#！','#です。ここからです！','ここで#を使います。'],
 defense:['ハウスでしのいでぇ！','ここはハウスでしのぎます！','さあ、守りのハウス！','ハウスを使ってしのぐ！','ここでハウス、守りを固めた！','ハウスで守っていく！','守りに使った、ハウス！','ハウスでしのぐぅ！']
};
const moveNotes={
 defenseMiss:['次の一発にも気をつけたいですね。','ここからどうしのぐか。','立て直す時間が欲しいところです。','いったん距離を取り直せるか。','ここは慌てずにいきたい。','続けて来る弾にも注意です。','どちらへ動くか見たいですね。','このあと位置を変えられるか。'],
 activateMiss:['次の機会を待ちたいですね。','立て直せるか。','次はどこで狙うか。','相手の動きにも注意です。','ここは落ち着いていきたい。','このあとの選択に注目です。','時間を作れるか。','次の機会は来るでしょうか。'],
 ready:['さあ、どこで使うか。','すぐに使うか、まだ取っておくか。','相手もタイミングが気になりますね。','構えたまま動きを見る手もあります。','相手が動くのを待つか。','今度はどの距離で狙うか。','見せるだけでも動きが変わりそうです。','ここは使いどころが大事です。'],
 activate:['ここからの動きに注目です。','この変化をどう生かすか。','仕掛けるタイミングを見たいですね。','相手はどう応じるか。','ここで流れをつかめるか。','このあと、どの距離を選ぶか。','両者の位置取りに注目です。','次に動くのはどちらか。'],
 defense:['慌てずにしのぎたいところです。','この間に位置を取り直せるか。','相手がどちらへ動くか見たいですね。','次の一発も通さずにいけるか。','守ったあと、どこへ出るか。','ここでひと息つけるか。','無理をせず、相手の動きを見たいところです。','この時間をどう使うか。'],
 seen:['相手の動きに注目です。','この一手、どうなるか。','次はどこから狙うか。','両者の距離はどう変わるか。','ここからどう動くか。','狙いどころに注目です。','相手はどう応じるか。','このあとの位置取りを見たいですね。'],
 hit:['ここから続けて取れるか。','次も同じ角度から狙うか。','この一発のあと、どの距離を取るか。','当てたあとの位置取りに注目です。','このまま攻めをつなげるか。','相手の次の動きも捉えたいところです。','ここで流れをつかめるか。','次の一手も通せるか。'],
 miss:['次はどこで当てるか。','このあとの位置取りが大事です。','続けて狙うか、一度距離を取るか。','相手の次の一手に注意です。','次は角度を変えて狙うか。','ここからどうダメージを取るか。','次は相手の動き出しを捉えたいところ。','次に仕掛けるのはどちらか。'],
 closeHit:['近いところで一撃を取りました。','この距離でもう一発あるか。','当てたあとも相手の位置に注目です。','ここから間合いを離すか。','続けて狙うなら距離が大事です。','今度はどちらが先に動くか。','この一撃から攻めをつなぐか。','相手は距離を取り直せるか。'],
 closeMiss:['このあとの間合いに注目です。','ここは続けて狙うか。','次の一撃にも注意が必要です。','相手を見失わずにいけるか。','今度はどちらが先に動くか。','次は間合いを変えて狙うか。','ここで距離を取り直せるか。','相手がどう動くか見たいですね。'],
 slideHit:['移動しながらの一撃が決まりました。','このあとどこで止まるか。','続けて相手を捉えられるか。','当てたあとの距離に注目です。','今度はどの方向に動くか。','この一発から次を狙えるか。','次も動きながら狙うか。','相手の動き出しに注目です。'],
 slideMiss:['止まり際に注意です。','移動した先で相手を捉えられるか。','次はどの角度で狙うか。','ここからどちらに動くか。','このあとの距離に注目です。','次は相手の動きに合わせられるか。','ここからの一発には気をつけたい。','次はタイミングを変えてくるか。'],
 spread:['#で弾幕を厚くしていく。','この物量がバルの強みです。','できるだけ弾をまいておきたいところ。','次の#も重ねたいですね。','ここは手数で押していきます。','弾幕を切らさずにいきたいですね。','ここでさらに弾数を増やしていく。','#をまけるだけまいておきたいですね。']
};
function checkedCall(i,label,outcome){
 const who=i?sideName(1)+'、':'',name=machine(i?'foe':'me');
 if(boosts[name]?.label===label&&(!outcome||outcome==='hit'))return boostCall(i,name,true);
 const mode=outcome==='ready'?'ready':label===houseModes[1]?(outcome==='miss'?'defenseMiss':'defense'):
   activationMoves.includes(label)?(outcome==='miss'?'activateMiss':'activate'):outcome||moveResult(i);
 const words=moveWords[mode];
 const index=scriptLines.next(label+'/'+mode,words.length);
 const house=label===houseModes[0],spread=label==='ウニ'||label==='マイン';
 const spokenLabel=house?(['seen','ready'].includes(mode)?'攻めのハウス':'ハウス'):label===houseModes[1]?'守りのハウス':label;
 let line=words[index].replace('#',spokenLabel);
 let notes=moveNotes[mode];
 if(house&&mode==='hit'){
   line=['ハウスがヒットォ……','ここでハウスがヒットォ！','入ったぁ、ハウス！','ハウスで捉えた！',
     '決まったぁ、攻めのハウス！','ハウス、当てました！','ハウスが入りました！','ハウスを当てました。'][index];
 }
 if(mode==='ready'&&index===0){
   const shot=['ラピッド','リフレ','高速レーザー','バスター','前ビ','大玉','小玉'].includes(label);
   line=spokenLabel+'、準備完了。これでいつでも'+(shot?'撃てます':'出せます')+'が……';
 }
 if(spread&&mode!=='ready'){
   const stem=['#！　弾をバラまいていく！','#でどんどん弾をまく！','ここで#、広く弾を散らす！','#だ！　次々と弾をまきます！',
     '#の弾をバラまきます！','さあ、#で弾を展開！','#！　弾を広げていく！','弾を散らします、#！'][index];
   const tail=mode==='hit'?['ヒット！','当たった！','捉えた！','入った！','命中！','ヒットです！','当てた！','通りました！']:
     mode==='miss'?['外れた！','当たらず！','届かない！','これは外れます！','当たりません！','捉えきれない！','入らない！','ここは外れた！']:null;
   line=stem.replace('#',label)+(tail?'　'+tail[index]:'');
   notes=moveNotes.spread;
 }else if(mode==='hit'||mode==='miss'){
   const suffix=mode==='hit'?'Hit':'Miss';
   if(label.includes('近接')||label==='投げ')notes=moveNotes['close'+suffix];
   if(['前ビ','斜めスラ','前スラ','スライドRW','バックスラCW'].includes(label))notes=moveNotes['slide'+suffix];
 }
 return {...makeCall(t,who+line,notes[index].replace('#',spokenLabel),'special'),emotion:mode,variant:index};
}
// Selecting, changing or cancelling a move does not interrupt the voice.
$('techList').addEventListener('click',e=>{
 const input=e.target.closest('button[data-side]');
 if(!input||input.disabled||!canReportMove())return;
 const i=Number(input.dataset.side),label=input.value,old=roundInfo.selectedMove;
 roundInfo.selectedMove=old?.i===i&&old.label===label?null:{i,label};
 showMoveSelection();
});
function reportMove({i,label},outcome){
 const r=roundInfo;
 delete r.selectedMove;
 const actions=(r.quickActions??=[new Map(),new Map()])[i];
 if(r.gains)r.gains.correcting=i;
 if(outcome!=='ready'&&(label==='小玉'||label==='大玉')){
   recentShots[i].delete(label==='小玉'?'orb':'smallOrb');
 }
 if(houseModes.includes(label)&&outcome!=='ready')for(const name of houseModes)actions.delete(name);
 actions.delete(label);
 if(outcome!=='miss')actions.set(label,{at:t,outcome});
 queueMove(i,label,i+'/'+label,outcome);
}
function reportDown(i){
 const who=i?'相手':'こちら';
 const lines=[who+'がダウン。',who+'、ここでダウンです。','ここで'+who+'がダウンを取られました。',
   who+'がダウンしています。','ダウンしたのは'+who+'です。',who+'が倒れました。ダウンです。',
   'ここでダウン、'+who+'です。',who+'、ダウンを取られます。'];
 const notes=i?['この間にどこに位置を取るか。','起き上がりに何を合わせるか。','ここで一息つけます。','今のうちに距離を選べます。','相手がどこへ動くかに注目です。','次の一手を用意できますね。','ここからどの距離で戦うか。','相手の起き上がりを見たいですね。']:
   ['起き上がりは慎重にいきたいですね。','ここからどう立て直すか。','相手の位置を確認したいところ。','次の一発には注意です。','まずは落ち着きたいですね。','起きたあとの間合いに注目です。','相手がどこで待つか。','起き上がってどちらに動くか。'];
 const n=scriptLines.next('down/'+i,lines.length);
 // A knockdown is independent of move selection, health and the round result.
 roundInfo.moveInput={...makeCall(t,lines[n],notes[n],'special'),quickId:'down/'+i,variant:n};
}
for(const button of outcomeButtons)button.onclick=()=>{
 if(button.disabled||!canReportMove())return;
 if(button.dataset.down!=null)reportDown(Number(button.dataset.down));
 else if(roundInfo.selectedMove)reportMove(roundInfo.selectedMove,button.dataset.outcome);
 else return;
 button.animate([{backgroundColor:'#176a60',color:'#fff'},{}],{duration:320});
 render();
};
function updateMoves(){
 updateTechButtons(0,machine('me'));
 updateTechButtons(1,machine('foe'));
 showMoveSelection();
}
function featureLine(i,w,at){
 const prefix=i===1?sideName(1)+'、':'';
 const label=w.label;
 const words=moveWords.seen.map(s=>s.replace('#',label));
 const headline=prefix+scriptLines.pick('technique/'+w.key,at,words);
 return {...makeCall(at,headline,w.note,w.big?'special':'tech'),shot:[label],shooter:i,spread:isSpread(w)};
}
function readFeature(battle,launches){
 const r=roundInfo;
 let call=r.moveInput||pendingMove();
 delete r.moveInput;
 const delta=r.deltaInput;
 delete r.deltaInput;
 for(const [i,s] of battle.sides.entries()){
   const type=boosts[s.name];
   if(!type)continue;
   const active=s.name==='ライデン'?s.armorOff:s.hyper;
   const list=r.activeBoost??=[];
   if(active&&!list[i]&&!(r.boosts?.[i]?.named&&t-r.boosts[i].at<3))call??=boostCall(i,s.name);
   list[i]=active;
 }
 const important=launches.filter(([,w])=>w.big);
 const close=launches.find(([,w])=>w.melee);
 const trapped=$('autoTech').checked?battle.sides.findIndex(s=>s.deltaTrapped&&seriesName(s.name)==='バルシリーズ'&&s.name!=='バルバロス'):-1;
 if(trapped>=0&&r.trapped!==trapped)
   call??=makeCall(t,(trapped?sideName(1)+'、':'')+scriptLines.pick('delta-trap',t,['デルタエンドで閉じ込めた。','デルタエンドで囲いました。','ここでデルタエンド、逃げ道をふさぎます。']),
     scriptLines.pick('delta-out',t,['ここからどう抜けるか。','どこから外に出るか。','この囲いを抜けられるでしょうか。']),'special');
 r.trapped=trapped;
 if(!call&&important.length){
   const [i,w]=important[0];
   call=featureLine(i,w,t);
   if(important.length>1)call.msg=[important.map(([j,v])=>(j===1?sideName(1)+'の':'')+v.label+'！').join('　'),''];
   if(important.some(([,v])=>v.key==='delta'))r.namedDelta=t;
 }
 if($('autoTech').checked&&delta&&t-delta.at<.8&&t-(r.namedDelta??-Infinity)>3.5){
   call??=featureLine(delta.i,Battle.weapon({name:'バルシリーズ',estimated:true},'delta'),t);
   r.namedDelta=t;
 }
 if(close)call??=featureLine(close[0],close[1],t);
 const frame=t-(r.closeAt??-Infinity)<.6;
 const near=frame||battle.band===1&&(battle.distance!=null||t-(r.distanceRead?.at??-Infinity)<.9)||
    battle.sides.some(s=>s.inMelee===true);
 if(near&&!r.near&&t-(r.closeCall??-Infinity)>5){
   const words=['近接間合いに入りました！','ここで近接間合い！','さあ、近接間合い！','お互い近接間合いです。',
     '近接間合いまで詰まりました！','ここは近接間合いです。','両者、近接間合い！','今、近接間合いに入っています。'];
   call??=makeCall(t,scriptLines.pick('melee-range',t,words),'','near');
   r.closeCall=t;
 }
 r.near=near;
 return call;
}
function actionPriority(primary,feature){
 const r=roundInfo;
 if(r.hitInput!=null){
   if(t-r.hitInput<.8&&!primary&&!r.reaction&&!feature?.quickId&&!(lastCall?.quickId&&t-lastCall.t<1.6))
     primary={...makeCall(t,scriptLines.pick('melee-hit',t,['近接間合いでヒットです。','この近接間合いで一撃が入りました。','近接間合い、ここでヒット。']),'','impact'),emotion:'close'};
   delete r.hitInput;
 }
 if(primary?.kind==='last'){r.reaction=null;return primary}
 if(feature?.quickId){r.reaction=null;return feature}
 // The HIT marker can precede the stable life read by a fraction of a second.
 if(!feature&&!r.reaction&&lastCall?.emotion==='close'&&t-lastCall.t<.45&&primary?.kind==='impact'&&!primary.emotion&&!mentionsMove(primary.msg[0]))return null;
 if(haveBars()&&!feature&&['play','shot'].includes(primary?.kind)){
   const changes=r.changes=(r.changes||[]).filter(v=>t-v<1.6);
   if(changes.at(-1)!==t)changes.push(t);
   if(changes.length>=3){
     r.reaction={...r.reaction,at:t};
   }
 }
 const rx=r.reaction;
 if(rx){
   if(feature&&feature.kind!=='near')rx.feature=feature;
   if(!rx.feature&&!lastCall?.quickId&&lastCall?.kind==='special'&&t-lastCall.t<1.35)rx.feature=lastCall;
   if(primary?.kind==='impact'||primary?.kind==='change')rx.detail=primary;
   if(t-rx.at<1.65){
     if($('expressive').checked&&rx.detail?.kind==='impact'&&rx.detail.t===rx.at&&
        t-rx.at<.5&&!rx.reacted&&t-(r.lastBurst??-Infinity)>=1.15){
       rx.reacted=true;r.lastBurst=t;
       return makeCall(t,scriptLines.pick('burst',t,emotions.burst),'','burst');
     }
     return null;
   }
   r.reaction=null;
   if(rx.detail?.kind==='change')return rx.detail;
   if(haveBars())return afterExchange(rx);
   return rx.feature||rx.detail||primary;
 }
 if(lastCall?.quickId&&t-lastCall.t<1.6&&feature?.kind!=='change'&&!['impact','change','edge','round'].includes(primary?.kind))return null;
 if(feature&&feature.kind!=='near'){
   if(primary?.kind==='impact'&&!primary.msg[0].includes(feature.msg[0]))feature.msg[1]=primary.msg[0];
   return feature;
 }
 if(lastCall?.kind==='special'&&t-lastCall.t<1.45&&primary?.kind==='impact')return null;
 if(lastCall&&['special','tech','change','recap','danger'].includes(lastCall.kind)&&t-lastCall.t<2.4&&
   !['impact','edge','change','round'].includes(primary?.kind))return null;
 if(feature&&(!primary||primary.kind==='shot')&&(lastCall?.kind!=='round'||t-lastCall.t>=3))return feature;
 return primary;
}
function commentaryFor(battle,cue){
 const r=roundInfo;
 const auto=$('autoTech').checked;
 if(!auto&&cue?.slice(2).some(mentionsMove))cue=null;
 r.idleSince??=t;
 if(playing&&vid&&!arena.inBattle&&t>=arena.cardAt&&t-arena.cardAt<=1.1&&
    !r.moveInput&&!r.edgeInput&&!r.done&&!r.replay&&!(lastCall?.quickId&&t-lastCall.t<4)){
   if(cue)lastGuide=cue[0];
   const brief=briefingCall(battle);
   if(brief){
     lastCall=brief;
     r.idleSince=lastChange=brief.t;
     return t-brief.t<6?brief:null;
   }
   return null;
 }
 if(r.replay&&!r.resultCall)return t-r.replay.t<=3.2?r.replay:null;
 if(r.resultCall){
   const won=r.resultCall;
   if(t-won.t<4&&t>=won.t)return won;
   if(!cue||cue[0]<=won.t||vid===sample&&[90,161].includes(cue[0]))return null;
 }
 const {sides}=battle;
 const attacks=[[],[]];
 const factors=auto?battle.factors:battle.factors.filter(([fact])=>!mentionsMove(fact));
 const signature=factors.map(x=>x[0]).join('/')+'|'+val('motion')+'|'+val('gauge')+'|'+val('myGauge');
 const changed=signature!==lastSituation;
 if(changed&&lastSituation)lastChange=t;
 lastSituation=signature;
 const previous=lastResult;
 lastResult=String(battle.score);
 if(previous&&Math.abs(Number(previous)-battle.score)>=3)lastChange=t;
 const shots=[],launches=[];
 let action=false;
 for(const [i,group] of battle.attacks.entries()){
   for(const w of group){
     const speech=announceMove(w)?w:isSpread(w)?{key:'field',label:'弾幕',note:'弾の間をどう抜けるか。'}:null;
     if(speech&&!attacks[i].some(item=>item.key===speech.key))attacks[i].push(speech);
     const prev=recentShots[i].get(w.key);
     if(!prev||t-prev.last>1.15||t<prev.first){
       recentShots[i].set(w.key,{...w,first:t,last:t});
       action=true;
       if(!speech)continue;
       launches.push([i,speech]);
       if(!shots.includes(i))shots.push(i);
     }else prev.last=t;
   }
 }
 const target=sides.findIndex(s=>s.hitBy);
 const mark=target<0?'':target+'/'+sides[target].hitBy+'/'+sides[target].hitAt;
 let primary=null;
 if(mark&&mark!==shownHit){
   const s=sides[target],w=Battle.weapon(sides[1-target],s.hitBy);
   primary=describeImpact(target,w&&announceMove(w)?w:null,s.hitAt??t,auto||!mentionsMove(s.situation)?s.situation:'');
   event=null;
 }
 shownHit=mark;
 const intro=roundCall(battle);
 const feature=readFeature(battle,launches);
 trackCloseBattle(battle,action||r.hitInput!=null||feature?.attack||primary?.kind==='impact');
 const input=roundInfo.edgeInput;
 delete roundInfo.edgeInput;
 const edge=input&&!battle.end.final&&!roundInfo.done&&t>=input.at&&t-input.at<.75?input:null;
 if(!cue){
   lastGuide=null;
   if(lastCall?.kind==='guide')lastCall=null;
 }
 if(cue){
   if(lastGuide===cue[0])primary=null;
   else if(vid===sample&&(cue[0]===22||cue[0]===93)){
     primary=intro||introduce(cue[0],cue[0]===22?1:2,'foe',battle);
   }
   else primary=makeCall(cue[0],cue[2],cue[3],'guide');
   lastGuide=cue[0];
   event=null;
 }else if(!primary){
   if(event&&event.t<=t&&t-event.t<4&&!mark)primary=event;
   else if(intro)primary=intro;
   else if(edge?.phase==='near'&&!mark&&(!lastCall||t-lastCall.t>=2))primary=edgeCall(edge.i,edge.phase,edge.at,battle);
   else if(shots.length&&!mark){
     const spread=shots.find(i=>attacks[i].some(isSpread));
     const speaker=spread??shots[0];
     primary=describeShot(speaker,attacks[speaker],t);
     if(shots.length===2&&spread===undefined){
       primary.msg[0]=shots.map(i=>subjectOf(i,'は')+attacks[i].map(w=>w.label).join('と')).join('、');
     }
   }else if(changed&&factors.length&&!mark&&!r.movesExpired){
     const f=factors.find(([,n])=>n*battle.score>0)||factors[0];
     primary=describeFactor(f,t);
   }else if(changed&&val('motion')&&!mark&&!r.movesExpired){
     primary=movementCall(t);
   }
   if(event)event=null;
 }
 delete r.movesExpired;
 if(edge&&edge.phase!=='near')primary=edgeCall(edge.i,edge.phase,edge.at,battle);
 if(battle.end.missed&&!roundInfo.missAnnounced){
   const prefix=subjectOf(battle.end.behind);
   primary=makeCall(t,prefix+scriptLines.pick('last-miss',t,['最後の一手が届かない。','最後の一撃は届かず。','最後のチャンス、ここは外れました。']),
     scriptLines.pick('last-note',t,['次の攻撃を出す時間は残っていません。','もう次の一手は間に合いません。','仕掛け直す時間がありません。']),'last');
   roundInfo.missAnnounced=true;
 }
 primary=actionPriority(primary,feature);
 if(!cue&&!mark&&(!primary||['shot','play'].includes(primary.kind)))primary=dangerCall(battle)||primary;
 if(primary){
   lastCall=primary;
   if(primary.kind!=='clock')lastChange=t;
 }
 timeCheck(!!primary||!!mark||!!battle.end.final,battle);
 const idlePlaying=lastCall?.idle&&t-lastCall.t<4;
 if(!cue&&!mark&&(!lastCall||idlePlaying||t-lastCall.t>=4)){
   lastCall=battle.end.final?null:quietCall(battle)??(idlePlaying?lastCall:idleTimeCall(battle));
 }
 if(lastCall){
   r.idleSince=lastCall.t;
   if(lastCall.kind==='clock')r.lastClock=lastCall.t;
 }
 if(!lastCall||t<lastCall.t||t-lastCall.t>=6&&lastCall.kind==='round')return null;
 if((!cue||lastCall.quickId||lastCall.kind==='clock'||lastCall.kind==='last'||lastCall.kind==='edge')&&lastCall.kind!=='round'&&t-lastCall.t>=4)return null;
 return lastCall;
}
let lastLogged='',knownCalls=new Map();
function resetHistory(){
 $('history').replaceChildren();
 text('entries','0');$('clearHistory').disabled=true;$('emptyHistory').hidden=false;
 knownCalls.clear();
}
$('clearHistory').onclick=resetHistory;
function writeHistory(at,out,kind){
 if(!playing||!vid||!out.headline&&!out.analysis)return;
 const key=out.headline+'\n'+out.analysis;
 const id=at+'\n'+key;
 if(lastLogged===id)return;
 lastLogged=id;
 const times=knownCalls.get(key)||[];
 if(times.some(x=>Math.abs(at-x)<1.2))return;
 times.push(at);knownCalls.set(key,times);
 const li=document.createElement('li'),btn=document.createElement('button');
 btn.disabled=Playback.local;
 btn.type='button';btn.textContent=stamp(at)+'.'+(Math.floor(at*10+1e-6)%10);btn.title='この場面を再生';
 btn.onclick=()=>{
   Playback.seek(at);
 };
 li.append(btn);
 if(out.headline){
   const strong=document.createElement('strong');strong.textContent=out.headline;li.append(strong);
 }
 if(out.analysis){
   const body=document.createElement('p');body.textContent=out.analysis;li.append(body);
 }
 const list=$('history'),top=list.scrollTop,height=list.scrollHeight;
 list.prepend(li);
 if(top>3)list.scrollTop=top+(list.scrollHeight-height);
 text('entries',String(list.childElementCount));$('clearHistory').disabled=false;$('emptyHistory').hidden=true;
 if(kind==='last'&&roundInfo.manualMiss!=null){
   roundInfo.undoLog=()=>{
     li.remove();
     const found=times.indexOf(at);
     if(found>=0)times.splice(found,1);
     if(lastLogged===id)lastLogged='';
     text('entries',String(list.childElementCount));
     $('clearHistory').disabled=!list.childElementCount;
     $('emptyHistory').hidden=!!list.childElementCount;
   };
 }
}
function speak(out,call){
 if(!playing||!$('voice').checked||!call)return;
 const id=call.t+'/'+out.headline+'\n'+out.analysis;
 if(!out.headline&&!out.analysis||id===spoken||call.kind==='win'&&roundInfo.spokenWin)return;
 spoken=id;
 if(call.kind==='win')roundInfo.spokenWin=true;
 if(val('language')==='en'){SpeechOutput.say(out.headline,out.analysis);return}
 const reading=phrase=>phrase.replaceAll('🍈','メロン').replaceAll('エビ燕','エビつばめ').replaceAll('前ビ','まえビ').replaceAll('前スラ','まえスラ').replaceAll('斜めスラ','ななめスラ').replaceAll('空前ボム','くうまえボム').replaceAll('CW','シーダブリュー').replaceAll('RW','アールダブリュー').replaceAll('SLC','エスエルシー').replaceAll('S核','エスかく').replaceAll('CD特攻','シーディーとっこう').replaceAll('ABO','エービーオー').replaceAll('1本','いっぽん').replaceAll('一本','いっぽん').replaceAll('二本','にほん').replaceAll('三本','さんぼん').replaceAll('四本','よんほん').replaceAll('五本','ごほん').replaceAll('六本','ろっぽん').replaceAll('七本','ななほん').replaceAll('八本','はっぽん').replaceAll('九本','きゅうほん');
 SpeechOutput.say(reading(out.headline),reading(out.analysis));
}
// Coordinates are percentages of the free space, so a longer line and a
// resized video both keep the chosen edge. Only the app shows the drag sample.
const caption=(()=>{
 const box=$('cast'),bounds=$('captionBounds'),button=$('moveCaption');
 const storage='voot-caption-position-v1';
 let pos={x:50,y:100},editing=false,grab=null;
 const clamp=n=>Math.min(100,Math.max(0,n));
 function place(x,y){
   pos={x:clamp(x),y:clamp(y)};
   box.style.setProperty('--cx',pos.x+'%');
   box.style.setProperty('--cy',pos.y+'%');
 }
 try{
   const saved=JSON.parse(localStorage.getItem(storage));
   if(Number.isFinite(saved?.x)&&Number.isFinite(saved?.y))place(saved.x,saved.y);
 }catch{}
 function save(){
   localStorage.setItem(storage,JSON.stringify(pos));render();
 }
 function edit(on){
   editing=on;
   button.setAttribute('aria-pressed',String(on));
   button.textContent=on?'完了':'字幕を移動';
   box.classList.toggle('editing',on);
   $('captionSetup').hidden=!on;$('status').hidden=on;
   render();
   (on?box:button).focus({preventScroll:true});
 }
 button.onclick=()=>edit(!editing);
 $('resetCaption').onclick=()=>{place(50,100);save();box.focus({preventScroll:true})};
 box.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||grab)return;
   e.preventDefault();box.focus({preventScroll:true});
   const r=box.getBoundingClientRect();
   grab={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};
   box.setPointerCapture(e.pointerId);box.classList.add('dragging');
 });
 box.addEventListener('pointermove',e=>{
   if(e.pointerId!==grab?.id)return;
   const r=bounds.getBoundingClientRect(),b=box.getBoundingClientRect();
   const w=r.width-b.width,h=r.height-b.height;
   place(w>1?(e.clientX-grab.x-r.left)*100/w:pos.x,
         h>1?(e.clientY-grab.y-r.top)*100/h:pos.y);
 });
 function finish(e){
   if(e.pointerId!==grab?.id)return;
   grab=null;box.classList.remove('dragging');save();
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(name,finish);
 box.addEventListener('keydown',e=>{
   if(editing&&['Escape','Enter'].includes(e.key)){e.preventDefault();edit(false);return}
   const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!step||grab)return;
   e.preventDefault();
   const amount=e.shiftKey?10:1;
   place(pos.x+amount*step[0],pos.y+amount*step[1]);save();
 });
 function show(out){
   if(grab)return;
   for(const id of ['headline','detail','analysis']){
     if($(id).textContent!==out[id])text(id,out[id]);
     $(id).hidden=!out[id];
   }
   const active=!!(out.headline||out.detail||out.analysis);
   $('captionSample').hidden=active||!editing;
   box.hidden=!active&&!editing;
 }
 return {show,get position(){return pos},get moving(){return editing||!!grab}};
})();
function guideAt(id,time){
 if(!$('guide').checked)return null;
 if(id===sample&&time<180&&!camera.switched)return demo.findLast(x=>x[0]<=time);
 if(Object.hasOwn(cupClips,id))return cupClips[id].find(x=>x[0]<=time&&time<x[0]+4);
 return null;
}
// Each line is a real, net contribution to the gauge. Only a new or
// changed item gets a new timestamp. The clock weighting is continuous.
function gainText(battle,on,held){
 const r=roundInfo;
 if(!vid||!on||r.done||r.replay||battle.end.final){delete r.gains;return ['','']}
 const feed=r.gains??={active:new Map(),rows:[]};
 const current=new Map();
 for(const [raw,amount] of battle.items){
   const name=raw.replace(/^(自機|相手)・/,'');
   const label=({
     '大玉が残っている':'大玉','複数の鬼火が残っている':'鬼火','🍈が残っている':'メロン',
     'マインとウニを多数展開':'マインとウニ','マイン・ウニを多数展開':'弾幕',
     'マインを多数展開':'マイン','ウニを多数展開':'ウニ','デルタエンドで閉じ込めた':'デルタ包囲',
     '距離200以内でCWを温存':'CW温存','ダッシュ攻撃を避けて相手を視認':'回避・視認',
     'ダッシュ攻撃を避けて近接間合い':'回避・近接','射程内の相手がしびれている':'しびれ',
     'エクロージョンモード':'エクロージョン','脱衣中':'装甲パージ'
   })[name]||abbreviated(name).replace('が残っている','');
   const key=PositionPoints.labels.slice(1).includes(name)?'距離':name.endsWith('を多数展開')?'弾幕':name;
   const n=Opening.round(amount);
   if(!n||!Number.isFinite(n))continue;
   const side=Number(n<0),id=key+'/'+side;
   const short=label.length>8?label.slice(0,7)+'…':label;
   const value=short+' ＋'+Math.abs(n);
   current.set(id,{id,key,side,value,at:t});
 }
 if(!held){
   if(feed.correcting!=null){
     feed.rows=feed.rows.filter(row=>row.side!==feed.correcting||current.has(row.id));
     delete feed.correcting;
   }
   for(const row of current.values()){
     if(feed.active.get(row.id)?.value===row.value)continue;
     feed.rows=feed.rows.filter(old=>old.key!==row.key||current.has(old.id));
     const index=feed.rows.findIndex(old=>old.id===row.id);
     if(index<0)feed.rows.push(row);else feed.rows[index]=row;
   }
   feed.active=current;
 }
 feed.rows=feed.rows.filter(row=>row.at<=t&&t-row.at<4&&!(row.key==='開幕'&&r.timerMoved));
 const sides=[0,1].map(i=>feed.rows.filter(row=>row.side===i).slice(-3));
 feed.rows=sides.flat();
 return sides.map(group=>group.map(row=>row.value).join('\n'));
}
function showGains(out){
 const centered=out.caption.y>72&&Math.abs(out.caption.x-50)<4;
 $('screen').classList.toggle('split',centered&&out.gains.some(Boolean));
 for(const [i,id] of ['gainMe','gainFoe'].entries()){
   const el=$(id);
   GainLines.draw(el,out.gains[i],out.gainEpoch);
   el.style.bottom='';
   if(!out.gains[i]||centered||$('cast').hidden)continue;
   const a=el.getBoundingClientRect(),b=$('cast').getBoundingClientRect();
   if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)
     el.style.bottom=($('screen').getBoundingClientRect().bottom-b.top+2)+'px';
 }
}
// Apply the same delivery to scripted cues, live calls, OBS, speech and history.
const emotions={
 big:['おおっ！','これは大きい！','おっと！','ここで！','おお、入った！'],
 received:['あっ！','おっと！','うわっ！','ああっ！','ここでか！'],
 reverse:['おおっ！','なんと！','ここで来た！','いやあ、すごい！','お見事！'],
 equal:['おおっ！','ここで！','いやあ、接戦！','なんと！'],
 trade:['おっと！','おお、両方！','あっ！','これは！'],
 close:['あっ！','おおっ！','おっと！','ここで！','うわっ！'],
 hit:['おおっ！','お見事！','うまい！','おっ！','ここで来た！'],
 miss:['ああっ！','おっと！','あっ！','ああ、惜しい！','うーん！'],
 defense:['おおっ！','うまい！','よくしのいだ！','危なかった！'],
 burst:['おおっ！','あっ！','おっと！','うわっ！','おお、まだ！','ああっ！']
};
$('expressive').checked=localStorage.getItem('show-expressive')==='true';
$('expressive').onchange=()=>localStorage.setItem('show-expressive',String($('expressive').checked));
const commentaryText=s=>(s||'').replace(/[！!]+/g,'。').replace(/。+/g,'。');
// Send the same role-specific text to the video, OBS, history and speech.
function splitCommentary(call){
 if(!call)return ['',''];
 // Changing delivery applies to the next line. Don't restart speech mid-sentence.
 const active=call.expressive??=$('expressive').checked;
 let [lead,note]=active?call.msg:call.msg.map(commentaryText);
 if(active&&emotions[call.emotion]){
   const list=emotions[call.emotion],key='emotion/'+call.emotion;
   call.prefix??=call.quickId?list[scriptLines.next(key,list.length)]:scriptLines.pick(key,call.t,list);
   lead=call.prefix+'　'+lead;
 }
 if(call.quickId||call.kind==='special'||call.kind==='tech'||mentionsMove(lead)){
   const separator=lead&&note?(/[。？…！!]$/.test(lead)?'　':'。　'):'';
   return ['',lead+separator+note];
 }
 return [lead,note];
}
function render(){
 if(vid&&playing)readRecordedRound();
 // No countdown is available in death match. End the opening on the
 // first confirmed damage, or after three seconds of live round footage.
 if(deathMatch()&&roundInfo.started&&!roundInfo.awaitingStart&&!roundInfo.timerMoved&&
   (roundInfo.wasDamaged||haveBars()&&life.some(n=>n<100)||t-roundInfo.start>=3)){
   roundInfo.timerMoved=true;roundInfo.active=true;
 }
 updateRoundControls();
 const recordedCue=roundInfo.awaitingStart?null:guideAt(vid,t);
 const cue=roundInfo.number>1&&recordedCue?.[0]<roundInfo.start||deathMatch()&&recordedCue?.slice(2).some(s=>/時間切れ|時間内|時間を稼|時間いっぱい|残り.{0,5}秒|あと\d+秒|タイムアップ/.test(s))?null:recordedCue;
 const guided=!!cue;
 const fresh=haveBars();
 const seconds=remaining();
 // Allow typing 80 without treating the initial "8" as a running timer.
 if(timerHasMoved(seconds)&&($('autoTime').checked||clock||document.activeElement!==$('sec')))roundInfo.timerMoved=true;
 // A scripted lead is a fallback before the first live read. It must not
 // replace a measured lead or overturn a confirmed result during a dropout.
 const diff=roundInfo.awaitingStart?0:fresh?life[0]-life[1]:roundInfo.assessment?.live||roundInfo.finish?null:cue?.[1]??null;
 // Keep a confirmed end across brief HUD gaps. It belongs only to this round
 // and this lead. A late hit, a seek or a new round can invalidate the result.
 let result=evaluate(diff,seconds);
 const r=roundInfo;
 resolveDecision();
 if(playing&&vid&&fresh&&seconds===0&&!r.done&&!r.replay&&!r.pendingEnd&&
   ($('autoTime').checked?Math.abs(life[0]-life[1])>=2:document.activeElement!==$('sec')))finishByTime(life);
 if(r.pendingEnd?.reason==='time'&&!r.done&&r.assessment)
   result={...result,score:r.assessment.score,end:{},held:true};
 if(r.resultCall){
   const draw=r.winner==='draw',score=draw?0:r.winner==='me'?100:-100;
   result={...result,score,reason:draw?'引き分け':'ラウンド決着',end:{score,final:!draw}};
   r.finish=null;
 }
 if(r.finish&&(diff!=null&&Math.sign(diff)!==Math.sign(r.finish.score)||seconds!=null&&r.finish.seconds!=null&&seconds>r.finish.seconds+1)){
   r.finish=null;r.missAnnounced=false;r.manualMiss=null;
 }
 if(result.end.final){
   r.finish={score:result.score,reason:result.reason,end:result.end,seconds};
 }else if(r.finish){
   result={...result,...r.finish};
 }
 // A missing read carries no new information about the lead. Store only
 // confirmed readings on this round, including a real zero.
 const priorScore=r.assessment;
 const lostLead=!Number.isFinite(diff);
 const lostClock=!deathMatch()&&$('autoTime').checked&&seconds==null&&priorScore?.timed&&priorScore.diff===diff;
 if(!r.resultCall&&!r.finish&&priorScore&&(lostLead||lostClock||!Number.isFinite(result.score))){
   // Preserve the last reading, but never keep the opening bonus after the clock starts.
   if(r.timerMoved&&priorScore.start){
     priorScore.score=Opening.round(priorScore.score-priorScore.start);
     priorScore.start=0;
   }
   result={...result,score:priorScore.score,held:true,reason:'前回の評価を表示中'};
 }else if(!result.held&&!r.finish&&!lostLead&&Number.isFinite(result.score)){
   r.assessment={score:result.score,start:result.openEffect,diff,live:fresh,timed:Number.isFinite(seconds)};
 }
 Playback.track(result,fresh);
 const {score,reason}=result,on=$('meter').checked;
 const call=viewpoint(commentaryFor(result,cue));
 const pair=splitCommentary(call);
 const [headline,analysis]=val('language')==='en'?EnglishCast.lines(call,result,pair):pair;
 $('swap').disabled=!val('me')&&!val('foe');
 const reversed=camera.switched;
 text('meLabel',(reversed?'2P':'1P')+' 自機（上段・赤）');
 text('foeLabel',(reversed?'1P':'2P')+' 相手（下段・青）');
 const talk=$('commentary').checked,analysisOn=$('insight').checked;
 edgeControls(result.end.final);updateMoves();
 const stage=val('stage'),auto=$('autoStage').checked,listed=auto&&stage&&stage===Links.stage(vid,t);
 $('showMap').disabled=!stages.some(s=>s.name===stage);
 $('stage').options[0].text=auto?'自動判別待ち':'未指定（全ステージ共通）';
 const recognized=auto&&stage&&stage===arena.name;
 const source=recognized?arena.source+'で判別':listed?'動画の登録情報':'床の模様で判別';
 const waiting=!playing?'対戦映像を待っています':tracker.recent.length>=12?'判定保留 ／ 手動選択できます':'ステージを確認中…';
 text('stageStatus',auto?(stage?source+(dirty?' ／ 編集中の点数を維持':''):waiting):(stage?'手動で固定中':'全ステージ共通'));
 const clamped=Math.max(-100,Math.min(100,score));
 const out={
   stageLabel:stage,
   left:machine('me')||'自機',right:machine('foe')||'相手',
   headline:talk?headline:'',detail:'',analysis:analysisOn?analysis:'',
   score:on?(result.end.final?(score>0?'自機 100　相手 0':'自機 0　相手 100'):score===0?'EVEN　互角':(score>0?'自機':'相手')+' ＋'+Math.abs(score)+'点'):'',
   gainEpoch,gains:gainText(result,on,result.held),reason:on&&analysisOn?reason:'',value:score,on,final:!!result.end.final,
   caption:caption.position,position:50-clamped/2
 };
 for(const id of ['left','right','score','reason']){
   if($(id).textContent!==out[id])text(id,out[id]);
   $(id).hidden=id==='reason'||!out[id];
 }
 $('panel').hidden=!on;
 caption.show(out);showGains(out);
 $('panel').classList.toggle('finished',out.final);
 $('panel').dataset.side=score>0?'me':score<0?'foe':'even';
 const track=$('bar').parentElement;
 track.style.setProperty('--pos',out.position+'%');
 track.setAttribute('aria-valuenow',String(-clamped));track.setAttribute('aria-valuetext',out.score);
 if(vid)text('status',(playing?'● ':'Ⅱ ')+(Playback.local?'ウィンドウ':guided&&analysisOn?'収録解説':talk?'自動実況':analysisOn?'解説':'対戦映像')+'　'+stamp(t));
 if(testing)out.debug=[ready,playing,player?.getPlayerState?.(),t,$('status').innerText,seen,typeof decoding==='boolean'&&decoding,window.debugFrame,window.clockTest,tracker.top?.slice(0,3)];
 bridge?.postMessage(out);
 if(call)writeHistory(call.t,out,call.kind);
 speak(out,call);
}
for(const id of ['commentary','insight','guide']){
 if(localStorage.getItem('show-'+id)==='false')$(id).checked=false;
 $(id).onchange=()=>{
   localStorage.setItem('show-'+id,String($(id).checked));
   SpeechOutput.stop();spoken='';render();
 };
}
document.querySelector('aside').addEventListener('input',render);
$('language').onchange=()=>{
 SpeechOutput.setLanguage(val('language'));spoken='';render();
};
$('voice').onchange=()=>{SpeechOutput.reset();spoken='';render()};
function parseURL(s){return Links.parse(s)?.video||null}
const referencePlaylist='PLXli54zHe8qzAwdQE2qhEzeX18i19IEaX';
let listingId=0,libraryVideos=[],pendingStart=0,referenceOpen=false;
function displayVideos(){
 const query=val('searchVideos').normalize('NFKC').toLowerCase();
 const rows=libraryVideos.filter(v=>(v.title+' '+Links.card(v.id).join(' ')).normalize('NFKC').toLowerCase().includes(query));
 $('videos').replaceChildren();
 text('libraryStatus',rows.length?rows.length+'件　／　YouTubeで公開されている動画':'該当する動画がありません');
 for(const entry of rows){
   const btn=document.createElement('button');
   btn.textContent=entry.title;
   btn.onclick=()=>{ $('library').close();acceptURL('https://youtu.be/'+entry.id) };
   $('videos').append(btn);
 }
}
function acceptURL(value){
 const source=Links.parse(value);
 if(!source){text('info','YouTubeの動画・ライブ・チャンネル・再生リストのURLを確認してください。');return false}
 $('url').value=value.trim();listingId++;
 if(source.video){
   if($('library').open)$('library').close();
   openVideo(source.video,source.start);
 }else{
   referenceOpen=source.listing==='list/'+referencePlaylist;
   text('libraryTitle',referenceOpen?'対戦参考':'動画を選択');
   libraryVideos=[];$('searchVideos').value='';$('videos').replaceChildren();
   text('libraryStatus','公開動画を探しています…');
   if(!$('library').open)$('library').showModal();
   if(bridge)bridge.postMessage({listing:source.listing,requestId:listingId});
   else text('libraryStatus','アプリから開いてください。');
 }
 return true;
}
$('searchVideos').oninput=displayVideos;
$('closeLibrary').onclick=()=>$('library').close();
function loadPlayerApi(){
 if($('youtubeApi'))return;
 const api=document.createElement('script');
 api.id='youtubeApi';api.src='https://www.youtube.com/iframe_api';
 api.onerror=()=>{api.remove();if(pending)text('status','YouTube に接続できません')};
 document.head.append(api);
}
function openVideo(id,start=0){
 if(!id)return text('status','動画またはライブのURLを確認してください');
 if(Playback.local){
   Playback.release();vid='';playing=false;segments=[];reset();
   $('empty').style.display='';
 }
 pending=id;pendingStart=start;
 if(!window.YT?.Player){loadPlayerApi();return text('status','YouTube 接続待ち')}
 if(vid!==id)Playback.newSource();else Playback.onSeek();
 $('empty').style.display='none';
 playing=false;
 clearFloor();
 if(vid!==id){
 resetHistory();scriptLines=new ScriptLines();lastLogged='';
 const old=Links.card(vid),next=Links.card(id);
 for(const [i,side] of ['me','foe'].entries()){
   if(!manual.has(side)&&(!val(side)||val(side)===old[i]))$(side).value=next[i];
 }
 if(!dirty)load(key());
 }
 camera={id,switched:camera.switched};vid=id;t=start;playing=false;spoken='';life=last=event=null;stable=0;segments=[];readSegments();applyFloor(Links.stage(vid,t));reset();
 if(ready){player.loadVideoById(id,start);return}
 if(player)return;
 player=new YT.Player('player',{videoId:id,playerVars:{origin:location.origin,start,autoplay:1,fs:0,playsinline:1},events:{
 onReady:e=>{if(Playback.local||e?.target&&e.target!==player)return;ready=true;if(pending!==id||pendingStart!==start)player.loadVideoById(pending,pendingStart);else player.playVideo()},
 onStateChange:e=>{if(Playback.local||e.target&&e.target!==player)return;playing=e.data===1;bridge?.postMessage({capture:playing});if(!playing)SpeechOutput.stop()},
 onError:e=>{if(Playback.local||e.target&&e.target!==player)return;SpeechOutput.stop();vid='';playing=false;bridge?.postMessage({capture:false});text('status','再生エラー '+e.data+' ｜ 埋め込み可能な公開動画を指定してください');render()}
 }});
}
$('url').addEventListener('paste',e=>{
 const value=e.clipboardData.getData('text').trim();
 if(Links.parse(value)){e.preventDefault();acceptURL(value)}
});
$('urlform').onsubmit=e=>{e.preventDefault();acceptURL(val('url'))};

$('channel').onclick=()=>acceptURL('https://www.youtube.com/playlist?list='+referencePlaylist);
window.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('text/uri-list'))e.preventDefault()});
window.addEventListener('drop',e=>{
 const value=(e.dataTransfer.getData('text/uri-list')||e.dataTransfer.getData('text/plain')).trim();
 if(Links.parse(value)){e.preventDefault();acceptURL(value)}
});
$('obs').onclick=async()=>{let url=location.origin+'/obs.html';try{await navigator.clipboard.writeText(url);text('obs','コピー済み');setTimeout(()=>text('obs','OBS用URLをコピー'),1800)}catch{prompt('OBS ブラウザソース',url)}};
window.onYouTubeIframeAPIReady=()=>{if(pending)openVideo(pending,pendingStart)};
setInterval(()=>{
 if(Playback.local){Playback.localFrame();return}
 if(!ready||!vid)return;
 let now=Math.max(0,player.getCurrentTime()||0);
 const seek=Math.abs(t-now)>2||now<t-.4;
 const next=Links.chapter(vid,now),cut=Links.chapter(vid,t)?.[0]!==next?.[0];
 t=now;
 if(seek||cut){
   Playback.onSeek();
   life=last=null;stable=0;clearTime();vision.clear();newMatch();
   // The chapter marker can follow its own briefing by a few seconds.
   if(seek||!arena.name||t-arena.cardAt>8)clearReading();
   if(clock)reset();
 }
 if(seek||cut)applyFloor(arena.name||next?.[1]||'');

 render();
},250);
let rawBars=[0,0];
function measureBars(data,classic=false){
 // The water can continue the green bar all the way to the right, and
 // lime flashes can cover its end. Check the blue component as well.
 const underwater=val('stage')==='UNDERSEA_PLANT';
 function scan(y,orange){
 const runs=[];
 for(let j=y-2;j<=y+2;j++){
 let end=0,gap=0,greenSum=0,greenCount=0;
 for(let x=205;x<336;x++){
 let i=(480*j+x)*4,r=data[i],g=data[i+1],b=data[i+2];
 // At full life the outermost orange pixel blends with the background.
 // Accept the weaker edge only when the previous pixel is already filled.
 const edge=x===335&&end===131;
 // Older 4:3 captures have a dark, blue-green lower gauge. Compare it
 // to its own leading pixels so a brighter turquoise background ends the run.
 const green=classic&&!underwater?g>b-12&&(!greenCount||g<=greenSum/greenCount+28):
   underwater?g>b*1.35&&b>g*.23:g>b*1.15;
 const match=orange?r>65&&r>g*1.25&&g>b+(edge?12:22)&&g>28:
   g>60&&g>r*1.45&&green;
 if(match&&!orange&&x<213){greenSum+=g;greenCount++}
 if(match){end=x-203;gap=0}
 else if(++gap>=3)break;
 }
 runs.push(end);
 }
 return runs.sort((a,b)=>a-b)[2];
 }
 let a=scan(22,true),b=scan(33,false);
 // A few rows of production borders can shift the thin lower bar.
 if(classic){
   for(const offset of [2,-2,4,-4]){
     if(a<5)a=scan(22+offset,true);
     const lower=scan(33+offset,false);
     if(b<5&&lower>=5)b=lower;
   }
 }
 return {raw:[a,b].map(n=>Math.min(100,Math.round(n*100/132))),good:a>=5&&b>=5};
}
function bars(data){
 const {raw,good}=measureBars(data);rawBars=raw;
 return good?raw:null;
}
function observe(pair){
 if(!pair){stable=0;return;}
 if(!last||pair.some((v,i)=>Math.abs(v-last[i])>2)){stable=1;last=pair;changeStarted=t;return}
 if(++stable<2)return;
 const prev=haveBars()&&!roundInfo.changingView?life:null;
 roundInfo.changingView=false;
 if(prev&&pair.some((v,i)=>v>prev[i]+4)&&stable<5)return;
 life=pair;seen=Date.now();barTime=t;
 let protectedSide;
 if(prev&&!pair.some((v,i)=>v>prev[i]+4))protectedSide=registerImpact(pair,prev);
 else {roundInfo.impactBase=pair;if(prev)clearAction()}
 trackMoveLife(pair,prev,protectedSide);
 watchQuiet(pair,prev);
}
let decoding=false;
const canvas=document.createElement('canvas');canvas.width=480;canvas.height=270;
const ctx=canvas.getContext('2d',{willReadFrequently:true});
// A 4:3 cabinet HUD uses the middle 360 columns of the 480-wide widescreen
// reference. Preserve the height and scale both axes equally for each view.
function viewFrame(image,r,local){
 const w=local?image.videoWidth:image.width,h=local?image.videoHeight:image.height;
 const c=local?r.c:{x:r.x/innerWidth,y:r.y/innerHeight,w:r.w/innerWidth,h:r.h/innerHeight};
 const width=r.classic?360:480,offset=(480-width)/2;
 ctx.clearRect(0,0,480,270);
 ctx.drawImage(image,w*c.x,h*c.y,w*c.w,h*c.h,offset,0,width,270);
 const box=$('cast');
 const shown=!local&&!box.hidden&&!box.style.visibility;
 const visible=ctx.getImageData(0,0,480,270).data;
 if(shown){
   const b=box.getBoundingClientRect();
   ctx.clearRect(offset+(b.left-r.x)*width/r.w-3,(b.top-r.y)*270/r.h-3,b.width*width/r.w+6,b.height*270/r.h+6);
 }
 const data=shown?ctx.getImageData(0,0,480,270).data:visible;
 const measured=measureBars(data,r.classic);
 const raw=r.flip?measured.raw.slice().reverse():measured.raw;
 const word=Vision.resultText(data),lights=Vision.lights(data);
 return {data,raw,pair:measured.good?raw:null,flip:r.flip,side:r.side,card:Briefing.read(visible),
   hud:Vision.melee(visible),ready:Vision.roundReady(visible),seconds:readClock(data),
   word:r.flip&&word==='win'?'lose':r.flip&&word==='lose'?'win':word,lights:r.flip?lights.slice().reverse():lights};
}
// Compare the gauges in player order, never count a shared event twice.
function combineViews(frames){
 const [view,other]=frames;
 if(!other)return view;
 const combined={...view};
 combined.ready=view.ready||other.ready;
 combined.hud={close:view.hud.close||other.hud.close,hit:view.hud.hit||other.hud.hit};
 combined.lights=view.lights.map((n,i)=>Math.max(n,other.lights[i]));
 combined.seconds=view.seconds??other.seconds;
 if(!view.word||view.word==='replay')combined.word=other.word||view.word;
 else if(other.word&&other.word!=='replay'&&view.word!==other.word)combined.word=null;
 if(!view.pair&&other.pair){
   combined.raw=other.raw;combined.pair=other.pair;
 }else if(view.pair&&other.pair&&view.pair.some((n,i)=>Math.abs(n-other.pair[i])>5)){
   // Conflicting HUDs (flash, edit or cuts between matches). Hold the last
   // score rather than announcing an apparent hit or a false KO.
   combined.raw=[0,0];combined.pair=null;
 }else if(!view.pair&&!other.pair&&view.raw.every(n=>n===0))combined.raw=other.raw;
 if(view.card===null&&other.card!==null&&!combined.pair)combined.card=other.card;
 if(combined.pair&&view.card!==null&&other.card===null)combined.card=null;
 return combined;
}
function readDisplay(image,local=false){
 const views=Playback.sampleViews();
 if(views.some(r=>r.w<=0||r.h<=0))return;
 const v=combineViews(views.map(r=>viewFrame(image,r,local)));
 if(testing)window.debugFrame=[views.length,v.raw,v.seconds];
 return detect(v.data,v.hud,v.card,v.ready,v);
}
bridge?.addEventListener('message',async e=>{
 if(e.data&&typeof e.data==='object'){
   if(e.data.peakId!=null){SpeechOutput.reply(e.data);return}
   if(e.data.catalog===listingId){
     libraryVideos=e.data.videos||[];
     if(!referenceOpen)libraryVideos.sort((a,b)=>Links.card(b.id).filter(Boolean).length-Links.card(a.id).filter(Boolean).length);
     displayVideos();
     if(testing)bridge.postMessage({found:libraryVideos.length,known:libraryVideos.filter(x=>Links.card(x.id)[0]).length});
     if(!libraryVideos.length)text('libraryStatus','公開動画を取得できませんでした。動画のURLを直接貼り付けてください。');
   }
   return;
 }
 if(decoding||Playback.local||Playback.editing||!playing||$('mapDialog').open||$('library').open)return;
 decoding=true;
 try{
 const reading=arena,revision=Playback.revision;
 let img=new Image();img.src='data:image/jpeg;base64,'+e.data;await img.decode();
 if(!playing||reading!==arena||revision!==Playback.revision||Playback.local||Playback.editing||$('mapDialog').open||$('library').open)return;
 const box=$('cast'),shown=!box.hidden&&!box.style.visibility;
 const card=readDisplay(img);
 box.style.visibility='';
 // Let the next frame expose the objective if an earlier call covered it.
 if(card===''&&shown&&$('autoStage').checked&&!arena.name&&!arena.uncover&&!caption.moving){
   arena.uncover=true;box.style.visibility='hidden';
   setTimeout(()=>{box.style.visibility=''},550);
 }
 }finally{decoding=false}
});
render();
if(bridge){$('matrixRow').hidden=false;refreshMatrix();setInterval(refreshMatrix,2000)}

if(location.hash.startsWith('#url='))acceptURL(new URLSearchParams(location.hash.slice(1)).get('url'));
