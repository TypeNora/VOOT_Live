'use strict';
const el=id=>document.getElementById(id)
const drawCaption=captionLayout(el('cast'))
const layoutView=pictureLayout(document.body)
let busy=false;
setInterval(async()=>{
 if(busy)return;
 busy=true;
 try{
   const o=await(await fetch('/state',{cache:'no-store'})).json()
   layoutView.draw(o)
   el('stageLabel').textContent=o.stageLabel||''
   el('cast').style.setProperty('--cx',(o.caption?.x??50)+'%')
   el('cast').style.setProperty('--cy',(o.caption?.y??100)+'%')
   el('cast').hidden=!o.headline&&!o.analysis&&!o.detail
   drawCaption(o)
   for(const key of ['left','right','score']){
     el(key).textContent=o[key]||''
     el(key).hidden=!o[key]
   }
   for(const [i,id] of ['gainMe','gainFoe'].entries()){
     const value=o.on?o.gains?.[i]||'':''
     GainLines.draw(el(id),value,o.gainEpoch,o.caption?.gainPins?.[i])
   }
   el('panel').classList.toggle('finished',!!o.final)
   layoutView.clearCaptions(o)
 }catch{layoutView.draw({on:false});for(const id of ['gainMe','gainFoe'])GainLines.draw(el(id),'');el('cast').hidden=true}
 finally{busy=false}
},250)
