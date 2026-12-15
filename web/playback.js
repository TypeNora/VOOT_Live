'use strict';
// All positions use media time. Frames and crop rectangles stay in this page.
const Playback=(()=>{
 const el=id=>document.getElementById(id);
 const video=el('localPreview'),layer=el('cropLayer');
 const localID='local-window';
 let source=null,picking=false,selected=[null,null],editingSide=0,drag=null,noticeTimer,watch;
 let marks={},generation=0,session=0,requestedSeek=null;
 const full=()=>({x:0,y:0,w:1,h:1});
 const clamp=n=>Math.min(1,Math.max(0,n));

 function note(value='',ms=5200){
   clearTimeout(noticeTimer);
   el('playbackNote').textContent=value;el('playbackNote').hidden=!value;
   if(value&&ms)noticeTimer=setTimeout(()=>note(),ms);
 }
 function program(on){
   if(on&&el('editLayout').getAttribute('aria-pressed')==='true')el('editLayout').click();
   if(on&&caption.moving)el('moveCaption').click();
   if(on)endCrop();
   document.body.classList.toggle('program',on);
   el('exitProgram').hidden=!on;
   (on?el('exitProgram'):el('programMode')).focus({preventScroll:true});
   generation++;
 }
 el('programMode').onclick=()=>program(true);
 el('exitProgram').onclick=()=>program(false);
 window.addEventListener('keydown',e=>{
   if(e.key!=='Escape')return;
   if(!layer.hidden)endCrop();
   else if(!el('exitProgram').hidden)program(false);
 });
 function bounds(){
   const screen=el('screen').getBoundingClientRect();
   const aspect=source&&video.videoHeight?video.videoWidth/video.videoHeight:16/9;
   const w=Math.min(screen.width,screen.height*aspect),h=w/aspect;
   return {x:screen.left+(screen.width-w)/2,y:screen.top+(screen.height-h)/2,w,h};
 }
 // Fractions are relative to the source video, not window borders or letterboxing.
 function sampleViews(){
   const b=bounds(),dual=selected.some(Boolean);
   const areas=dual?selected:[full(),null];
   const result=[];
   areas.forEach((c,i)=>{
     if(!c)return;
     const w=c.w*b.w,h=c.h*b.h;
     const classic=c.aspect==='classic'||(!c.aspect||c.aspect==='auto')&&w/h<1.55;
     result.push({x:b.x+c.x*b.w,y:b.y+c.y*b.h,w,h,c,classic,side:i,flip:dual&&i!==Number(!!camera.switched!==!!camera.autoFlip)});
   });
   return result.sort((a,b)=>Number(a.flip)-Number(b.flip));
 }
 const sampleRect=()=>sampleViews()[0];
 const selects=[el('selectRegion'),el('selectRegion2')],ratios=[el('cropAspect'),el('cropAspect2')];
 const erase=[el('clearRegion'),el('clearRegion2')],boxes=[el('cropBox'),el('cropBox2')];
 const single=el('singleView');
 let selectingSingle=false;
 function paint(rect=selectingSingle?null:selected[editingSide]){
   const b=bounds(),r=layer.getBoundingClientRect();
   boxes.forEach((box,i)=>{
     const c=i===editingSide?rect:selectingSingle?null:selected[i];
     box.hidden=!c;
     if(c)Object.assign(box.style,{left:(b.x-r.x+c.x*b.w)+'px',top:(b.y-r.y+c.y*b.h)+'px',width:c.w*b.w+'px',height:c.h*b.h+'px'});
   });
 }
 function endCrop(){
   if(layer.hidden)return;
   if(drag&&layer.hasPointerCapture(drag.id))layer.releasePointerCapture(drag.id);
   layer.hidden=true;drag=null;generation++;
   if(selectingSingle){
     selectingSingle=false;single.textContent='1画面を囲む';single.setAttribute('aria-pressed','false');
     layer.classList.remove('single');boxes[0].dataset.label='1P';
   }else selects[editingSide].textContent=(editingSide+1)+'Pを囲む';
   note();
 }
 function updateRegions(){
   generation++;
   const views=sampleViews();
   const n=selected.filter(Boolean).length;
   el('fullRegion').disabled=!n;
   el('regionInfo').textContent=!n?'映像全体を判定中':n===2?'機体とステージは左画面から読み取り、体力は両画面で照合します。':'1画面（'+(selected[0]?'1P':'2P')+'）で判定中';
   for(const i of [0,1]){
     const c=selected[i],v=views.find(view=>view.side===i);
     erase[i].disabled=!c;
     el(i?'regionStatus2':'regionStatus').textContent=c?(v.classic?'4:3':'16:9')+'　幅 '+Math.round(c.w*100)+'% × 高さ '+Math.round(c.h*100)+'%':'未選択';
   }
 }
 function applyRegion(rect,i,one=false){
   endCrop();
   if(one){
     selected=[rect,null];ratios.forEach(s=>s.value='auto');
   }else if(i==null)selected=[null,null];else selected[i]=rect;
   updateRegions();
   changeRegion();
   note(one?'1画面で判定します。画面比率は自動です。':selected.some(Boolean)?'選択した範囲で判定します。':'映像全体で判定します。');
 }
 function fit(c,i,dx=0,dy=0){
   const b=bounds(),aspect=ratios[i].value;
   if(aspect==='auto')return {...c,aspect};
   const k=(aspect==='classic'?4/3:16/9)*b.h/b.w;
   const w=Math.min(c.w,c.h*k),h=w/k;
   return {x:c.x+(c.w-w)*(dx<0?1:dx>0?0:.5),y:c.y+(c.h-h)*(dy<0?1:dy>0?0:.5),w,h,aspect};
 }
 el('fullRegion').onclick=()=>applyRegion(null);
 // Typical two-cabinet 16:9 production with a title above and a venue banner below.
 el('splitViews').onclick=()=>{
   if(!vid){note('先に動画を開くか、ウィンドウを選択してください。');return}
   const b=bounds(),w=Math.min(.484,.77*b.h*4/3/b.w),h=w*b.w*3/4/b.h;
   const y=Math.min(.223,1-h);
   ratios.forEach(s=>s.value='classic');
   selected=[.247,.754].map(cx=>({x:cx-w/2,y,w,h,aspect:'classic'}));
   applyRegion(selected[0],0);
   note('左右の4:3画面を選択しました。「1Pを囲む」「2Pを囲む」で片側ずつ調整できます。');
 };
 function beginCrop(i,one=false){
   if(!layer.hidden){
     const cancel=editingSide===i&&selectingSingle===one;
     endCrop();if(cancel)return;
   }
   if(!vid){note('先に動画を開くか、ウィンドウを選択してください。');return}
   if(caption.moving)el('moveCaption').click();
   // Keep both saved rectangles and ratios intact until a valid drag ends.
   editingSide=i;selectingSingle=one;
   if(one){layer.classList.add('single');boxes[0].dataset.label='1画面';single.setAttribute('aria-pressed','true')}
   layer.hidden=false;generation++;paint();layer.focus({preventScroll:true});
   (one?single:selects[i]).textContent='取り消す';
   note((one?'1画面として使う':(i+1)+'Pの')+'対戦画面をドラッグで囲んでください。Escで取り消し。',0);
 }
 single.onclick=()=>beginCrop(0,true);
 for(const i of [0,1]){
   erase[i].onclick=()=>applyRegion(null,i);
   ratios[i].onchange=()=>{endCrop();if(selected[i])applyRegion(fit(selected[i],i),i)};
   selects[i].onclick=()=>beginCrop(i);
 }
 function position(e){
   const b=bounds();
   return [clamp((e.clientX-b.x)/b.w),clamp((e.clientY-b.y)/b.h)];
 }
 function rectangle(e){
   const [x,y]=position(e);
   const area={x:Math.min(drag.x,x),y:Math.min(drag.y,y),w:Math.abs(x-drag.x),h:Math.abs(y-drag.y)};
   return selectingSingle?{...area,aspect:'auto'}:fit(area,editingSide,x-drag.x,y-drag.y);
 }
 layer.onpointerdown=e=>{
   if(e.button!==0||drag)return;
   e.preventDefault();
   const [x,y]=position(e);drag={x,y,id:e.pointerId};
   layer.setPointerCapture(e.pointerId);paint(rectangle(e));
 };
 layer.onpointermove=e=>{if(drag?.id===e.pointerId)paint(rectangle(e))};
 layer.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   const rect=rectangle(e),b=bounds();drag=null;
   if(rect.w*b.w<80||rect.h*b.h<45){paint();note('範囲が小さすぎます。画面全体を囲み直してください。',0);return}
   applyRegion(rect,editingSide,selectingSingle);
 };
 layer.onpointercancel=endCrop;
 window.addEventListener('resize',()=>{generation++;if(!layer.hidden){drag=null;paint()}});
 function resetMarks(){
   marks={id:vid,samples:[],recent:[],rounds:[]};session++;requestedSeek=null;clearTimeout(watch);
 }
 // Only known openings get numbered buttons. The clock-based estimate
 // used when joining halfway through a round is for the current button only.
 const roundButtons=[1,2,3].map(n=>el('toRound'+n));
 function clearRounds(){
   marks.rounds=[];delete marks.start;
   delete marks.swing;delete marks.beforeSwing;
   marks.samples=[];marks.recent=[];
 }
 function markRound(number,at,fromReady){
   if(source||!vid||!Number.isFinite(at)||number<1||number>roundButtons.length)return;
   if(marks.id!==vid)resetMarks();
   const start=Math.max(0,at),old=marks.rounds[number];
   // Replaying a known start must not erase the following rounds or shift
   // the target to a later frame of the same READY.
   const same=old&&Math.abs(old.start-start)<3;
   if(same&&(old.fromReady||!fromReady))return;
   if(number===1&&!same)clearRounds();
   marks.rounds[number]={session,roundStart:true,number,start,fromReady};
 }
 function renumber(previous,number,start){
   const pin=marks.rounds?.[previous];
   if(pin&&pin.start===start&&previous!==number){
     delete marks.rounds[previous];
     markRound(number,start,pin.fromReady);
   }
 }
 function jumpRound(number){
   const pin=marks.rounds?.[number];
   if(pin&&number<=roundLimit())seek(pin.start,pin);
 }
 roundButtons.forEach((button,i)=>button.onclick=()=>jumpRound(i+1));
 function updateRoundButtons(enabled,r){
   const limit=roundLimit();
   for(let i=0;i<roundButtons.length;i++){
     const button=roundButtons[i],n=i+1,pin=marks.rounds[n];
     const current=r.started&&r.number===n&&!!pin&&n<=limit;
     if(current!==button.hasAttribute('aria-current')){
       if(current)button.setAttribute('aria-current','true');
       else button.removeAttribute('aria-current');
     }
     setIfChanged(button,'disabled',!enabled||!pin||n>limit||Math.abs(t-pin.start)<=.1);
     const label='第'+n+'ラウンド';
     setIfChanged(button,'title',source?'ウィンドウ共有中は巻き戻せません':n>limit?'設定したラウンド数を超えています':
       !pin?label+'の開幕をまだ検出していません':label+'の先頭へ　'+stamp(pin.start)+'（ライブは巻き戻し可能な範囲のみ）');
   }
 }
 function newSource(){
   setVideoEnded(false);
   cardReset=null;
   LiveSubtitles.stop();liveInfo={};
   SpeechOutput.stop();resetMarks();endCrop();selected=[null,null];ratios.forEach(s=>s.value='auto');updateRegions();note();
 }
 function release(){
   if(!source)return;
   const old=source;source=null;
   old.getTracks().forEach(track=>track.stop());
   video.pause();video.srcObject=null;video.hidden=true;
   el('windowSource').textContent='ウィンドウ選択';el('windowSource').setAttribute('aria-pressed','false');
   generation++;
 }
 function stop(){
   if(!source)return;
   release();vid='';playing=false;t=0;segments=[];newSource();clearReading();resetHistory();reset();
   el('empty').style.display='';el('status').textContent='待機中';note('ウィンドウの共有を停止しました。');
 }
 async function choose(){
   if(source){stop();return}
   if(picking)return;
   if(!navigator.mediaDevices?.getDisplayMedia){note('ウィンドウの共有には画面共有対応のWebView2が必要です。');return}
   let stream;
   picking=true;el('windowSource').disabled=true;
   try{
     stream=await navigator.mediaDevices.getDisplayMedia({
       video:{displaySurface:'window',frameRate:{ideal:30,max:60}},audio:false,
       monitorTypeSurfaces:'exclude',selfBrowserSurface:'exclude',surfaceSwitching:'exclude'
     });
     const track=stream.getVideoTracks()[0],surface=track?.getSettings().displaySurface;
     if(!track||track.readyState==='ended'||surface!=='window'){
       note('共有したいアプリのウィンドウを選択してください。');return;
     }
     // Stop the YouTube source and its preview loop before showing local content.
     pending='';ready=false;bridge?.postMessage({capture:false});
     const old=player;player=null;old?.destroy?.();
     if(!el('player')){const target=document.createElement('div');target.id='player';video.before(target)}
     source=stream;
     track.addEventListener('ended',()=>{if(source===stream)stop()},{once:true});
     playing=false;vid=localID;t=0;segments=[];camera={id:vid};
     newSource();resetHistory();scriptLines=new ScriptLines();lastLogged='';clearReading();clearAutomaticCard(vid);reset();
     video.srcObject=stream;video.hidden=false;el('empty').style.display='none';
     el('windowSource').textContent='共有を停止';el('windowSource').setAttribute('aria-pressed','true');
     await video.play();
     if(source!==stream)return;
     playing=true;render();
     note('ウィンドウの映像を表示中。対戦部分だけを読み取るには「画面設定」で範囲を選択してください。');
   }catch(error){
     if(source&&source===stream)stop();
     note(error.name==='NotAllowedError'||error.name==='AbortError'?'共有をキャンセルしたか、許可されていません。':'ウィンドウの映像を表示できませんでした。');
   }finally{
     if(stream&&source!==stream)stream.getTracks().forEach(track=>track.stop());
     picking=false;el('windowSource').disabled=false;
   }
 }
 el('windowSource').onclick=choose;
 window.addEventListener('pagehide',release);
 function localFrame(){
   if(!source||!playing||video.readyState<2)return;
   t=video.currentTime;
   if(layer.hidden&&!el('mapDialog').open&&!el('library').open){
     readDisplay(video,true);
   }
   render();
 }
 // Do not seek a normal video to its end. If the player omits its live
 // flag, look for repeated advances of the timeline's upper limit.
 let liveInfo={};
 function liveEnd(){
   if(!vid||!ready||source||!player)return 0;
   const end=player.getDuration?.(),data=player.getVideoData?.();
   if(!Number.isFinite(end)||end<=0||data?.video_id&&data.video_id!==vid)return 0;
   if(liveInfo.id!==vid||end<liveInfo.end-.5)liveInfo={id:vid,end,steps:0,updated:0};
   const now=performance.now();
   if(end>liveInfo.end+.1){
     liveInfo.steps++;
     liveInfo.updated=now;liveInfo.end=end;
   }
   const live=data?.isLive===true||liveInfo.steps>=2&&now-liveInfo.updated<20000;
   return live?end:0;
 }
 el('toLive').onclick=()=>{
   const end=liveEnd();
   if(!end){note('現在のライブ位置を確認できませんでした。');return}
   clearTimeout(watch);
   const current=vid;
   try{
     player.setPlaybackRate?.(1);
     if(player.seekTo(end,true)===false)throw Error();
     requestedSeek=null;
     player.playVideo?.();
     note('ライブの最新位置に戻ります。',1900);
     watch=setTimeout(()=>{
       if(current!==vid||source||!ready)return;
       if(player.getCurrentTime?.()<end-10)note('最新位置に戻れませんでした。プレーヤーのライブ表示をご確認ください。');
     },4500);
   }catch{note('この配信では最新位置に戻れません。')}
 };
 // A history entry pins its own score. Only the few seconds needed for
 // finding the next pre-swing value have to stay in the rolling buffer.
 function bookmark(at){
   if(marks.id!==vid||source)return null;
   return marks.recent.findLast(row=>row.at<=at+.001)??null;
 }
 function remember(result,r){
   if(!r.assessment||!Number.isFinite(result.score)||result.end.final||r.done||r.replay||r.awaitingStart)return;
   const recent=marks.recent;
   while(recent.length>1&&recent[1].at<t-5)recent.shift();
   const prev=recent.at(-1);
   if(prev&&prev.at===t)recent.pop();
   recent.push({session,at:t,score:result.score,number:r.number,start:r.start,started:r.started,timerMoved:r.timerMoved,openingUntil:r.openingUntil,
     me:el('me').value,foe:el('foe').value,stage:el('stage').value,
     assessment:{...r.assessment,score:result.score,pair:r.assessment.pair?.slice()}});
 }
 function seek(at,frame=null){
   if(!vid||source||!ready||typeof player?.seekTo!=='function'||!Number.isFinite(at))return;
   const target=Math.max(0,at),from=t,requested=vid;
   requestedSeek=null;
   try{
     if(player.seekTo(target,true)===false)throw Error();
     if(frame&&frame.session===session&&marks.id===vid){
       requestedSeek={target,frame,expires:performance.now()+7000};
     }
     player.playVideo?.();
   }catch{note('この映像では巻き戻せません。');return}
   clearTimeout(watch);
   note(stamp(target)+' へ移動します。',1800);
   watch=setTimeout(()=>{
     if(vid!==requested||source||!ready)return;
     const pos=player.getCurrentTime?.();
     if(Number.isFinite(pos)&&(pos>target+7||pos<target-5||from-target>2&&pos>=from+3.5)){
       note('指定位置に戻れませんでした。ライブの巻き戻し可否と視聴可能な範囲をご確認ください。');
     }
   },4300);
 }
 function arrival(now,jumped){
   if(!requestedSeek)return null;
   const {target,frame,expires}=requestedSeek;
   if(performance.now()>expires||marks.id!==vid||frame.session!==session){requestedSeek=null;return null}
   if(Math.abs(now-target)>(jumped?1.25:.35))return null;
   requestedSeek=null;
   return frame;
 }
 function onSeek(){
   setVideoEnded(false);
   LiveSubtitles.seek();SpeechOutput.stop();
   requestedSeek=null;marks.samples=[];marks.recent=[];
   if(marks.start>t+.5)delete marks.start;
   if(marks.swing>t+.5){delete marks.swing;delete marks.beforeSwing}
   generation++;
 }
 // Compare only confirmed samples within the same round. A victory's
 // forced ±100, a source switch and a side swap must never count as a swing.
 function track(result,fresh){
   if(marks.id!==vid)resetMarks();
   const enabled=!!vid&&!source&&ready&&typeof player?.seekTo==='function';
   updateRoundButtons(enabled,roundInfo);
   const latest=liveEnd(),jump=el('toLive');
   setIfChanged(jump,'disabled',!enabled||!latest);
   setIfChanged(jump,'title',!enabled||!latest?'YouTubeのライブ配信で使えます':'ライブの最新位置に戻ります');
   const status=el('status');
   setIfChanged(status.dataset,'time',vid?stamp(t):'');
   const r=roundInfo;
   if(marks.round!==r){
     marks.round=r;marks.samples=[];marks.recent=[];
     if(r.started&&Number.isFinite(r.start))marks.start=Math.max(0,r.start);
   }
   if(r.started&&marks.start==null&&Number.isFinite(r.start))marks.start=Math.max(0,r.start);
   if(enabled&&playing&&(fresh||r.assessment?.live))remember(result,r);
   if(enabled&&playing&&fresh&&!r.awaitingStart&&!r.done&&!r.finish&&!r.replay&&!result.held&&!result.end.final&&Number.isFinite(result.score)){
     const scores=marks.samples;
     while(scores.length&&(t-scores[0].t>1.2||t<scores[0].t))scores.shift();
     if(scores.at(-1)?.t!==t){
       const jump=scores.some(prev=>Math.abs(result.score-prev.score)>=largeDrop);
       if(jump){
         if(marks.swing==null||t-marks.swing>1.2){
           marks.swing=t;
           const target=Math.max(0,t-3);
           marks.beforeSwing=bookmark(target);
           // A just-opened stream can lack three seconds of history.
           if(!marks.beforeSwing&&target>=(r.start??0))marks.beforeSwing=marks.recent.find(row=>row.at<t);
         }
         scores.length=0;
       }
       scores.push({t,score:result.score});
     }
   }
   for(const [id,target,hint] of [['toRound',marks.start,'ラウンド開始'],['toSwing',marks.swing==null?null:Math.max(0,marks.swing-3),'評価急変の3秒前']]){
     const button=el(id);
     setIfChanged(button,'disabled',!enabled||target==null||t<=target+.1);
     setIfChanged(button,'title',source?'ウィンドウ共有中は巻き戻せません':target==null?hint+'をまだ検出していません':hint+'　'+stamp(target)+'（ライブは巻き戻し可能な範囲のみ）');
   }
 }
 el('toRound').onclick=()=>{
   const pin=marks.rounds?.[roundInfo.number];
   if(pin&&Math.abs(pin.start-marks.start)<3)jumpRound(roundInfo.number);
   else seek(marks.start);
 };
 el('toSwing').onclick=()=>seek(marks.swing-3,marks.beforeSwing);
 return {clearSamples(){marks.samples=[];marks.recent=[];requestedSeek=null;delete marks.swing;delete marks.beforeSwing},
   bookmark,arrival,resetMarks,clearRounds,markRound,renumber,endCrop,release,newSource,track,localFrame,sampleRect,sampleViews,seek,onSeek,
   get dual(){return selected.every(Boolean)},
   get local(){return !!source},get editing(){return !layer.hidden},get revision(){return generation}};
})();
