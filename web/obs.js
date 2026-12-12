'use strict';
const el=id=>document.getElementById(id)
let busy=false;
setInterval(async()=>{
 if(busy)return;
 busy=true;
 try{
   const o=await(await fetch('/state',{cache:'no-store'})).json()
   el('panel').hidden=!o.on
   el('stageLabel').textContent=o.stageLabel||''
   el('cast').style.setProperty('--cx',(o.caption?.x??50)+'%')
   el('cast').style.setProperty('--cy',(o.caption?.y??100)+'%')
   el('cast').hidden=!o.headline&&!o.analysis&&!o.detail
   for(const key of ['left','right','score','headline','detail','analysis']){
     el(key).textContent=o[key]||''
     el(key).hidden=!o[key]
   }
   for(const [i,id] of ['gainMe','gainFoe'].entries()){
     const value=o.on?o.gains?.[i]||'':''
     GainLines.draw(el(id),value,o.gainEpoch)
   }
   el('panel').classList.toggle('finished',!!o.final)
   el('panel').dataset.side=o.value>0?'me':o.value<0?'foe':'even'
   el('bar').parentElement.style.setProperty('--pos',(o.position??50)+'%')
 }catch{for(const id of ['gainMe','gainFoe'])GainLines.draw(el(id),'');el('panel').hidden=el('cast').hidden=true}
 finally{busy=false}
},250)
