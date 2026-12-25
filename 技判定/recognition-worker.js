'use strict';
// The resize worker has at most one outstanding frame and never blocks on a search.
let middle,small,scan,history=[];
function surface(w,h){
 const ctx=new OffscreenCanvas(w,h).getContext('2d',{alpha:false,willReadFrequently:true});
 ctx.imageSmoothingQuality='high';return ctx;
}
onmessage = e=>{
 const task=e.data;
 if(task.sample){
  const {sample,crop}=task;
  try{
   middle??=surface(448,256);small??=surface(112,64);
   middle.drawImage(sample,...crop,0,0,448,256);
   small.drawImage(middle.canvas,0,0,112,64);
   const raw=small.getImageData(0,0,112,64).data;
   postMessage({raw},[raw.buffer]);
  }catch(error){postMessage({error:String(error)})}
  finally{sample.close()}
  return;
 }
 try{
  if(!globalThis.VootSampleCore)importScripts('recognition-core.js');
  if(task.examples){
   scan=VootSampleCore.createScanner(task.examples,task.names);
   history=[];
  }
  const previous=history.at(-1)?.t;
  history.push(...task.rows);
  const end=history.at(-1).t;
  // Recover delayed automatic windows from retained frames without queuing a
  // growing stream of worker messages. Manual requests only cover the latest.
  let earlier;
  const step=task.interval===.25 ? .25 : .5;
 if(task.auto&&end-previous>step+.10&&end-previous<=step*3){
   for(let t=previous+step;t<end-.10;t+=step){
    const partial=scan(history.filter(r=>r.t<=t+.001));
    if(partial.candidates.length)earlier=partial;
   }
  }
  while(history.length&&history[0].t<task.first)history.shift();
  const result=scan(history);
  postMessage({id:task.id,result:result.candidates.length||result.ambiguous||!earlier?result:earlier});
 }catch(error){postMessage({id:task.id,error:String(error?.message||error)})}
}
