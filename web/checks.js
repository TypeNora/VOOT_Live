'use strict';
// Use isolated sample inputs. The live reader, playback, settings and speech queue are never driven here.
(()=>{
 const el=id=>document.getElementById(id);
 const button=el('openChecks'),dialog=el('checkDialog'),rerun=el('rerunChecks');
 const csv=(id,resource)=>()=>{
   const box=el(id);
   if(box.dataset.error==='true')return box.textContent;
   if(box.dataset.error==='false')return resource()?true:'読み込んだ設定を適用できません。';
   return null;
 };
 function stage(){
   const box=el('matrixStatus');
   if(box.dataset.missing==='true')return 'optional';
   if(box.classList.contains('invalid'))return box.textContent;
   if(!matrixSignature)return null;
   return stages.length>0&&stages.every(s=>stagePoints[s.name])||'ステージ名を確認してください。';
 }
 function score(){
   const a='テムジン',b='ライデン';
   const x=Opening.forMatch(a,b,'sample',{sample:{[a]:2,[b]:5}});
   const y=Opening.forMatch(b,a,'sample',{sample:{[a]:2,[b]:5}});
   const flash=meterChanges();
   const state={on:true,epoch:1,left:a,right:b,seconds:30,lifePoints:1,timeBonus:5};
   const early={...state,seconds:31};
   flash(early,0);
   if(meterNotice(flash({...early,lifePoints:5},10),10).reason)return false;
   const pair=flash({...early,lifePoints:5,rangePoints:-2,movePoints:3},20);
   if(meterNotice(pair,20).line!=='＋3：持続技補正'||meterNotice(pair,1520).line!=='−2：距離補正')return false;
   const finalSeconds=meterChanges();
   finalSeconds(state,50);
   const hit=finalSeconds({...state,lifePoints:13},100);
   const life=meterNotice(hit,100),clock=meterNotice(hit,1600);
   return life.reason==='体力補正'&&life.line==='＋12：体力補正'&&clock.reason==='時間補正'&&
     clock.line==='＋5：時間補正'&&!meterNotice(hit,3100).line&&
     signedPoints(0)==='0点'&&x.known&&y.known&&x.map===-3&&y.map===3&&x.start===-y.start&&x.match===-y.match&&
     signedPoints(-3)==='−3点'&&signedPoints(3)==='＋3点';
 }
 function sample(){
   const reader=new Vision.Reader();
   // The same small moving circle used by the range regression test.
   for(let i=0;i<3;i++){
     const frame=new Uint8ClampedArray(480*270*4);
     for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){
       if(x*x+y*y<=36)frame.set([190,44,212,255],4*((128+y)*480+100+7*i+x));
     }
     reader.read(frame,['スペシネフ','テムジン'],i*.28);
     if(!!reader.atTime(i*.28)[0].shots?.smallOrb!==(i===2))return false;
   }
   return true;
 }
 async function output(){
   const r=await fetch('/state',{cache:'no-store',signal:AbortSignal.timeout(2000)});
   if(!r.ok)return false;
   const data=await r.json();
   return typeof data.on==='boolean'&&Number.isFinite(data.value)&&typeof data.headline==='string';
 }
 const rows=[
   ['攻撃と持続時間',csv('moveStatus',()=>moveTable?.has('共通'))],
   ['機体相性・機体評価・状況評価',csv('scoreStatus',()=>ScoreData.current)],
   ['状況説明と読み方',csv('commentaryStatus',()=>typeof SituationLines.pronounce('確認')==='string')],
   ['ステージ相性表',stage],
   ['距離の区分',()=>[99.9,100,199.9,200,299.9,300,400].map(n=>PositionPoints.band(n)).join()==='1,2,2,3,3,4,4'&&
     ['blue','red','yellow','yellow','yellow','white'].map((color,i)=>PositionPoints.band(null,{color,hundreds:i-1})).join()==='1,1,2,3,4,4'&&
     PositionPoints.band(null,{color:'yellow'})===null],
   ['評価点の計算と符号',score],
   ['映像の読み取り処理（テスト用の図形）',sample],
   ['OBS に渡す表示データ',output]
 ];
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function run(){
   if(rerun.disabled)return;
   rerun.disabled=true;
   button.dataset.result='busy';
   button.textContent='デバッグ 確認中';
   el('checkTotal').textContent='確認中…';
   const list=el('checkRows');
   list.replaceChildren();
   let failures=0,skips=0;
   const deadline=performance.now()+5500;
   await Promise.all(rows.map(async([label,check])=>{
     const item=document.createElement('li'),status=document.createElement('strong'),name=document.createElement('span');
     status.textContent='確認中';name.textContent=label;
     item.append(status,name);list.append(item);
     let result,problem='';
     try{
       do{
         result=await check();
         if(result!=null)break;
         await sleep(120);
       }while(performance.now()<deadline);
       if(result==null)problem='読み込みが終わりません。少し待って、もう一度確認してください。';
       else if(result==='optional')problem='未作成のため、ステージ補正なしで使えます。';
       else if(typeof result==='string')problem=result;
     }catch{result=false}
     const skip=result==='optional',ok=result===true;
     if(skip)skips++;
     else if(!ok)failures++;
     status.dataset.result=skip?'skip':ok?'pass':'fail';
     status.textContent=skip?'任意':ok?'合格':'要確認';
     if(!ok){
       const note=document.createElement('small');
       note.textContent=problem||'再起動しても直らない場合は、配布 ZIP を新しいフォルダーに展開してください。';
       item.append(note);
     }
   }));
   const total=rows.length-skips;
   el('checkTotal').textContent=(total-failures)+' / '+total+' 項目が合格'+(skips?'（任意 '+skips+' 件）':'');
   button.dataset.result=failures?'fail':'pass';
   button.textContent=failures?'デバッグ 要確認':'デバッグ 合格';
   rerun.disabled=false;
 }
 button.onclick=()=>{dialog.showModal();if(!button.dataset.result)run()};
 el('closeChecks').onclick=()=>dialog.close();
 rerun.onclick=run;
 if(location.protocol==='http:'&&window.chrome?.webview)run();
})();
