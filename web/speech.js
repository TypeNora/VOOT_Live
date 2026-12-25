'use strict';
// Settings never leave this WebView. Only synthesized audio is played here.
const SpeechOutput=(()=>{
 const el=id=>document.getElementById(id);
 const engine=el('voiceEngine'),speaker=el('speaker'),status=el('voiceStatus'),voice=el('voice');
 const host=window.chrome?.webview;
 const analyst=el('analyst');
 const roles=[speaker,analyst],roleNames=['実況','解説'];
 const language=el('language');
 language.value=localStorage.getItem('cast-language')==='en'?'en':'ja';
 let english=language.value==='en';
 const locale=()=>english?'英語':'日本語';
 const key=(i,source=engine.value)=>roles[i].id+'-'+source+(english?'-en':'');
 const localVoices=()=>Array.from(window.speechSynthesis?.getVoices()||[]).filter(v=>v.localService&&(english ? /^en(?:-|$)/i : /^ja(?:-|$)/i).test(v.lang));
 const voiceId=v=>v.voiceURI||v.name||'';
 const person=v=>v.name||voiceId(v);
 const notify=(s,error=false)=>{
   status.textContent=s;status.classList.toggle('invalid',error);
   voice.title=s;
 };
 let pending=null,serial=0,listing=null,active=null,player=null,modelReady=false;
 let waitingForVoices,voices=[],preferred=[];
 let revision=0,request=0,lastError='';
 function applyEngine(){
   engine.disabled=english;
   engine.value=!english&&['windows','voicevox','voicepeak'].includes(localStorage.speechEngine)?localStorage.speechEngine:'windows';
 }
 applyEngine();
 const software=()=>engine.selectedOptions[0].textContent;
 // Different styles of one VOICEVOX speaker still count as the same person.
 function choices(i,list,saved){
   const select=roles[i];
   select.replaceChildren(...list.map(([id,name])=>new Option(name,id)));
   if(list.some(([id])=>id===saved))select.value=saved;
   if(!list.length)select.add(new Option(i&&voices.length?(engine.value==='windows'?'字幕のみ':'Windows 音声'):'話者なし',''));
   select.disabled=!list.length;
 }
 function chooseAnalyst(saved){
   const primary=voices.find(row=>row[0]===speaker.value);
   choices(1,voices.filter(row=>row[2]!==primary?.[2]),saved);
 }
 function options(list){
   voices=list.map(([id,name,owner])=>[id,name,owner||name]);
   choices(0,voices,localStorage.getItem(key(0)));
   chooseAnalyst(localStorage.getItem(key(1)));
   if(!voices.length)updateRange();
 }
 function readyMessage(){
   updateRange();
   if(analyst.disabled){
     notify(engine.value==='windows'?locale()+'音声が1人分のため、解説は字幕で表示します。':'解説には別の話者のWindows音声を使います。',true);
   }else notify('実況と解説を別の声で読み上げます。');
 }
 function windowsList(){
   if(engine.value!=='windows')return;
   const voices=localVoices();
   options(voices.map(v=>[voiceId(v),v.name||locale()+'音声',person(v)]));
   clearTimeout(waitingForVoices);
   if(voices.length)readyMessage();else notify(locale()+'音声を確認しています。');
   if(!voices.length)waitingForVoices=setTimeout(()=>{
     if(engine.value==='windows'&&!localVoices().length)notify('Windowsの'+locale()+'音声が見つかりません。字幕で続けます。',true);
   },1800);
 }
 // A request id and a cancellation signal prevent delayed speech from resuming
 // after a camera change, an impact, a pause or a change of voice.
 let busy=false,queued=null,previewing=false;
 const volume=el('voiceVolume');
 const savedVolume=Number(localStorage.getItem('cast-volume')??100);
 volume.value=Number.isFinite(savedVolume)?savedVolume:100;
 function showVolume(){
   const label=volume.value+'%';
   el('volumePercent').value=label;
   volume.setAttribute('aria-valuetext',label);
 }
 showVolume();
 volume.oninput=()=>{
   showVolume();localStorage.setItem('cast-volume',volume.value);
   if(!volume.valueAsNumber)stop();
   else if(player)player.volume=volume.valueAsNumber/100;
 };
 const enabled=()=>voice.checked&&!voice.disabled;
 // SAPI is independent of the browser queue. Match both Windows catalogs
 // by person's name, so "Haruka Desktop" and "Haruka" cannot be paired.
 const range=el('rangeCast'),rangeSpeaker=el('rangeSpeaker'),rangeStatus=el('rangeVoiceStatus');
 range.checked=localStorage.getItem('cast-range')!=='false';
 let catalog=[],rangeActive=false;
 const rangeKey=()=>english?'range-speaker-en':'range-speaker-ja';
 const identity=name=>name.toLowerCase().replace(/^microsoft\s+/,'').split(/ (?:desktop|online|[-(])/)[0];
 function stopRange(){
   if(rangeActive)host?.postMessage({rangeVoice:null});
   rangeActive=false;
 }
 function updateRange(list=catalog){
   catalog=list;
   const unavailable=new Set();
   if(engine.value==='windows'){
     for(const select of roles){
       const name=voices.find(row=>row[0]===select.value)?.[1];
       if(name)unavailable.add(identity(name));
     }
   }
   const previous=rangeSpeaker.value;
   rangeSpeaker.replaceChildren();
   for(const {name,id,lang} of catalog){
     const key=identity(name);
     if(lang!==(english?'en':'ja')||unavailable.has(key))continue;
     unavailable.add(key);
     rangeSpeaker.add(new Option(name.replace(/^Microsoft /,'').split(' - ')[0],String(id)));
   }
   const saved=localStorage.getItem(rangeKey());
   const selected=catalog.find(v=>v.name===saved);
   if(selected&&Array.from(rangeSpeaker.options).some(o=>o.value===String(selected.id)))rangeSpeaker.value=String(selected.id);
   if(!rangeSpeaker.length)rangeSpeaker.add(new Option('別の声がありません',''));
   rangeSpeaker.disabled=!range.checked||!rangeSpeaker.value;
   if(rangeSpeaker.disabled||rangeSpeaker.value!==previous)stopRange();
   rangeStatus.textContent=!range.checked?'距離の同時読み上げはオフです。':rangeSpeaker.disabled?
     '別のWindows音声が見つからないため、実況2を休止しています。':'対戦中に1秒ごとに間合いを確認し、変化したときだけ別の声で伝えます。';
 }
  function previewLine(text,role='analyst'){
    if(!text||voice.disabled)return '読み上げを利用できません。';
    if(!volume.valueAsNumber)return '読み上げ音量が0%です。「詳細設定」で音量を上げてください。';
    if(!english)text=matchupReading(text);
    if(role==='cast')say(text,'',true);else say('',text,true);
    return '';
  }
  function stopPreview(){if(previewing)stop()}
  const rangeEnabled=()=>!!host&&enabled()&&!previewing&&volume.valueAsNumber>0&&range.checked&&!rangeSpeaker.disabled&&!!rangeSpeaker.value;
 function sayRange(text){
   if(!text||!rangeEnabled())return false;
   rangeActive=true;
   host.postMessage({rangeVoice:{id:Number(rangeSpeaker.value),volume:volume.valueAsNumber,text}});
   return true;
 }
 range.onchange=()=>{localStorage.setItem('cast-range',String(range.checked));updateRange()};
 rangeSpeaker.onchange=()=>{
   stopRange();
   const voice=catalog.find(v=>String(v.id)===rangeSpeaker.value);
   if(voice)localStorage.setItem(rangeKey(),voice.name);
 };
 function rangeError(){
   rangeActive=false;
   rangeStatus.textContent='実況2を再生できません。別の声を選んでください。';
 }
 function current(token){
   if(token!==serial)return false;
   if(enabled()||previewing&&!voice.disabled)return true;
   stop();
   return false;
 }
 function clearPending(newRound=false){
   if(el('expressive').checked)return stop();
   if(newRound||queued?.priority===1)queued=null;
 }
 function stop(keepRange=false){
   if(keepRange!==true)stopRange();
   busy=false;queued=null;previewing=false;
   serial++;
   if(active){active.abort();active=null}
   if(player){
     player.muted=true;player.onended=player.onerror=null;
     player.pause();player.removeAttribute('src');player=null;
   }
   window.speechSynthesis?.cancel();
 }
 voice.addEventListener('input',()=>{if(!voice.checked)stop()});
 window.addEventListener('pagehide',stop);
 function peak(payload,signal){
   return new Promise((resolve,reject)=>{
     if(!host||signal.aborted){reject(new Error('VOICEPEAKに接続できません。'));return}
     const id=++request;
     const cancel=()=>{
       if(pending?.id!==id)return;
       host.postMessage({peak:{action:'stop'}});
       pending=null;reject(new Error('読み上げを中止しました。'));
     };
     const finish=result=>{
       signal.removeEventListener('abort',cancel);pending=null;
       if(result.error)reject(new Error(result.error));else resolve(result);
     };
     pending={id,finish};
     signal.addEventListener('abort',cancel,{once:true});
     host.postMessage({peak:{id,...payload}});
   });
 }
 function reply(data){if(pending&&data.peakId===pending.id)pending.finish(data)}
 async function vox(path,signal,init={}){
    const r=await fetch('http://127.0.0.1:50021/'+path,{...init,signal,redirect:'error',cache:'no-store',credentials:'omit'});
    if(!r.ok){const err=Error('VOICEVOXからエラーが返りました。');err.status=r.status;throw err}
    return r;
  }
 async function refresh(){
   listing?.abort();
   const task=new AbortController(),token=++revision;
   listing=task;modelReady=false;lastError='';
   if(engine.value==='windows'){windowsList();return}
   options([]);for(const select of roles)select.options[0].text='接続を確認中…';
   notify(software()+'の話者を確認しています。');
   const timer=setTimeout(()=>task.abort(),engine.value==='voicevox'?8000:8200);
   try{
     const list=engine.value==='voicevox'?
       (await (await vox('speakers',task.signal)).json()).flatMap(v=>v.styles
         .filter(s=>Number.isInteger(s.id)&&(!s.type||s.type==='talk'))
         .map(s=>[String(s.id),v.name+'（'+s.name+'）',v.speaker_uuid||v.name])):
       (await peak({action:'list'},task.signal)).speakers.map(v=>[v,v]);
     if(token!==revision)return;
     if(!list.length){const err=Error('話者データが空です。');err.noTalk=true;throw err}
     options(list);modelReady=true;
     readyMessage();
   }catch(e){
     if(token!==revision)return;
     options([]);
     if(engine.value==='voicevox'){
        const state=e.noTalk?'VOICEVOX：トーク音声なし':'VOICEVOX：未接続';
        for(const select of roles)select.options[0].text=state;
        lastError=e.noTalk?'VOICEVOXに接続しましたが、トーク用の話者が見つかりません。':
          e.status?'VOICEVOXは起動していますが、話者一覧の取得に失敗しました（HTTP '+e.status+'）。':
          task.signal.aborted?'VOICEVOXの応答を待ちましたがタイムアウトしました。':
          'VOICEVOX（このPCのポート50021）に接続できません。';
        notify(lastError+' VOICEVOXを起動し、「話者を再取得」を押してください。接続できるまではWindows音声で続けます。',true);
      }else{
        lastError=task.signal.aborted?'VOICEPEAKが応答しません。':e.message;
        notify(lastError+' Windows音声で続けます。',true);
      }
   }finally{clearTimeout(timer)}
 }
 function windows(text,i,token,next,until=Date.now()+1600,valid=null){
   if(valid&&!valid())return next();
   if(!current(token))return;
   const available=localVoices();
   if(!available.length&&Date.now()<until){
     setTimeout(()=>windows(text,i,token,next,until,valid),150);return;
   }
   const pick=(role,list)=>{
     const id=preferred[role]||(engine.value==='windows'?roles[role].value:localStorage.getItem(key(role,'windows')));
     return list.find(v=>voiceId(v)===id)||list[0];
   };
   const first=pick(0,available);
   const pair=[first,pick(1,available.filter(v=>person(v)!==person(first)))];
   // Never retry with the other role's voice, including external-engine failures.
   const third=rangeEnabled()?catalog.find(v=>String(v.id)===rangeSpeaker.value):null;
   const choices=available.filter(v=>(!pair[1-i]||person(v)!==person(pair[1-i]))&&(!third||identity(person(v))!==identity(third.name)));
   choices.sort((a,b)=>Number(b===pair[i])-Number(a===pair[i]));
   function attempt(){
     if(!current(token))return;
     const v=choices.shift();
     if(!v){
       notify(roleNames[i]+'に使える別の'+locale()+'音声がありません。字幕で続けます。',true);
       next();return;
     }
     const u=new SpeechSynthesisUtterance(text);
     u.volume=volume.valueAsNumber/100;
     u.voice=v;u.lang=v.lang;u.rate=english?1.12:1.5;
     if(el('expressive').checked&&/[！!]/.test(text))u.pitch=1.09;
     u.onstart=()=>{
       if(!current(token)){
         if(!enabled()&&!previewing)window.speechSynthesis?.cancel();
         return;
       }
       preferred[i]=voiceId(v);
       if(engine.value==='windows'&&roles[i].value!==preferred[i]){
         if(!voices.some(row=>row[0]===preferred[i]))windowsList();
         roles[i].value=preferred[i];
         if(!i)chooseAnalyst(analyst.value);
         notify(roleNames[i]+'に '+(v.name||'別の'+locale()+'音声')+' を使います。');
       }
     };
     u.onend=next;
     u.onerror=e=>{if(e.error!=='canceled'&&e.error!=='interrupted')attempt()};
     try{window.speechSynthesis.speak(u)}catch{attempt()}
   }
   attempt();
 }
 async function synthesize(text,id,signal){
   if(engine.value==='voicepeak'){
     const result=await peak({action:'speak',speaker:id,text},signal);
     return new Blob([Uint8Array.from(atob(result.audio),c=>c.charCodeAt(0))],{type:'audio/wav'});
   }
   const query=await (await vox('audio_query?'+new URLSearchParams({text,speaker:id}),signal,{method:'POST'})).json();
   signal.throwIfAborted();
   query.speedScale=1.5;
   if(el('expressive').checked&&/[！!]/.test(text)&&typeof query.intonationScale==='number')query.intonationScale=1.15;
   return (await vox('synthesis?speaker='+encodeURIComponent(id),signal,{
     method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(query)
   })).blob();
 }
 function say(headline,analysis='',preview=false,priority=1,valid=null){
   // Only an explicit audition can speak with automatic reading switched off.
   if(!volume.valueAsNumber||voice.disabled||(!preview&&!enabled()))return;
   if(busy&&!preview&&!el('expressive').checked){
     // Keep one relevant follow-up. Do not build a backlog of stale calls.
     if(!queued||priority>=queued.priority)queued={headline,analysis,priority,valid};
     return;
   }
   stop(!preview);
   busy=true;previewing=preview;
   const token=++serial;
   function deliver(i){
     if(!current(token))return;
     if(i>1||valid&&!valid()){
       busy=false;previewing=false;
       const next=queued;queued=null;
       if(next)say(next.headline,next.analysis,false,next.priority,next.valid);
       return;
     }
     const text=i?analysis:headline;
     const next=()=>deliver(i+1);
     if(!text)return next();
     const local=()=>windows(text,i,token,next,undefined,valid);
     if(engine.value==='windows')return local();
     const run=async()=>{
       if(!modelReady&&listing&&!lastError)await ready;
       if(!current(token))return;
       if(valid&&!valid())return next();
       if(!modelReady||roles[i].disabled)return local();
       const task=new AbortController();active=task;
       const timer=setTimeout(()=>task.abort(),preview?8000:3400);
       let url,finished=false;
       const dispose=()=>{if(url){URL.revokeObjectURL(url);url=null}};
       task.signal.addEventListener('abort',dispose,{once:true});
       const complete=failed=>{
         if(finished||!current(token))return;
         finished=true;dispose();player=null;active=null;
         if(failed){
           notify(software()+'で再生できません。'+roleNames[i]+'はWindows音声で続けます。',true);
           local();
         }else next();
       };
       try{
         const blob=await synthesize(text,roles[i].value,task.signal);
         if(!current(token))return;
         if(valid&&!valid())return complete(false);
         if(!blob.size||task.signal.aborted)throw Error('empty');
         url=URL.createObjectURL(blob);
         const audio=player=new Audio(url);
         audio.volume=volume.valueAsNumber/100;
         audio.onended=()=>complete(false);
         audio.onerror=()=>complete(true);
         await audio.play();
       }catch{complete(true)}finally{clearTimeout(timer)}
     };
     void run();
   }
   deliver(0);
 }
 let ready;
 function reset(){
   stop();preferred=[];
   if(el('info').textContent.startsWith('日本語音声を再生できません'))el('info').textContent='';
 }
 function change(){
   reset();if(!english)localStorage.speechEngine=engine.value;ready=refresh();
 }
 function setLanguage(value){
   reset();english=value==='en';localStorage.setItem('cast-language',english?'en':'ja');applyEngine();ready=refresh();
 }
 engine.onchange=el('reloadSpeakers').onclick=change;
 for(const [i,select] of roles.entries())select.onchange=()=>{
   reset();
   if(!i)chooseAnalyst(analyst.value);
   for(const [j,role] of roles.entries())if(!role.disabled)localStorage.setItem(key(j),role.value);
   readyMessage();
 };
  el('testSpeech').onclick=()=>{const lines=english?['Round one. What’s the opening move?','Watch the distance between them.']:['実況です。開幕の選択は？','解説です。最初の一手に注目です。'];say(...lines.map(s=>SpokenLines.apply('音声テスト',s)),true)};
 window.speechSynthesis?.addEventListener?.('voiceschanged',windowsList);
 ready=refresh();
 return {say,previewLine,stopPreview,stop,clearPending,reset,reply,setLanguage,updateRange,rangeError,rangeEnabled,sayRange,stopRange};
})();
