'use strict';

const SpokenLines=(()=>{
 const roles=new Set(['実況','解説','実況2','音声テスト']);
 const exact=new Map(),segments=new Map(),saved=new Set(),recent=new Map();
 const normalize=s=>String(s??'').replace(/\s+/gu,' ').trim();
 const id=(role,line)=>role+'\0'+line;
 function install(rows){
   const seen=new Set(),nextExact=new Map(),nextSegments=new Map();
   for(const {values:[role,raw,replacement]} of rows){
     const line=normalize(raw),key=id(role,line);
     if(!line||!(roles.has(role)||/^標準・/.test(role))||seen.has(key))
       throw Error('読み上げ文.csvの種類・元の文・重複を確認してください。');
     seen.add(key);
     if(!replacement?.trim())continue;
     if(roles.has(role))nextExact.set(key,replacement.trim());
     else{
       if(!nextSegments.has(line[0]))nextSegments.set(line[0],[]);
       nextSegments.get(line[0]).push([line,replacement.trim()]);
     }
   }
   exact.clear();segments.clear();saved.clear();
   for(const [k,v] of nextExact)exact.set(k,v);
   for(const [k,v] of nextSegments)segments.set(k,v.sort((a,b)=>b[0].length-a[0].length));
   for(const k of seen)saved.add(k);
 }
 function apply(role,original){
   const line=normalize(original);if(!line)return original;
   const key=id(role,line), override=exact.get(key);
   if(roles.has(role)&&line.length<=1024&&!saved.has(key)){
     recent.delete(key);recent.set(key,{role,text:line});
     if(recent.size>64)recent.delete(recent.keys().next().value);
   }
   if(override!==undefined)return override;
   if(!segments.size)return original;
   let result='';
   for(let i=0;i<original.length;){
     const hit=segments.get(original[i])?.find(([needle])=>original.startsWith(needle,i));
     if(hit){result+=hit[1];i+=hit[0].length}
     else result+=original[i++];
   }
   return result;
 }
 return {install,apply,list:()=>[...recent.entries()].reverse().filter(([key])=>!saved.has(key)).map(([,line])=>line)};
})();

