'use strict';
const el=id=>document.getElementById(id)
const evaluationOnly=new URLSearchParams(location.search).get('layer')==='evaluation';
if(evaluationOnly){document.documentElement.classList.add('obs-evaluation-only');el('cast').hidden=true;}
const drawCaption=evaluationOnly?null:captionLayout(el('cast'))
const layoutView=pictureLayout(document.body)
let busy=false,previous='';
setInterval(async()=>{
 if(busy)return;
 busy=true;
 try{
   const o=await(await fetch('/state',{cache:'no-store'})).json()
   const signature=JSON.stringify([innerWidth,innerHeight,o]);
   if(previous===signature)return;
   // Keep positions and score animation, but exclude narration and match notices from this source.
   const state=evaluationOnly?{...o,caption:{...o.caption,notice:null},stageLabel:''}:o;
   layoutView.draw(state)
   if(!evaluationOnly){
     el('stageLabel').textContent=o.stageLabel||''
     el('cast').style.setProperty('--cx',(o.caption?.x??50)+'%')
     el('cast').style.setProperty('--cy',(o.caption?.y??100)+'%')
     el('cast').hidden=!o.headline&&!o.analysis&&!o.detail
     drawCaption(o)
   }
   for(const key of ['left','right','score']){
     el(key).textContent=o[key]||''
     el(key).hidden=!o[key]
   }
   el('panel').classList.toggle('finished',!!o.final)
   layoutView.clearCaptions(state)
   previous=signature;
 }catch{previous='';layoutView.draw({on:false});el('cast').hidden=true}
 finally{busy=false}
},250)
