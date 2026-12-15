'use strict';

// Only changed cells are sent to the host. Drafts survive page changes in
// this dialog, and live commentary continues to use the last saved version.
function setupCommentaryEditor(bridge,applyTables){
 const get=id=>document.getElementById(id);
 const dialog=get('commentaryDialog'),open=get('editCommentary');
 const table=get('scriptTable'),scope=get('scriptScope'),search=get('scriptSearch');
 const kinds=[...dialog.querySelectorAll('[data-script-kind]')];
 const save=get('saveCommentary'),undo=get('undoCommentary'),close=get('closeCommentary');
 const status=get('scriptStatus'),files=new Map(),draft=new Map();
 const names={opening:'開幕',matchup:'組み合わせ別',common:'共通実況',distance:'距離別',phrases:'言い換え'};
 const bands=['近接間合い','近距離','中距離','遠距離'];
 const selections={opening:'',matchup:'',common:'機体相性',distance:bands[0],phrases:''};
 const nameOf=file=>file.replace(/^状況説明\//,'').replace(/\.csv$/,'');
 let kind='opening',busy=false;
 const sheetName=()=>kind==='opening'?scope.value:names[kind];
 const changed=()=>[...draft.values()].reduce((n,m)=>n+m.size,0);
 const key=(i,c)=>i+','+c;
 function cell(i,c){
   const name=sheetName();
   return draft.get(name)?.get(key(i,c))?.[2]??files.get(name).rows[i].values[c]??'';
 }
 function report(message='',error=false){
   const count=changed();
   save.disabled=undo.disabled=busy||!count;
   close.disabled=busy;
   status.textContent=message||(count?'未保存の変更 '+count+'件（'+draft.size+'ファイル）':'変更はありません');
   status.dataset.error=String(error);
 }
 function update(input,i,c){
   const name=sheetName(),raw=input.value.trim();
   const value=kind==='phrases'?raw:raw.split(/[\n|｜]/).map(s=>s.trim()).filter(Boolean).join('｜');
   const edits=draft.get(name)||new Map();
   const dirty=value!==(files.get(name).rows[i].values[c]||'');
   if(dirty)edits.set(key(i,c),[i,c,value]);else edits.delete(key(i,c));
   if(edits.size)draft.set(name,edits);else draft.delete(name);
   input.classList.toggle('changed',dirty);
   report();
 }
 function render(){
   const name=sheetName(),file=files.get(name);
   if(!file)return;
   const words=kind==='phrases',opening=kind==='opening',pair=kind==='matchup',common=kind==='common';
   const columns=words?[2,3]:pair||common?[2]:[opening?1:bands.indexOf(scope.value)+1];
   const labels=common?['項目','セリフ（1行に1候補）']:pair?['相手','機体相性の解説']:words?['元の表現','変更後の字幕','読み方']:[opening?'ステージ':'機体',opening?'開幕の解説':scope.value+'の解説'];
   const needle=search.value.trim().toLowerCase();
   const header=document.createElement('tr');
   for(const label of labels){
     const th=document.createElement('th');th.scope='col';th.textContent=label;header.append(th);
   }
   table.tHead.replaceChildren(header);
   table.classList.toggle('phrases',words);
   const fragment=document.createDocumentFragment();
   const fallback=file.rows.findIndex(row=>row.values[0]===(opening?'全ステージ':'共通'));
   let count=0;
   for(const [i,row] of file.rows.entries()){
     const [group,original]=row.values;
     if((words||pair||common)&&scope.value&&scope.value!==group)continue;
     const title=words||pair||common?original:group;
     if(needle&&![group,title,...columns.map(c=>cell(i,c))].some(s=>s.toLowerCase().includes(needle)))continue;
     const tr=document.createElement('tr'),th=document.createElement('th');
     th.scope='row';
     if(words){
       const tag=document.createElement('small');tag.textContent=group;th.append(tag);
     }
     th.append(document.createTextNode(title));
     tr.append(th);
     for(const c of columns){
       const td=document.createElement('td'),input=document.createElement(words?'input':'textarea');
       const value=cell(i,c),label=labels[columns.indexOf(c)+1];
       input.setAttribute('aria-label',title+' '+label);
       input.dataset.row=i;input.dataset.column=c;
       input.spellcheck=false;
       if(words){
         input.value=value;
         input.placeholder=c===2?'元の表現を使用':'字幕どおりに読む';
       }else{
         input.rows=common?4:2;
         input.value=value.replace(/[｜|]/g,'\n');
         input.placeholder=common?'標準のセリフを使用':pair?matchupLines(group,original)[0]:i===fallback||fallback<0?'標準の解説を使用':(opening?'「全ステージ」を使用':'「共通」を使用');
       }
       input.classList.toggle('changed',draft.get(name)?.has(key(i,c))||false);
       input.oninput=()=>update(input,i,c);
       td.append(input);tr.append(td);
     }
     fragment.append(tr);count++;
   }
   table.tBodies[0].replaceChildren(fragment);
   table.parentElement.scrollTop=0;
   get('scriptEmpty').hidden=count>0;
   get('scriptSource').textContent=name+'.csv　'+count+'件';
 }
 function selectKind(next){
   kind=next;
   const words=kind==='phrases',opening=kind==='opening',pair=kind==='matchup',common=kind==='common';
   for(const b of kinds)b.setAttribute('aria-pressed',String(b.dataset.scriptKind===kind));
   get('scriptScopeLabel').textContent=opening||pair?'自機':words||common?'場面':'距離';
   const choices=opening||pair?[...files.keys()].filter(s=>machines.includes(s)):
     common?[...new Set(files.get(names.common).rows.map(r=>r.values[0]))]:words?['',...new Set(files.get(names.phrases).rows.map(r=>r.values[0]).filter(Boolean))]:bands;
   scope.replaceChildren(...choices.map(s=>new Option(s||'すべての場面',s)));
   if(choices.includes(selections[kind]))scope.value=selections[kind];
   search.value='';
   search.placeholder=common?'項目やセリフを検索':opening?'ステージ名やセリフを検索':words?'表現や読み方を検索':'機体名やセリフを検索';
   get('scriptHint').textContent=words?
     '変えたい欄だけ入力します。同じ表現を含むすべての日本語のセリフに反映されます。':
     (common?'【自機】【相手】【距離】【秒】【勝者】【何本目】【対象】は再生時に置き換わります。':pair?'自機を選び、相手ごとに入力します。空欄では機体相性表から自動で選びます。薄い文字はその一例です。':opening?'ステージ別の設定を優先します。空欄なら「全ステージ」、その次に標準の解説を使います。':
       '全ステージ共通です。機体の欄が空なら「共通」、その次に標準の解説を使います。')+
     '複数の候補は1行ずつ入力してください。';
   render();
 }
 for(const b of kinds)b.onclick=()=>selectKind(b.dataset.scriptKind);
 scope.onchange=()=>{selections[kind]=scope.value;render()};
 search.oninput=render;
 open.onclick=()=>{
   selections.opening=selections.matchup=get('me').value;
   selectKind('opening');report();dialog.showModal();
 };
 function discard(){
   if(busy||changed()&&!confirm('状況説明の未保存の変更をすべて取り消しますか？'))return false;
   draft.clear();return true;
 }
 undo.onclick=()=>{if(discard()){render();report('変更を取り消しました。')}};
 close.onclick=()=>{if(discard())dialog.close()};
 dialog.oncancel=e=>{e.preventDefault();close.click()};
 function saving(active){
   busy=active;
   for(const node of dialog.querySelectorAll('input,textarea,select,button'))node.disabled=active;
 }
 save.onclick=()=>{
   if(busy||!draft.size)return;
   const batch=[...draft].map(([sheet,rows])=>({sheet,revision:files.get(sheet).revision,changes:[...rows.values()]}));
   const message={saveCommentary:batch};
   if(!bridge||batch.some(part=>!part.revision)){report('アプリで状況説明を再読み込みしてください。',true);return}
   if(JSON.stringify(message).length>500000){report('一度に保存できる量を超えました。変更を分けてください。',true);return}
   saving(true);report('保存中…');
   try{bridge.postMessage(message)}catch{saving(false);report('保存できませんでした。もう一度お試しください。',true)}
 };
 dialog.addEventListener('keydown',e=>{
   if(e.ctrlKey&&e.key.toLowerCase()==='s'){e.preventDefault();save.click()}
 });
 function receive(tables){
   if(!applyTables(tables))return;
   files.clear();for(const data of tables)files.set(nameOf(data.file),data);
   for(const b of kinds)if(['common','matchup'].includes(b.dataset.scriptKind))b.hidden=!files.has(names[b.dataset.scriptKind]);
   open.disabled=false;
 }
 function saved(updated,error){
   if(!busy)return;
   saving(false);
   for(const data of updated){
     const name=nameOf(data.file);
     files.set(name,data);draft.delete(name);
   }
   if(updated.length){
     applyTables([...files.values()]);
     const scroll=table.parentElement.scrollTop;
     render();table.parentElement.scrollTop=scroll;
   }
   if(error){
     report((updated.length?updated.length+'ファイルを保存。':'')+error+'　未保存 '+changed()+'件',true);
     return;
   }
   report(updated.length+'ファイルを保存しました。次の発言から反映します。');
 }
 return {receive,saved};
}