// Only changed cells are sent to the host. Drafts survive page changes in
// this dialog, and live commentary continues to use the last saved version.
function setupCommentaryEditor(bridge,applyTables){
 const get=id=>document.getElementById(id);
 const dialog=get('commentaryDialog'),open=get('editCommentary');
 const table=get('scriptTable'),scope=get('scriptScope'),search=get('scriptSearch'),speechGroup=get('speechGroup');
 const kinds=[...dialog.querySelectorAll('[data-script-kind]')];
 const save=get('saveCommentary'),undo=get('undoCommentary'),close=get('closeCommentary');
 const listenStatus=get('scriptAudioStatus');let editorPreview=false;
 const status=get('scriptStatus'),files=new Map(),draft=new Map();
 const recentSelect=get('spokenRecent'),addRecent=get('addSpokenRecent');let recentRows=[],adding=null;
 const names={spoken:'読み上げ文',opening:'開幕',matchup:'組み合わせ別',common:'共通実況',distance:'距離別',phrases:'言い換え'};
 const bands=['近接間合い','近距離','中距離','遠距離'];
 const selections={spoken:'',opening:'',matchup:'',common:'機体相性',distance:bands[0],phrases:''};
 const nameOf=file=>file.replace(/^状況説明\//,'').replace(/\.csv$/,'');
 let kind='opening',busy=false;
 const sheetName=()=>kind==='opening'?scope.value:names[kind];
 const changed=()=>[...draft.values()].reduce((n,m)=>n+m.size,0);
 const key=(i,c)=>i+','+c;
 function cell(i,c,name=sheetName()){
   return draft.get(name)?.get(key(i,c))?.[2]??files.get(name).rows[i].values[c]??'';
 }
 function stopPreview(){
   if(editorPreview)SpeechOutput.stopPreview();
   editorPreview=false;listenStatus.textContent='';
 }
 function candidate(input){
   const value=input.value;
   const caret=input.selectionStart??0,end=input.selectionEnd??caret;
   if(end>caret)return value.slice(caret,end).trim();
   const lines=value.split('\n'),index=value.slice(0,caret).split('\n').length-1;
   return lines[index]?.trim()||lines.find(line=>line.trim())?.trim()||'';
 }
 function audition(input,i,c,fallback,group,original,name=sheetName()){
   let line=candidate(input);
   if(!line&&kind==='matchup')line=matchupLines(group,original)[0];
   if(!line&&['opening','distance'].includes(kind)&&fallback>=0&&fallback!==i)line=cell(fallback,c,name).split(/[\n|｜]/).map(x=>x.trim()).find(Boolean);
   if(!line&&kind==='phrases')line=cell(i,3).trim()||cell(i,2).trim()||original;
   if(!line&&kind==='spoken')line=original;
   if(!line){listenStatus.textContent='試聴する文を入力してください。';return}
   const sample={自機:get('me').value,相手:kind==='matchup'?original:get('foe').value,距離:'近距離',秒:'30',勝者:get('me').value,何本目:'2',対象:'相手'};
   line=line.replace(/【(自機|相手|距離|秒|勝者|何本目|対象)】/g,(_,key)=>sample[key]);
   const error=SpeechOutput.previewLine(line,kind==='common'||group==='実況'?'cast':'analyst');
   editorPreview=!error;
   listenStatus.textContent=error;
 }
 get('stopScriptAudio').onclick=stopPreview;
 function report(message='',error=false){
   const count=changed();
   save.disabled=undo.disabled=busy||!count;
   close.disabled=busy;
   status.textContent=message||(count?'未保存の変更 '+count+'件（'+draft.size+'ファイル）':'変更はありません');
   status.dataset.error=String(error);
 }
 function update(input,i,c,name=sheetName()){
   const raw=input.value.trim();
   const value=kind==='phrases'||kind==='spoken'?raw.replace(/[\r\n]+/g,' '):raw.split(/[\n|｜]/).map(s=>s.trim()).filter(Boolean).join('｜');
   const edits=draft.get(name)||new Map();
   const dirty=value!==(files.get(name).rows[i].values[c]||'');
   if(dirty)edits.set(key(i,c),[i,c,value]);else edits.delete(key(i,c));
   if(edits.size)draft.set(name,edits);else draft.delete(name);
   input.classList.toggle('changed',dirty);
   report();
 }


 function lookupKind(name){return Object.keys(names).find(k=>names[k]===name)||(machines.includes(name)?'opening':'')}
 function renderLookup(){
   stopPreview();get('spokenRecentTools').hidden=true;
   const term=search.value.trim().toLowerCase(),limit=150;
   const headers=document.createElement('tr');
   for(const text of ['種類・項目','文・読み方']){
     const th=document.createElement('th');th.scope='col';th.textContent=text;headers.append(th);
   }
   table.tHead.replaceChildren(headers);
   table.classList.remove('phrases');
   const fragment=document.createDocumentFragment();
   let count=0;
   const editing=(sheet,row,col,which,values)=>{
     if(which==='opening')selections.opening=sheet;
     else if(which==='distance')selections.distance=bands[col-1]||'';
     else selections[which]=values[0]||'';
     selectKind(which);
     const input=[...table.querySelectorAll('input[data-row],textarea[data-row]')]
       .find(x=>x.dataset.file===sheet&&+x.dataset.row===row&&+x.dataset.column===col);
     if(input){input.focus();input.scrollIntoView({block:'nearest'})}
   };
   for(const [sheet,file] of files){
     const which=lookupKind(sheet);
     if(!which||kind==='speechSet'&&!['common','spoken'].includes(which))continue;
     for(const [i,{values}] of file.rows.entries()){
       const columns=which==='distance'?[1,2,3,4]:which==='phrases'?[2,3]:which==='opening'?[1]:[2];
       for(const c of columns){
         const value=cell(i,c,sheet),text=which==='spoken'?(value||values[1]):value;
         const title=(which==='opening'?sheet+' / '+values[0]:which==='distance'?values[0]+' / '+bands[c-1]:values.slice(0,2).join(' / '));
         const name=which==='opening'?'開幕':which==='spoken'?'音声だけ差し替え':sheet;
         if(term&&![title,name,text].some(v=>String(v??'').toLowerCase().includes(term)))continue;
         if(!term&&!text)continue;
         count++;
         if(count>limit)continue;
         const tr=document.createElement('tr'),th=document.createElement('th'),tag=document.createElement('small'),td=document.createElement('td'),sample=document.createElement('div'),edit=document.createElement('button');
         th.scope='row';tag.textContent=name;th.append(tag,document.createTextNode(title));
         sample.className='script-lookup-value';sample.textContent=text||'未入力';
         edit.type='button';edit.textContent='行を開く';edit.className='script-listen';
         edit.setAttribute('aria-label',title+' の編集欄を開く');
         edit.title='検索したセリフの編集欄に移動します。';
         edit.onclick=()=>editing(sheet,i,c,which,values);
         td.append(sample,edit);tr.append(th,td);fragment.append(tr);
       }
     }
   }
   table.tBodies[0].replaceChildren(fragment);
   table.parentElement.scrollTop=0;get('scriptEmpty').hidden=count>0;
   get('scriptSource').textContent=count>limit?'先頭 '+limit+' / '+count+'件（検索で絞り込めます）':count+'件';
 }
 function render(){
   if(kind==='lookup'||kind==='speechSet')return renderLookup();
   stopPreview();
   const name=sheetName();
   const sheets=kind==='opening'&&!scope.value?[...files.keys()].filter(s=>machines.includes(s)):[name];
   if(!sheets.some(s=>files.has(s)))return;
   const words=kind==='phrases',opening=kind==='opening',pair=kind==='matchup',common=kind==='common',spoken=kind==='spoken';
   const columns=words?[2,3]:pair||common||spoken?[2]:opening?[1]:scope.value?[bands.indexOf(scope.value)+1]:[1,2,3,4];
   const labels=spoken?['元の文','実際に読み上げる文']:common?['項目','セリフ（1行に1候補）']:pair?['相手','機体相性の解説']:words?['元の表現','変更後の字幕','読み方']:opening?['ステージ','開幕の解説']:['機体',...columns.map(c=>bands[c-1]+'の解説')];
   const needle=search.value.trim().toLowerCase();
   const header=document.createElement('tr');
   for(const label of labels){
     const th=document.createElement('th');th.scope='col';th.textContent=label;header.append(th);
   }
   table.tHead.replaceChildren(header);
   table.classList.toggle('phrases',words||spoken);
   const fragment=document.createDocumentFragment();
   let count=0;
   for(const fullName of sheets){
   const file=files.get(fullName);if(!file)continue;
   const fallback=file.rows.findIndex(row=>row.values[0]===(opening?'全ステージ':'共通'));
   for(const [i,row] of file.rows.entries()){
     const [group,original]=row.values;
     if((words||pair||common||spoken)&&scope.value&&scope.value!==group)continue;
     const title=words||pair||common||spoken?original:group;
     if(needle&&![group,title,fullName,...columns.map(c=>cell(i,c,fullName))].some(s=>s.toLowerCase().includes(needle)))continue;
     const tr=document.createElement('tr'),th=document.createElement('th');
     th.scope='row';
     if(words||spoken||(opening||pair)&&!scope.value){
       const tag=document.createElement('small');tag.textContent=opening?fullName:group;th.append(tag);
     }
     th.append(document.createTextNode(title));
     tr.append(th);
     for(const c of columns){
       const td=document.createElement('td'),input=document.createElement(words?'input':'textarea');
       const value=cell(i,c,fullName),label=labels[columns.indexOf(c)+1];
       input.setAttribute('aria-label',title+' '+label);
       input.title=label+'を編集します。'+(words?'':'改行して複数の候補を入力できます。');
       input.dataset.row=i;input.dataset.column=c;input.dataset.file=fullName;
       input.spellcheck=false;
       if(words){
         input.value=value;
         input.placeholder=c===2?'元の表現を使用':'字幕どおりに読む';
       }else{
         input.rows=common?4:2;
         input.value=value.replace(/[｜|]/g,'\n');
         input.placeholder=spoken?'元の文を読み上げる':common?'標準のセリフを使用':pair?matchupLines(group,original)[0]:i===fallback||fallback<0?'標準の解説を使用':(opening?'「全ステージ」を使用':'「共通」を使用');
       }
       input.classList.toggle('changed',draft.get(fullName)?.has(key(i,c))||false);
       input.oninput=()=>update(input,i,c,fullName);
       const listen=document.createElement('button');
       listen.type='button';listen.className='script-listen';listen.textContent='▶ 試聴';
       listen.setAttribute('aria-label',title+' '+label+'を試聴');
       listen.title='保存する前に試聴します。複数行の場合はカーソルのある行を読み上げます。';
       listen.onclick=()=>audition(input,i,c,fallback,group,original,fullName);
       td.append(input,listen);tr.append(td);
     }
     fragment.append(tr);count++;
   }
   }
   table.tBodies[0].replaceChildren(fragment);
   table.parentElement.scrollTop=0;
   get('scriptEmpty').hidden=count>0;
   get('scriptSource').textContent=(name?name+'.csv':'全機体の開幕CSV')+'　'+count+'件';
   refreshRecent();
 }
 function refreshRecent(){
   get('spokenRecentTools').hidden=kind!=='spoken';
   if(kind!=='spoken')return;
   recentRows=SpokenLines.list();
   recentSelect.replaceChildren(...recentRows.map(({role,text},i)=>new Option(role+'：'+(text.length>95?text.slice(0,94)+'…':text),String(i))));
   if(!recentRows.length)recentSelect.add(new Option('まだ追加できる発言はありません',''));
   recentSelect.disabled=addRecent.disabled=!recentRows.length||busy||adding;
 }
 addRecent.onclick=()=>{
   if(busy||adding)return;
   if(changed()){report('先に未保存の変更を保存してください。',true);return}
   const line=recentRows[Number(recentSelect.value)];
   if(!bridge||!line)return;
   adding=line;addRecent.disabled=true;
   try{bridge.postMessage({addSpeechLine:line})}
   catch{adding=null;refreshRecent();report('この文を追加できませんでした。',true)}
 };
 function speechLineError(message){adding=null;refreshRecent();report(message,true)}
 function selectKind(next){
   kind=next;
   const words=kind==='phrases',opening=kind==='opening',pair=kind==='matchup',common=kind==='common',spoken=kind==='spoken';
   const speechArea=['speechSet','spoken','common'].includes(kind),lookup=['speechSet','lookup'].includes(kind);
   for(const b of kinds)b.setAttribute('aria-pressed',String(b.dataset.scriptKind===(speechArea?'speechSet':kind)));
   speechGroup.hidden=get('speechGroupLabel').hidden=!speechArea;
   if(speechArea)speechGroup.value=kind;
   scope.hidden=get('scriptScopeLabel').hidden=lookup;
   if(lookup){search.value='';search.placeholder='文・読み方・機体名を検索';get('scriptHint').textContent=kind==='speechSet'?'共通実況は字幕と音声に反映。音声だけ差し替える文とは分けて保存します。':'すべての編集ファイルを検索し、「行を開く」から編集します。';return renderLookup()}
   get('scriptScopeLabel').textContent=opening||pair?'自機':spoken?'種類':words||common?'場面':'距離';
   const choices=opening||pair?['',...[...files.keys()].filter(s=>machines.includes(s))]:
     spoken?['',...new Set(files.get(names.spoken).rows.map(r=>r.values[0]))]:common?['',...new Set(files.get(names.common).rows.map(r=>r.values[0]))]:words?['',...new Set(files.get(names.phrases).rows.map(r=>r.values[0]).filter(Boolean))]:['',...bands];
   scope.replaceChildren(...choices.map(s=>new Option(s||'すべて',s)));
   if(choices.includes(selections[kind]))scope.value=selections[kind];
   search.value='';
   search.placeholder=spoken?'元の文・読み上げ文を検索':common?'項目やセリフを検索':opening?'ステージ名やセリフを検索':words?'表現や読み方を検索':'機体名やセリフを検索';
   get('scriptHint').textContent=spoken?'音声だけ変わります。空欄ならそのまま。標準文の差し替えは元の文に一致した部分だけに反映します。組み立てた全文は「直近の読み上げ」から追加できます。':words?
     '変えたい欄だけ入力します。同じ表現を含むすべての日本語のセリフに反映されます。':
     (common?'【自機】【相手】【距離】【秒】【勝者】【何本目】【対象】は再生時に置き換わります。':pair?'自機を選び、相手ごとに入力します。空欄では機体相性表から自動で選びます。薄い文字はその一例です。':opening?'ステージ別の設定を優先します。空欄なら「全ステージ」、その次に標準の解説を使います。':
       '全ステージ共通です。機体の欄が空なら「共通」、その次に標準の解説を使います。')+
     '複数の候補は1行ずつ入力してください。';
   render();
 }
 for(const b of kinds)b.onclick=()=>selectKind(b.dataset.scriptKind);
 speechGroup.onchange=()=>selectKind(speechGroup.value);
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
 dialog.addEventListener('close',stopPreview);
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
   for(const b of kinds){if(b.dataset.scriptKind==='speechSet')b.hidden=!files.has(names.common)&&!files.has(names.spoken);
     if(b.dataset.scriptKind==='matchup')b.hidden=!files.has(names.matchup);}
   for(const opt of speechGroup.options)if(opt.value!=='speechSet')opt.disabled=!files.has(names[opt.value]);
   if(adding){const line=adding;adding=null;if(dialog.open&&kind==='spoken'){selections.spoken=line.role;selectKind('spoken');search.value=line.text;render();report('読み上げ文を追加しました。右の欄で編集できます。')}}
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
 return {receive,saved,speechLineError};
}
