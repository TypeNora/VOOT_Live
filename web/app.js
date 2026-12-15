'use strict';
const $=id=>document.getElementById(id), val=id=>$(id).value.trim(), text=(id,s)=>setIfChanged($(id),'textContent',String(s));
function setIfChanged(el,key,value){if(el[key]!==value)el[key]=value;return value}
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
 delete $('matrixStatus').dataset.missing;
 $('matrixStatus').classList.remove('invalid');
}
function stageOverride(me,foe,stage){
 const a=aliases.get(me),b=aliases.get(foe);
 if(!a||!b||!stage)return null;
 const value=pairPoints[a]?.[stage]?.[b],reverse=pairPoints[b]?.[stage]?.[a];
 return value??(reverse==null?null:-reverse);
}
async function refreshMatrix(){
 if(matrixBusy||matrixDialog.open||$('openMatrix').disabled)return;
 const generation=matrixGeneration;
 matrixBusy=true;
 try{
   const res=await fetch('/stage-table',{cache:'no-store'});
   if(!res.ok)throw new Error('相性表を読み込めません');
   const data=await res.json(),signature=JSON.stringify(data);
   if(generation===matrixGeneration){
     $('matrixStatus').dataset.missing=String(data.missing===true);
     if(matrixSignature!==signature)updateMatrix(data);
   }
 }catch(e){
   if(generation!==matrixGeneration)return;
   $('matrixStatus').classList.add('invalid');
   text('matrixStatus',(e instanceof TypeError?'相性表を確認中です':e.message)+(Object.keys(stagePoints).length?'。前回の値を使用':'。補正なし'));
   matrixSignature='';
 }finally{matrixBusy=false}
}
// The Excel workbook stays the single source for both the app and external edits.
const matrixDialog=$('matrixDialog'),matrixDraft=new Map(),commonSheet='ステージ相性';
let matrixBook=null,matrixSaving=false,matrixGeneration=0;
options($('matrixStage'),stages.map(s=>s.name));
options($('matrixPilot'),shortNames);
function updateMatrix(data){
 acceptMatrix(data);matrixSignature=JSON.stringify(data);
 roundInfo.deploymentChanged=true;render();
}
function matrixStatus(message,state){
 const count=matrixDraft.size;
 $('closeMatrix').disabled=matrixSaving;
 $('resetMatrix').disabled=matrixSaving||!count;
 $('saveMatrix').disabled=matrixSaving||!count||$('matrixInput')?.getAttribute('aria-invalid')==='true';
 $('matrixEditStatus').dataset.state=state||(count?'dirty':'');
 text('matrixEditStatus',message||(count?'黄色の線が変更箇所です。'+count+'マスをまとめて保存できます。':
   'マスを押して点数を入力します。空欄で自動計算に戻ります。'));
}
const matrixKey=(tab,stage,pilot)=>[tab,stage,pilot].join('|');
function matrixValue(tab,stage,pilot){
 const edit=matrixDraft.get(matrixKey(tab,stage,pilot));
 if(edit)return edit[3];
 return (tab===commonSheet?matrixBook.rows:matrixBook.pairs[tab])[stage][pilot]??null;
}
function matrixCell(tab,stage,pilot){
 const n=matrixValue(tab,stage,pilot);
 if(n!=null)return {value:n,source:'入力値'};
 if(tab===commonSheet)return {value:0,source:'未入力'};
 const reverse=matrixValue(pilot,stage,tab);
 if(reverse!=null)return {value:-reverse,source:'逆側から'};
 const diff=(matrixValue(commonSheet,stage,tab)??0)-(matrixValue(commonSheet,stage,pilot)??0);
 return {value:Opening.round(diff),source:'共通点の差'};
}
const matrixNumber=n=>n>0?'+'+n:String(n);
function paintMatrixCell(btn,tab,stage,pilot){
 const {value,source}=matrixCell(tab,stage,pilot),auto=source!=='入力値';
 btn.textContent=auto&&!value?'—':matrixNumber(value);
 btn.classList.toggle('plus',value>0);
 btn.classList.toggle('minus',value<0);
 btn.classList.toggle('auto',auto);
 btn.classList.toggle('changed',matrixDraft.has(matrixKey(tab,stage,pilot)));
 btn.title=stage+'　'+tab+' ／ '+pilot+'　'+matrixNumber(value)+'点（'+source+'）';
 btn.setAttribute('aria-label',btn.title);
}
function showMatrixScore(){
 const tab=val('matrixSheet'),stage=val('matrixStage'),pilot=val('matrixPilot');
 const {value,source}=matrixCell(tab,stage,pilot);
 $('matrixPreview').className=value>0?'plus':value<0?'minus':'';
 text('matrixPreview',source+'　'+matrixNumber(value)+'点');
 $('swapMatrix').disabled=tab===commonSheet||tab===pilot;
}
function selectMatrix(stage,pilot,scroll=true){
 $('matrixStage').value=stage;$('matrixPilot').value=pilot;
 const table=$('matrixTable'),r=stages.findIndex(s=>s.name===stage)+1,c=shortNames.indexOf(pilot)+1;
 for(const node of table.querySelectorAll('.selected'))node.classList.remove('selected');
 const btn=table.rows[r].cells[c].firstElementChild;
 for(const n of [table.rows[r].cells[0],table.rows[0].cells[c],btn])n.classList.add('selected');
 if(scroll)btn.scrollIntoView({block:'nearest',inline:'nearest'});
 showMatrixScore();
}
function editMatrixCell(btn,tab,stage,pilot){
 if(matrixSaving)return;
 selectMatrix(stage,pilot,false);
 const key=matrixKey(tab,stage,pilot),prior=matrixDraft.get(key);
 const original=(tab===commonSheet?matrixBook.rows:matrixBook.pairs[tab])[stage][pilot]??null;
 const input=document.createElement('input');
 input.id='matrixInput';input.autocomplete='off';
 input.setAttribute('aria-label',stage+'　'+tab+' ／ '+pilot+'の点数');
 input.setAttribute('aria-describedby','matrixEditStatus');
 input.value=matrixValue(tab,stage,pilot)??'';
 input.placeholder='自動';
 function preview(entry){
   if(entry)matrixDraft.set(key,entry);else matrixDraft.delete(key);
   paintMatrixCell(btn,tab,stage,pilot);showMatrixScore();
 }
 input.oninput=()=>{
   const raw=input.value.normalize('NFKC').trim().replace('−','-');
   const n=raw===''?null:Number(raw);
   const valid=n===null||/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)&&Number.isFinite(n);
   input.setAttribute('aria-invalid',String(!valid));
   if(!valid){
     preview(prior);matrixStatus('点数は +5、-2、0 などの数値か空欄にしてください。','error');return;
   }
   preview(n===original?null:[tab,stage,pilot,n]);matrixStatus();
 };
 input.onkeydown=e=>{
   if(e.isComposing||!['Escape','Enter'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();
   if(e.key==='Escape'){preview(prior);input.removeAttribute('aria-invalid');matrixStatus()}
   if(input.getAttribute('aria-invalid')!=='true')btn.focus({preventScroll:true});
 };
 input.onblur=()=>{
   input.remove();
   if(input.getAttribute('aria-invalid')==='true')matrixStatus('数値を読み取れなかったため、このマスを入力前の値に戻しました。','error');
 };
 btn.parentElement.append(input);input.focus({preventScroll:true});input.select();
}
function drawMatrix(){
 const table=$('matrixTable'),tab=val('matrixSheet'),common=tab===commonSheet;
 text('matrixPilotLabel',common?'機体':'相手');
 text('matrixHint',common?'行はステージ、列は機体です。相手別の点数がないときは、自機と相手の共通点の差を使います。':
   '行はステージ、列は相手です。有利ならプラス、不利ならマイナス、互角なら0。薄い数字は自動計算です。');
 table.replaceChildren();
 const head=table.createTHead().insertRow(),body=table.createTBody();
 function header(row,label,scope,title=label){
   const th=document.createElement('th');
   th.scope=scope;th.textContent=label;th.title=title;row.append(th);
 }
 const compact={'ライデン':'ライ','テンパチ':'108','エンジェ':'エン','ストライカー':'ST','バトラー':'BT','コマンダー':'C','サイファー':'サイ'};
 header(head,common?'ステージ ＼ 機体':'ステージ ＼ 相手','col');
 for(const name of shortNames)header(head,compact[name]||name,'col',name);
 for(const {name} of stages){
   const row=body.insertRow();header(row,name,'row');
   for(const pilot of shortNames){
     const btn=document.createElement('button');btn.type='button';
     paintMatrixCell(btn,tab,name,pilot);
     btn.onclick=()=>editMatrixCell(btn,tab,name,pilot);
     row.insertCell().append(btn);
   }
 }
 selectMatrix(val('matrixStage'),val('matrixPilot'));matrixStatus();
}
function currentMatrix(){
 const me=aliases.get(val('me')),foe=aliases.get(val('foe'));
 const byRival=!!matrixBook.pairs?.[me];
 $('matrixSheet').value=byRival?me:commonSheet;
 $('matrixPilot').value=(byRival?foe:me)||shortNames[0];
 $('matrixStage').value=val('stage')||stages[0].name;
 $('currentMatrix').disabled=!me&&!val('stage');
 drawMatrix();
}
function receiveMatrix(data,saved=false){
 $('openMatrix').disabled=false;matrixSaving=false;
 try{
   updateMatrix(data);
 }catch(e){
   if(saved)matrixStatus(e.message,'error');
   else{$('matrixStatus').classList.add('invalid');text('matrixStatus',e.message)}
   return;
 }
 matrixBook=data;
 const count=matrixDraft.size;matrixDraft.clear();
 if(saved){
   drawMatrix();
   const active=val('me')&&val('foe')&&val('stage');
   const note=!active?'両機とステージが決まると評価に反映します。':
     override('map')!=null?'現在は手動のステージ補正を優先しています。空欄にすると表の点数を使います。':
     '現在の対戦　'+gainLabel('ステージ相性',stageOverride(machine('me'),machine('foe'),val('stage'))??
       Opening.forMatch(machine('me'),machine('foe'),val('stage'),stagePoints).map);
   matrixStatus(count+'マスを保存しました。'+note,'saved');return;
 }
 const select=$('matrixSheet');
 select.replaceChildren(new Option('共通点',commonSheet));
 if(Object.keys(data.pairs||{}).length)options(select,shortNames);
 matrixDialog.showModal();currentMatrix();
}
function closeMatrix(){
 if(matrixSaving||matrixDraft.size&&!confirm('保存していないステージ相性の変更を破棄して閉じますか？'))return;
 matrixDraft.clear();matrixBook=null;matrixDialog.close();refreshMatrix();
}
$('openMatrix').onclick=()=>{
 if(!bridge)return;
 matrixGeneration++;$('openMatrix').disabled=true;bridge.postMessage({editMatrix:true});
};
$('openMatrixExcel').onclick=()=>bridge?.postMessage({openStageTable:true});
$('closeMatrix').onclick=closeMatrix;
matrixDialog.oncancel=e=>{e.preventDefault();closeMatrix()};
$('matrixSheet').onchange=drawMatrix;
$('matrixPilot').onchange=$('matrixStage').onchange=()=>selectMatrix(val('matrixStage'),val('matrixPilot'));
$('currentMatrix').onclick=currentMatrix;
$('swapMatrix').onclick=()=>{
 const tab=val('matrixSheet');$('matrixSheet').value=val('matrixPilot');$('matrixPilot').value=tab;drawMatrix();
};
$('resetMatrix').onclick=()=>{matrixDraft.clear();drawMatrix()};
$('saveMatrix').onclick=()=>{
 if(!bridge||$('saveMatrix').disabled)return;
 matrixSaving=true;matrixStatus('保存しています…');
 bridge.postMessage({saveMatrix:{revision:matrixBook.revision,changes:[...matrixDraft.values()]}});
};
// Keep edits in the dialog until the host has saved both cells of each pair.
const diagramDialog=$('diagramDialog'),diagramEdits=new Map();
let loadedScores=[],diagramRevision='',diagramSaving=false;
for(const id of ['diagramMe','diagramFoe'])options($(id),Opening.names);
function pairKey(a,b){return a<b?a+'|'+b:b+'|'+a}
function diagramPair(a,b){
 const edit=diagramEdits.get(pairKey(a,b));
 if(!edit)return Opening.forMatch(a,b,'');
 const left=a===edit[0]?edit[2]:100-edit[2];
 return {left:left/10,right:(100-left)/10,match:2*left-100};
}
function diagramStatus(message,state){
 const n=diagramEdits.size,invalid=$('diagramInput')?.getAttribute('aria-invalid')==='true';
 $('saveDiagram').disabled=!n||!diagramRevision||diagramSaving||invalid;
 $('resetDiagram').disabled=!n||diagramSaving;
 $('closeDiagram').disabled=diagramSaving;
 $('diagramStatus').dataset.state=state||(n?'dirty':'');
 text('diagramStatus',message||(!diagramRevision?'閲覧用です。編集には本体で機体相性.csv を読み込んでください。':
   n?n+'組を変更中。黄色の線が変更箇所です。保存すると実況に反映されます。':
   '0〜10を小数第1位まで入力できます。評価点 ＝（自機の相性値 − 相手の相性値）× 10'));
}
function showDiagramScore(me,foe){
 const {left,right,match}=diagramPair(me,foe);
 const score=$('diagramScore');
 score.className=match>0?'plus':match<0?'minus':'even';
 score.textContent=left+' 対 '+right+'　'+(match?'自機 '+signedPoints(match):'互角（0点）');
}
function selectDiagram(me,foe,scroll=true){
 $('diagramMe').value=me;$('diagramFoe').value=foe;
 showDiagramScore(me,foe);
 const table=$('diagramTable'),r=Opening.names.indexOf(me)+1,c=Opening.names.indexOf(foe)+1;
 for(const n of table.querySelectorAll('.selected,.paired'))n.classList.remove('selected','paired');
 const cell=table.rows[r].cells[c].firstElementChild;
 for(const n of [table.rows[r].cells[0],table.rows[0].cells[c],cell])n.classList.add('selected');
 if(r!==c)table.rows[c].cells[r].firstElementChild.classList.add('paired');
 if(scroll)cell.scrollIntoView({block:'nearest',inline:'nearest'});
}
function paintDiagramCell(btn,a,b){
 const {left,right,match}=diagramPair(a,b);
 for(const kind of ['plus','minus','even'])btn.classList.remove(kind);
 btn.classList.add(match>0?'plus':match<0?'minus':'even');
 btn.classList.toggle('changed',diagramEdits.has(pairKey(a,b)));
 btn.textContent=a===b?'—':String(left);
 btn.title=abbreviated(a)+' '+left+' 対 '+right+' '+abbreviated(b)+'　'+signedPoints(match);
 btn.setAttribute('aria-label',btn.title);
}
function editDiagramCell(btn,a,b){
 selectDiagram(a,b,false);
 if(a===b||!diagramRevision||diagramSaving)return;
 const key=pairKey(a,b),prior=diagramEdits.get(key),original=Opening.forMatch(a,b,'');
 const reverse=$('diagramTable').querySelector('button.paired');
 const input=document.createElement('input');
 input.id='diagramInput';input.inputMode='decimal';input.autocomplete='off';
 input.setAttribute('aria-label',a+' 対 '+b+' の相性値');
 input.setAttribute('aria-describedby','diagramStatus');
 input.value=btn.textContent;
 function preview(edit){
   if(edit)diagramEdits.set(key,edit);else diagramEdits.delete(key);
   paintDiagramCell(btn,a,b);paintDiagramCell(reverse,b,a);showDiagramScore(a,b);
 }
 input.oninput=()=>{
   const raw=input.value.normalize('NFKC').trim();
   const valid=/^(?:10(?:\.0)?|[0-9](?:\.[0-9])?)$/.test(raw);
   input.setAttribute('aria-invalid',String(!valid));
   if(!valid){
     preview(prior);
     diagramStatus('0〜10の数字を小数第1位まで入力してください。','error');return;
   }
   // Work in tenths so that even 9.9 and 0.1 always total exactly 10.
   const v=Math.round(Number(raw)*10);
   preview(v===original.left*10&&100-v===original.right*10?null:[a,b,v]);
   diagramStatus();
 };
 input.onkeydown=e=>{
   if(e.isComposing||!['Escape','Enter'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();
   if(e.key==='Escape'){preview(prior);input.removeAttribute('aria-invalid');diagramStatus()}
   if(input.getAttribute('aria-invalid')!=='true')btn.focus({preventScroll:true});
 };
 input.onblur=()=>{
   input.remove();
   if(input.getAttribute('aria-invalid')==='true')diagramStatus('入力範囲外のため、この組は入力前の値に戻しました。','error');
 };
 btn.parentElement.append(input);
 input.focus({preventScroll:true});input.select();
}
function drawDiagram(){
 const table=$('diagramTable'),names=Opening.names;
 const short={'ライデン':'ライ','サイファー':'サイ','アファームドBT':'BT','アファームドC':'C','アファームドST':'ST','エンジェラン':'エン','10／80SP':'108'};
 table.replaceChildren();
 const head=table.createTHead().insertRow(),body=table.createTBody();
 function header(row,name,col){
   const th=document.createElement('th');
   th.scope=col?'col':'row';th.title=name;
   th.textContent=col&&short[name]||abbreviated(name);
   row.append(th);
 }
 header(head,'自機 ＼ 相手',true);
 for(const name of names)header(head,name,true);
 for(const a of names){
   const row=body.insertRow();header(row,a,false);
   for(const b of names){
     const btn=document.createElement('button');btn.type='button';
     paintDiagramCell(btn,a,b);
     btn.onclick=()=>editDiagramCell(btn,a,b);
     row.insertCell().append(btn);
   }
 }
 text('diagramSource',ScoreData.current?'機体相性.csv':'標準設定');
 selectDiagram(val('diagramMe'),val('diagramFoe'));
 diagramStatus();
}
function openDiagram(){
 const known=val('me')&&val('foe');
 $('currentPair').disabled=!known;
 const useLive=this===$('viewDiagram')&&known;
 $('diagramMe').value=useLive?val('me'):'バルシリーズ';
 $('diagramFoe').value=useLive?val('foe'):'アファームドC';
 diagramDialog.showModal();
 drawDiagram();
}
function closeDiagram(){
 if(diagramSaving||diagramEdits.size&&!confirm('保存していない変更を破棄して閉じますか？'))return;
 diagramEdits.clear();diagramDialog.close();
}
$('resetDiagram').onclick=()=>{diagramEdits.clear();drawDiagram()};
$('saveDiagram').onclick=()=>{
 if(!bridge||$('saveDiagram').disabled)return;
 diagramSaving=true;diagramStatus('保存しています…');
 bridge.postMessage({saveDiagram:{revision:diagramRevision,pairs:[...diagramEdits.values()]}});
};
function savedDiagram(data){
 if(!diagramSaving)return;
 diagramSaving=false;
 if(data.diagramSaveError){diagramStatus(data.diagramSaveError,'error');return}
 const n=diagramEdits.size;
 diagramEdits.clear();
 const tables=loadedScores.map(t=>t.file==='機体相性.csv'?data.diagramSaved:t);
 if(useScoreTables(tables,data.diagramRevision))diagramStatus(n+'組を機体相性.csv に保存し、評価に反映しました。','saved');
 else diagramStatus('保存した相性表を読み込めません。評価基準を再読み込みしてください。','error');
}
$('openDiagram').onclick=$('viewDiagram').onclick=openDiagram;
$('closeDiagram').onclick=closeDiagram;
diagramDialog.oncancel=e=>{e.preventDefault();closeDiagram()};
$('diagramMe').onchange=$('diagramFoe').onchange=()=>selectDiagram(val('diagramMe'),val('diagramFoe'));
$('diagramSwap').onclick=()=>selectDiagram(val('diagramFoe'),val('diagramMe'));
$('currentPair').onclick=()=>{if(val('me')&&val('foe'))selectDiagram(val('me'),val('foe'))};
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
const fields={motion:'相手の状態',gauge:'相手の攻撃',myGauge:'自機の攻撃',sec:'残り秒数',dist:'距離',mine:'自分の弾数',theirs:'相手の弾数',bullets:'弾・使用技'};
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
 }else if(k.value==='bullets') c.innerHTML='<input placeholder="例：敵マイン">';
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
 manual.add('me');manual.add('foe');choose('me',canonical(a));choose('foe',canonical(b));choose('stage',s);
 $('autoStage').checked=false;changedCard();clearReading();load(k);
};
// Manual edits share one on-screen notice, separate from narration and history.
function changedCard(){
 const r=roundInfo;
 if(!vid||!playing||r.done||r.replay||r.finish||!(r.started||arena.inBattle||haveBars())){
   newMatch();return;
 }
 delete r.selectedMove;delete r.quickActions;delete r.moveInput;delete r.waitingMove;
 delete r.assessment;delete r.gains;gainEpoch++;Playback.clearSamples();
 camera.told=abbreviated(machine('me'));camera.changed=false;
 const now=performance.now();
 if(!(r.noticeFrom<=now&&now<r.noticeUntil))r.noticeFrom=now+2000;
 r.noticeUntil=now+6000;
}
function cardNotice(){
 const r=roundInfo;
 if(!r.noticeUntil||r.done||r.replay||r.finish||!vid)return;
 const now=performance.now();
 if(now<r.noticeFrom||now>=r.noticeUntil)return;
 const en=val('language')==='en';
 const sides=['me','foe'].map(id=>en?EnglishCast.pilot(machine(id)):machine(id));
 const stage=val('stage').replaceAll('_',' ');
 if(!stage&&!sides.some(Boolean))return;
 return {label:en?'Match updated':'対戦情報を更新',
   text:[sides.map(n=>n||'？').join(' vs '),stage].filter(Boolean).join(' ／ ')};
}
for(const id of ['me','foe'])$(id).onchange=()=>{if(val(id))manual.add(id);else manual.delete(id);changedCard();load(key())};
// PLAYER stays the upper gauge. The button changes the selected viewpoint
// and the two machines, not the pixels or the video's playback position.
let camera={};
const drafts=new Map();
$('swap').onclick=()=>swapView(false);
function swapView(automatic){
 if(!val('me')&&!val('foe'))return;
 if(dirty)drafts.set(key(),{match:val('match'),map:val('map'),hp:val('hp'),rules:rules()});
 for(const [a,b] of [['me','foe'],['mine','theirs'],['myGauge','gauge']]){
   const v=val(a);$(a).value=val(b);$(b).value=v;
 }
 if(!automatic)for(const id of ['me','foe'])manual.add(id);
 if(automatic&&manual.has('me')!==manual.has('foe')){
   const held=manual.has('me')?'foe':'me';manual.clear();manual.add(held);
 }
 $('motion').value='';
 $('bullets').value=val('bullets').replace(/(^|[、,，])(\s*)(自機|自分|自|敵機|相手|敵)/gu,
   (_,sep,space,side)=>sep+space+(side.startsWith('自')?'敵':'自'));
 camera={id:vid,switched:!camera.switched,seat:camera.seat==null?undefined:1-camera.seat,
   autoFlip:automatic?!camera.autoFlip:camera.autoFlip,changed:!!vid};
 delete arena.fieldCheck;
 // A large change of viewpoint is not an attack. Start the next live
 // comparison from the new camera's first stable pair.
 if(life)life=[life[1],life[0]];
 last=null;stable=0;
 vision.clear();
 const old=roundInfo;
 newMatch(true);
 if(old.quickActions)roundInfo.quickActions=[old.quickActions[1],old.quickActions[0]];
 if(old.tally)roundInfo.tally=old.tally.slice().reverse();
 if(automatic){roundInfo.impactBase=life;roundInfo.moveLife=null;Playback.clearSamples()}
 // Keep the same round and clock when the operator corrects the sides.
 for(const k of ['barIntro','number','start','started','timerMoved','active','full','mark','introduced','dangerCalled','manualNumber','wasDamaged','awaitingStart','readyAt','openingUntil','openingSeconds','openingGuard','previousWinCalled'])roundInfo[k]=old[k];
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
function waitingForNames(){
 return !arena.inBattle&&arena.nameCheck?.slots.some((s,i)=>!s.confirmed&&!manual.has(i?'foe':'me'));
}
function viewpoint(call){
 if(waitingForNames())return call;
 if(!playing||!vid||!machine('me')||!($('commentary').checked||$('voice').checked)||Object.hasOwn(cupClips,vid)&&!camera.changed)return call;
 if(camera.id!==vid)camera={id:vid};
 const name=abbreviated(machine('me'));
 if((!camera.told||camera.told!==name||camera.changed)&&!['win','replay','last'].includes(call?.kind)&&
   (camera.changed||!['special','tech','impact','burst','change','edge','danger'].includes(call?.kind))){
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
 roundInfo.deploymentChanged=true;
 $('stage').value=name;
 if(!dirty)load(key());
 else{$('profiles').value='';render()}
}
// A positive briefing read takes precedence over chapter hints for this match.
// A new chapter, a seek or a different video must not inherit the old stage.
let arena={};
// After a manual reset, title and chapter hints from this source must not
// silently re-create the match the operator just removed.
let cardReset=null;
const screenCardOnly=()=>!!cardReset||Playback.dual;
const listedStage=()=>screenCardOnly()?'':Links.stage(vid,t);
$('resetCard').onclick=()=>{
 if(dirty)drafts.set(key(),{match:val('match'),map:val('map'),hp:val('hp'),rules:rules()});
 // The old dropdowns are never evidence. Briefing names can only be used
 // if the current picture independently confirms both players and stage.
 const live=playing&&vid&&!roundInfo.done&&!roundInfo.replay&&haveBars()&&arena.inBattle&&t>=arena.hudAt&&t-arena.hudAt<1.5;
 const roster=live&&arena.roster&&t-arena.roster.at<1.5?arena.roster:null;
 cardReset={waiting:true,at:t,roster,number:live?roundInfo.number:0,start:live?roundInfo.start:null};
 manual.clear();$('autoStage').checked=true;
 for(const id of ['me','foe','stage'])$(id).value='';
 camera={id:vid,switched:camera.switched,autoFlip:camera.autoFlip,seat:live?camera.seat:undefined};
 SpeechOutput.stop();Playback.resetMarks();
 clearReading();clearRoundReadings();newMatch();
 load(key());
};
function clearReading(){
 tracker.clear();
 arena={name:'',source:'',cardAt:-Infinity,hudAt:-Infinity,inBattle:false};
}
// Keep only the temporary name-ribbon patterns already measured for
// viewpoint changes. Never pair a title, manual setting or right tile
// with these patterns. Forget the association on a cut or new briefing.
function matchPlayers(view){
 const {ids,side}=view?.mark||{};
 if(!view?.pair||!ids?.every(Boolean)||view.word||view.ready)return;
 const order=side^Number(view.flip);
 if(!arena.roster&&arena.briefNames&&arena.name&&t>=arena.cardAt&&t-arena.cardAt<14){
   const names=arena.briefNames.slice();
   if(order)names.reverse();
   arena.roster={ids,names,stage:arena.name,at:t};
   delete arena.briefNames;
   return;
 }
 const known=arena.roster||cardReset?.roster;
 if(!known)return;
 const same=(i,j)=>ids[i].reduce((sum,n,k)=>sum+n*known.ids[j][k],0);
 const straight=Math.min(same(0,0),same(1,1)),cross=Math.min(same(0,1),same(1,0));
 if(Math.max(straight,cross)<.83||Math.abs(straight-cross)<.12){
   if(cardReset)cardReset.matches=0;
   return;
 }
 if(arena.roster){arena.roster.at=t;return}
 if(!cardReset||t<cardReset.at||t-cardReset.at>6)return;
 const i=order^Number(cross>straight);
 cardReset.matches=cardReset.order===i?cardReset.matches+1:1;
 cardReset.order=i;
 const stage=arena.name||tracker.name;
 if(cardReset.matches<2||!stage||stage!==known.stage)return;
 arena.roster=known;known.at=t;cardReset.roster=null;
 acceptMachines([known.names[i],known.names[1-i]]);
}
// A clip may start at READY or in play. The camera robot is in the
// foreground, even when this is the 2P tile. Never replace a known name.
function checkField(view){
 if(!playing||!vid||!view?.pair||view.word||roundInfo.done||roundInfo.replay||
    !view.data||view.pair.some(x=>x<=0)){
   delete arena.fieldCheck;return;
 }
 const found=['',''];
 for(const [i,id] of ['me','foe'].entries()){
   if(val(id)||manual.has(id))continue;
   const far=!!(i^Number(!!view.flip));
   const slots=arena.fieldCheck??=[{},{}];
   if(far&&(view.ready||view.hud?.close)){slots[i]={};continue}
   const slot=slots[i];
   if(slot.far===far&&t>=slot.at&&t-slot.at<.1)continue;
   const previous=slot.far===far&&t>slot.at&&t-slot.at<.7?slot.name:'';
   const name=CardNames.onField(view.data,far,previous);
   // Allow one flash to obscure the opponent without extending the window.
   if(far&&!name&&previous)continue;
   slots[i]={name,at:t,far};
   if(name&&name===previous)found[i]=name;
 }
 if(found.some(Boolean))acceptMachines(found);
}
clearReading();
function clearFloor(){clearReading();applyFloor('')}
// Only briefing frames carry reliable machine lettering. Cabinet capture may
// be letterboxed at 4:3 or have an entire widescreen image squeezed into it.
// The name plates are in cabinet order. The top PLAYER gauge always
// belongs to the camera robot, including orange (2P) recordings.
function briefingSeat(data,names){
 let green=0,orange=0;
 for(let y=72;y<122;y++)for(let x=183;x<293;x++){
   const k=(480*y+x)*4,r=data[k],g=data[k+1],b=data[k+2];
   if(g>135&&g>r*1.5&&b<g*.85)green++;
   if(r>150&&g>55&&r>g*1.2&&b<g*.65)orange++;
 }
 if(orange>125&&orange>green*2)return 1;
 if(green>125&&green>orange*2)return 0;
 // Faded transition. Only use a registered pairing when both names agree.
 const known=screenCardOnly()?[]:Links.card(vid);
 if(known[0]&&known[1]&&known[0]!==known[1]){
   if(names[0]===known[1]&&names[1]===known[0])return 1;
   if(names[0]===known[0]&&names[1]===known[1])return 0;
 }
 return null;
}
function cardFrom(data,flip){
 const card=Briefing.read(data);
 if(card===null)return {card};
 const names=[CardNames.read(data,0),CardNames.read(data,1)];
 const source=briefingSeat(data,names);
 const seat=source==null?null:(source^Number(!!flip));
 if(seat??camera.seat??Number(!!flip))names.reverse();
 return {card,names,seat};
}
function acceptMachines(names){
 if(!names)return;
 let changed=false;
 for(const [i,id] of ['me','foe'].entries()){
   const v=names[i];
   if(!v||manual.has(id)||!machines.includes(v)||val(id)===v)continue;
   $(id).value=v;changed=true;
 }
 if(changed){
   delete roundInfo.selectedMove;
   if(!dirty)load(key());else render();
 }
}
// The two portraits appear before their name strips. Require agreement
// across separate video frames and do not read a chapter hint aloud here.
function confirmCardNames(names,seat){
 if(!names)return;
 const state=arena.nameCheck??={slots:[{},{}],seat};
 if(state.seat!==seat&&seat!=null){
   state.slots=[{},{}];state.seat=seat;
 }
 for(const [i,name] of names.entries()){
   const slot=state.slots[i];
   if(slot.confirmed)continue;
   if(!name){slot.name='';continue}
   if(slot.name!==name||t<slot.at||t-slot.at>1.2){
     slot.name=name;slot.at=t;
   }else if(t-slot.at>=.1)slot.confirmed=name;
 }
 const pair=state.slots.map(slot=>slot.confirmed||'');
 if(pair.every(Boolean))arena.briefNames=pair.slice();
 acceptMachines(pair);
}
function clearAutomaticCard(id,releaseManual=false){
 if(releaseManual){manual.clear();$('autoStage').checked=true}
 const next=screenCardOnly()?[]:Links.card(id);
 for(const [i,slot] of ['me','foe'].entries()){
   if(!manual.has(slot))$(slot).value=(camera.switched?next[1-i]:next[i])||'';
 }
 if($('autoStage').checked)$('stage').value='';
 if(!dirty)load(key());
}
function changeRegion(){
 if(cardReset)cardReset.roster=null;
 delete arena.roster;delete arena.briefNames;delete arena.nameCheck;delete arena.fieldCheck;
 if(Playback.dual){
   // Drop automatic values that might have come from the other screen.
   clearReading();clearAutomaticCard(vid);
 }
 // Keep the current match and manual corrections. Drop just the old pixels.
 tracker.clear();vision.clear();perimeter.clear();stable=0;last=null;delete arena.plates;
 if(!arena.inBattle){arena.cardAt=-Infinity;arena.cardStart=undefined}
 delete arena.uncover;delete arena.nameProbe;
 Playback.clearSamples();
 render();
}
function identifyStage(data,pair,card,names,seat){
 const listed=listedStage();
 if(card!==null){
   if(cardReset){cardReset.roster=null;cardReset.number=0;cardReset.start=null;cardReset.live=false}
   if(arena.inBattle||t-arena.cardAt>2||t<arena.cardAt){
     const nextMatch=arena.inBattle;
     Playback.clearRounds();
     clearReading();
     arena.cardStart=t;
     if(nextMatch){
       clearAutomaticCard(vid,true);
       camera.told='';camera.changed=false;
     }
     if(roundInfo.started||life||roundInfo.assessment?.live||roundInfo.finish){
       clearRoundReadings();newMatch();
     }
   }
   arena.cardAt=t;
   if(card){arena.name=card;arena.source='ブリーフィング'}
   if(seat!=null&&!manual.has('me')&&!manual.has('foe'))camera.seat=seat;
   confirmCardNames(names,seat);
   applyFloor(arena.name||listed);
   return;
 }
 if(!pair)return;
 // A long transition may include an edited-out briefing.
 if(arena.inBattle&&t-arena.hudAt>18&&pair.every(n=>n>=97)){
   clearReading();clearAutomaticCard(vid);applyFloor(listed);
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

$('stage').onchange=()=>{changedCard();$('autoStage').checked=false;clearEdge();clearReading();load(key())};
$('autoStage').onchange=()=>{clearEdge();clearReading();applyFloor(listedStage());render()};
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
 for(const option of current.options)setIfChanged(option,'disabled',+option.value>roundLimit());
 setIfChanged(current,'value',r.manualNumber?String(r.number):'');
 for(const id of ['autoTime','sec'])setIfChanged($(id),'disabled',untimed);
}
$('roundLimit').onchange=()=>{
 if(roundInfo.number>roundLimit())roundInfo.number=roundLimit();
 render();
};
$('roundNumber').oninput=()=>{
 const n=+val('roundNumber');
 if(n&&roundInfo.done&&n!==roundInfo.number)beginRound(n,roundInfo.winner);
 if(n){
   Playback.renumber(roundInfo.number,n,roundInfo.start);
   roundInfo.number=n;
 }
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
 for(const s of cardReset?.live?[]:segments){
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
   state[id].launchedMoves=recentMoves(i,'launch');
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
// Only a running round needs range and countdown commentary. Reuse playback
// time, so pausing a video or receiving several frames cannot advance the check.
function battleInProgress(r){
 return playing&&vid&&!endedVideo&&!cardReset?.waiting&&r.started&&r.timerMoved&&
   !r.awaitingStart&&!r.pendingEnd&&!r.replay&&!r.done&&!r.finish;
}
// Keep at most two references to existing frames until the next check. Do not
// run the digit matcher on every capture or count the same instant twice.
function collectBattleFrame(data,clockVisible){
 const r=roundInfo;
 if(!battleInProgress(r))return;
 r.clockVisible=clockVisible;
 if(!data){r.rangeFrame=r.previousFrame=null;return}
 r.battleHudAt=t;
 if(val('dist')!==''||!val('me')||!val('foe'))return;
 if(r.rangeFrame?.at!==t)r.previousFrame=r.rangeFrame;
 r.rangeFrame={at:t,data};
}
function readBand(frame){
 const hint={};
 const band=PositionPoints.band(Vision.readDistance(frame.data,hint),hint);
 return band?{band,contact:band===1&&hint.color==='blue'}:null;
}
function trackDistance(r){
 const latest=r.rangeFrame,previous=r.previousFrame;
 r.rangeFrame=r.previousFrame=null;
 const last=r.distanceRead;
 r.distanceRead=null;
 if(!latest||t<latest.at||t-latest.at>.8)return;
 const current=readBand(latest);
 if(!current)return;
 // A change needs agreement from a second recent picture. A blank, an
 // ambiguous colour or a single frame cannot renew the old on-screen label.
 if(!last||last.band!==current.band||last.contact!==current.contact){
   if(!previous||previous.at>=latest.at||latest.at-previous.at>.8)return;
   const other=readBand(previous);
   if(other?.band!==current.band||other.contact!==current.contact)return;
 }
 r.distanceBand=current.band; // Retain just this scoring input during a gap.
 r.distanceRead={...current,at:t};
}
function checkBattleSecond(seconds){
 const r=roundInfo;
 if(!playing)return null;
 if(!battleInProgress(r)||seconds===0||r.battleHudAt!=null&&t-r.battleHudAt>1){
   if(r.nextCheck!=null||r.rangeFrame){
     r.nextCheck=r.rangeFrame=r.previousFrame=r.distanceRead=null;
     prevTime=null;
   }
   return null;
 }
 if(r.nextCheck!=null&&t<r.nextCheck)return null;
 // Skip missed seconds rather than playing a backlog on resume.
 r.nextCheck=r.nextCheck==null?t+1:r.nextCheck+Math.floor(t-r.nextCheck)+1;
 trackDistance(r);
 const fresh=!$('autoTime').checked||r.clockVisible!==false&&clockTime<=t&&t-clockTime<=.8&&clockTime>(r.clockCheckedAt??-Infinity);
 r.clockCheckedAt=clockTime;
 return {seconds:fresh?seconds:null};
}
// Read the score before the replay removes the live gauges. A bar can
// blink or round to the same length as its opponent. Prefer new win lights
// and the game's result lettering over an uncertain difference.
function readDecision(data,pair,num,view){
 const r=roundInfo;
 if(!playing||!vid||r.done)return false;
 let word=view?view.word:Vision.resultText(data);
 const lights=view?view.lights:Vision.lights(data);
 // A flash can hide a bar and the clock together. Even in death match
 // or with an unreadable timer, two surviving bars rule out a pending KO.
 const running=num>0||deathMatch();
 const ticking=num>0&&autoSec>num&&autoSec-num<=1+Math.ceil(Math.max(0,t-clockTime)*1.5);
 const survived=pair||rawBars.every(n=>n>0);
 if(!r.replay&&(ticking||pair&&running))word=null;
 if(!r.replay&&r.pendingEnd&&(
     r.pendingEnd.reason==='ko'&&(ticking||survived&&!word)||
     r.pendingEnd.reason==='time'&&running)){
   r.pendingEnd=null;r.litWinner=null;r.validEnd=0;r.lampRead=null;
 }
 if(running&&autoSec===0&&!r.replay)clearTime();
 // A single frame (or a second render of that frame) is not a result.
 const lastWord=r.resultRead;
 r.resultRead=word?{word,at:t}:null;
 if(word&&(lastWord?.word!==word||t<=lastWord.at||t-lastWord.at>1.25))word=null;
 // The next HUD can overlap the previous result even when no briefing
 // is shown. Let the clock and gauges settle before accepting another win.
 if(r.openingGuard){
   if(r.active||r.wasDamaged||r.timerMoved)r.openingGuard=false;
   else if(!pair||num===0)return true;
   else return false;
 }
 if(pair?.every(n=>n>=97)&&(num>=75||deathMatch())&&(word||r.active&&t-r.start>5)){
   if(r.replay){r.replay=null;r.active=true}
   return false;
 }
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
     const heading=scriptLines.pick('replay',t,[count+'本目を取ったのは……',count+'本目、取ったのは……',count+'本目を制したのは……']);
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
   // A flash through the last box cannot be the new round's starting
   // tally: at the start of round N at most N-1 wins have been awarded.
   const next=lights.map((n,i)=>Math.max(n,r.tally[i]));
   if(!r.previousWinCalled||next[0]+next[1]<r.number)r.tally=next;
   const observed=1+r.tally[0]+r.tally[1];
   if(!r.manualNumber&&observed<=roundLimit()&&(!r.started||!r.active))
     r.number=Math.max(r.number,observed);
   r.lampRead=null;
 }else if(r.active||r.started){
   const gained=r.tally?lights.map((v,i)=>v>r.tally[i]):[false,false];
   const zero=rawBars.indexOf(0);
   const single=zero>=0&&rawBars[1-zero]>=4;
   const i=Number(gained[1]);
   const lastLamp=r.lampRead;
   r.lampRead=null;
   if(gained[0]!==gained[1]&&(!single||i!==zero)&&(single||r.pendingEnd||num===0||remaining()===0)){
     r.lampRead={i,at:t};
     if(lastLamp?.i===i&&t>lastLamp.at&&t-lastLamp.at<=1.25){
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
 const winner=r.confirmed||(pending&&(r.litWinner||pending.winner));
 if(!winner)return;
 if(!r.replay&&!r.confirmed&&pending&&t-pending.at<(pending.reason==='time'?1.55:2.8))return;
 finishRound(winner,pending?.reason||(remaining()===0?'time':r.replay?'ko':'recorded'));
}
function detect(data,hud,card=Briefing.read(data),visibleReady,view){
 if(view)rawBars=view.raw;
 const pair=card===null?(view?view.pair:bars(data)):null;
 if(data.length===480*270*4){
   const left=view?.stageView;
   identifyStage(left?.data??data,left?left.pair:pair,card,view?.names,view?.seat);
   if(card===null){
     matchPlayers(left||view);
     checkField(left||view);
   }
 }
 if(card!==null){vision.clear();clearEdge();stable=0;return card}
 let num=battleTime(data,pair,view?.seconds);
 // Don't jump from a running clock straight to 00 because of a bad read.
 // We can still use confirmed result lettering when joining at time up.
 if(num===0&&autoSec>0&&autoSec>1+Math.ceil(Math.max(0,t-clockTime)*1.5))num=null;
 if(playing&&vid&&readRoundReady(visibleReady??Vision.roundReady(data),pair,num))return;
 const resuming=!!cardReset?.waiting;
 if(resuming){
   // A result card or a single flickering bar must not restart commentary.
   if(!playing||!vid||!pair||(view?view.word:Vision.resultText(data))||num===0){
     stable=0;last=null;prior=null;return;
   }
   observe(pair);
   if(stable<2||!haveBars()){prior=num;return}
   cardReset.waiting=false;cardReset.live=true;
   const r=roundInfo;
   if(!r.manualNumber&&!r.started){
     const lights=view?.lights??Vision.lights(data);
     const number=1+lights[0]+lights[1];
     const sameRound=cardReset.number&&t>=cardReset.at&&t-cardReset.at<3;
     if(number>1&&number<=roundLimit())r.number=number;
     else if(sameRound)r.number=cardReset.number;
     if(sameRound&&r.number===cardReset.number&&cardReset.start!=null)r.start=cardReset.start;
   }
   if(pair.some(x=>x<97)||num!=null&&num<75){
     r.started=r.introduced=r.active=r.timerMoved=true;
     r.number||=1;
     r.start??=t;
   }
 }
 if(roundInfo.done&&!(pair?.every(n=>n>=97)&&(num>=75||deathMatch())))return;
 if(readDecision(data,pair,num,view)){vision.clear();stable=0;return}
 const flip=!!view?.flip;
 if(visionFlipped!==flip){vision.clear();visionFlipped=flip}
 seeMoves(data,pair,hud,flip);
 if(!resuming)observe(pair);
 if(pair)vision.read(data,flip?[machine('foe'),machine('me')]:[machine('me'),machine('foe')],t);
 else vision.clear();
 // The first decrement is still visible when a flash hides a life bar.
 if(num!=null&&num>0&&prior!=null&&prior>=num&&prior-num<=1&&(autoSec==null||num<=autoSec&&autoSec-num<=Math.ceil((Date.now()-autoAt)/600)+1||Date.now()-autoAt>2000||num===80)){
 autoSec=num;autoAt=Date.now();clockTime=t;
 }
 // The clock reader reports whole seconds. Even if one bar blinks
 // out on the first 00.xx frame, keep the final fraction playable.
 if(num===0&&$('autoTime').checked&&!roundInfo.done&&autoSec!=null&&autoSec<=3&&t>=clockTime&&t-clockTime<=4){
   autoSec=0;autoAt=Date.now();clockTime=t;
   const end=roundInfo.pendingEnd??={at:t,reason:'time'};
   if(end.reason==='time'&&t>end.at&&haveBars()&&Math.abs(life[0]-life[1])>=2)
     end.winner=life[0]>life[1]?'me':'foe';
 }
 followRounds(pair,num);
 if($('autoTime').checked&&num===autoSec&&clockTime===t&&timerHasMoved(num))roundInfo.timerMoved=true;
 collectBattleFrame(pair?data:null,num!=null&&num===autoSec&&clockTime===t);
 if(playing&&vid&&val('stage')==='UNDERSEA_PLANT'){
   // The HUD can flash during a hit. The edge is independent of the value
   // of the gauges, as long as a recent live HUD confirms we are in play.
   if(pair)roundInfo.edgeHudAt=t;
   const usable=t-(roundInfo.edgeHudAt??-Infinity)<=2.4&&!roundInfo.done&&!roundInfo.finish;
   if(perimeter.read(usable?data:null,t)){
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
 const stage=val('stage');
 const opening=Opening.forMatch(machine('me'),machine('foe'),stage,stagePoints);
 const custom=stageOverride(machine('me'),machine('foe'),stage);
 if(custom!==null)opening.map=Opening.round(custom);
 const match=opening.match,map=override('map')??opening.map;
 const manualMatch=override('match')??0,weapon=syncWeapon();
 const matchLabel='機体相性',stageLabel='ステージ';
 setIfChanged($('map'),'placeholder','自動 '+(opening.map>0?'+':'')+opening.map);
 const diagram=opening.known?
   '機体相性　'+sideName(0)+' '+opening.left.toFixed(1)+' 対 '+sideName(1)+' '+opening.right.toFixed(1)+'　'+(match>0?'＋':'')+match+'点':
   '両機を選択すると機体相性を表示します。';
 if($('diagram').textContent!==diagram)text('diagram',diagram);
 put(matchLabel,match);put('機体補正',manualMatch);put('武装補正',weapon);put(stageLabel,map);
 const state=conditions();
 const running=roundInfo.timerMoved||timerHasMoved(seconds??remaining());
 // The game clock can start before the opening bonus expires, or be hidden.
 const openingDone=roundInfo.openingUntil!=null?t>=roundInfo.openingUntil:!roundInfo.awaitingStart&&!!running;
 if(openingDone)opening.start=0;
 const {start}=opening;
 put('開幕',start);
 const band=state.distance==null?roundInfo.distanceRead?.band:PositionPoints.band(state.distance);
 const contact=state.distance==null&&band===1&&!!roundInfo.distanceRead.contact;
 const label=contact?'密着':PositionPoints.labels[band];
 const scoringBand=state.distance==null?roundInfo.distanceBand:band;
 const range=running?PositionPoints.difference(state.me.name,state.foe.name,scoringBand,diff):0;
 setIfChanged($('dist'),'placeholder',state.distance!=null?String(state.distance):label||'自動判別待ち');
 put(label||'距離補正',range);
 state.seconds=seconds;
 // A press during a brief HUD dropout still uses this round's last known life.
 if(!haveBars()&&roundInfo.assessment?.pair){
   [state.me,state.foe].forEach((side,i)=>{if(!Number.isFinite(side.hp))side.hp=roundInfo.assessment.pair[i]});
 }
 const battle=Battle.read(state);
 const {factors,sustained}=battle;
 for(const item of factors)if(!sustained.has(item))put(...item);
 const ruleSeconds=seconds??remaining();
 for(const {k,p,a,b} of rules()){
 if(k==='sec'&&!timeWindow(ruleSeconds))continue;
 const v=k==='sec'?String(ruleSeconds):val(k);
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
 // Only at the opening or with no life lead, keep Table A's favourite
 // ahead by at least one point. In play with a gap, use every point.
 const openingFrame=!running&&(seconds===80||roundInfo.started&&!roundInfo.active&&roundInfo.full);
 const lead=openingFrame?0:diff;
 const live=lead==null?0:lead*Math.max(0,override('hp')??1);
 const extra=items.reduce((n,x)=>n+x[1],0)-match;
 function weight(n){
   if(!lead&&match&&Math.sign(match)*n<1-Math.abs(match))return (Math.abs(match)-1)/Math.abs(n);
   return 1;
 }
 const scale=weight(extra);
 const openEffect=extra*scale-(extra-start)*weight(extra-start);
 for(const item of items)if(item[0]!==matchLabel)item[1]*=scale;
 const raw=live+extra*scale;
 const end=Comeback.evaluate(raw,lead,seconds,battle.sides,roundInfo.peaks);
 // Take only the time adjustment, before fixed matchup and sustained points.
 const clockRules=items.reduce((total,[name,points])=>name===fields.sec?total+points:total,0);
 const timeBonus=!end.final&&timeWindow(seconds)?Opening.round(end.score-raw+clockRules):0;
 const lifePoints=lead==null?null:live;
 let movePoints=0;
 // Add fixed contributions after life and time adjustments. A confirmed
 // result (including a draw) still owns the gauge.
 if(!end.final&&seconds!==0){
   end.score+=match;
   // Keep the same entries so the display can recognise temporary moves.
   for(const item of sustained){items.push(item);movePoints+=item[1]}
   end.score+=movePoints;
 }
 const score=Opening.round(end.score);
 const active=items.filter(([label])=>![matchLabel,'機体補正','武装補正',stageLabel].includes(label));
 const parts=(!start&&active.length?active:items).map(([s,n])=>abbreviated(s)+' '+(n>0?'+':'')+Opening.round(n));
 if(end.reason)parts.unshift(end.reason);
 if(live&&score*live>0&&!end.reason)parts.unshift(live>0?'自機がリード':'相手がリード');
 const reason=end.final?end.reason:parts.join('　');
 put('体力差',live);
 return {score,reason,...battle,opening,openingDone,match,weapon,stage,map,start,openEffect,range,contact,band,distance:state.distance,items,scale,end,timeBonus,lifePoints,movePoints};
}
// Reuse a line for one occurrence, including a rewind to that occurrence.
// Different occurrences rotate through the pool without rerolling on each frame.
const commonRotations=new Map();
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
   const shared=subject.startsWith('csv/共通実況/');
   const previous=shared?commonRotations.get(subject):list.at(-1)?.index;
   const index=((previous??-1)+1)%variants.length;
   if(shared)commonRotations.set(subject,index);
   list.push({at,index});
   return variants[index];
 }
}
const playerSlot=i=>i===(camera.seat??Number(!!camera.switched))?'1P':'2P';
const sideName=i=>{
 const label=abbreviated(machine(i?'foe':'me'));
 if(!label)return cardReset?.live?playerSlot(i):i?'相手':'自機';
 return machine('me')===machine('foe')?playerSlot(i):label;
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
 if(!keepVoice){spoken='';SpeechOutput.clearPending()}
}
function makeCall(at,headline,analysis='',kind='play'){
 return {t:at,msg:[abbreviated(headline),abbreviated(analysis)],kind};
}
// The picture sometimes shows a group without enough detail to name each shot.
const isSpread=w=>['mine','urchin','field'].includes(w.key);
function spreadLine(who,at){
 if(camera.told&&who===sideName(0))return scriptLines.pick('self/spread',at,[
   '弾をバラまいていく！','どんどん弾をまいていきます','広く弾を散らします',
   'ここで弾をバラまきます！','次々と弾をまいていく！','弾を散らしていきます',
   '広い範囲に弾をまいていく！','次々に弾をバラまきます！'
 ]);
 return scriptLines.pick('spread',at,[
   who+'、弾をバラまいていく！',
   who+'、どんどん弾をまいていきます',
   who+'が広く弾を散らします',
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
 const fact=label.slice(3).replace('ダッシュ攻撃を避けて近接間合い','ダッシュ攻撃を回避');
 const variants=[
  ['多数展開',spreadNotes(i)],
  ['閉じ込め',['囲いの中では逃げ道が限られます。','出口を探す間に、次の攻めを重ねられます。','移動先を絞ったところに追撃を狙えます。']],
  ['温存',[subjectOf(1-i,'は')+'近い距離でレーザーを警戒する必要があります。','撃たずに構えているだけでも、正面を通りづらい距離です。','この間合いでの切り札が、まだ残っています。']],
  ['ダッシュ攻撃',['相手を見失わずにかわしました。反撃の機会です。','攻撃の終わり際を正面から狙えます。','かわした先で相手を捉えています。','視界に残してかわしました。振り向く手間がいりません。']],
  ['背後',['振り向かれる前に攻めたい場面です。','視界の外から先手を取れます。','ここは振り向き際が狙い目です。']],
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
   'ここで'+names+'！',names+'が出ました！',names+'で仕掛ける！','選んだのは'+names+'！',names+'！'
 ]):scriptLines.pick('launch',at,[
   who+'、ここで'+names,who+'の'+names+'が出た！',who+'が'+names+'で仕掛ける',who+'が選んだのは'+names+'！',who+'の'+names+'！'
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
  delta:['囲いの外に出られるか。ビットの位置が鍵です。','光の線で囲い、進路を絞る狙いです。']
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
   'リードを生かして、間合いを保てますね。','ここは待てます。'+other+'はどう攻めるか。',
   deathMatch()?'得意な距離を保ったまま、次を狙えます。':'距離を空けたまま時間を使えます。'
 ]:[
   who+'がリード。距離を保って待てます。',
   who+'はこのまま待てます。'+subjectOf(1-i,'は')+'どう攻めるか。',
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
 const known=!!battle.band;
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
function exchangeLine(i,at,previous,loss,weapon,pair,singleDrop=loss){
 const who=sideName(i),other=sideName(1-i),self=i===1&&camera.told;
 // Tiny drops can accumulate to the noise floor. Use their net total for the
 // lead change, but never describe a series of small hits as one big hit.
 const gap=previous[i]-previous[1-i],damage=Math.min(singleDrop,loss),big=damage>=largeDrop;
 const first=roundInfo.full&&previous.every(n=>n===100);
 const type=first?(big?'firstBig':'firstSmall'):big?(gap>0?'recover':gap===0?'lead':'extend'):
   gap>0?(loss>gap?'pass':loss===gap?'level':'catch'):'chip';
 const prefix=self?'':other+'、';
 let headline;
 if(!big&&closing())headline=lateCall(type,self?'':other,at).replace(/^[、が]/,'');
 else{
   const lines={
     firstSmall:['先にダメージを取りました。','まずは少し削りました。','先に当てて、わずかにリードです。'],
     chip:['ダメージを取りました。','じわじわ削ります。','ゆっくり差を広げています。','少しずつ削っていきます。','着実にダメージを取っています。'],
     catch:['ダメージを取りました。差が縮まります。','少し削りました。','じわじわ差を詰めます。','少しずつ差を縮めています。','一発ずつ差を詰めます。'],
     pass:['ダメージを取りました。ここで逆転です。','わずかにリードを奪いました。','少し削って、ここで逆転です。'],
     level:['ダメージを取りました。これで並びました。','少し削って、体力は互角です。','ここで当てて、追いつきました。'],
     firstBig:['先手を取りました！','開幕、いい一撃です！','先に大きく取りました！'],
     lead:['リードを奪いました！','ここでリードです！','先に出ました！'],
     extend:['リードを広げた！','ここでもう一発、当てました。','さらに差を広げました！'],
     recover:loss>gap?['取り返した！　ここで逆転！','ここで逆転です！','取り返した！　リードを奪いました！']:
       ['取り返した！','ここでダメージを取りました。','差を縮めました。']
   };
   if(type==='recover'&&damage>=20){
     lines.recover=loss>gap?['一気に取り返した！　ここで逆転！','大きな一撃で逆転です！','一気に取り返して逆転です！']:
       ['大きく取り返した！','今のは大きい、取り返した！','ここで大きく取り返しました！'];
   }
   const key=type==='recover'?(damage>=20?(loss>gap?'大きく逆転':'大きく取り返す'):(loss>gap?'逆転':'取り返す')):
     {firstSmall:'先手',chip:'小さく取る',catch:'差を縮める',pass:'小さく逆転',level:'並ぶ',firstBig:'大きな先手',lead:'リード',extend:'広げる'}[type];
   headline=prefix+(SituationLines.common('ダメージ',key,at)||scriptLines.pick((self?'self/':'damage/')+type,at,lines[type]));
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
 scene.impact={i,type,loss,gap,damage};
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
   '空中ダッシュ中':[[who+'、空中ダッシュ！',who+'が空中を走ります！','空中ダッシュに移ったのは'+who+'。'],['地上から着地点を狙えるか。','頭上を通って視界から外れるか。','降りる位置が気になりますね。']],
   '歩き':[[who+'は歩きで様子見',who+'、歩いて間合いを調整',who+'、今は歩きです。'],['すぐに動ける形を残しています。','ここからダッシュを切るタイミングに注目です。','歩きながら次の手を選べます。']]
 };
 const lines=table[move];
 return lines?makeCall(at,scriptLines.pick(move+'/play',at,lines[0]),scriptLines.pick(move+'/note',at,lines[1])):null;
}
const boosts={'フェイイェンKn':{limit:30,label:'ハイパー化'}};
function seeMoves(data,pair,hud,flip=false){
 if(data.length<480*270*4||!pair&&t-(quiet.at??-Infinity)>.75||roundInfo.done)return;
 const r=roundInfo,names=[machine('me'),machine('foe')];
 const {close,hit}=hud||Vision.melee(data);
 if(close)r.closeAt=t;
 const melee=close||t-(r.closeAt??-Infinity)<.4||
   (val('dist')?PositionPoints.band(+val('dist'))===1:r.distanceRead?.band===1&&t-r.distanceRead.at<.6);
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
 return false;
}
function boostCall(i,name){
 const who=i?sideName(i)+'、':'',label=boosts[name].label;
 if(name==='フェイイェンKn'&&!$('autoTech').checked)
   return makeCall(t,who+scriptLines.pick('gold',t,['黄色く光りました。','ここで黄色く光ります。','黄色い光をまといました。']),
     scriptLines.pick('gold-note',t,['ここからの動きに注目です。','次の一手は何か。','ここでどう動くか、見ていきましょう。']),'change');
 const list=[
   ['ハイパー化！','黄色く光っています。ここからの一撃に注目です。'],
   ['ここでハイパー化！','強化をどう生かすか。'],
   ['ハイパーに入った！','ここから何を選ぶか。']
 ];
 const [line,note]=scriptLines.pick('boost/'+label,t,list);
 return makeCall(t,who+line,note,'change');
}
function protectDrop(pair,prev,loss){
 const r=roundInfo;
 for(const i of [0,1]){
   const name=machine(i?'foe':'me'),spec=boosts[name];
   if(name==='ライデン'&&loss[i]>0&&pair[i]>0&&prev[i]>10&&pair[i]<=10&&
      (recentMoves(i,'launch').includes('脱衣')||checkedMoves(i).includes('脱衣'))){
     r.impactBase=pair;
     return i;
   }
   if(!spec||loss[i]<=0||pair[i]<=0)continue;
   const s=conditions()[i?'foe':'me'];
   const confirmed=s.hyper;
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
   const note=$('autoTech').checked?'ハイパー化にも注目です。':'ここからの動きに注目です。';
   const subject=i?sideName(i)+'、':'';
   const who=SituationLines.common('対戦中','残りわずか')||scriptLines.pick('low',t,['残りわずかです。','ここからは一撃に注意です。','慎重にいきたい場面です。']);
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
 event=exchangeLine(i,t,base,loss[i]-loss[1-i],one?choices[0]:null,pair,singleDrop);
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
// One short opening note per match, including the briefing when available.
const stageGroups={
  'ABANDONED_QUARRY': '広めで障害物が多い',
  'AIRPORT': '狭めで障害物が多い',
  'ASCENT_CORRIDOR': '狭め',
  'AUTOBAHN': '縦に広い',
  'BLANK_FRANK': '広め',
  'FLOATING_CARRIER': '縦に広く障害物が少ない',
  'PUBLIC_PORT': '横に狭く障害物が多い',
  'PUBLIC_PORT(NO_FLOOR)': '横に狭く障害物が多い',
  'SANCTUARY': '池',
  'SANCTUARY(EVENING)': '池',
  'SPACE_DOCK': '障害物が少ない',
  'STORAGE_DEPOT': '狭めで障害物が多い',
  'UNDERSEA_PLANT': '水中',
  'UNHOLY_CATHEDRAL': '広め',
  'VERTEBRATE_SHAFT#05': '障害物が多い',
  'WATER_FRONT': '障害物が少ない'
};
function stageTrait(){
 const stage=val('stage'),both=[val('me'),val('foe')];
 const group=stageGroups[stage];
 if(group==='池'){
   const free=both.flatMap((m,i)=>['アジム','エンジェラン'].includes(m)?[i]:[]);
   if(free.length)return {group:'池で減速しない機体',target:free.length===2?'両者':sideName(free[0])};
   if(!both.every(Boolean))return null;
 }
 if(group==='水中'&&both.includes('バルシリーズ'))return {group:'水中のバル'};
 return group?{group}:null;
}
function openingDetails(at,battle,match=true,stage=true){
 const pair=match&&val('me')&&val('foe')?matchNote(at,battle):'';
 const trait=stage?stageTrait():null;
 const venue=stage&&(SituationLines.opening(at)||(trait&&SituationLines.common('ステージ',trait.group,at,{対象:trait.target})));
 return [pair,venue].filter(Boolean).join(pair&&!/[。！？!?]$/.test(pair)?'。':'');
}
function briefingCall(battle){
 if(roundInfo.number>1)return null;
 if(waitingForNames())return null;
 // The stage can arrive a frame later than the layout if an old caption
 // was covering the objective. Give the clear view priority over a chapter.
 if($('autoStage').checked&&!arena.name&&t-arena.cardStart<.85)return null;
 if((!val('me')||!val('foe'))&&t-arena.cardStart<1.25)return null;
 const stage=stageReading[val('stage')]||val('stage');
 const me=machine('me'),foe=machine('foe');
 if(!stage&&!me&&!foe)return null;
 const signature=[vid,stage,me,foe].join('/');
 if(arena.brief?.signature===signature)return arena.brief.call;
 const pairing=me&&foe?sideName(0)+' 対 '+sideName(1):me?'自機は'+sideName(0):foe?'相手は'+sideName(1):'';
 const title=[stage,pairing].filter(Boolean).join('、')+'！';
 const call=makeCall(t,title,openingDetails(t,battle),'briefing');
 call.stageIntro=!!stage;call.pairIntro=!!(me&&foe);
 arena.brief={signature,call,vid,stage,me,foe};
 return call;
}
// Load only complete, validated sets. A failed reload keeps the last working set.
const SituationLines=(()=>{
 const fallback=new Map([
   ['物量','ぶつりょう'],['間に合うか','まにあうか'],['差が縮まります','さがちぢまります'],
   ['縮まります','ちぢまります'],['差が縮みます','さがちぢみます'],['差が縮まりました','さがちぢまりました'],
   ['差は縮まりました','さはちぢまりました'],['リードを守る番です','リードをまもるばんです']
 ]);
 function substitutions(map){
   if(!map.size)return s=>s;
   // Build one literal prefix tree on load. Caption work depends on the
   // current line, not the number of CSV rows. Never re-parse replacements.
   const root=new Map(),memo=new Map();
   for(const [key,value] of map){
     let node=root;
     for(let i=0;i<key.length;i++){
       if(!node.has(key[i]))node.set(key[i],new Map());
       node=node.get(key[i]);
     }
     node.value=value;
   }
   return line=>{
     if(!line)return line;
     if(memo.has(line))return memo.get(line);
     let result='';
     for(let i=0;i<line.length;){
       let node=root,end=i,replacement;
       for(let j=i;j<line.length;j++){
         node=node.get(line[j]);
         if(!node)break;
         if(node.value!=null){end=j+1;replacement=node.value}
       }
       if(end>i){result+=replacement;i=end}
       else result+=line[i++];
     }
     if(memo.size>=128)memo.delete(memo.keys().next().value);
     memo.set(line,result);
     return result;
   };
 }
 let pools=new Map(),caption=s=>s,voice=substitutions(fallback);
 const status=(s,error=false)=>{
   $('commentaryStatus').dataset.error=String(error);text('commentaryStatus',s);
 };
 function fail(s){status(s+'　これまでの設定を使います。',true)}
 function load(tables){
   const next=new Map(),display=new Map(),readings=new Map(),seen=new Set();
   const sheetNames=new Set([...machines,'距離別','言い換え']);
   for(const name of ['組み合わせ別','共通実況'])if(tables.some(x=>x.file.split('/').pop()===name+'.csv'))sheetNames.add(name);
   function setRule(map,key,value){
     map.set(key,value);
     const plain=commentaryText(key);
     if(plain!==key&&!map.has(plain))map.set(plain,commentaryText(value));
   }
   function pool(key,value,bad){
     if(!value)return;
     const lines=value.split(/[｜|]/).map(s=>s.trim()).filter(Boolean);
     if(!lines.length)bad('候補を入力してください。');
     next.set(key,lines);
   }
   try{
     for(const {file,rows} of tables){
       const sheet=file.replace(/^状況説明\//,'').replace(/\.csv$/,'');
       if(!sheetNames.delete(sheet))throw Error('状況説明のファイル名を確認してください。');
       for(const {line,values} of rows){
         const bad=reason=>{throw Error(sheet+'.csv '+line+'行目　'+reason)};
         const words=sheet==='言い換え',byRange=sheet==='距離別';
         const key=values[words?1:0];
         if(!key)bad(words?'元の表現を入力してください。':'先頭の列を確認してください。');
         const pairing=sheet==='組み合わせ別';
         const id=sheet+'/'+key+(pairing||sheet==='共通実況'?'/'+values[1]:'');
         if(seen.has(id))bad('「'+key+'」が重複しています。');
         seen.add(id);
         if(words){
           const shown=values[2]||key;
           if(shown!==key)setRule(display,key,shown);
           if(values[3])setRule(readings,shown,values[3]);
         }else if(sheet==='共通実況'){
           if(!values[1])bad('項目を確認してください。');
           pool(id,values[2],bad);
         }else if(pairing){
           if(!machines.includes(key)||!machines.includes(values[1]))bad('自機と相手の機体名を確認してください。');
           pool(id,values[2],bad);
         }else if(byRange){
           if(key!=='共通'&&!machines.includes(key))bad('機体名を確認してください。');
           for(let band=1;band<=4;band++)pool(id+'/'+band,values[band],bad);
         }else{
           if(key!=='全ステージ'&&!stages.some(s=>s.name===key))bad('ステージ名を確認してください。');
           pool(id,values[1],bad);
         }
       }
     }
     if(sheetNames.size)throw Error('状況説明のCSVが不足しています。');
     const nextCaption=substitutions(display),nextVoice=substitutions(readings);
     pools=next;caption=nextCaption;voice=nextVoice;
     delete roundInfo.rangeCue;
     status('読込済み　共通・開幕・組み合わせ・距離 '+pools.size+'マス ／ 字幕 '+display.size+'件 ／ 読み方 '+readings.size+'件');
     return true;
   }catch(e){fail(e.message);return false}
 }
 function pick(keys,at){
   const key=keys.find(k=>pools.has(k));
   return key?scriptLines.pick('csv/'+key,at,pools.get(key)):'';
 }
 function common(group,key,at=t,tags={}){
   const line=pick(['共通実況/'+group+'/'+key],at);
   if(!line)return '';
   const expanded=line.replace(/【(自機|相手|距離|秒|勝者|何本目|対象)】/gu,(all,k)=>
     k==='自機'?sideName(0):k==='相手'?sideName(1):tags[k]??all);
   return /[。！？!?]$/u.test(expanded)?expanded:expanded+'。';
 }
 function rangeText(band){return pick(['距離別/'+val('me')+'/'+band,'距離別/共通/'+band],t)}
 function matchup(at){return pick(['組み合わせ別/'+val('me')+'/'+val('foe')],at)}
 function opening(at){
   const me=val('me');
   return pick([me+'/'+val('stage'),me+'/全ステージ'],at);
 }
 function distance(battle){
   const r=roundInfo,band=battle.band,me=val('me');
   if(!playing||!vid||!me||!band||!r.started||!r.timerMoved||r.awaitingStart||r.replay||r.done||r.pendingEnd||
      r.reaction||battle.end.final||val('language')!=='ja')return '';
   if(battle.distance==null&&r.distanceRead?.band!==band)return '';
   const id=me+'/'+band;
   if(r.rangeCue!==id){r.rangeCue=id;r.rangeSince=t;r.rangeAnnounced=false}
   if(r.rangeAnnounced||t-(r.rangeAt??-Infinity)<8||t-r.rangeSince<1)return '';
   const note=rangeText(band);
   if(note){r.rangeAt=t;r.rangeAnnounced=true}
   return note;
 }
 return {load,fail,opening,matchup,common,rangeText,distance,display:s=>caption(s),pronounce:s=>voice(s)};
})();
const commentaryEditor=setupCommentaryEditor(bridge,SituationLines.load);
$('openCommentary').onclick=()=>bridge?.postMessage({openCommentary:true});
$('refreshCommentary').onclick=()=>{
 if(bridge)bridge.postMessage({readCommentary:true});
 else SituationLines.fail('VootLive.exe から開いてください。');
};
function introduce(at,round,winner,battle){
 const me=sideName(0),foe=sideName(1);
 if(round===2){
   if(roundInfo.previousWinCalled||roundInfo.openingGuard)winner='unknown';
   const scripts={
     me:['一本目を先取。このまま二本連取を狙います。','一本先取しています。'+foe+'はどう攻めるか。','先手を取りました。次も続けるか。'],
     foe:[foe+'が先取。ここで取り返したい。','先に一本取られました。'+foe+'にどう仕掛けるか。','ここを取りたい。先取した'+foe+'を捉えられるか。'],
     draw:['一本目は引き分け。今度はどちらが仕掛けるか。','最初の一本は決着がつかず。次はどう動くか。','前のラウンドは互角。先に取るのはどちらか。'],
     unknown:['今度はどちらが先に仕掛けるか。','最初の間合いに注目です。','開幕の選択は？']
   };
   return makeCall(at,'第2ラウンド',(winner==='unknown'&&SituationLines.common('ラウンド','次の一本',at))||scriptLines.pick('round2/'+winner,at,scripts[winner]||scripts.unknown),'round');
 }
 if(round>=3)return makeCall(at,'第'+round+'ラウンド',SituationLines.common('ラウンド','次の一本',at)||scriptLines.pick('later-round',at,[
   '次の一本をめぐる攻防、開幕の一手に注目です。','開幕の選択は？','開幕、どの手を選ぶか？','最初の一手は？'
 ]),'round');
 const stage=stageReading[val('stage')]||val('stage');
 const prev=arena.brief;
 const announced=prev?.vid===vid&&t>=prev.call.t;
 const sameStage=announced&&prev.stage===stage;
 const samePair=announced&&prev.me===machine('me')&&prev.foe===machine('foe');
 const start=SituationLines.common('ラウンド','開幕',at)||scriptLines.pick('round-start',at,['注目の開幕。','始まります！','最初の一手に注目！','開幕の選択は？','開幕、どの手を選ぶか？','最初の一手は？','どちらが先に動くか！','開幕の攻防です！']);
 const title=[start,sameStage?'':stage,samePair?'':me+' 対 '+foe].filter(Boolean).join('　');
 const call=makeCall(at,title,openingDetails(at,battle,!samePair,!sameStage),'round');
 call.stageIntro=!sameStage&&!!stage;call.pairIntro=!samePair&&battle.opening.known;
 return call;
}
// One half step from 5:5 (5.5 vs 4.5) is a slight edge. Life and stage
// bonuses must not change the description of the machine pairing.
function matchupDegree(match){
 return Math.sign(match)*(Math.abs(match)>10?2:1);
}
function matchupLines(me,foe,opening=Opening.forMatch(me,foe)){
 if(!opening.known)return ['開幕はどちらが先に間合いを作るか。','まずは両者の位置取りに注目です。','最初はどちらが先に動くか。'];
 const other=abbreviated(foe);
 if(seriesName(me)===seriesName(foe))return [
   '同じ機体同士、相性は五分です。','同機対決。相性は五分、先にリードを取るのはどちらか。','機体相性は五分。最初の一手に注目です。'
 ];
 const a=PositionPoints.rows[seriesName(me)],b=PositionPoints.rows[seriesName(foe)];
 const best=[1,2,3,4].reduce((i,j)=>Math.abs(a[j]-b[j])>Math.abs(a[i]-b[i])?j:i);
 const range=PositionPoints.labels[best];
 const hint=a[best]===b[best]?'最初の一手に注目です。':a[best]>b[best]?
    range+'で持ち味を出せるか。':range+'では'+other+'に分があります。';
 switch(matchupDegree(opening.match)){
   case 2:return ['機体相性は有利です。'+hint,other+'には分があります。どこで先手を取るか。','得意な組み合わせです。開幕、どう攻めるか。'];
   case 1:return ['相性は少し有利です。'+hint,other+'にはわずかに分があります。','この組み合わせは少し有利。先に仕掛けるか。'];
   case -1:return ['相性は少し不利です。'+hint,other+'にわずかに分があります。先手を取りたいですね。','この組み合わせは少し不利。焦らずいきたいところです。'];
   case -2:return [other+'とは苦しい組み合わせです。'+hint,other+'との相性は不利。どこでダメージを取るか。','相性では不利。ここは慌てずいきたいですね。'];
   default:return ['機体相性は五分。'+hint,'相性は五分。どちらが先に仕掛けるか。',other+'とは五分。先にリードを取りたいですね。'];
 }
}
function matchNote(at,battle){
 const me=val('me'),foe=val('foe');
 const custom=SituationLines.matchup(at);
 if(custom)return custom;
 if(battle.opening.known){
   const grade=me===foe?'同機':['不利','少し不利','五分','少し有利','有利'][2+matchupDegree(battle.opening.match)];
   const shared=SituationLines.common('機体相性',grade,at);
   if(shared)return shared;
 }
 const note=scriptLines.pick('match/'+me+'/'+foe,at,matchupLines(me,foe,battle.opening));
 if(battle.opening.known&&!battle.match&&(battle.map||battle.start)){
   const total=Opening.round(battle.map+battle.start);
   if(total)return '機体相性は五分。'+(battle.start?'開幕は':'このステージでは')+
     (total>0?'こちら':sideName(1))+'に分があります。';
 }
 return note;
}
function timeCall(n,battle){
 const header=SituationLines.common('対戦中','残り時間',t,{秒:n})||scriptLines.pick('countdown',t,['残り'+n+'秒！','あと'+n+'秒です。','ここで残り'+n+'秒。']);
 let explanation='';
 if(n===30&&haveBars()&&Math.abs(life[0]-life[1])>=2){
   const i=life[0]<life[1]?0:1;
   const prefix=subjectOf(i),topic=subjectOf(i,'は');
   const move=readyMove(i)||($('autoTech').checked?battle.end.choice:null);
   explanation=scriptLines.pick('chasing',t,[
     topic+'ここから攻めたいところ。'+(move?move+'を狙うか。':'何を選ぶか。'),
     topic+'どう攻めるか。',
     topic+'待っていられません。次の一手は何か。',
     prefix+'残り時間でどうダメージを取るか。',
     move?prefix+'逆転を狙うなら'+move+'でしょうか。':prefix+'どこで仕掛けるか。'
   ]);
 }
 return {...makeCall(t,header,explanation,'clock'),seconds:n};
}
function timeCheck(busy,battle,seconds){
 const before=prevTime;
 prevTime=seconds;
 if(seconds==null||seconds<=0)return;
 for(const n of [60,30]){
   if(clockCalls.has(n)||before==null||before<=n||seconds>n||before-seconds>2.5)continue;
   clockCalls.add(n);
   if(!busy&&t-lastChange>=3&&(!lastCall||t-lastCall.t>=3)){
     const current=Math.ceil(seconds);
     clockCalls.add(current);
     lastCall=timeCall(current,battle);
   }
 }
}
function idleTimeCall(battle,seconds){
 const r=roundInfo;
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
function quietCall(battle,seconds){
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
 const holding=remote!=null&&SituationLines.common('対戦中','リードを守る');
 if(remote!=null)return makeCall(t,holding?subjectOf(remote)+holding:scriptLines.pick('holding',t,[
   subjectOf(remote)+'ここはじっと待ちます',subjectOf(remote)+'慌てません',subjectOf(remote)+'我慢していますね'
 ]),distanceNote(remote,t,battle.band===4),'pause');
 if(battle.match){
   const i=battle.match<0?0:1,prefix=subjectOf(i);
   const patience=SituationLines.common('対戦中','我慢');
   const headline=patience?prefix+patience:scriptLines.pick('patience',t,[
     prefix+'ここはじっと我慢しています',prefix+'よく我慢しています',prefix+'落ち着いていますね'
   ]);
   // 2024 finals 6:06:54. Time to wait depends on who leads.
   const leading=life[i]-life[1-i]>=2;
   const notes=leading?
     [subjectOf(i,'が')+'リードしています。慌てないことが大事ですね。',subjectOf(i,'は')+'相手が来るのを待てますね。','リードがあります。ここは無理をせずにいきたいところ。']:
     seconds!=null&&seconds<=30&&life[i]<life[1-i]?
     ['時間が少なくても、慌てずに仕掛ける機会を見つけたいところです。','焦らず、どこで攻めに出るか。','残り時間も気になりますが、落ち着いて一発を狙いたいですね。']:
     ['機体相性は不利です。ここは慌てないことが大事ですね。','苦しい組み合わせです。無理に攻めず、隙を待ちたいところです。','相性を考えると、焦らずに機会をうかがいたいですね。'];
   const advice=!leading&&!(seconds!=null&&seconds<=30&&life[i]<life[1-i])?
     SituationLines.common('対戦中','不利なとき')||(roundInfo.number>1?'ここは慌てずいきたいですね。':''):'';
   return makeCall(t,headline,advice||scriptLines.pick('patience/'+(leading?'leading':notes.length),t,notes),'pause');
 }
 const phrase=SituationLines.common('対戦中','膠着の解説')||scriptLines.pick('quiet-play',t,[
   '仕掛けるきっかけを探しているのでしょうか。','なかなか攻めが通りません。次はどこから射線を通すか。','しばらくこう着状態。ここで変化をつけたい。'
 ]);
 return makeCall(t,SituationLines.common('対戦中','膠着')||scriptLines.pick('quiet',t,['静かな展開が続きます','ここは我慢比べ','お互いに様子を見ています']),phrase,'pause');
}
let quiet={},roundInfo={},gainEpoch=0;
function clearRoundReadings(pair=null,num=null){
 SpeechOutput.stopRange();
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
 const barIntro=number===1&&roundInfo.number<=1&&!roundInfo.active&&!roundInfo.done&&!roundInfo.timerMoved?roundInfo.barIntro:undefined;
 const previousWinCalled=!!roundInfo.resultCall;
 const openingGuard=fromReady||previousWinCalled||!!roundInfo.replay||roundInfo.started&&number!==roundInfo.number;
 if(openingGuard)SpeechOutput.clearPending(true);
 gainEpoch++;
 if(fromReady||number>1||roundInfo.done||roundInfo.started||roundInfo.finish)clearRoundReadings(pair,num);
 clearAction(number===1&&lastCall?.kind==='briefing'&&t-lastCall.t<3);
 Playback.markRound(number,at,fromReady);
 roundInfo={number,barIntro,start:at,started:true,done:false,winner,previousWinCalled,openingGuard,active:false,validEnd:0,full:!!life?.every(v=>v===100)};
}
// An operator can confirm a visible last miss when the camera obscures
// the end of a move. The correction only affects the current round.
window.addEventListener('keydown',e=>{
 if(!e.altKey||e.ctrlKey||e.metaKey||e.code!=='KeyM'||e.repeat||!vid||$('library').open||$('mapDialog').open||$('commentaryDialog').open||diagramDialog.open||matrixDialog.open)return;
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
 SpeechOutput.stopRange();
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
 const line=tie?SituationLines.common('ラウンド','引き分け',at)||scriptLines.pick('tie',at,['時間切れ、引き分けです。','時間いっぱい、両者引き分け。','このラウンドは引き分けです。']):
   (!r.replay&&SituationLines.common('ラウンド','勝者',at,{勝者:who,何本目:ordinal}))||scriptLines.pick('round-winner',at,headlines);
 const kind={heavy:'大ダメージ決着',chip:'削り決着',photo:'僅差の時間切れ',clear:'大差の時間切れ',time:'時間切れ'}[style];
 const intro=!tie&&leads[style]?SituationLines.common('ラウンド',kind,at)||scriptLines.pick('win-style/'+style,at,leads[style]):'';
 const note=!tie&&style==='normal'&&reason==='ko'?scriptLines.pick('end/ko',at,['ここで決着です。','最後の一撃が決まりました。','ここで勝負を決めました。']):'';
 r.resultCall={...makeCall(at,intro+line,note,'win'),winStyle:style};
}
function advanceRound(pair,num,fromReady=false){
 const r=roundInfo,next=r.started&&r.number<roundLimit();
 const number=!r.started?r.number||1:next?r.number+1:1;
 if(r.started&&!next)delete arena.brief;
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
   // Measure from the first frame without the large READY, in video time.
   // Seeing READY again cancels a brief gap, even during the HUD fill.
   r.openingUntil??=t+2;
   // A caption or a compression glitch can briefly obscure the word.
   if(t-r.readyAt<.65&&!pair?.every(n=>n>=97)&&
      (num==null||num===(r.openingSeconds??80)))return true;
   r.awaitingStart=false;
   return false;
 }
 if(r.done||r.finish||r.replay||r.readyAt==null||t<r.readyAt||t-r.readyAt>3){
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
 delete live.openingUntil;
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
     if(r.emptySide!==low||t<r.emptyAt||t-r.emptyAt>1.25){r.validEnd=0;r.emptySide=low}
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
 if(r.pendingEnd?.reason==='time'&&num===0&&prior===0&&t>r.pendingEnd.at)
   r.pendingEnd.winner=Math.abs(pair[0]-pair[1])<2?null:pair[0]>pair[1]?'me':'foe';
}
function finishByTime(pair){
 finishRound(pair[0]===pair[1]?'draw':pair[0]>pair[1]?'me':'foe','time');
}
function readRecordedRound(){
 if(roundInfo.awaitingStart)return;
 const recorded=segments.find(s=>s.from<=t&&t<s.to&&Number.isInteger(s.round)&&s.round>=1&&s.round<=roundLimit()&&
   !(roundInfo.readyAt!=null&&s.from<roundInfo.start-3));
 if(recorded&&roundInfo.mark!==recorded.from){
   const alreadySeen=roundInfo.started&&roundInfo.number===recorded.round&&Math.abs(roundInfo.start-recorded.from)<3;
   if(!alreadySeen)beginRound(recorded.round,vid===sample&&recorded.round===2&&machine('me')==='テムジン'?'me':recorded.firstWinner,recorded.from);
   roundInfo.mark=recorded.from;
 }
 // A recorded finish has its own timestamp even if the game HUD is hidden.
 // Ignore only results that belong to the preceding round.
 const result=segments.find(s=>s.from<=t&&t<s.to&&s.winner&&s.from>=(roundInfo.start??0));
 const sampleSide=vid===sample&&machine('me')==='テムジン'?'me':'foe';
 if(result&&!(result.timeUp&&deathMatch()))finishRound(vid===sample?sampleSide:result.winner,result.timeUp?'time':'recorded',result.from);
 else if(vid===sample){
   if(t>=90&&t<93&&!(roundInfo.start>90))finishRound(sampleSide,'recorded',90);
   if(!deathMatch()&&t>=161&&t<166&&!(roundInfo.start>161))finishRound(sampleSide,'time',161);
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
function clearEdge(){
 perimeter.clear();
 delete roundInfo.edgeInput;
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
// Folding the controls must leave the active matchup, timer, and history intact.
const matchExtras=$('matchExtras');
matchExtras.open=localStorage.getItem('match-extras-open')!=='false';
matchExtras.addEventListener('toggle',()=>{
 localStorage.setItem('match-extras-open',String(matchExtras.open));
});
// Keep the two panels readable when the window is resized. The untouched
// layout still follows the attack list and the open/closed match settings.
function setupHistorySplit(){
 const rail=$('settingsRail'),panel=rail.querySelector('aside'),grip=$('historySplit');
 const key='voot-match-height-ratio';
 let drag=null;
 const room=()=>rail.clientHeight-grip.offsetHeight;
 function setRatio(ratio){
   const manual=ratio>0&&ratio<1;
   rail.classList.toggle('manualSplit',manual);
   if(manual)rail.style.setProperty('--match-ratio',ratio);
   else rail.style.removeProperty('--match-ratio');
 }
 function setHeight(px){
   const h=room();
   if(h<=272||grip.hidden)return;
   setRatio(Math.max(180,Math.min(h-92,px))/h);
 }
 function save(){
   const ratio=rail.style.getPropertyValue('--match-ratio');
   if(ratio)localStorage.setItem(key,ratio);else localStorage.removeItem(key);
 }
 function reflect(){
   const h=room();
   if(grip.hidden||h<=272)return;
   grip.setAttribute('aria-valuemin',Math.round(18000/h));
   grip.setAttribute('aria-valuemax',Math.round(100-9200/h));
   grip.setAttribute('aria-valuenow',Math.round(100*panel.offsetHeight/h));
 }
 function resetSize(){setRatio(null);save()}
 setRatio(Number(localStorage.getItem(key)));
 const observer=new ResizeObserver(reflect);
 observer.observe(rail);observer.observe(panel);
 grip.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   grip.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,offset:panel.offsetHeight-e.clientY};
 };
 grip.onpointermove=e=>{
   if(drag?.id===e.pointerId)setHeight(e.clientY+drag.offset);
 };
 grip.onlostpointercapture=e=>{
   if(drag?.id===e.pointerId){drag=null;save()}
 };
 grip.ondblclick=resetSize;
 grip.onkeydown=e=>{
   const delta=e.shiftKey?40:10;
   if(e.key==='ArrowUp'||e.key==='ArrowDown')setHeight(panel.offsetHeight+(e.key==='ArrowUp'?-delta:delta));
   else if(e.key==='Home'||e.key==='End')setHeight(e.key==='Home'?0:room());
   else if(e.key==='Enter')setRatio(null);
   else return;
   e.preventDefault();save();
 };
}
setupHistorySplit();
const tabs=[...document.querySelectorAll('.tabHeader [role=tab]')];
function showSettings(tab){
 if(tab!==$('detailTab'))caption.endLayout();
 if(tab!==$('screenTab'))Playback.endCrop();
 for(const button of tabs){
   const active=button===tab;
   button.setAttribute('aria-selected',String(active));
   button.tabIndex=active?0:-1;
   $(button.getAttribute('aria-controls')).hidden=!active;
 }
 $('historySplit').hidden=$('journal').hidden=tab!==$('matchTab');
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
 'ライデン':['大バズ','しゃがバズ','高速レーザー','レーザー','ネット','バックスラグラボム','Vレーザー','脱衣'],
 'シュタインボック':['メロン','大メロン','Wレーザー','高速近接'],
 'グリスボック':['ミニ核','S核','マクロス','マラカス','サメ'],
 'テムジン':['サーフィンラム','メガスピンソード','バスター','空前ボム','スライドRW'],
 '10／80SP':['グライディングラム'],
 'バルシリーズ':['ラピッド','リフレ','高速近接','エビ燕','デルタエンド','ブラックホール','ウニ','マイン','バルカン',...houseModes,'セクシーマイン'],
 'エンジェラン':['双竜','大氷柱','エクロージョンモード','ブレス竜'],
 'スペシネフ':['大玉','小玉','鬼火','大鎌','真鎌','特攻','デスモード'],
 'アファームドST':['ハイパー化','置きグレ','ライダーパンチ','サッカーボム','空前グレ'],
 'アファームドBT':['ハイパー化','LT竜巻','サッカーボム','ライダーキック'],
 'アファームドC':['ハイパー化','サッカーボム','ライダーキック','ジャンプ縦カッター'],
 'サイファー':['バックスラCW','SLC','空中近接','RTCW','高速近接','変形'],
 'フェイイェンKn':['近接耐性発動','ハイパー化'],
 'ドルドレイ':['投げ','バーナー','ドリル','クロー','ドリル特攻','CD特攻','巨大化','メガスピンドリル','ちらし'],
 'アジム':['ABOホールド','ボム','バキュラ']
};
// Deployment is observable before the result. Keep the move's normal
// attack / defence / barrage type for an optional later outcome.
const isLaunchMove=(type,label)=>!!Battle.launchRule(type,label);
const defaultMoveDuration=4;
let moveTable=null,moveRevision='',durationSaving=false;
const durationDraft=new Map();
const deploymentDef=(type,label)=>moveTable?.get(type)?.get(label)??moveTable?.get('共通')?.get(label);
const durationFor=(type,label)=>deploymentDef(type,label)?.seconds??defaultMoveDuration;
function durationStatus(message,error=false){
 const invalid=$('launchScores').querySelector('input[aria-invalid="true"]');
 $('durationStatus').dataset.error=String(!!invalid||error);
 text('durationStatus',invalid?'秒数は0より大きい数字か空欄にしてください。':message||
   (durationDraft.size?durationDraft.size+'件を変更中。次の発動から適用します。':moveRevision?'空欄は4秒。左右の同じ技に共通です。':'編集には攻撃.csv を読み込んでください。'));
 $('saveDurations').disabled=!!invalid||!durationDraft.size||!moveRevision||durationSaving;
 $('undoDurations').disabled=durationSaving||(!durationDraft.size&&!invalid);
 $('refreshMoves').disabled=durationSaving;
}
function drawLaunchScores(){
 const body=$('launchScores').querySelector('tbody');
 body.replaceChildren();
 const listed=new Set();
 for(const [type,points] of Object.entries(Battle.launchPoints)){
   const entries=Object.entries(points).filter(([name])=>!moveTable||deploymentDef(type,name));
   if(!entries.length)continue;
   let cell;
   for(const [name,rule] of entries){
     const def=deploymentDef(type,name);
     const shared=moveTable?.get('共通')?.has(name);
     const owner=shared?'共通':abbreviated(type);
     if(shared&&listed.has(def.index))continue;
     if(def)listed.add(def.index);
     if(!cell||cell.dataset.owner!==owner){
       const row=body.insertRow();row.insertCell().textContent=owner;
       cell=row.insertCell();cell.dataset.owner=owner;
     }
     const line=document.createElement('div');line.className='durationLine';
     const label=document.createElement('span'),badge=document.createElement('b'),input=document.createElement('input');
     label.textContent=name;
     badge.textContent=typeof rule==='number'?'＋'+rule+'点':'条件付';
     input.type='text';input.inputMode='decimal';input.autocomplete='off';input.placeholder=String(defaultMoveDuration);
     input.disabled=!def||!moveRevision||durationSaving;
     input.setAttribute('aria-label',owner+' '+name+'の持続秒数');
     input.title='持続秒数（空欄は4秒）';
     const initial=def?.seconds??null;
     input.value=(def&&durationDraft.has(def.index)?durationDraft.get(def.index):initial)??'';
     input.classList.toggle('changed',!!def&&durationDraft.has(def.index));
     input.onfocus=()=>input.select();
     input.oninput=e=>{
       e.stopPropagation();
       const raw=input.value.normalize('NFKC').trim(),n=raw===''?null:Number(raw);
       const valid=n===null||/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)&&Number.isFinite(n)&&n>0;
       input.setAttribute('aria-invalid',String(!valid));
       if(valid&&n!==initial)durationDraft.set(def.index,n);else durationDraft.delete(def.index);
       input.classList.toggle('changed',valid&&n!==initial);durationStatus();
     };
     line.append(label,badge,input);cell.append(line);
     if(typeof rule!=='number'){
       const detail=document.createElement('small');detail.textContent=rule.text+'。';cell.append(detail);
     }
   }
 }
 durationStatus();
}
$('undoDurations').onclick=()=>{durationDraft.clear();drawLaunchScores()};
$('saveDurations').onclick=()=>{
 if(!bridge||$('saveDurations').disabled)return;
 durationSaving=true;
 for(const input of $('launchScores').querySelectorAll('input'))input.disabled=true;
 durationStatus('保存しています…');
 bridge.postMessage({saveDurations:{revision:moveRevision,changes:[...durationDraft]}});
};
drawLaunchScores();
$('showLaunchPoints').onclick=()=>{
 $('launchScores').hidden=!$('launchScores').hidden;
 $('showLaunchPoints').setAttribute('aria-expanded',String(!$('launchScores').hidden));
};
const readyRoutes={'高速レーザー':'レーザー','ラピッド':'ラピッドレーザー','リフレ':'リフレクトレーザー'};
const activationMoves=['ハイパー化','近接耐性発動','脱衣','エクロージョンモード','デスモード','変形','巨大化'];
const isAttack=(label,i)=>!['防御','強化'].includes(moveKind(i,label));
const commonMoves=['前ビ','前スラ','斜めスラ','近接'];
const defaultMoveNames=[...new Set([...commonMoves,...Object.values(quickMoves).flat(),'レーザー','ハウス','🍈'])];
let namedMoves=defaultMoveNames;
// All rows must validate before replacing the currently usable button set.
const moveStatus=(msg,ok=false)=>{
 const box=$('moveStatus');
 box.textContent=msg+(ok?'':moveTable?'　前の内容を使います。':'　標準の内容を使います。');
 box.dataset.error=String(!ok);
};
function useMoveRows(rows,sustainColumn=rows?.some(r=>r.values.length>=9),revision='',saved=false){
 const table=new Map(['共通',...machines].map(m=>[m,new Map()]));
 const launch=Object.create(null);
 if(!rows?.length)return moveStatus('攻撃.csv が空です。');
 for(const [index,{line,values}] of rows.entries()){
   const [machine,label,reading='',type='',en='',hit='',miss='',ready='',sustain='']=values.map(s=>s.trim());
   const group=table.get(machine);
   const bad=reason=>moveStatus('攻撃.csv '+line+'行目　'+reason);
   if(!group)return bad('機体名を確認してください。');
   if(!label||label.length>24||reading.length>48||en.length>58)return bad('技名は1〜24文字、読み方は48文字、英語名は58文字までです。');
   if(!['','攻撃','移動攻撃','近接','防御','強化','弾幕'].includes(type))return bad('種類を確認してください。');
   if([label,reading,en,hit,miss,ready].some(s=>/^[=+@-]|[<>]/.test(s)))return bad('式やタグは使えません。');
   for(const text of [hit,miss,ready]){
     if(text.length>512||text.split('｜').some(s=>s.length>90))return bad('各セリフは90文字までです。');
   }
   if(group.has(label)||table.get('共通').has(label)||machine==='共通'&&[...table.values()].some(g=>g.has(label)))return bad(label+' が重複しています。');
   if(sustainColumn&&sustain){
     const preset=Battle.preset(machine,sustain);
     const rule=/^\d{1,3}(?:\.\d{1,2})?$/.test(sustain)?Number(sustain):
       ['デスモード','変形'].includes(sustain)&&typeof preset?.score==='function'?preset:null;
     if(rule===null)return bad('持続点は0以上の数値、対応する条件名、または空欄にしてください。');
     if(rule)for(const target of machine==='共通'?machines:[machine]){
       (launch[target]??=Object.create(null))[label]=rule;
     }
   }
   const raw=values[sustainColumn?9:8]?.trim()||'';
   const seconds=raw?Number(raw):null;
   if(raw&&(!/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)||!Number.isFinite(seconds)||seconds<=0))
     return bad('持続秒数は0より大きな数値か空欄にしてください。');
   group.set(label,{label,reading,type:type||'攻撃',en,hit,miss,ready,index,seconds});
 }
 moveTable=table;moveRevision=revision;durationDraft.clear();
 Battle.setLaunchPoints(sustainColumn?launch:null);
 drawLaunchScores();
 namedMoves=[...new Set([...defaultMoveNames,...rows.map(r=>r.values[1].trim())])];
 for(const id of ['techMe','techFoe'])delete $(id).dataset.machine;
 if(!saved)delete roundInfo.selectedMove;
 for(const [i,actions] of (roundInfo.quickActions??[]).entries()){
   if(!actions)continue;
   const type=seriesName(machine(i?'foe':'me'));
   for(const [label,action] of actions){
     if(!moveDef(i,label)||action.deployed!==isLaunchMove(type,label))actions.delete(label);
   }
 }
 roundInfo.deploymentChanged=true;
 updateMoves();
 moveStatus('攻撃.csv から'+rows.length+'件を読み込みました。'+(sustainColumn?'':'持続点は標準設定です。'),true);
 render();
}
function moveDef(i,label){
 const type=seriesName(machine(i?'foe':'me'));
 return moveTable?.get(type)?.get(label)??moveTable?.get('共通')?.get(label);
}
function moveKind(i,label){
 return moveDef(i,label)?.type||(label===houseModes[1]?'防御':activationMoves.includes(label)?'強化':
   ['マイン','ウニ'].includes(label)?'弾幕':label.includes('近接')||['投げ','ライダーキック','ライダーパンチ'].includes(label)?'近接':
   ['前ビ','斜めスラ','前スラ','スライドRW','バックスラCW','バックスラグラボム','空前グレ'].includes(label)?'移動攻撃':'攻撃');
}
function moveSet(type){
 return moveTable?[...moveTable.get('共通').keys(),...moveTable.get(type)?.keys()||[]]:[...commonMoves,...(quickMoves[type]||[])];
}
function reloadMoves(){
 if((durationDraft.size||$('launchScores').querySelector('input[aria-invalid="true"]'))&&!confirm('保存していない秒数の変更を破棄して再読み込みしますか？'))return;
 if(bridge)bridge.postMessage({readMoves:true});
 else moveStatus('VootLive.exe から開くと、攻撃.csv を読み込めます。');
}
$('refreshMoves').onclick=reloadMoves;
function reloadScores(){
 if(bridge)bridge.postMessage({readScores:true});
 else text('scoreStatus','VootLive.exe から開くと評価基準を読み込めます。');
}
$('refreshScores').onclick=reloadScores;
function reportScoreError(message){
 $('scoreStatus').dataset.error='true';
 text('scoreStatus',message+(ScoreData.current?' 前の評価基準を使います。':' 標準の評価基準を使います。'));
}
function useScoreTables(tables,revision=''){
 if(diagramEdits.size||diagramSaving)return;
 try{ScoreData.install(tables)}
 catch(e){reportScoreError(e.message);return}
 loadedScores=tables;diagramRevision=revision;
 $('scoreStatus').dataset.error='false';
 text('scoreStatus','機体相性・機体評価・状況評価を読み込みました。');
 roundInfo.deploymentChanged=true;
 for(const id of ['techMe','techFoe'])delete $(id).dataset.machine;
 drawLaunchScores();
 if($('diagramDialog').open)drawDiagram();
 render();
 return true;
}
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
// All lifetimes use video time, so pausing playback also pauses the effect.
let launchTicket=0;
function recentMoves(i,outcome){
 const actions=roundInfo.quickActions?.[i],names=[];
 if(!actions)return names;
 for(const [label,action] of actions){
   if(t<action.at||t>=action.at+(action.duration??defaultMoveDuration)){
     actions.delete(label);roundInfo.movesExpired=true;
     const choice=roundInfo.selectedMove;
     if(choice?.launched&&choice.i===i&&choice.label===label)delete roundInfo.selectedMove;
     if(action.deployed)roundInfo.deploymentChanged=true;
   }else if(action.outcome===outcome)names.push(label);
 }
 return names;
}
const checkedMoves=i=>recentMoves(i,'hit');
const readyMoves=i=>recentMoves(i,'ready');
const readyMove=i=>readyMoves(i).filter(label=>isAttack(label,i)).at(-1)||null;
const moveLabels={
 'バックスラグラボム':['バックスラ','グラボム'],'セクシーマイン':['セクシー','マイン'],
 'エクロージョンモード':['エクロージョン','モード'],'サッカーボム':['サッカー','ボム'],
 'ライダーキック':['ライダー','キック'],'ライダーパンチ':['ライダー','パンチ'],
 'ジャンプ縦カッター':['ジャンプ','縦カッター'],'メガスピンドリル':['メガスピン','ドリル'],
 '高速レーザー':['高速','レーザー'],
 'デルタエンド':['デルタ','エンド'],'ブラックホール':['ブラック','ホール'],
 'ハウス（攻撃）':['ハウス','（攻撃）'],'ハウス（防御）':['ハウス','（防御）'],
 'サーフィンラム':['サーフィン','ラム'],
 'メガスピンソード':['メガスピン','ソード'],'スライドRW':['スライド','RW'],
 'バックスラCW':['バックスラ','CW'],'近接耐性発動':['近接耐性','発動'],
 'グライディングラム':['グライディ','ングラム'],'ABOホールド':['ABO','ホールド']
};
const outcomeButtons=[...$('techOutcome').querySelectorAll('button')];
const canReportMove=()=>playing&&!!vid&&!cardReset?.waiting&&!roundInfo.done&&!roundInfo.replay;
function showMoveSelection(){
 const choice=roundInfo.selectedMove,caption=$('techChoice');
 const title=choice?(choice.i?'相手':'自機')+'　'+choice.label+(choice.launched?'　／　結果は任意':isAttack(choice.label,choice.i)?'　／　結果を選択':'　／　HIT 成功・MISS 失敗'):'攻撃を選んでから結果を指定';
 caption.classList.toggle('hasLaunch',!choice&&!!$('techList').querySelector('.launchMove'));
 if(caption.textContent!==title)caption.textContent=title;
 if(choice)caption.dataset.side=choice.i;
 else delete caption.dataset.side;
 for(const btn of outcomeButtons)setIfChanged(btn,'disabled',!canReportMove()||!!btn.dataset.outcome&&!choice);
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
   // Preserve the CSV order within both groups and start persistent moves on a fresh row.
   const normal=[],sustained=[];
   for(const label of moveSet(type))(isLaunchMove(type,label)?sustained:normal).push(label);
   holder.style.setProperty('--normal-rows',Math.ceil(normal.length/2));
   for(const label of [...normal,...sustained]){
     const button=document.createElement('button');
     button.className='techButton';button.type='button';
     button.value=label;button.dataset.side=i;
     button.setAttribute('aria-label',label);
     button.title=label+'を選択。同じ技を再度押すと選択を解除';
     if(sustained.includes(label)){
       button.classList.add('launchMove');
       const rule=Battle.launchRule(type,label);
       const help=typeof rule==='number'?'基本＋'+rule+'点':rule.text;
       button.title='持続　'+label+'（'+durationFor(type,label)+'秒）　'+help+'。押すとすぐに解説。再度押すと取り消し';
       button.setAttribute('aria-description',button.title);
     }
     for(const part of Object.hasOwn(moveLabels,label)?moveLabels[label]:[label]){
       const line=document.createElement('span');
       line.textContent=part;button.append(line);
     }
     holder.append(button);
   }
 }
 for(const button of holder.children)setIfChanged(button,'disabled',!canReportMove());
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
 const attack=isAttack(label,i)&&outcome!=='ready'&&outcome!=='launch';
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
 seen:['#！','ここで#！','#です！','#で仕掛けた！','選んだのは#！','#が出ました！','ここは#を選択！','出したのは#です！'],
 ready:['#、狙っているぞ。','ここは#を狙っています。','#を狙っているか。'],
 activate:['#！','ここで#！','#です！','来ました、#！','ここは#！','このタイミングで#！','#です。ここからです！','ここで#を使います。'],
 defense:['ハウスでしのいでぇ！','ここはハウスでしのぎます！','守りのハウス！','ハウスを使ってしのぐ！','ここでハウス、守りを固めた！','ハウスで守っていく！','守りに使った、ハウス！','ハウスでしのぐぅ！']
};
const moveNotes={
 defenseMiss:['次の一発にも気をつけたいですね。','ここからどうしのぐか。','立て直す時間が欲しいところです。','いったん距離を取り直せるか。','ここは慌てずにいきたい。','続けて来る弾にも注意です。','どちらへ動くか見たいですね。','このあと位置を変えられるか。'],
 activateMiss:['次の機会を待ちたいですね。','立て直せるか。','次はどこで狙うか。','次の動きにも注意です。','ここは落ち着いていきたい。','このあとの選択に注目です。','時間を作れるか。','次の機会は来るでしょうか。'],
 ready:['どのタイミングで仕掛けるか。','相手の動きに注目です。','ここでチャンスが来るか。'],
 activate:['ここからの動きに注目です。','この変化をどう生かすか。','仕掛けるタイミングを見たいですね。','相手はどう応じるか。','ここで流れをつかめるか。','このあと、どの距離を選ぶか。','両者の位置取りに注目です。','次に動くのはどちらか。'],
 defense:['慌てずにしのぎたいところです。','この間に位置を取り直せるか。','相手がどちらへ動くか見たいですね。','次の一発も通さずにいけるか。','守ったあと、どこへ出るか。','ここでひと息つけるか。','ここは慌てずにいきたいですね。','この時間をどう使うか。'],
 seen:['動きに注目です。','この一手、どうなるか。','次はどこから狙うか。','両者の距離はどう変わるか。','ここからどう動くか。','狙いどころに注目です。','相手はどう応じるか。','このあとの位置取りを見たいですね。'],
 hit:['ここから続けて取れるか。','次も同じ角度から狙うか。','この一発のあと、どの距離を取るか。','当てたあとの位置取りに注目です。','このまま攻めをつなげるか。','次の動きも捉えたいところです。','ここで流れをつかめるか。','次の一手も通せるか。'],
 miss:['次はどこで当てるか。','このあとの位置取りが大事です。','続けて狙うか、一度距離を取るか。','次の一手に注意です。','次は角度を変えて狙うか。','ここからどうダメージを取るか。','次は動き出しを捉えたいところ。','次に仕掛けるのはどちらか。'],
 closeHit:['近いところで一撃を取りました。','この距離でもう一発あるか。','このあとの位置取りにも注目です。','ここから間合いを離すか。','続けて狙うなら距離が大事です。','今度はどちらが先に動くか。','この一撃から攻めをつなぐか。','相手は距離を取り直せるか。'],
 closeMiss:['このあとの間合いに注目です。','ここは続けて狙うか。','次の一撃にも注意が必要です。','相手を見失わずにいけるか。','今度はどちらが先に動くか。','次は間合いを変えて狙うか。','ここで距離を取り直せるか。','相手がどう動くか見たいですね。'],
 slideHit:['移動しながらの一撃が決まりました。','このあとどこで止まるか。','続けて相手を捉えられるか。','当てたあとの距離に注目です。','今度はどの方向に動くか。','この一発から次を狙えるか。','次も動きながら狙うか。','動き出しに注目です。'],
 slideMiss:['止まり際に注意です。','移動した先で相手を捉えられるか。','次はどう攻めるか。','ここからどちらに動くか。','このあとの距離に注目です。','次は動きに合わせられるか。','ここからの一発には気をつけたい。','次はタイミングを変えてくるか。'],
 spread:['#で弾幕を厚くしていく。','この物量がバルの強みです。','できるだけ弾をまいておきたいところ。','次の#も重ねたいですね。','ここは手数で押していきます。','弾幕を切らさずにいきたいですね。','ここでさらに弾数を増やしていく。','#をまけるだけまいておきたいですね。']
};
function checkedCall(i,label,outcome){
 const who=i?sideName(1)+'、':'',name=machine(i?'foe':'me');
 if(outcome==='launch'){
   const move=houseModes.includes(label)?'ハウス':label;
   const phrases=moveKind(i,label)==='強化'?
     ['ここで#です。','#を選びました。','#です。','ここで#に入りました。','#で仕掛けます。','ここは#を選択。','#を使ってきました。','ここで#を使います。']:
     ['#を出しました。','ここで#です。','#を出していきます。','ここは#を選択。','#を出しました。','#が出ました。','ここで#を使います。','#を出してきました。'];
   const variant=scriptLines.next('launch/'+i+'/'+label,phrases.length);
   return {t,msg:[who+phrases[variant].replace('#',()=>move),''],kind:'special',emotion:'launch',variant,reading:moveDef(i,label)?.reading};
 }
 const def=moveDef(i,label),kind=moveKind(i,label);
 const mode=outcome==='ready'?'ready':kind==='防御'?(outcome==='miss'?'defenseMiss':'defense'):
   kind==='強化'?(outcome==='miss'?'activateMiss':'activate'):outcome||moveResult(i);
 const words=moveWords[mode];
 const index=scriptLines.next(label+'/'+mode,words.length);
 const house=label===houseModes[0],spread=kind==='弾幕';
 const spokenLabel=house?(['seen','ready'].includes(mode)?'攻めのハウス':'ハウス'):label===houseModes[1]?'守りのハウス':label;
 let line=words[index].replace('#',()=>spokenLabel);
 if(kind==='防御'&&label!==houseModes[1])line=line.replaceAll('ハウス',()=>label);
 let notes=moveNotes[mode];
 if(spread&&mode!=='ready'){
   const stem=['#！　弾をバラまいていく！','#でどんどん弾をまく！','ここで#、広く弾を散らす！','#だ！　次々と弾をまきます！',
     '#の弾をバラまきます！','#で弾を展開！','#！　弾を広げていく！','弾を散らします、#！'][index];
   const tail=mode==='hit'?['ヒット！','当たった！','捉えた！','入った！','命中！','ヒットです！','当てた！','通りました！']:
     mode==='miss'?['外れた！','当たらず！','届かない！','これは外れます！','当たりません！','捉えきれない！','入らない！','ここは外れた！']:null;
   line=stem.replace('#',()=>label)+(tail?'　'+tail[index]:'');
   notes=moveNotes.spread;
   if(seriesName(name)!=='バルシリーズ'&&index===1)notes=moveNotes[mode];
 }else if(mode==='hit'||mode==='miss'){
   const suffix=mode==='hit'?'Hit':'Miss';
   if(kind==='近接')notes=moveNotes['close'+suffix];
   if(kind==='移動攻撃')notes=moveNotes['slide'+suffix];
 }
 const custom=def?.[outcome]?.split('｜').map(x=>x.trim()).filter(Boolean);
 if(custom?.length)line=custom[scriptLines.next('custom/'+i+'/'+label+'/'+outcome,custom.length)].replaceAll('#',()=>spokenLabel);
 const note=custom?.length?'':notes[index].replace('#',()=>spokenLabel);
 return {t,msg:[who+line,note],kind:'special',emotion:mode,variant:index,reading:def?.reading};
}
// Only the highlighted buttons announce deployment on selection.
$('techList').addEventListener('click',e=>{
 const input=e.target.closest('button[data-side]');
 if(!input||input.disabled||!canReportMove())return;
 const i=Number(input.dataset.side),label=input.value,old=roundInfo.selectedMove;
 const type=seriesName(machine(i?'foe':'me')),launched=isLaunchMove(type,label);
 const cancel=old?.i===i&&old.label===label&&(!old.launched||t>=old.at&&t<old.at+old.duration);
 roundInfo.selectedMove=cancel?null:{i,label,launched,at:t,duration:durationFor(type,label)};
 if(launched&&cancel){
   recordMove(i,label,'cancel');
   render();
 }else if(launched){
   recordMove(i,label,'launch');
   queueMove(i,label,'launch/'+i+'/'+label,'launch');
   render();
 }else showMoveSelection();
});
function recordMove(i,label,outcome,selectedAt=t){
 const r=roundInfo;
 const type=seriesName(machine(i?'foe':'me')),deployed=isLaunchMove(type,label);
 if(deployed)r.deploymentChanged=true;
 const actions=(r.quickActions??=[new Map(),new Map()])[i];
 const ticket=deployed&&outcome==='launch'?++launchTicket:actions.get(label)?.ticket;
 // Keep the duration from the original press through a later HIT or settings change.
 const duration=outcome==='launch'?durationFor(type,label):
   outcome==='hit'&&deployed?actions.get(label)?.duration??durationFor(type,label):defaultMoveDuration;
 if(r.gains)r.gains.correcting=i;
 if(outcome==='cancel'){
   if(actions.get(label)?.outcome==='launch')actions.delete(label);
   r.movesExpired=true;
   return;
 }
 if(outcome!=='ready'&&(label==='小玉'||label==='大玉')){
   recentShots[i].delete(label==='小玉'?'orb':'smallOrb');
   actions.delete(label==='小玉'?'大玉':'小玉');
 }
 if(label==='メロン'||label==='大メロン')actions.delete(label==='メロン'?'大メロン':'メロン');
 if(houseModes.includes(label)&&outcome!=='ready')for(const name of houseModes)actions.delete(name);
 actions.delete(label);
 const at=deployed&&outcome==='hit'?selectedAt:t;
 if(outcome!=='miss')actions.set(label,{at,outcome,deployed,ticket,duration});
}
function reportMove({i,label,at},outcome){
 delete roundInfo.selectedMove;
 recordMove(i,label,outcome,at);
 queueMove(i,label,i+'/'+label,outcome);
}
function reportDown(i){
 const who=i&&machine('foe')&&machine('foe')!==machine('me')?sideName(i):'';
 const lines=who?[who+'がダウン。',who+'、ここでダウンです。','ここで'+who+'がダウン。',who+'がダウンしました。','ダウンしたのは'+who+'です。',who+'、ダウンです。','ここでダウン、'+who+'です。',who+'がダウンを取られます。']:
   ['ここでダウン。','ダウンです。','ここでダウンを取られました。','ダウンしました。','ダウン。','ここでダウンです。','ダウンを取られます。','ここはダウン。'];
 const notes=i?['この間にどこに位置を取るか。','起き上がりに何を合わせるか。','ここで一息つけます。','今のうちに距離を選べます。','起き上がりの方向に注目です。','次の一手を用意できますね。','ここからどの距離で戦うか。','起き上がりに注目です。']:
   ['起き上がりは慎重にいきたいですね。','ここからどう立て直すか。','ここで位置を確認したいところ。','次の一発には注意です。','まずは落ち着きたいですね。','起きたあとの間合いに注目です。','起きたあと、どこへ動くか。','起き上がってどちらに動くか。'];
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
// Compare the two base rows even when life is tied and the numeric
// position bonus is zero. A lead at long range changes the advice.
function rangeKind(battle){
 const band=battle.band;
 if(battle.contact)return '密着';
 const me=PositionPoints.rows[val('me')],foe=PositionPoints.rows[val('foe')];
 const diff=haveBars()?life[0]-life[1]:roundInfo.assessment?.diff;
 if(band===4&&diff>0&&(diff>=30||farLeader()===0))return '遠距離でリード';
 if(!me||!foe)return '互角';
 const delta=band===4&&diff<=-30?PositionPoints.difference(val('me'),val('foe'),4,diff):me[band]-foe[band];
 return delta<0?'苦手':delta>0?'得意':'互角';
}
function rangeLine(battle){
 const {band,contact}=battle,label=contact?'密着':PositionPoints.labels[band],kind=rangeKind(battle);
 if(val('language')==='en'){
   if(contact)return 'Point-blank range.';
   const prefix=['','Melee range.','Close range.','Mid-range.','Long range.'][band];
   return prefix+({'苦手':' Few options here.','得意':' A good distance.','遠距離でリード':' No need to close in.'}[kind]||'');
 }
 const custom=!contact&&SituationLines.rangeText(band);
 if(custom)return custom;
 const line=SituationLines.common('距離',kind,t,{距離:label});
 if(line)return line;
 return label+({'苦手':'。この距離はやることがあまりないですね。','得意':'。得意な間合いです。','遠距離でリード':'。ここは待てます。'}[kind]||'です。');
}
function rangeLive(battle){
 return !!battle.band&&val('me')&&val('foe')&&!LiveSubtitles.active&&!battle.end.final&&
   SpeechOutput.rangeEnabled();
}
function distanceCast(battle){
 const r=roundInfo;
 if(!rangeLive(battle))return;
 const id=[val('me'),val('foe'),battle.band,battle.contact,val('language')].join('/');
 // Record even a suppressed entry: waiting in that band must not trigger a
 // delayed repeat. A missing observation does not count as a transition.
 if(r.spokenRange===id)return;
 r.spokenRange=id;
 const calls=r.rangeCalls??=[];
 if(t-(r.rangeAt??-Infinity)<3||t-(calls[battle.band]??-Infinity)<10)return;
 const japanese=val('language')==='ja';
 const line=japanese?SituationLines.display(abbreviated(rangeLine(battle))):rangeLine(battle);
 const utterance=japanese?pronounceLine(line):line;
 if(SpeechOutput.sayRange(utterance)){
   calls[battle.band]=t;
   r.rangeCue=val('me')+'/'+battle.band;r.rangeAnnounced=true;r.rangeAt=t;
   writeHistory(t,{headline:(japanese?'実況2　':'Range　')+line,analysis:''},'distance');
 }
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
   const active=s.hyper;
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
 return call;
}
function actionPriority(primary,feature){
 const r=roundInfo;
 if(r.hitInput!=null){
   if(t-r.hitInput<.8&&!primary&&!r.reaction&&!feature?.quickId&&!(lastCall?.quickId&&t-lastCall.t<1.6))
     primary={...makeCall(t,scriptLines.pick('melee-hit',t,['ヒットです。','一撃が入りました。','ここでヒット。']),'','impact'),emotion:'close'};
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
   if(feature)rx.feature=feature;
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
 if(feature){
   if(primary?.kind==='impact'&&!primary.msg[0].includes(feature.msg[0]))feature.msg[1]=primary.msg[0];
   return feature;
 }
 if(lastCall?.kind==='special'&&t-lastCall.t<1.45&&primary?.kind==='impact')return null;
 if(lastCall&&['special','tech','change','recap','danger'].includes(lastCall.kind)&&t-lastCall.t<2.4&&
   !['impact','edge','change','round'].includes(primary?.kind))return null;
 return primary;
}
function commentaryFor(battle,cue,check){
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
 if(check)timeCheck(!!primary||!!mark||!!battle.end.final,battle,check.seconds);
 const idlePlaying=lastCall?.idle&&t-lastCall.t<4;
 if(!cue&&!mark&&(!lastCall||idlePlaying||t-lastCall.t>=4)){
   const note=check&&!battle.end.final&&!idlePlaying&&!rangeLive(battle)?SituationLines.distance(battle):'';
   lastCall=battle.end.final?null:note?{kind:'range',t,msg:['',note]}:
     quietCall(battle,check?.seconds)??(idlePlaying?lastCall:check?idleTimeCall(battle,check.seconds):null);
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
 const scoreAtCall=Playback.bookmark(at);
 btn.onclick=()=>Playback.seek(at,scoreAtCall);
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
 const priority=call.kind==='win'?3:call.quickId?2:1;
 if(val('language')==='en'){SpeechOutput.say(out.headline,out.analysis,false,priority);return}
 SpeechOutput.say(pronounceLine(out.headline,call),pronounceLine(out.analysis,call),false,priority);
}
function pronounceLine(line,call={}){
 const reading=phrase=>phrase.replaceAll('技名','わざめい').replaceAll('1P','ワンピー').replaceAll('2P','ツーピー').replaceAll('🍈','メロン').replaceAll('エビ燕','エビつばめ').replaceAll('前ビ','まえビ').replaceAll('前スラ','まえスラ').replaceAll('斜めスラ','ななめスラ').replaceAll('空前ボム','くうまえボム').replaceAll('CW','シーダブリュー').replaceAll('RW','アールダブリュー').replaceAll('SLC','エスエルシー').replaceAll('S核','エスかく').replaceAll('CD特攻','シーディーとっこう').replaceAll('ABO','エービーオー').replaceAll('1本','いっぽん').replaceAll('一本','いっぽん').replaceAll('二本','にほん').replaceAll('三本','さんぼん').replaceAll('四本','よんほん').replaceAll('五本','ごほん').replaceAll('六本','ろっぽん').replaceAll('七本','ななほん').replaceAll('八本','はっぽん').replaceAll('九本','きゅうほん');
 // Apply pronunciation overrides only to the Japanese speech, never to captions.
 const spokenLine=SituationLines.pronounce(line);
 return call.tech&&call.reading?spokenLine.split(call.tech.label).map(reading).join(call.reading):reading(spokenLine);
}
// Keep the existing subtitle preference. Other items use the same free-space
// coordinates so the arrangement can be reused on a different-sized OBS source.
const caption=(()=>{
 const surface=$('screen'),box=$('cast'),bounds=$('captionBounds'),button=$('moveCaption');
 const editAll=$('editLayout'),mode=$('meterLayout'),view=pictureLayout(surface);
 const drawCaption=captionLayout(box),storage='voot-caption-position-v1',settings='voot-layout-v1';
 const clamp=n=>Math.min(100,Math.max(0,n));
 let pos={x:50,y:100},layout=view.normalize(),editing=false,arranging=false,grab=null;
 function place(el,x,y){
   const point={x:clamp(x),y:clamp(y)};
   if(el===box){
     pos=point;
     box.style.setProperty('--cx',pos.x+'%');box.style.setProperty('--cy',pos.y+'%');
   }else{
     layout.points[view.slot(el.id,layout.mode)]=point;
     view.position(el,point);
   }
 }
 try{
   const saved=JSON.parse(localStorage.getItem(storage));
   if(Number.isFinite(saved?.x)&&Number.isFinite(saved?.y))place(box,saved.x,saved.y);
 }catch{}
 try{layout=view.normalize(JSON.parse(localStorage.getItem(settings)))}catch{}
 mode.value=layout.mode;
 const fade=$('meterTransparency');
 fade.value=layout.transparency??0;
 text('meterTransparencyValue',fade.value+'%');
 fade.oninput=()=>{
   if(fade.valueAsNumber)layout.transparency=fade.valueAsNumber;else delete layout.transparency;
   text('meterTransparencyValue',fade.value+'%');
   save();
 };
 $('expandVideo').onclick=()=>{
   const wide=document.body.classList.toggle('wideVideo');
   $('expandVideo').setAttribute('aria-pressed',String(wide));
   $('expandVideo').title=wide?'右の設定と履歴を表示します':'右の設定と履歴を閉じ、映像を広げます';
   text('expandVideo',wide?'設定を表示':'映像を拡大');
   if(editing)edit(false,false,false);
 };
 function save(){
   localStorage.setItem(storage,JSON.stringify(pos));
   localStorage.setItem(settings,JSON.stringify(layout));
   render();
 }
 function hint(){
   const msg=layout.mode==='top'?(arranging?'ゲージと左右の白文字をドラッグできます。Shiftで吸い付きを解除。':'白文字の初期位置は画面下の字幕の両脇です。左右それぞれをドラッグして位置を変えられます。'):
     arranging?'枠をドラッグして移動。端と中央に吸い付きます。Shiftで吸い付きを解除、矢印キーで微調整。':
     layout.mode==='bottom'?'字幕と加点を移動できます。ゲージを動かすには、映像内の表示を選びます。':
     '字幕・加点・ゲージを個別に動かせます。位置は自動保存されます。';
   const note=$('meter').checked?'':'評価ゲージはオフです。';
   if($('layoutHint').textContent!==note+msg)text('layoutHint',note+msg);
 }
 const guides=['x','y'].map(axis=>{
   const line=document.createElement('div');
   line.className='snapLine '+axis;line.hidden=true;surface.append(line);return line;
 });
 function finish(e){
   if(!grab||e&&e.pointerId!==grab.id)return;
   grab.el.classList.remove('dragging');grab=null;
   for(const line of guides)line.hidden=true;
   save();
 }
 function edit(on,all=false,focus=true){
   finish();
   const opener=arranging?editAll:button;
   editing=on;arranging=all&&on;
   editAll.setAttribute('aria-pressed',String(arranging));
   editAll.textContent=arranging?'配置を完了':'配置を編集';
   $('screenLayout').setAttribute('aria-pressed',String(arranging));
   $('screenLayout').textContent=editAll.textContent;
   surface.classList.toggle('placing',arranging);
   button.setAttribute('aria-pressed',String(on&&!all));
   button.textContent=on&&!all?'完了':'字幕を移動';
   box.classList.toggle('editing',on);
   render();
   if(focus)(on?box:opener).focus({preventScroll:true});
 }
 button.onclick=()=>edit(!editing);
 editAll.onclick=()=>edit(!arranging,true);
 $('screenLayout').onclick=()=>edit(!arranging,true,false);
 $('resetCaption').onclick=()=>{finish();place(box,50,100);save()};
 $('resetLayout').onclick=()=>{
   finish();
   Object.assign(layout,view.normalize());
   mode.value=layout.mode;
   place(box,50,100);
   save();
 };
 mode.onchange=()=>{finish();layout.mode=mode.value;save()};
 window.addEventListener('keydown',e=>{
   if(editing&&e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();edit(false)}
 });
 function point(el){
   return el===box?pos:layout.points[view.slot(el.id,layout.mode)]||view.origin(el.id,layout.mode);
 }
 // Snap close to an edge, the centre, or the item's natural resting position.
 // Show a guide only for an axis that is actually locked.
 function snap(e,index,start,size,available,home){
   const line=guides[index],axis=index?'y':'x';
   line.hidden=true;
   if(available<=1)return point(grab.el)[axis];
   const px=(index?e.clientY:e.clientX)-grab[axis]-start;
   const value=clamp(px*100/available);
   if(e.shiftKey)return value;
   const nearest=[0,50,100,home].reduce((a,b)=>Math.abs(value-b)<Math.abs(value-a)?b:a);
   if(Math.abs(nearest-value)*available/100>10)return value;
   const base=surface.getBoundingClientRect();
   line.style[index?'top':'left']=(start-(index?base.top:base.left)+(available+size)*nearest/100)+'px';
   line.hidden=false;
   return nearest;
 }
 function bind(el){
   el.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||grab||!$('cropLayer').hidden||el!==box&&!el.classList.contains('draggable'))return;
     e.preventDefault();el.focus({preventScroll:true});
     const r=el.getBoundingClientRect();
     grab={el,id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top};
     el.setPointerCapture(e.pointerId);el.classList.add('dragging');
   });
   el.addEventListener('pointermove',e=>{
     if(e.pointerId!==grab?.id||grab.el!==el)return;
     const r=bounds.getBoundingClientRect(),b=el.getBoundingClientRect();
     const home=el===box?{x:50,y:100}:view.origin(el.id,layout.mode);
     place(el,snap(e,0,r.left,b.width,r.width-b.width,home.x),
              snap(e,1,r.top,b.height,r.height-b.height,home.y));
   });
   for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,finish);
   el.addEventListener('keydown',e=>{
     if(editing&&e.key==='Enter'){e.preventDefault();edit(false);return}
     const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
     if(!step||grab||el!==box&&!el.classList.contains('draggable'))return;
     e.preventDefault();
     const amount=e.shiftKey?10:1,p=point(el);
     place(el,p.x+amount*step[0],p.y+amount*step[1]);save();
   });
 }
 bind(box);
 for(const id of view.keys)bind($(id));
 function draw(out){
   view.draw(out);hint();
   for(const id of view.keys){
     const el=$(id),active=!el.hidden&&(id!=='panel'||el.classList.contains('floatMeter'));
     el.classList.toggle('draggable',active);
     if(active&&(arranging||!el.classList.contains('gains')))setIfChanged(el,'tabIndex',0);else el.removeAttribute('tabindex');
   }
 }
 function show(out){
   if(grab?.el===box)return;
   const active=!!(out.headline||out.detail||out.analysis);
   setIfChanged($('captionSample'),'hidden',active||!editing);
   setIfChanged(box,'hidden',!active&&!editing);
   drawCaption(out);
 }
 return {show,draw,clearCaptions:view.clearCaptions,
   endLayout(){if(arranging)edit(false,false,false)},
   get position(){return {...pos,layout}},
   get moving(){return editing||!!grab}};
})();
function guideAt(id,time){
 if(!$('guide').checked)return null;
 if(id===sample&&time<180&&!camera.switched)return demo.findLast(x=>x[0]<=time);
 if(Object.hasOwn(cupClips,id))return cupClips[id].find(x=>x[0]<=time&&time<x[0]+4);
 return null;
}
// Each line is a real, net contribution to the gauge. Only a new or
// changed item gets a new timestamp. The clock weighting is continuous.
function gainText(battle,on,held,pins=[],tickets=[]){
 const r=roundInfo;
 if(!vid||!on||r.done||r.replay||battle.end.final){delete r.gains;return ['','']}
 const feed=r.gains??={active:new Map(),rows:[]};
 // Show both base values independently of the transient rows and multipliers.
 const diagram=battle.opening;
 const showStage=diagram?.known&&battle.stage&&Number.isFinite(battle.map);
 const current=new Map();
 for(const item of battle.items){
   const [raw,amount]=item;
   if(raw==='距離補正'||raw==='体力差'||raw===fields.sec||raw==='機体相性'&&diagram||raw==='ステージ'&&battle.opening)continue;
   const name=raw.replace(/^(自機|相手)・/,'');
   const label=({
     '大玉が残っている':'大玉','複数の鬼火が残っている':'鬼火','🍈が残っている':'メロン',
     '大メロンが残っている':'大メロン','双竜が残っている':'双竜','大氷柱が残っている':'大氷柱',
     'マインとウニを多数展開':'マインとウニ','マイン・ウニを多数展開':'弾幕',
     'マインを多数展開':'マイン','ウニを多数展開':'ウニ','デルタエンドで閉じ込めた':'デルタ包囲',
     '距離200以内でCWを温存':'CW温存','ダッシュ攻撃を避けて相手を視認':'回避・視認',
     'ダッシュ攻撃を避けて近接間合い':'回避・近接','射程内の相手がしびれている':'しびれ',
     'エクロージョンモード':'エクロージョン'
   })[name]||abbreviated(name).replace('が残っている','');
   const key=name==='密着'||PositionPoints.labels.slice(1).includes(name)?'距離':name.endsWith('を多数展開')?'弾幕':name;
   const n=Opening.round(amount);
   const sustained=battle.sustained?.has(item);
   if((!n&&!sustained)||!Number.isFinite(n))continue;
   const short=label.length>8?label.slice(0,7)+'…':label;
   const side=Number(sustained?raw.startsWith('相手・'):n<0);
   const id=key+'/'+side;
   const value=gainLabel(short,side?-n:n);
   const pinned=!sustained;
   // A second press is a new display event, even if a visual detection
   // already contributes these same points. HIT keeps the original ticket.
   const actions=sustained&&r.quickActions?.[side];
   const ticket=actions?Math.max(0,...(key==='弾幕'?['マイン','ウニ']:[name,label,name.replace(/化中$/,'化')]).map(k=>actions.get(k)?.ticket||0)):0;
   current.set(id,{id,key,side,value,at:t,pinned,ticket});
 }
 if(!held){
   // A new band, stage, or manual correction replaces its old value.
   feed.rows=feed.rows.filter(row=>!row.pinned||current.has(row.id));
   if(feed.correcting!=null){
     feed.rows=feed.rows.filter(row=>row.side!==feed.correcting||current.has(row.id));
     delete feed.correcting;
   }
   for(const row of current.values()){
     const previous=feed.active.get(row.id);
     if(previous?.value===row.value&&previous.pinned===row.pinned&&previous.ticket===row.ticket)continue;
     feed.rows=feed.rows.filter(old=>old.key!==row.key||current.has(old.id));
     const index=feed.rows.findIndex(old=>old.id===row.id);
     if(index<0)feed.rows.push(row);else feed.rows[index]=row;
   }
   feed.active=current;
 }
 feed.rows=feed.rows.filter(row=>row.at<=t&&(row.ticket?current.has(row.id):row.pinned||t-row.at<defaultMoveDuration)&&!(row.key==='開幕'&&battle.openingDone));
 const sides=[0,1].map(i=>{
   const rows=feed.rows.filter(row=>row.side===i&&(row.key!=='距離'||current.get(row.id)?.value===row.value));
   const fixed=[];
   if(diagram?.known){
     const sign=i?-1:1;
     fixed.push({value:gainLabel('機体相性',sign*diagram.match)});
     if(showStage)fixed.push({value:gainLabel('ステージ相性',sign*battle.map)});
   }
   const baseCount=fixed.length;
   fixed.push(...rows.filter(row=>row.pinned));
   const moves=rows.filter(row=>!row.pinned).sort((a,b)=>a.at-b.at||a.ticket-b.ticket);
   const visible=fixed.slice(0,Math.max(baseCount,GainLines.limit-moves.length));
   pins[i]=visible.length;
   const count=GainLines.limit-visible.length;
   const shown=[...visible,...(count?moves.slice(-count):[])];
   if(shown.some(row=>row.ticket))tickets[i]=shown.map(row=>row.ticket||0);
   return shown;
 });
 return sides.map(group=>group.map(row=>row.value).join('\n'));
}
function showGains(out){
 caption.draw(out);
 caption.show(out);
 caption.clearCaptions(out);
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
// Split roles before applying the display preferences for the player and OBS.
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
// Independent from the language choice for the generated commentary.
const LiveSubtitles=(()=>{
 const option=$('translateStream'),state=$('streamState');
 let id=0,line='',until=0,stream='',lastError='';
 function toggle(on){
   option.checked=on;line='';until=0;lastError='';stream=on?vid:'';
   SpeechOutput.stop();spoken='';
   $('voice').disabled=on;$('testSpeech').disabled=on;$('language').disabled=on;
   if(on)state.textContent='英訳を準備中…';
   else state.textContent='YouTubeの音声に含まれる日本語を英語字幕にします。';
   bridge?.postMessage({translate:on,session:++id});
 }
 function stop(){if(option.checked)toggle(false)}
 function sync(){
   const valid=!!bridge&&!!vid&&!Playback.local;
   if(option.checked&&(!valid||vid!==stream))stop();
   setIfChanged(option,'disabled',!valid||!playing&&!option.checked);
   if(option.checked){
     $('testSpeech').disabled=true;
     if(line&&performance.now()>=until)line='';
   }
 }
 option.onchange=()=>{toggle(option.checked);render()};
 function receive(message){
   if(message.session!==id||!option.checked)return;
   if(message.status==='error'){
      toggle(false);lastError=message.text;state.textContent=lastError;
   }else if(message.status==='caption'){
      line=message.text;until=performance.now()+7800;
      state.textContent='英訳中　音声をこのPCで処理しています。';
   }else if(message.status==='listening')state.textContent='英訳中　数秒ずつ字幕を表示します。';
   render();
 }
 function seek(){
   if(!option.checked)return;
   line='';until=0;state.textContent='移動先の音声を確認中…';
   bridge.postMessage({translate:true,session:++id});
 }
 window.addEventListener('pagehide',stop);
 return {sync,stop,seek,receive,get active(){return option.checked},get line(){return line}};
})();
// A briefing and the following READY screen share one set of deadlines.
// Keep them on the match side so a late OBS connection joins the same label.
function openingForBar(battle,now=Date.now()){
 const r=roundInfo;
 if(r.number>1||r.active||r.timerMoved||r.wasDamaged||r.done||r.replay||battle.end.final||!battle.opening.known)return null;
 if(!r.barIntro){
   const card=!arena.inBattle&&t>=arena.cardAt&&t-arena.cardAt<=1.1;
   const first=r.awaitingStart||r.started&&r.number===1&&
     (r.full||r.mark!=null||haveBars()&&life.every(n=>n>=97));
   if(!playing||!card&&!first||waitingForNames())return null;
   if(card&&!battle.stage&&$('autoStage').checked&&t-arena.cardStart<.85)return null;
   // With no briefing, about two seconds remain between READY and the clock.
   const step=card?1500:600;
   const labels=battle.stage?['機体相性','ステージ相性','開幕相性']:['機体相性','開幕相性'];
   r.barIntro=labels.map((reason,i)=>({reason,until:now+(i+1)*step}));
 }
 return r.barIntro.at(-1).until>now?r.barIntro:null;
}
const changesForBar=meterChanges();
let lastDisplay;
function render(){
 LiveSubtitles.sync();
 if(cardReset?.waiting&&val('me')&&val('foe')&&val('stage'))cardReset.waiting=false;
 const awaitingCard=!!cardReset?.waiting;
 setIfChanged($('cardWait'),'hidden',!cardReset||!!(val('me')&&val('foe')&&val('stage')));
 if(!$('cardWait').hidden){
   const todo=['me','foe','stage'].flatMap((key,i)=>val(key)?[]:[['自機','相手','ステージ'][i]]);
   text('cardWait',awaitingCard?'再生中の対戦画面を確認中です。':(Playback.dual?'左画面から':'')+todo.join('・')+'を確認中。未判別の項目は手動でも選べます。');
 }
 if(vid&&playing&&!awaitingCard&&!cardReset?.live)readRecordedRound();
 // A confirmed READY transition also lets play progress without a clock read.
 if(roundInfo.openingUntil!=null&&t>=roundInfo.openingUntil){
   roundInfo.awaitingStart=false;
   roundInfo.timerMoved=true;
 }
 // No countdown is available in death match. End the opening on the
 // first confirmed damage, or after three seconds of live round footage.
 if(deathMatch()&&roundInfo.started&&!roundInfo.awaitingStart&&!roundInfo.timerMoved&&
   (roundInfo.wasDamaged||haveBars()&&life.some(n=>n<100)||t-roundInfo.start>=3)){
   roundInfo.timerMoved=true;roundInfo.active=true;
 }
 updateRoundControls();
 const recordedCue=roundInfo.awaitingStart||awaitingCard||cardReset?.live?null:guideAt(vid,t);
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
 const r=roundInfo;
 resolveDecision();
 const check=checkBattleSecond(seconds);
 // Only the frame reader can confirm an automatic timeout. Rendering a
 // cached zero must never manufacture a win, even without a prior score.
 const waitingForEnd=seconds===0&&($('autoTime').checked||document.activeElement===$('sec'));
 let result=evaluate(diff,waitingForEnd?null:seconds);
 if(playing&&vid&&fresh&&seconds===0&&!waitingForEnd&&!r.done&&!r.replay&&!r.pendingEnd)finishByTime(life);
 if((waitingForEnd||r.pendingEnd?.reason==='time')&&!r.done&&r.assessment)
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
 const deploymentChanged=r.deploymentChanged;
 delete r.deploymentChanged;
 if(!r.resultCall&&!r.finish&&priorScore&&(lostLead||lostClock||!Number.isFinite(result.score))){
   // A button press or its expiry is a new observation even during a
   // dropout. Use the last confirmed life gap and time, never a zero gap.
   if(deploymentChanged){
     const next=evaluate(priorScore.diff,priorScore.seconds);
     if(Number.isFinite(next.score)&&!next.end.final){
       result=next;priorScore.score=next.score;priorScore.start=next.openEffect;
     }
   }
   // Even if the HUD is lost, remove the same opening contribution exactly once.
   if(result.openingDone&&priorScore.start){
     priorScore.score=Opening.round(priorScore.score-priorScore.start);
     priorScore.start=0;
   }
   result={...result,score:priorScore.score,held:true,reason:'前回の評価を表示中'};
 }else if(!result.held&&!r.finish&&!lostLead&&Number.isFinite(result.score)){
   r.assessment={score:result.score,start:result.openEffect,diff,live:fresh,timed:Number.isFinite(seconds),seconds,pair:fresh?life.slice():null};
 }
 Playback.track(result,fresh);
 const {reason}=result,score=awaitingCard?0:result.score,on=$('meter').checked&&!awaitingCard&&!endedVideo;
 const call=endedVideo||LiveSubtitles.active||awaitingCard?null:viewpoint(commentaryFor(result,cue,check));
 const pair=splitCommentary(call);
 const [headline,analysis]=val('language')==='en'?EnglishCast.lines(call,result,pair):pair.map(SituationLines.display);
 setIfChanged($('swap'),'disabled',!val('me')&&!val('foe'));
 const reversed=camera.seat??camera.switched;
 text('meLabel',(reversed?'2P':'1P')+' 自機（上段・赤）');
 text('foeLabel',(reversed?'1P':'2P')+' 相手（下段・青）');
 const talk=$('commentary').checked,analysisOn=$('insight').checked;
 updateMoves();
 const stage=val('stage'),auto=$('autoStage').checked,listed=auto&&stage&&stage===listedStage();
 setIfChanged($('showMap'),'disabled',!stages.some(s=>s.name===stage));
 setIfChanged($('stage').options[0],'text',auto?'自動判別待ち':'未指定（全ステージ共通）');
 const recognized=auto&&stage&&stage===arena.name;
 const source=recognized?arena.source+'で判別':listed?'動画の登録情報':'床の模様で判別';
 const waiting=!playing?'対戦映像を待っています':tracker.recent.length>=12?'判定保留 ／ 手動選択できます':'ステージを確認中…';
 text('stageStatus',auto?(stage?source+(dirty?' ／ 編集中の点数を維持':''):waiting):(stage?'手動で固定中':'全ステージ共通'));
 const clamped=Math.max(-100,Math.min(100,score));
 const labels=[machine('me'),machine('foe')];
 const mirror=labels[0]&&labels[0]===labels[1];
 const [left,right]=labels.map((name,i)=>name?(mirror?playerSlot(i)+' ':'')+name:playerSlot(i));
 const top=score>0?left:right;
 const gainPins=[0,0],gainTickets=[];
 const change=changesForBar({epoch:gainEpoch,on:on&&!!vid,left,right,
   lifePoints:result.lifePoints,rangePoints:result.range,movePoints:result.movePoints,
   timeBonus:result.timeBonus,seconds,
   held:result.held&&!deploymentChanged,finished:result.end.final||r.done||r.replay||r.awaitingStart});
 const intro=on&&vid&&openingForBar(result);
 const bar=intro?{...change,intro}:change;
 const out={
   stageLabel:stage,
   left,right,
   headline:LiveSubtitles.active?LiveSubtitles.line:talk?headline:'',detail:'',analysis:analysisOn?analysis:'',
   score:on?(result.end.final?top+' 勝利':score===0?'0点':left+' '+signedPoints(score)):'',
   gainEpoch,gains:gainText(result,on,result.held&&!deploymentChanged,gainPins,gainTickets),reason:on&&analysisOn?reason:'',value:score,on,final:!!result.end.final,
   caption:{...caption.position,...(gainPins.some(Boolean)||gainTickets.length?{gainPins,gainTickets}:{}),
     ...(bar&&(bar.intro||bar.notices?.length||bar.timeBonus)?{bar}:{})},position:50-clamped/2
 };
 for(const id of ['left','right','score','reason']){
   if($(id).textContent!==out[id])text(id,out[id]);
   setIfChanged($(id),'hidden',id==='reason'||!out[id]);
 }
 const notice=cardNotice();
 if(notice)out.caption={...out.caption,notice};
 showGains(out);
 $('panel').classList.toggle('finished',out.final);
 if(vid)text('status',(playing?'● ':'Ⅱ ')+(LiveSubtitles.active?'英訳中':awaitingCard?'対戦の判別待ち':Playback.local?'ウィンドウ':guided&&analysisOn?'収録解説':talk?'自動実況':analysisOn?'解説':$('voice').checked?'音声実況':'対戦映像')+'　'+stamp(t));
 if(endedVideo)text('status','再生終了');
 if(testing)out.debug=[ready,playing,player?.getPlayerState?.(),t,$('status').innerText,seen,typeof decoding==='boolean'&&decoding,window.debugFrame,window.clockTest,tracker.top?.slice(0,3)];
 if(bridge){
   const signature=JSON.stringify(out);
   if(signature!==lastDisplay){bridge.postMessage(out);lastDisplay=signature}
 }
 if(call){
   const lines={headline,analysis};
   writeHistory(call.t,$('voice').checked?lines:out,call.kind);
   speak(lines,call);
 }
 if(check)distanceCast(result);
}
for(const id of ['meter','commentary','insight','guide']){
 if(localStorage.getItem('show-'+id)==='false')$(id).checked=false;
 $(id).onchange=()=>{
   localStorage.setItem('show-'+id,String($(id).checked));
   if(id==='guide'){SpeechOutput.stop();spoken=''}
   render();
 };
}
document.querySelector('aside').addEventListener('input',e=>{
 if(e.target.id==='map')roundInfo.deploymentChanged=true;
 if(!['me','foe','stage','profiles','meterLayout','voiceVolume'].includes(e.target.id))render();
});
$('language').onchange=()=>{
 SpeechOutput.setLanguage(val('language'));spoken='';render();
};
$('voice').checked=localStorage.getItem('show-voice')!=='false';
$('voice').onchange=()=>{
 localStorage.setItem('show-voice',String($('voice').checked));
 SpeechOutput.reset();spoken='';render();
};
function parseURL(s){return Links.parse(s)?.video||null}
const referencePlaylist='PLXli54zHe8qzAwdQE2qhEzeX18i19IEaX';
// The next action is always a click. Freeze the filtered order selected
// in the dialog so a later search doesn't silently change the next video.
let endedVideo='',playOrder=[];
function setVideoEnded(ended){
 endedVideo=ended?vid:'';
 $('screen').classList.toggle('videoEnded',!!endedVideo);
 $('nextVideo').hidden=!endedVideo;
 $('toLive').hidden=!!endedVideo;
 if(!endedVideo)return;
 const i=playOrder.findIndex(row=>row.id===vid);
 const next=i<0?null:playOrder[i+1];
 text('nextVideo',next?'次の動画':'動画を選ぶ');
 $('nextVideo').title=next?.title||'対戦参考から選ぶ';
 $('nextVideo').onclick=()=>{
   if(!endedVideo||endedVideo!==vid||Playback.local)return;
   if(next)acceptURL('https://youtu.be/'+next.id,playOrder);
   else $('channel').click();
 };
}
let listingId=0,libraryVideos=[],pendingStart=0,referenceOpen=false;
function displayVideos(){
 const query=val('searchVideos').normalize('NFKC').toLowerCase();
 const rows=libraryVideos.filter(v=>(v.title+' '+Links.card(v.id).join(' ')).normalize('NFKC').toLowerCase().includes(query));
 $('videos').replaceChildren();
 text('libraryStatus',rows.length?rows.length+'件　／　YouTubeで公開されている動画':'該当する動画がありません');
 for(const entry of rows){
   const btn=document.createElement('button');
   btn.textContent=entry.title;
   btn.onclick=()=>{ $('library').close();acceptURL('https://youtu.be/'+entry.id,rows) };
   $('videos').append(btn);
 }
}
function acceptURL(value,order=[]){
 const source=Links.parse(value);
 if(!source){text('info','YouTubeの動画・ライブ・チャンネル・再生リストのURLを確認してください。');return false}
 $('url').value=value.trim();listingId++;
 if(source.video){
   if($('library').open)$('library').close();
   playOrder=order;openVideo(source.video,source.start);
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
 LiveSubtitles.stop();
 if(vid!==id){Playback.newSource();camera={id}}else Playback.onSeek();
 $('empty').style.display='none';
 playing=false;
 clearFloor();
 if(vid!==id){
 resetHistory();scriptLines=new ScriptLines();lastLogged='';
 clearAutomaticCard(id);
 }
 camera={id,switched:camera.switched,seat:camera.seat,autoFlip:camera.autoFlip};vid=id;t=start;playing=false;spoken='';life=last=event=null;stable=0;segments=[];readSegments();applyFloor(listedStage());reset();
 if(ready){player.loadVideoById(id,start);return}
 if(player)return;
 player=new YT.Player('player',{videoId:id,playerVars:{origin:location.origin,start,autoplay:1,fs:0,playsinline:1},events:{
 onReady:e=>{if(Playback.local||e?.target&&e.target!==player)return;ready=true;if(pending!==id||pendingStart!==start)player.loadVideoById(pending,pendingStart);else player.playVideo()},
 onStateChange:e=>{if(Playback.local||e.target&&e.target!==player)return;
   playing=e.data===1;
   bridge?.postMessage({capture:playing});
   if(!playing&&e.data!==3){SpeechOutput.stop();LiveSubtitles.stop()}
   if(e.data===0||playing&&endedVideo){setVideoEnded(e.data===0);render()}
 },
 onError:e=>{if(Playback.local||e.target&&e.target!==player)return;setVideoEnded(false);SpeechOutput.stop();vid='';playing=false;bridge?.postMessage({capture:false});text('status','再生エラー '+e.data+' ｜ 埋め込み可能な公開動画を指定してください');render()}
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
// Restore confirmed assessment data only after the player actually arrives.
// Screenshots, attacks, HIT/finish flags and pending speech never cross a seek.
function restoreBookmark(frame){
 if(!frame)return false;
 if(frame.roundStart){
   // Same match. Keep any corrected pilots/stage and calculate a fresh
   // opening instead of carrying damage or a victory across the jump.
   clearRoundReadings();
   beginRound(frame.number,'unknown',frame.start,null,null,frame.fromReady);
   if(frame.fromReady)Object.assign(roundInfo,{readyAt:t,awaitingStart:true,full:true});
   if(cardReset)cardReset.waiting=false;
   return true;
 }
 if(['me','foe'].some(id=>manual.has(id)&&val(id)!==frame[id])||
    !$('autoStage').checked&&val('stage')!==frame.stage)return false;
 for(const id of ['me','foe','stage'])$(id).value=frame[id];
 Object.assign(roundInfo,{number:frame.number,started:frame.started,start:frame.start,
   timerMoved:frame.timerMoved,openingUntil:frame.openingUntil,active:!!frame.timerMoved,introduced:true,
   assessment:{...frame.assessment,pair:frame.assessment.pair?.slice(),live:true}});
 if(cardReset)cardReset.waiting=false;
 if(!dirty)load(key());
 return true;
}
window.onYouTubeIframeAPIReady=()=>{if(pending)openVideo(pending,pendingStart)};
function pollPlayback(){
 if(Playback.local){Playback.localFrame();return}
 if(!ready||!vid)return;
 let now=Math.max(0,player.getCurrentTime()||0);
 const jumped=Math.abs(t-now)>2||now<t-.4;
 const frame=Playback.arrival(now,jumped);
 const seek=jumped||!!frame;
 let restored=false;
 const next=screenCardOnly()?null:Links.chapter(vid,now),cut=!screenCardOnly()&&Links.chapter(vid,t)?.[0]!==next?.[0];
 t=now;
 if(seek||cut){
   if(cardReset)cardReset={waiting:true,at:t};
   Playback.onSeek();
   if(cut&&!frame?.roundStart)Playback.clearRounds();
   if(clock)clearRoundReadings();
   const intro=roundInfo.barIntro;
   life=last=null;stable=0;clearTime();vision.clear();newMatch();
   // The chapter marker can follow its own briefing by a few seconds.
   if(seek||!arena.name||t-arena.cardAt>8){
     clearReading();
     restored=restoreBookmark(frame);
     if(!restored)clearAutomaticCard(vid);
   }else roundInfo.barIntro=intro;
 }
 if((seek||cut)&&!restored)applyFloor(arena.name||next?.[1]||'');

 render();
}
setInterval(pollPlayback,250);
let rawBars=[0,0];
// Oratorio Tangram 16:9: compare the colours in the two name ribbons
// with the filled ends of the two bars. Neither colour denotes a fixed
// cabinet number. Only a tiny temporary contrast pattern is retained.
function readViewColours(data){
 function tone(x0,x1,y0,y1,bar){
   let orange=0,green=0,n=0;
   for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
     const p=(y*480+x)*4,r=data[p],g=data[p+1],b=data[p+2];n++;
     if(r>90&&r>g+28&&r>b+44&&g>24&&(!bar||g>b+20))orange++;
     if(g>80&&g>r+36&&g>b+(bar?16:-9))green++;
   }
   const min=n*(bar ? .58 : .62);
   return orange>=min?1:green>=min?2:0;
 }
 const top=tone(205,214,20,24,true),bottom=tone(205,214,32,35,true);
 if(!top||!bottom||top===bottom)return null;
 const left=tone(2,75,43,57,false),right=tone(405,478,43,57,false);
 if(!left||!right||left===right)return null;
 // The name can also move to the other side. Compare only the lower
 // text line, excluding PLAYER and ENEMY, without reading account names.
 function signature(x0){
   const row=[];
   let energy=0;
   for(let x=x0;x<x0+50;x++){
     let v=0;
     for(let y=50;y<=56;y++){
       const p=(y*480+x)*4;
       const white=Math.min(data[p],data[p+1],data[p+2]);
       const q=p-480*4*7;
       v+=Math.max(0,white-Math.min(data[q],data[q+1],data[q+2])-32);
     }
     row.push(v);energy+=v*v;
   }
   return energy>40000?row.map(n=>n/Math.sqrt(energy)):null;
 }
 return {top,left,side:Number(top!==left),ids:[signature(24),signature(405)]};
}
function updateViewColours(state,mark,at){
 if(!mark){state.votes=0;return false}
 let guess=mark.side;
 const names=mark.ids;
 if(state.ids&&names.every(Boolean)){
   const similarity=(i,j)=>names[i].reduce((s,v,x)=>s+v*state.ids[j][x],0);
   const same=(similarity(0,0)+similarity(1,1))/2;
   const moved=(similarity(0,1)+similarity(1,0))/2;
   if(Math.max(same,moved)>.63&&Math.abs(moved-same)>.15)state.crossed=moved>same;
 }
 if(state.crossed)guess=1-guess;
 if(guess!==state.next||at<state.at||at-state.at>1.3)state.votes=0;
 if(state.at===at)return false;
 state.at=at;state.next=guess;state.votes=(state.votes||0)+1;
 if(state.votes<2)return false;
 if(!state.ids&&names.every(Boolean))state.ids=names;
 const changed=state.seat!=null&&state.seat!==guess;
 state.seat=guess;state.top=mark.top;
 if(changed)state.flipped=!state.flipped;
 return changed;
}
function measureBars(data,classic=false,orangeFirst=true){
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
 const match=orange?r>65&&r>g*(edge?1.08:1.25)&&g>b+(edge?12:22)&&g>28:
   g>60&&g>r*1.45&&green;
 if(match&&!orange&&x<213){greenSum+=g;greenCount++}
 if(match){end=x-203;gap=0}
 else if(++gap>=3)break;
 }
 runs.push(end);
 }
 return runs.sort((a,b)=>a-b)[2];
 }
 let a=scan(22,orangeFirst),b=scan(33,!orangeFirst);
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
function viewFrame(image,r,local,dual=false,readCard=true){
 const w=local?image.videoWidth:image.width,h=local?image.videoHeight:image.height;
 const c=local?r.c:{x:r.x/innerWidth,y:r.y/innerHeight,w:r.w/innerWidth,h:r.h/innerHeight};
 const box=$('cast');
 const shown=!local&&!box.hidden&&!box.style.visibility;
 function sample(width){
   const offset=(480-width)/2;
   ctx.clearRect(0,0,480,270);
   ctx.drawImage(image,w*c.x,h*c.y,w*c.w,h*c.h,offset,0,width,270);
   const visible=ctx.getImageData(0,0,480,270).data;
   if(!shown)return {visible,data:visible};
   const b=box.getBoundingClientRect();
   ctx.clearRect(offset+(b.left-r.x)*width/r.w-3,(b.top-r.y)*270/r.h-3,b.width*width/r.w+6,b.height*270/r.h+6);
   return {visible,data:ctx.getImageData(0,0,480,270).data};
 }
 let {visible,data}=sample(r.classic?360:480);
 let mark=null,plate=null,uncertain=false;
 if(!r.classic){
   const all=arena.plates??={};
   plate=all[r.side]??={};
   mark=readViewColours(data);
   const changed=updateViewColours(plate,mark,t);
   uncertain=!!mark&&plate.seat!=null&&plate.next!==plate.seat;
   if(changed&&!dual&&!roundInfo.done&&!roundInfo.replay)swapView(true);
   if(dual&&plate.flipped)r={...r,flip:!r.flip};
 }
 let measured=measureBars(data,r.classic,(mark?.top??plate?.top)!==2);
 if(uncertain){measured.good=false;measured.raw=[0,0]}
 let card=readCard?cardFrom(visible,r.flip):{card:null};
 if(!measured.good&&r.classic&&!card.card){
   // Some broadcasts squeeze an entire 16:9 view into a 4:3 tile.
   // Retry that same tile, never use the partner's scene as a fallback.
   const wide=sample(480);
   if(readCard){
     const full=cardFrom(wide.visible,r.flip);
     if(full.card||card.card===null)card=full;
   }
   if(card.card===null){
     const alt=measureBars(wide.data);
     if(alt.good){measured=alt;data=wide.data;visible=wide.visible}
   }
 }
 const raw=r.flip?measured.raw.slice().reverse():measured.raw;
 const word=Vision.resultText(data),lights=Vision.lights(data);
 return {data,raw,pair:measured.good?raw:null,mark,flip:r.flip,side:r.side,centerX:r.x+r.w/2,...card,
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
 // The chosen viewpoint can be the right one. Only the physical left
 // picture supplies machine names, the objective, and floor samples.
 const left=other.centerX<view.centerX?other:view;
 combined.stageView=left;
 combined.card=left.card;combined.names=left.names;combined.seat=left.seat;
 return combined;
}
function readDisplay(image,local=false){
 const views=Playback.sampleViews();
 if(views.some(r=>r.w<=0||r.h<=0))return;
 const left=views.reduce((a,b)=>a.x+a.w/2<=b.x+b.w/2?a:b);
 const v=combineViews(views.map(r=>viewFrame(image,r,local,views.length>1,r===left)));
 if(testing)window.debugFrame=[views.length,v.raw,v.seconds];
 const previous=roundInfo;
 const card=detect(v.data,v.hud,v.card,v.ready,v);
 // Paint the new round on its first READY capture, without waiting for the
 // next player poll. A held READY must never clear the round twice.
 if(roundInfo!==previous&&roundInfo.awaitingStart)render();
 return card;
}
bridge?.addEventListener('message',async e=>{
 if(e.data&&typeof e.data==='object'){
   if(e.data.nextVideo!=null){
     const id=e.data.nextVideo;
     if(endedVideo&&endedVideo===vid&&!Playback.local&&typeof id==='string'&&/^[A-Za-z0-9_-]{11}$/.test(id))
       acceptURL('https://youtu.be/'+id,playOrder);
     return;
   }
   if(e.data.rangeSpeakers){SpeechOutput.updateRange(e.data.rangeSpeakers);return}
   if(e.data.rangeVoiceError){SpeechOutput.rangeError();return}
   if(e.data.translation){LiveSubtitles.receive(e.data.translation);return}
   if(e.data.commentaryError){SituationLines.fail(e.data.commentaryError);return}
   if(e.data.commentaryTables){commentaryEditor.receive(e.data.commentaryTables);return}
   if(e.data.commentarySaved){commentaryEditor.saved(e.data.commentarySaved,e.data.commentarySaveError);return}
   if(e.data.moveError){moveStatus(e.data.moveError);return}
   if(e.data.durationError||e.data.durationsSaved){
     durationSaving=false;
     if(e.data.durationError){drawLaunchScores();durationStatus(e.data.durationError,true);return}
     useMoveRows(e.data.durationsSaved,e.data.sustainColumn,e.data.moveRevision,true);
     durationStatus('攻撃.csv に保存しました。次の発動から適用します。');return;
   }
   if(e.data.moveRows){useMoveRows(e.data.moveRows,e.data.sustainColumn,e.data.moveRevision);return}
   if(e.data.scoreError){reportScoreError(e.data.scoreError);return}
   if(e.data.matrixEditor){receiveMatrix(e.data.matrixEditor);return}
   if(e.data.matrixSaveError){matrixSaving=false;matrixStatus(e.data.matrixSaveError,'error');return}
   if(e.data.matrixSaved){receiveMatrix(e.data.matrixSaved,true);return}
   if(e.data.diagramSaveError||e.data.diagramSaved){savedDiagram(e.data);return}
   if(e.data.scoreTables){useScoreTables(e.data.scoreTables,e.data.diagramRevision);return}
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
 if(decoding||Playback.local||Playback.editing||!playing||$('mapDialog').open||$('library').open||diagramDialog.open||matrixDialog.open)return;
 decoding=true;
 try{
 const reading=arena,revision=Playback.revision;
 let img=new Image();img.src='data:image/jpeg;base64,'+e.data;await img.decode();
 if(!playing||reading!==arena||revision!==Playback.revision||Playback.local||Playback.editing||$('mapDialog').open||$('library').open||diagramDialog.open||matrixDialog.open)return;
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
if(bridge){bridge.postMessage({rangeVoice:'list'});$('matrixRow').hidden=false;reloadMoves();reloadScores();$('refreshCommentary').click();refreshMatrix();setInterval(refreshMatrix,2000)}

if(location.hash.startsWith('#url='))acceptURL(new URLSearchParams(location.hash.slice(1)).get('url'));
