// Shared by MoveJudge, its reviewer and VOOT LIVE's worker. No DOM or video objects.
(function(){
'use strict';
const W=112,H=64, N=W*H, timePre=[0,.23,.46,.68,.87,.97], timePost=[0,.09,.19,.34,.52,.71,.88,.99];
const baseBox=[.28,.4,.44,.54], full=[0,0,1,1];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), round=x=>Math.round(x*1000)/1000;
const zeros=n=>Array(n).fill(0), mag=a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0));
function unit(a){const d=mag(a);return a.map(x=>d>1e-8?x/d:0)}
function cosine(a,b){let d=0;for(let i=0;i<a.length;i++)d+=a[i]*b[i];return clamp(d)}
function bytes(a){return btoa(String.fromCharCode(...unit(a).map(x=>Math.round(255*x))))}
function floats(s){return unit(Array.from(atob(s),x=>x.charCodeAt(0)))}
function rect(b){return [Math.round(b[0]*W),Math.round(b[1]*H),Math.round((b[0]+b[2])*W),Math.round((b[1]+b[3])*H)]}
function within(x,y,b){return x>=b[0]&&x<b[2]&&y>=b[1]&&y<b[3]}
function timesFor(start,event,end){return timePre.map(f=>start+(event-start)*f).concat(timePost.map(f=>event+(end-event)*f))}
const standard=["ライデン／前ビ","ライデン／前スラ","ライデン／斜めスラ","ライデン／近接","ライデン／大バズ","ライデン／しゃがバズ","ライデン／高速レーザー","ライデン／レーザー","ライデン／Vレーザー","ライデン／ネット","ライデン／バックスラグラボム","ライデン／脱衣","シュタインボック／前ビ","シュタインボック／前スラ","シュタインボック／斜めスラ","シュタインボック／近接","シュタインボック／Wレーザー","シュタインボック／高速近接","シュタインボック／メロン","シュタインボック／大メロン","グリスボック／前ビ","グリスボック／前スラ","グリスボック／斜めスラ","グリスボック／近接","グリスボック／マクロス","グリスボック／マラカス","グリスボック／サメ","グリスボック／ミニ核","グリスボック／S核","テムジン／前ビ","テムジン／前スラ","テムジン／斜めスラ","テムジン／近接","テムジン／サーフィンラム","テムジン／メガスピンソード","テムジン／バスター","テムジン／空前ボム","テムジン／スライドRW","10／80SP／前ビ","10／80SP／前スラ","10／80SP／斜めスラ","10／80SP／近接","10／80SP／グライディングラム","バルシリーズ／前ビ","バルシリーズ／前スラ","バルシリーズ／斜めスラ","バルシリーズ／近接","バルシリーズ／ラピッド","バルシリーズ／リフレ","バルシリーズ／高速近接","バルシリーズ／エビ燕","バルシリーズ／デルタエンド","バルシリーズ／ブラックホール","バルシリーズ／ウニ","バルシリーズ／マイン","バルシリーズ／ハウス（攻撃）","バルシリーズ／ハウス（防御）","バルシリーズ／バルカン","バルシリーズ／セクシーマイン","エンジェラン／前ビ","エンジェラン／前スラ","エンジェラン／斜めスラ","エンジェラン／近接","エンジェラン／双竜","エンジェラン／大氷柱","エンジェラン／エクロージョンモード","エンジェラン／ブレス竜","スペシネフ／前ビ","スペシネフ／前スラ","スペシネフ／斜めスラ","スペシネフ／近接","スペシネフ／大鎌","スペシネフ／真鎌","スペシネフ／特攻","スペシネフ／大玉","スペシネフ／小玉","スペシネフ／鬼火","スペシネフ／デスモード","アファームドST／前ビ","アファームドST／前スラ","アファームドST／斜めスラ","アファームドST／近接","アファームドST／ハイパー化","アファームドST／ライダーパンチ","アファームドST／サッカーボム","アファームドST／空前グレ","アファームドST／置きグレ","アファームドBT／前ビ","アファームドBT／前スラ","アファームドBT／斜めスラ","アファームドBT／近接","アファームドBT／ハイパー化","アファームドBT／サッカーボム","アファームドBT／ライダーキック","アファームドBT／LT竜巻","アファームドC／前ビ","アファームドC／前スラ","アファームドC／斜めスラ","アファームドC／近接","アファームドC／ハイパー化","アファームドC／サッカーボム","アファームドC／ライダーキック","アファームドC／ジャンプ縦カッター","サイファー／前ビ","サイファー／前スラ","サイファー／斜めスラ","サイファー／近接","サイファー／バックスラCW","サイファー／SLC","サイファー／空中近接","サイファー／RTCW","サイファー／高速近接","サイファー／変形","フェイイェンKn／前ビ","フェイイェンKn／前スラ","フェイイェンKn／斜めスラ","フェイイェンKn／近接","フェイイェンKn／近接耐性発動","フェイイェンKn／ハイパー化","ドルドレイ／前ビ","ドルドレイ／前スラ","ドルドレイ／斜めスラ","ドルドレイ／近接","ドルドレイ／投げ","ドルドレイ／バーナー","ドルドレイ／ドリル特攻","ドルドレイ／CD特攻","ドルドレイ／メガスピンドリル","ドルドレイ／ちらし","ドルドレイ／ドリル","ドルドレイ／クロー","ドルドレイ／巨大化","アジム／前ビ","アジム／前スラ","アジム／斜めスラ","アジム／近接","アジム／ABOホールド","アジム／ボム","アジム／バキュラ"];
const additional=[
 'アジム／自爆','スペシネフ／鎌回し','スペシネフ／封印レーザー',
 'エンジェラン／氷結ショット','エンジェラン／エンジェルクライ','サイファー／空中2段攻撃',
 'ドルドレイ／スライディングドリル特攻','ドルドレイ／空中ドリル特攻','ドルドレイ／スライディングCD特攻','ドルドレイ／空中CD特攻',
 'バルシリーズ／ERL設置','バルシリーズ／ERL回収','バルシリーズ／鬼リング'
];
standard.push(...additional, 'バルシリーズ／ハウス');
const manualOnly=new Set(['バルシリーズ／ERL設置','バルシリーズ／ERL回収']);
const machineKey=m=>m.slice(0,m.lastIndexOf('／')),moveLabel=m=>m.slice(m.lastIndexOf('／')+1);
const features='shape112-v2',schema='voot-live-recognition-pack';
const featureLengths={body:224,effect:480,trace:80};
const ok=(v,message)=>{if(!v)throw Error(message)};
const ownKey=(o,key)=>Object.prototype.hasOwnProperty.call(o,key);
function textClean(s,n=70){return typeof s==='string'&&s.length>0&&s.length<=n&&s===s.trim()&&!/[\x00-\x1f\x7f<>|\u202a-\u202e\u2066-\u2069]/.test(s)}
function asciiID(s){return typeof s==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,77}$/.test(s)}
function exact(o,keys){return o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>ownKey(o,k))}
function validMove(v){return typeof v==='string'&&standard.includes(v)}
function validBox(b){return Array.isArray(b)&&b.length===4&&b.every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&b[2]>=.06&&b[3]>=.06&&b[0]+b[2]<1.0001&&b[1]+b[3]<1.0001}
function validTimes(t){return Array.isArray(t)&&t.length===3&&t.every(v=>Number.isFinite(v)&&v>=0&&v<=86400)&&t[1]-t[0]>=.07999&&t[2]-t[1]>=.11999&&t[2]-t[0]<=5.00001}
function exampleKey(e){return [e.source,...e.times.map(x=>Math.round(1000*x))].join('/')}
// 20 Hz relative contour sequences. References and live queries use exactly
// the same resampling, camera registration and bounded, unsigned edge maps.
const seqSpec={id:'shape112-sequence-v1',frames:16,before:7,width:8,height:6,stride:96};
const seqSize=seqSpec.frames*seqSpec.stride;
// Short effects near the end of play need an earlier opportunity to
// light. Double the rate only for a small bank of contour sequences.
// Only the bundled player-side BAL launch tests need intermediate video
// frames. A user's own JSON always retains its recorded 20 Hz timing.
function housePhases(eligible){
 return eligible.some(e=>e.side==='self'&&e.move==='バルシリーズ／ハウス'&&/^seq-house-(?:(?:air|slide)-)?\d+-\d+$/.test(e.id));
}
function autoSeconds(eligible){
 return eligible.length&&eligible.length<=32&&eligible.every(e=>e.vec.sequence) ? .25 : .5;
}
function seqMeasure(ref,cur,m,layer){
 const a=ref.gray,b=cur.gray,ea=ref.edge,eb=cur.edge;
 const map=new Float32Array(96);
 let outside=0,inside=0;
 const margin=14;
 for(let y=14;y<46;y++){
  const v=(y-14.5)*6/36-.42,iy=Math.floor(v),dy=v-iy;
  for(let x=6;x<106;x++){
   const k=y*112+x,now=eb[k],then=ea[k];
   if(now+then<45)continue;
   const delta=Math.abs(a[k]-b[k]),slope=Math.abs(now-then);
   if(delta<10&&slope<25)continue;
   let residual=Math.min(1,delta/60+slope/135);
   if(m&&m!==identity){
    const ox=Math.round(m.a*x-m.b*y+m.u),oy=Math.round(m.b*x+m.a*y+m.v);
    if(ox>1&&ox<110&&oy>9&&oy<56){
     const j=oy*112+ox;
     const error=Math.abs(a[j]-b[k])+Math.abs(ea[j]-now)*.33;
     residual*=Math.min(1,Math.max(0,(error-9)/39));
    }
   }
   const strength=Math.min(1,Math.max(now,then)/124)*residual;
   if(x<20||x>=92){outside+=strength;continue}
   if(x<24||x>=88)continue;
   // Bound the common safe region of 4:3 and 16:9, including the
   // one-pixel support of the contour. Arm and leg panels on the
   // wide version are further inboard than the training display.
   if(y>=23&&(x<43||x>68))continue;
   const u=(x-23.5)/8-.5,ix=Math.floor(u),dx=u-ix;
   const appearing=strength*now/(now+then),leaving=strength-appearing;
   if(layer){layer[k]=appearing;layer[k+N]=leaving}
   inside+=strength;
   for(let j=0;j<2;j++){
    if(iy+j<0||iy+j>=6)continue;
    const row=(iy+j)*8+ix,f=j?dy:1-dy;
    if(ix>=0){map[row]+=appearing*(1-dx)*f;map[row+48]+=leaving*(1-dx)*f}
    if(ix<7){map[row+1]+=appearing*dx*f;map[row+49]+=leaving*dx*f}
   }
  }
 }
 // Remove the estimated moving background floor measured outside the actor.
 // A flash may obscure camera anchors. Preserve the central boundary response.
 const bg=Math.min(inside*.55/96,outside*48/(2*margin*32)*.5);
 if(layer)layer[2*N]=bg/48;
 for(let j=0;j<96;j++)map[j]=Math.round(Math.min(255,Math.max(0,map[j]-bg)*10));
 return map;
}
function seqReader(cache=frameCache(),draw=false){
 const memo=new WeakMap(),own=rect(baseBox),safety=new WeakMap();
 // Limit registration to the same image content as the motion grid.
 // A panel toggling in either picture must not displace a background
 // landmark, even where the search crosses the edge of the playfield.
 function field(raw){
  if(safety.has(raw))return safety.get(raw);
  const a=cache.read(raw),gray=a.gray.slice(),edge=a.edge.slice();
  for(const plane of [gray,edge]){
   plane.fill(0,0,13*W);
   plane.fill(0,46*W);
   // The small left-side distance readout falls on the strip used
   // for background registration. Include its gradient footprint.
   for(let y=36;y<=40;y++)plane.fill(0,y*W,y*W+20);
   for(let y=23;y<46;y++){
    plane.fill(0,y*W+20,y*W+43);
    plane.fill(0,y*W+69,y*W+92);
   }
  }
  const v={gray,edge};safety.set(raw,v);return v;
 }
 return function read(rows){
  const out=[];
  for(let i=2;i<rows.length;i++){
   const r=rows[i];let p=rows[i-2];
   if(Math.abs(r.t-p.t-.1)>.017){
    for(let k=i-1;k>=0&&r.t-rows[k].t<.155;k--){
     if(Math.abs(r.t-rows[k].t-.1)<Math.abs(r.t-p.t-.1))p=rows[k];
    }
   }
   const dt=r.t-p.t;
   if(dt<.057||dt>.151){out.push(null);continue}
   let result=memo.get(r.raw);
   // A cache keyed by the current frame must not keep its predecessor
   // alive. Strong links would retain a chain back to the start of play.
   if(!result||result.previous.deref()!==p.raw){
    const a=field(p.raw),b=field(r.raw);
    const m=cache.registration?cache.registration(a,b,own):register(a,b,own);
    const layer=draw?new Float32Array(2*N+1):null;
    result={previous:new WeakRef(p.raw),map:seqMeasure(a,b,m,layer),layer};
    memo.set(r.raw,result);
   }
   out.push({map:result.map,t:r.t,layer:result.layer});
  }
  return out;
 };
}
function seqWindow(rows,at){
 if(!rows[at])return null;
 const selected=[],begin=rows[at].t-.35;
 let index=Math.max(0,at-10),last=-1,unique=0;
 while(index<rows.length&&!rows[index])index++;
 for(let n=0;n<16;n++){
  const t=begin+n*.05;
  while(index+1<rows.length&&rows[index+1]&&Math.abs(rows[index+1].t-t)<Math.abs(rows[index].t-t))index++;
  if(!rows[index]||Math.abs(rows[index].t-t)>.038)return null;
  if(last!==index)unique++;
  selected.push(rows[index]);last=index;
 }
 return unique>=13?selected:null;
}
function seqSlice(rows,at,scale=1,window=seqWindow(rows,at)){
 if(!window)return null;
 const raw=new Uint8Array(seqSize);
 for(let n=0;n<16;n++){
  const r=window[n];
  if(scale===1){raw.set(r.map,n*96);continue}
  for(let i=0;i<96;i++){
   const pos=3.5+((i&7)-3.5)*scale,lo=Math.floor(pos),delta=pos-lo,base=i&~7;
   const l=lo>=0&&lo<8?r.map[base+lo]:0,h=lo+1>=0&&lo+1<8?r.map[base+lo+1]:0;
   raw[n*96+i]=Math.round(l*(1-delta)+h*delta);
  }
 }
 return raw;
}
function seqEmbed(raw){
 if(!raw)return null;
 const v=new Float32Array(raw.length),mean=new Float32Array(96),time=new Float32Array(16);
 let total=0,active=0,body=0,launch=0,first=0,last=0,projected=0,lower=0,mid=0;
 for(let i=0;i<raw.length;i++){
  const x=raw[i];
  const k=i,s=Math.floor(k/96),cell=k%96;
  v[k]=x;mean[cell]+=x;time[s]+=x;total+=x;
  const y=Math.floor((cell%48)/8),xx=cell%8;
  if(s>=4&&s<12){
   mid+=x;
   if(y>=4)lower+=x;
   else if(xx<3)projected+=x;
   else if(xx>=5)projected-=x;
  }
  if(s<10&&y>=2&&xx>=1&&xx<=6)body+=x;
  if(s>=3&&y<5&&xx>0&&xx<7)launch+=x;
  if(s<8)first+=x;else last+=x;
 }
 for(const t of time)if(t>260)active++;
 if(active<5||body<650||launch<1000||first<600||last<600)return null;
 let norm=0;
 for(let k=0;k<v.length;k++){
  const a=v[k]-.68*mean[k%96]/16-.72*time[Math.floor(k/96)]/96+.49*total/v.length;
  v[k]=a;norm+=a*a;
 }
 const gain=1/Math.sqrt(norm||1);
 for(let i=0;i<v.length;i++)v[i]*=gain;
 return {v,total,body,launch,active,first,last,lateral:projected/(mid||1),low:lower/(mid||1),tail:time[12]+time[13]+time[14]+time[15],
  quiet:time[0]+time[1]+time[2],strike:time[7]+time[8]+time[9]+time[10]};
}
function seqDot(a,b){
 let score=0;const u=a.v,v=b.v;
 for(let i=0;i<u.length;i++)score+=u[i]*v[i];
 return score;
}
// Evidence must continue into the effect itself. A matching approach alone
// can also be a cancelled command or the first shot of a different attack.
function seqPart(a,b,start,end){
 let xy=0,xx=0,yy=0;
 for(let i=start*96;i<end*96;i++){
  const x=a.v[i],y=b.v[i];xy+=x*y;xx+=x*x;yy+=y*y;
 }
 return xy/(Math.sqrt(xx*yy)||1);
}
function seqSerialize(raw){return btoa(String.fromCharCode(...raw))}
function seqUnpack(s){return seqEmbed(Uint8Array.from(atob(s),c=>c.charCodeAt(0)))}
function seqPreview(rows,t){
 const motion=seqReader(frameCache(),true)(rows.filter(r=>Math.abs(r.t-t)<.56));
 let at=-1,delta=.029;
 for(let i=0;i<motion.length;i++)if(motion[i]&&Math.abs(motion[i].t-t)<delta){at=i;delta=Math.abs(motion[i].t-t)}
 const selected=seqWindow(motion,at);
 if(!selected)return null;
 const out=new Uint8ClampedArray(N*4);
 for(let k=0;k<N;k++){
  let enter=0,exit=0;
  for(let n=0;n<16;n++){
   const layer=selected[n].layer,fade=Math.max(.08,1.04-.15*Math.abs(n-7)),floor=layer[2*N];
   enter=Math.max(enter,(layer[k]-floor)*fade);
   exit=Math.max(exit,(layer[k+N]-floor)*fade);
  }
  out[k*4]=9+235*exit;out[k*4+1]=18+216*Math.max(enter,exit);out[k*4+2]=26+226*enter;out[k*4+3]=255;
 }
 return out;
}

// One time grid covers every representative for the selected self character.
// A query is a full 0.85s sequence (the first two frames are motion references).
const seqBankVersion='shape112-v2+sequence-v1';
function seqValidate(e){
 const s=e.vec.sequence;
 ok(e.side==='self'&&e.visibility==='auto'&&e.view==='1P'&&!skipped.has(e.move)&&
    (machineKey(e.move)!=='アジム'||e.move==='アジム／自爆'),'自機の判定用見本を確認してください。');
 ok(Math.abs(e.times[1]-e.times[0]-.45)<.001&&Math.abs(e.times[2]-e.times[1]-.4)<.001&&
    e.actor.every((x,i)=>x===baseBox[i])&&e.area.every((x,i)=>Math.abs(x-[24/W,14/H,64/W,37/H][i])<.000001),
    '連続輪郭の区間または範囲が不正です。');
 ok(typeof s==='string'&&s.length===2048,'連続輪郭の長さが違います。');
 let data;try{data=atob(s)}catch{}
 ok(data?.length===seqSize&&btoa(data)===s&&!!seqUnpack(s),'連続輪郭を読み込めません。');
}
function seqCapture(rows,t,cache=frameCache()){
 const motion=seqReader(cache)(rows);
 if(!motion.length)return null;
 let at=-1,delta=.029;
 for(let k=0;k<motion.length;k++){
  if(!motion[k])continue;
  const d=Math.abs(motion[k].t-t);
  if(d<delta){delta=d;at=k}
 }
 if(at<0)return null;
 const raw=seqSlice(motion,at);
 if(!seqEmbed(raw))return null;
 const center=motion[at].t;
 return {times:[center-.45,center,center+.40].map(x=>+x.toFixed(5)),actor:baseBox.slice(),area:[24/W,14/H,64/W,37/H],
         side:'self',view:'1P',visibility:'auto',vec:{sequence:seqSerialize(raw)}};
}
// A small cross and a shot can share the same arm motion. Require a
// sustained, filled head above the chest, independent of the hue.
function iceHull(rows,t){
 let strong=0;
 for(let i=3;i<rows.length;i++){
  const dt=rows[i].t-t;
  if(dt<-.18||dt>.26)continue;
  const a=rows[i].raw,b=rows[i-3].raw;
  let peak=0;
  for(let y=17;y<=39;y++)for(let x=39;x<=72;x++){
   const k=(112*y+x)*4;
   peak=Math.max(peak,a[k],a[k+1],a[k+2]);
  }
  let thick=0,upper=0;
  for(let y=17;y<=39;y++){
   let n=0;
   for(let x=39;x<=72;x++){
    const k=(112*y+x)*4;
    if(Math.max(a[k],a[k+1],a[k+2])>peak*.78&&
       Math.max(a[k]-b[k],a[k+1]-b[k+1],a[k+2]-b[k+2])>=32){
     if(++n>=3)thick++;
     if(y<=34)upper++;
    }else n=0;
   }
  }
  if(thick>=15&&upper>=21&&upper<=152&&++strong>=2)return true;
 }
 return false;
}
function seqMatcher(examples,cache,field){
 const thresholds=Object.freeze({"10／80SP／グライディングラム":[0.61,0.601],"アジム／自爆":[0.61,0.6],"アファームドBT／ハイパー化":[0.61,0.586],"アファームドBT／ライダーキック":[0.61,0.546],"アファームドC／ハイパー化":[0.61,0.571],"アファームドC／ライダーキック":[0.61,0.54],"アファームドST／ハイパー化":[0.61,0.568],"アファームドST／ライダーパンチ":[0.61,0.623],"アファームドST／置きグレ":[0.61,0.599],"エンジェラン／エクロージョンモード":[0.803,0.833],"エンジェラン／エンジェルクライ":[0.61,0.612],"エンジェラン／氷結ショット":[0.61,0.678],"グリスボック／S核":[0.61,0.53],"サイファー／SLC":[0.61,0.592],"サイファー／変形":[0.61,0.652],"サイファー／空中2段攻撃":[0.735,0.778],"サイファー／空中近接":[0.61,0.744],"シュタインボック／Wレーザー":[0.61,0.632],"シュタインボック／メロン":[0.61,0.726],"シュタインボック／大メロン":[0.742,0.746],"スペシネフ／封印レーザー":[0.61,0.647],"スペシネフ／特攻":[0.61,0.765],"スペシネフ／鎌回し":[0.61,0.688],"スペシネフ／鬼火":[0.61,0.605],"テムジン／サーフィンラム":[0.61,0.598],"テムジン／メガスピンソード":[0.61,0.627],"ドルドレイ／CD特攻":[0.61,0.706],"ドルドレイ／スライディングCD特攻":[0.61,0.757],"ドルドレイ／スライディングドリル特攻":[0.754,0.744],"ドルドレイ／ドリル特攻":[0.755,0.761],"ドルドレイ／メガスピンドリル":[0.61,0.561],"ドルドレイ／巨大化":[0.739,0.715],"ドルドレイ／投げ":[0.61,0.634],"ドルドレイ／空中CD特攻":[0.61,0.666],"ドルドレイ／空中ドリル特攻":[0.758,0.781],"バルシリーズ／ERL回収":[0.785,0.77],"バルシリーズ／ERL設置":[0.736,0.81],"バルシリーズ／デルタエンド":[0.709,0.783],"バルシリーズ／ブラックホール":[0.61,0.636],"バルシリーズ／ラピッド":[0.61,0.707],"バルシリーズ／リフレ":[0.61,0.732],"バルシリーズ／鬼リング":[0.695,0.768],"フェイイェンKn／ハイパー化":[0.61,0.596],"ライデン／しゃがバズ":[0.863,0.925],"ライデン／レーザー":[0.61,0.735],"ライデン／脱衣":[0.61,0.64]});
 const read=seqReader(cache);
 const refs=new Map(),previousFilms=[];
 for(const e of examples){
  if(e.id.startsWith('film-')){
   const data=Uint8Array.from(atob(e.vec.sequence),x=>x.charCodeAt(0));
   if(filmCrop(data).every((v,i)=>v===data[i])){
    const ref=filmProfile(data);
    if(ref)previousFilms.push({move:e.move,ref});
    continue;
   }
  }
  const signature=seqUnpack(e.vec.sequence);
  if(!signature)continue;
    signature.source=e.source;
  if(!refs.has(e.move))refs.set(e.move,[]);
  refs.get(e.move).push(signature);
 }
 let current=null;
 function verifyShape(move,t,floor,backup,alone=.405,radius=.26){
  const signatures=refs.get(move);
  if(!current||!signatures)return false;
  for(let i=current.length-7;i>=5;i--){
   if(!current[i])continue;
   if(current[i].t<t-radius)break;
   if(current[i].t>t+radius)continue;
   const frames=seqWindow(current,i);
   if(!frames)continue;
   for(const sc of [1,.77]){
    const q=seqEmbed(seqSlice(current,i,sc,frames));if(!q)continue;
    let first=-1,second=-1;
    for(const ref of signatures){
     const s=seqDot(q,ref);
     if(s>first){second=first;first=s}else if(s>second)second=s;
    }
    if(first>=alone||first>=floor&&second>=backup)return true;
   }
  }
  return false;
 }
 // A custom JSON stands on its own. Additional trained profiles are only
 // applicable to explicitly selected standard references, never a user UUID.
 const standardRefs=new Map();
 for(const e of examples){
  if(/^seq-(?:pilot\d+|house-(?:(?:air|slide)-)?\d+|[abcsev]\d\dp\d+[a-z0-9]*)-\d+$/.test(e.id)&&refs.has(e.move))standardRefs.set(e.move,refs.get(e.move));
 }
 const burst=standardRefs.size?burstMatcher(standardRefs,cache):null;
 const posture=standardRefs.size?poseMatcher(standardRefs,cache,verifyShape):null;
 const jet=standardRefs.size?kickMatcher(standardRefs,cache):null;
 const house=standardRefs.size?houseMatcher(standardRefs,cache,/* paired launch */"d4h4d3eImXd4iXiHeIiHh3eIh3d3eHd3V4d3Znd2Z3ZXd3Zld2Z3dYh3Zmd3d3d3d4d4h3eIiId4iaiHeJmJh3iYmJd3mJl3VoRIZWdkN2ZnVDZ3eGZnh3h3d3d3d3d3d3Z3d3dlVXd3iXdnd3R3Z3doV3d2aJZ3iIVneEaHepaod3iaeIh0NGZmd3d3d3d3doh2d3eFlYd2d3aHd3dnd3kpeVd3Kzt3hXlIpXlIXFZ5OG43hmhZd3Z2h4d3d3d3d3d3d3d3d3d3iIh3d3iGd3eId3d4iYh3ZndnZod2Z3d2V3Znd2ZmZ4h3Z3d3d3d3d3d3d3d3d3d3eId3eHmYd3iZuod4maqHdnRGZ4VkNWiWRERqeGZmd3d3d3d3d3d3d3d3d3d3d3d3d2Z3eJZ4d3ZXZWd3R3aHqIVoiVVndliKlnmXiXiHdmZ2d3d3d3d3d3aHd3dneHd3Z4eHd2aIh3hXh2d5GWtnlHpHpUhoWXhKN2todmd3mHZmd4d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3eHd3iIh3d4d4d4d3d3hVZ3dmd3Zmd3h2Z3d3d3d3d3iHd3d3eHd4h3d3d3d3d3d4iHeJiqmHhXZXaIVkRlhlRURXiGVWd4iHeHd3d3d3d3d3d3d4h3d3d3d3d3dnd3eHeHd4lVd3qKVqikV2ZkO6hmeZeIiYiGZ4eHd3d3d3d3d3d3Z3aHd3d3d3d4d3d3eHd3d4lJV3pXlHlFhZWWl6N3s4ZmZ4iHZmiXd3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3ZWZ3dqd6Z3iHd4d2aIZmd3Zmd3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3Z3d3ZmZ3iXiYmGeHiHZ2ZlVnd2Zmd3d3d3d3d3d3d3d3d3d4h3d3d3d3d3h3d3d3d3d3ZmZnhzZzeHaXeWZ4hUh4d4mZmHd4h3d3d3d3d3d3d3Z3aHd3d3d3d3d3d3aHd4d2loWHaHd3aIRsKKZZOUpYd1h5d4d3eHd3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3dWZ3eGd3h3d3d3eJd3eId3h3eHd3h3d3d3d3d3d3d3d3d3d3d2d3d3Znh3d2Z4d3ZlZ3eHiHd3h5l4d4iJiHdniHd3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3iHeId3ZmZ3eHiHh4h2dnhUaIZVdmZneHiHeId3d3d3d3d3d3h4Z2d4d3dndod2h3aHd3d3hoZ3eHaWZ4aGlYeFl4SXZ4aFeHeHZnd3d3d3d2ZmZ3dmZnd2ZmZnd2Zmd3dmZnd2Z3Z3mGd2iXd4h3eJh3mZd4iId2Znd2Z3d3d3dmZmd3ZmZmd2ZmZndmZmd3ZmVmdmZVVnaHiHhniKqJd5qqqXdomYdnZ3d2d3d3d3d3d3d3d3d3d3d3d3d3h3d3d3d3d3eYd3JImYQqpnhppVWIVVZVRFZoiHd4h3d3d3d3d3d3h3d2d4d3dnd3d3d3aHd3d3hod3iGWYZ4eUpHaUxZKmeJaUZ3eHd3d3d3d3d3d3d3d3Znd3ZmZ3d2Znd3dmZ3d3iYh3h2d2eHd4h3eIh3iId4iId2Z3d3Z3d3d3d3d2d3d2dnd2ZmZ3dmZmZ3ZmZmd2ZmZneHiGiHh5l4d4mqqHZomYd3d3d3d3d3d3d3d3d3d3d3d3d3d3d3h3d3d3d3d3q6p3Rnh4ZIl4hphlaIZWZVVWZoh3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3eHd3d2l3V3SHWYa4iVlGeEtoKmeJaFZniHd3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3Znd3d2d2d3dnd3d4d3d3d3h3eHd4h3d3d3d3d3d3d3d3d3d3d3d3d3Z3d3dnZmd3ZmZnd3iHd3h4h4d4mZmHd4iId3d3d3d3d3d3d3d3d3d3d3d3d3d3d3h3d3d3d3d4h3h3d3d2d4h3dodmeZdmdnd4iHd3dmZ3d3d3d3d3d3d3d3d3d3d3d3d3d3eGd4d3l3Z3WHaWaYd1pneFloSWeId2Z3iHd3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3ZWZ3d3d3d2Z3d3d3d3d3d3d3iHd3iId3d3d3d3d3d3d3d3d3d3d3d3Z3d3dnZmd3ZmZ3d3iXd2eIiHZ3iZh2dnd3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3h3d3d3d3d3dmZ3Z2iGhnd3dmh3d3d3d4iJmHd3dmZ3d3d3d3d3d3d3d3d3d3d3d3d3d3eHd4d2loaHaIWWaIaFlYZ2l3SId2hodnd4d3d3d3d3d0ZleGhWVYdYZmaFRlREZFRVRUV1VUZHhlZWZ5d4d3d3d3d3d3d3d3d3d3d3d3d3V4p5dnl4h4Vph3iXeIVYhnWGd1aFeKhph2hliIZXdnZ3d3d3d3d3d3d3d3d3d3d3aHlWeGeIdml3d3Z3l5aFlZSWhbWEhoamZneHd2d3dmh3d3d3d3d3d3d3d3d3d3d3hjRjeXhkRodlaHVWhViFWZtkR7mKiImmh7maZXaVSGZ3d3d3d3d3d3d3d3d3d3d3d0ZleGhWVYdYZmaFRlREZFRVRUV1VUZHhlZWZ5d4d3d3d3d3d3d3d3d3d3d3d3d3V4p5dnl4h4Vph3iXeIVYhnWGd1aFeKhph2hliIZXdnZ3d3d3d3d3d3d3d3d3d3d3aHlWeGeIdml3d3Z3l5aFlZSWhbWEhoamZneHd2d3dmh3d3d3d3d3d3d3d3d3d3d3hjRjeXhkRodlaHVWhViFWZtkR7mKiImmh7maZXaVSGZ3d3d3d3d3d3d3d3d3d3d3Z2d2hldWVXVYZmV1RkQ1ZFRVRjR0VUVFhkRUV4h3d3d3d3d3d3d3d3d3d3d3d3d3iJp5qnqHd5dod4iXeJd4h2Z3Z2Z1d3lohld1eIlnZXh3d3d3d3d3d3d3d3d3d3d3Z5hlh2eIdoeHd3aHpZaFhaSFlqR0hoWmZmd3iHdnd3h3d3d3d3d3d3d3d3d3d3d3ekRztoplVphmR2RVdVZVV4hjRneKd3aXicmMmHaXi3h3d3d3d3d3d3d3d3d3d3d3Z2d2hldWVXVYZmV1RkQ1ZFRVRjR0VUVFhkRUV4h3d3d3d3d3d3d3d3d3d3d3d3d3iJp5qnqHd5dod4iXeJd4h2Z3Z2Z1d3lohld1eIlnZXh3d3d3d3d3d3d3d3d3d3d3Z5hlh2eIdoeHd3aHpZaFhaSFlqR0hoWmZmd3iHdnd3h3d3d3d3d3d3d3d3d3d3d3ekRztoplVphmR2RVdVZVV4hjRneKd3aXicmMmHaXi3h3d3d3d3d3d3d3d3d3d3d3iGmmeXhpp5h3iJd3aGiXhmV4hlZ1VVZWdkVUZ3dndnd3d3d3d3d3d3d3d3d3d3d3mmRIqIunjNiLiHeWZ4d3ZlaIiVdlh3dFdjZjVodWdYh3d3d3d3d3d3d3d3d3d3d3ZpWkeTilg3wnyFN7dqhkiISZZZZ0iGWnZndoiHd4eHd3d3d3d3d3d3d3d3d3d3d3glq1GDBHYhNWZ3eXvIeJu4pURJZqVlWneLiMqonInIh3d3d3d3d3d3d3d3d3d3d3d5d5doaJmHiGiZh4p5mZioqJmKl5iaiYaKmZh2Z2d3d3d3d3d3d3d3d3d3d3d3d3ZlZ1dnRmZlh1V3VXhmd2aJl3d4h5Z2WGZ5d5dneImIh3d3d3d3d3d3d3d3d3d3d3mEaKZXd2iHZnZolnSFd5WVpneUl6aHhHiHeHZ4eHd3d3d3d3d3d3d3d3d3d3d3d3l9htWZaJmGiIhneHR4d3dER6p1VldndHZjZjZ4lqpZh3d3d3d3d3d3d3d3d3d3d3d5d4ZoanimiWiHlpqKqqi5uZqbp6mqmoaKqqh2Z2d3d3d3d3d3d3d3d3d3d3d3d3dVR1VnNnZkeEd3ZYdmiGaIlndph6ZmaWaKd6dmaXeWZ3d3d3d3d3d3d3d3d3d3d3l1aJdadXeXSHVnl2WEhqWUtYajpraGk4iHd3ZoeHd3Z3d3d3d3d3d3d3d3d3d3d3V8psdYeaqXiZp4qZaJd5hVSbuUZjdnc3VRRBVmc3cnZ3d3d3d3d3d3d3d3d3d3d3d5d4ZoanimiWiHlpqKqqi5uZqbp6mqmoaKqqh2Z2d3d3d3d3d3d3d3d3d3d3d3d3dVR1VnNnZkeEd3ZYdmiGaIlndph6ZmaWaKd6dmaXeWZ3d3d3d3d3d3d3d3d3d3d3l1aJdadXeXSHVnl2WEhqWUtYajpraGk4iHd3ZoeHd3Z3d3d3d3d3d3d3d3d3d3d3V8psdYeaqXiZp4qZaJd5hVSbuUZjdnc3VRRBVmc3cnZ3d3d3d3d3d3d3d3d3d3d3dpd5Z4animiWiIlop6qqipuaqcp6mrm5eKq6h2d3d3d3d3d3d3d3d3d3d3d3d3d3ZVWFRXNnZkd0Z3ZHdmiGZ3l4h5h5ZmaWeJeKd2aXiXZ3d3d3d3d3d3d3d3d3d3d3d1aJeJdXeXSXZnl1aEhqWUtYajpraGk4iHh3ZoeHd3Z3d3d3d3d3d3d3d3d3d3d3aIlohleKqXWJp4qYaJeJhmScuUZzd3c4ZiVSZ2c3c3Z3d3d3d3d3d3d3d3d3d3d3ZmZmZlVVZmdmdmVmdmZmZmZmd3h3ZnZVVWd4mZmHZmd2ZnmamYh3ZmZ4mZmYdmd3iZh2Z3d3dnd3eZiHZmeJmHd3d4iHd3Z3dmd3eIh3d3d3d3d3d4d3d3ZneId3iIiHZlZ4h3Z3d3ZmZ3d2Z3dmZlVXiYdmeId2Z3iHZmd2VVVniIdmeIiIh3iIiIeId2ZmiZh2d3d4iHd4mZiHiIh2ZoiHd3d3d3d3d4iHd4iaqYiIiIeHiIh3d2ZneJmZmIiIZmZmZlVVZmdmdmVmdmZmZmZmd3h3ZnZVVWd4mZmHZmd2ZnmamYh3ZmZ4mZmYdmd3iZh2Z3d3dnd3eZiHZmeJmHd3d4iHd3Z3dmd3eIh3d3d3d3d3d4d3d3ZneId3iIiHZlZ4h3Z3d3ZmZ3d2Z3dmZlVXiYdmeId2Z3iHZmd2VVVniIdmeIiIh3iIiIeId2ZmiZh2d3d4iHd4mZiHiIh2ZoiHd3d3d3d3d4iHd4iaqYiIiIeHiIh3d2ZneJmZmIiIiIh2ZlVVVVVVVVVWZniHd4iIdmZlVVRFVURVVVVomYd4mYiIh2ZniZh2d3iIiJiHZmd4iIiJiHZniZiIh3d4iHd2ZmeJmHZURniJqXdmZndmZ3mphmZmZnZ3dmiZdlVmZmZmZnmZdniHeImYh3iHZoiIiZiHZmZmZmZniYiJh2Wpial2Zmd3d2Zmd3iZmYiHmZh3ZmZmd3d2ZndniamHiYiIiId3d3d3dmZ4iIiZmIl3iId3ZmZnd2ZmZmd3d3d3eIh2ZmZmZVVEVVVmZniHd3iYdmZVVVREM0REVVVomXd4mXZURVVVVVVVVVRWeZdmeZmHZnZVVmd2VVZmZ4iHdmd4d3ZniImZmYd3d3d3dmZmZmZmiZqYd3eImYdnZmZmZmd4iImYd3d3ZniId3dmZmZneZqamYmZqpmZmZmYh3aHZneImYd3Z4iIiJmYh3d3dmZ3d3d3d3iZmId3dlZniHdmZmZmd3d3iZmHd3ZlVniIh3d3d3d3d4iZiHd3d3d3iJmph4d3dmZVZ3eIiZmZmYiZmZmpl3ZlVmd3iHeIiIiImId2Znd3ZmZmd3Z3eKqYh3dmZmZ3dlVVVVVmZmZnd5iHd2ZVaId2ZmZlVmZneIiYh3d3Z3eHd3d3d3d3d3d4dmZ3dmZ3d2ZmZmZmZndmZmZ3d2Znd3d4iId3dmZmZmdmd4iHd3eIiZqph3d3eHd3d3d3d3dmd3iJmHd3dmd3d4iImIiIiHd3iZmIeIiIiIdmZ3eJmHd3iJqph2ZmZnd3d3d3eJh2ZVRWdnd3iHd4iHd4d2d3dmVVVVVnd3d3d3eId2ZmZmZlVVVWZlZmd3d3d3d3ZVRniIiIiGVFZnd3d3d4dmZ4qZmqqqqql3ZniIeJh3d3ZniJmZmZh2Z3d3iHmqmIiHd4iIiIiId3h3eJmZmYh4iHd3iIiIh3eIh3iZp3d4d2ZmZ3d3ZmZ3ZmZ4iIZmd4iId3dmZlVmd3d3eHd2ZmZ3d3d3d3d2ZmZmVVVWZmZmZmZniHd3Zmd3eHeIiIZmZneIiJq7u6mHd4iGZmZndmZmZlV5zMy6dmZnh2Znd2ZmZVRVeau6qYZURWZVZnZmd3dnmZmZmZmJmYd3d2Z3ZneHd3dmZ3d2Znd3eIdnd3iIeIl2VWd3dlVnmHeId3iJmHZ4d3iHd3iYd4h3eIh4iHZVd3ZneHd3d3d3d3iIhmZVVnd3d3d3dmZ2d2Z3h3Zmd3d3d2ZmZmVVZmVVVmZmZmd3d3d3d3dmZnd3ZmZmZmZmZmZmZ3d3ZmZmZVVWZmZmZ3d3iavNzdyqmHd3dmd3ZmZmZoiazd7sqYZlVVZnd2ZmZmeJmZqZmHiIdndlVnZUVniIh2VneHZVaIiHZVVmZ4iHdmVnd2Z3dlVmeIh3dmd3d3d3dmZ3d3d3d3d3dmZnd2Z3ZlZ3d3dmZnh3d3doiHZVZmZmZmZlVmZmZmeIhmZVZ4dmZmZmVVZmZmZ3h3Zmd3d3d3d3dmVWZ2ZmZ3ZmZmZ3Zmd3d2ZlVWd2ZVVmZmZ3dnZ2d3d3ZmZmZmZmZmh3d3iJu6dnd2abyod3d3iHZmeJiby4iZmqu8mIl2Vnd2ZneImYd3iHeIh4mId2VmZVaJqphmd4h3dmZ5qphlVmZneIdlVVZmZ3ZVVnd3Z3Z3d2VmZmZmZmZ3dmZmZnd3mZh3Z3ZVVniId2ZmZ3eJmYd2VFZnd2VWZVVnd2Z3eIlnd3eJiHZmZmVVVVVVVmZ3ZmZ4iIiIiHd2ZneIh3eJh2Z2Zmd3Znd3dlVnd3ZlZmZ3d3d3d3d3d3d3ZmZ3d3d3MzRDMzMzNFi6vJVERHljM0MzMzRDMzMzNI3Zm5U0M0ZDNEMzMzMzMzMzNYqERlMzMzMzMzMzMzMzMzM0RYVDNDdEQzMzMzMzMzMzMzNFWKY0RGl1VDMzMzMzMzMzM0NGVHRGZDY1dEQzMzMzMzNDNERXdDRXhUNHhURENDMzMzREQzRXdTRXhkNHhUNFVEMzM0RFZURFVURFVERFVERWVEQzMzQ1l2ZURkRERERURFeKY0MzMzM1mGhVZkMzMzRlRXaJUzMzMzM0dWmXZTMzMzRUaZZWQzMzMzM0dFzqUzMzMzRFz8VFQzMzMzRWYze4Q0QzM0ZEq4Q1VDMzMzR3YzRWRFZDM2pkZUM0VUMzNDV4YzQzRWhTM2uEM0M0ZkNEZ1aHQ0ZURVYzM1hkNGU0Z2V3eYm5Q0ZVQzMzMzRDRWQzV3eHRERUMzMzMzMzMzMzMzMzNEREMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzM0QzMzMzMzMzMzMzMzMzMzM0REQzMzMzMzMzMzMzMzMzMzNFQzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzRDNEMzMzMzMzMzMzNEREREREQzMzMzMzMzMzMzMzM0MzMzRDMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMziHd3iIh4iJmZmIh3d3d4iHd3iIiImZmZmZmZmIh3d3h3eIiIiIiIiJmZmYiIiIiId4h3Zmd3dnd4d3d3iIiId3iIiZl3d3ZVeIh3d3iZmIeIiId3eIiHZmZ3Znd3eId3Z4iIeIiHZmZmZmZmZ2eIh4d4iIiYd2Z3d2d3ZmZmeJl3eId3d3d3d2d3d3ZURVZnd3d4iIiZmYeIiIiIdlVWd3d4iIiZmpiHd3eIiIiHZVWHiIiZmYiImZiIiId3d3ZliHd3iIh4iJmZmIh3d3d4iHd3iIiImZmZmZmZmIh3d3h3eIiIiIiIiJmZmYiIiIiId4h3Zmd3dnd4d3d3iIiId3iIiZl3d3ZVeIh3d3iZmIeIiId3eIiHZmZ3Znd3eId3Z4iIeIiHZmZmZmZmZ2eIh4d4iIiYd2Z3d2d3ZmZmeJl3eId3d3d3d2d3d3ZURVZnd3d4iIiZmYeIiIiIdlVWd3d4iIiZmpiHd3eIiIiHZVWHiIiZmYiImZiIiId3d3Zld3iJmIiIiHd3d3d3iJiHd3eImZiIiHd4h3d3eIiIeIiImZmImZmaqpiIh4mZiJqYd4iJmYiHZmiZmIiZmZmIiHd3d4iHeIdmVmeIh4mZiIh4dmd3eHeId3h3ZmZ3d3d4ZmZnd3d3d3d2d3dlVmZ3d3d4dlREVVVWZ4h2VVd3ZmeIh3Znd3dmZmZmd3d2Vmd3d4iIiId3iJmYdlaJhlRFVXiJiIiId4mZh2Z4mId2VVWIiImZmYiIiHiJiHd3d3d3d4iIh3eHd3d3iHd3eIiHd3iIiHdmZmZmZ4h3d4iIiIh4iIh2Zmd2Zmd3d3iIiHd3iIiJmHd4iZh2d4iZmIiId4iIiJmZmpl3d3iIh3ZneIeIiYh3d3eId3mYdmZlZniHZ3eIiHd3d3d3d2VFVmZniGZmaJiJmqmYiIh3Znd3d4h3ZmZneHdmZ4mZmIdlVmZWiYd4iHd3d3d3d3ZmZlRFVpmHeId3d3d3iZmHZ3d2ZUSZiHdmZ4iId4mpiIiIeJl2d3dmVWZ3ZmZmZnd3d2d3d3d2ZVVmZmZmZmZmZmZ3d3d3ZlVlVVZmZmZmZmZmZmZmh2VVVWZlVFVVVmZmZmZnZpqqh1Z5hlQzNERVVVVmZmaZq7upmIiHZUREREVVVmZmZomZmIiZmZllRVREVmZneHeamHiIiIiHdmVVVEREVWaZmaqpmZqqmIiZmamHd2VWmqqYiId3d4iZiYh3iGVVZpmZh3dmZmeIiaqYeIh3ZVV3iIiIiIiHiId3d2ZniHZlZ3ZmeHdmZmZmZnd3d2ZmZ3dmZ4mHZmZmZmZmZmZnd2Z2ZmZ3d3ZmZmZmZmZmZmZnZlVVaJl1RERVVmZmZmZmd2VVVnm7l1QzNERFVVVmZndmZmZ4iIdlVEZ3VUVVVneIZmZneIiIiHZ4qqiHd3ZneGd3d4mYiJmZmqqYZ5u6hmaIh3eIh3iZqZiIh2VWm7l2ZmZnd3d3Z3d3iZmImHd4d2ZmZmZmZmd4iIiHiJmYZVVmZmZlVWZmZmd3eIiZmZh2d3iIiIdmZmZmZnd3d2ZmZ3d3iIiHdmZmZmZmZmZnd2Z2ZmZ3d3ZmZmZmZmZmZmZnZmZneJh3ZndmZmZmZmZmd2ZmZnd2ZlesyqmHZVVmZndVVWZ3dmZleJmZq7l1VmeIiHZlVVVWZmZ3iZmqp3Z2Zoh2VVVVZmZmZmZmiaqqmHZmZmZmZVVmZmZVVlaKu7upZmZmZmZmVmVVVWZmZ5vLumZmZmZmZmZmVVVWZmZ3m95mZmZlVVZmZVVVZmZmd3d4d3dmVWZmZmZmZnd3d2ZmZ3dmZVVmZmZmZmZmZmZnd2Z3ZmZmZmZ3ZmZmZmZmZmZmd3eId2Z3iYh3eIdmZmZmZnd3ZlREVnjN2qmpmIdmZmZlVVZVVVZWerqIrMuph2ZmqYdmZmZmZmZ4h3m7mZh2ZoiGVWZmZndnd3d4mqhmd2ZmZmZmZmZnd3ZmZmaLuXd3ZmZmZmZlZmZWZmZmZovbqGZmZmZmZmZmZmVWZVVmibxmZmZlVVZmZVVVZmZmZVZ4d3ZmVWZmZmZmZnd3d2ZmZ3dmZVVmZmZmZmZmZmZnd2Z3ZmZ3dnd3d2ZmZmZmZmZmeIh3ZlVqzbqZmZiHZmZmZmVVVVQ0Vpy4Z3d4q6h2ZmZVVVZVVVZou5VXh2etynZml2VmZlVWZ4qpdompmbqWZmVVZnd2d3dmZmZ6umRXmXZmZmZ3dmZmZmZmZnrKdGiZZmZmZmZmZmZVVmZmecuGZ2ZmZmZmZmZmZmZmVVVoq5dmZmZlVVZmZVVWZmZmZmecMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzM0MzMzMzMzMzMzMzMzMzMzMzMzMzMzNUNDMzMzMzMzMzMzMzMzMzMzRoVVQ0MzMzMzMzMzMzM0MzMzNodWZUQzMzMzMzMzMzM0MzMzNHllZnZTMzMzMzNDMzMzMzRDM2qmVWh1MzMzMzRUMzMzM0ZkMzi5dWqmQzMzMzRUMzMzNEVUMzSXZVmnQzMzMzRUMzMzNDRUMzR2ZWiWQzMzMzZ2QzM0MzNEMzNVVGVlRDMzMzd2QzNGQzQzMzNERnhkREMzMziHVDRXU0VDNDRDNIm3VmUzMzVGVVRWVURERFVURXrthnZDMzQ1ZmQ1ZlNGd2ZURFSt6WZkMzRVVUMzRURWd2VURDNK73h2MzQ0RDMzMzRUREQ0REM0rfuWUzMzMzMzMzNDMzM0VmREOs51VDMzMzMzMzMzMzQ0RERDM6zIQzMzMzMzMzMzMzM0VDMzMzi7lTMzMzMzMzMzMzM0RDMzMzNauUMzMzMzMzMzMzMzM0REQzMzdUMzMzMzMzMzMzMzM0REQzMzNDMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMziHd3d2Z3d4iJmYh3d3d3h4iHiId2Z3iIiImYiIiId3d3eIiHd3eJqph4iIiId3d3dmd3d3d3Z4iYiIiIiIiId2ZVZmZmd3Z3eIiIiJmZmHdmZmdmZ3d3dnd3iId3h3d3h3d3d3d4iHd3d3eHd3d3d5mIeIh3iIh3d3d3d3d3ZmaIiIiId3d4iHd3dmZnd3d3dmZ3d4iIiHd3d3d3d3d3d4h3d3d3iHd3d3d3d3eIh3iId2Z4d3eIh3Zmd2Z3eId3iHd3d2Z3d4iJmYh3d3d3h4iHiId2Z3iIiImYiIiId3d3eIiHd3eJqph4iIiId3d3dmd3d3d3Z4iYiIiIiIiId2ZVZmZmd3Z3eIiIiJmZmHdmZmdmZ3d3dnd3iId3h3d3h3d3d3d4iHd3d3eHd3d3d5mIeIh3iIh3d3d3d3d3ZmaIiIiId3d4iHd3dmZnd3d3dmZ3d4iIiHd3d3d3d3d3d4h3d3d3iHd3d3d3d3eIh3iId2Z4d3eIh3Zmd2Z3eId3d3d3eIiZh3d3d3iId3d3d4iHd3iZmYd3iIiIh4iHh3h3d3Z4mZiIeJmZmZiIh3d4Znd3eIh3iIiJmZiIiId3d2Zmd4mYh3d3iamYd3d3d3dmZlZ5mId3Znd3eIiHd3d3d2Zmd4iHd3dmZ3d2ZneIh3h3iZmZmYh3ZmZ3d3d3d3hmZmZ4iJmYiHZmZ3d3h3d3ZmeIiJh3d4h3Z3d3d3d3eIdmZmZnd3d2Znd3d3d3eIh2ZmZmd3Znd3dmd4eIh3d3d3d3iIiIh3d3d3d3d3d3d3d3d3iIiHd4d3d3d3d3d3d3d3d4iIiId3d3dnd3d3d3d3d3d4iHeId3d3iId3d3d4iZmHeIiIiId3iZmId2d3eJmZmZmIiImYd4mqmZh3d3Z2Z4iZmZiHd3d3iIh3d4iGVWeId3d3dmZ4iZiId2ZmZmZneIh3d3eId3eHdmVWeId3iHd4h3d2ZmZ4iHd3ZmZ2ZVZmZ3d3ZmZ3d3eIiId3d3Znd3dmZmZ3d3d2d4h3Znd3d3d3d3d3d3d3d3d3d3d3d3d2d4d4h3d3dnd3d3d3d3d3d3d2d3dnd3d3d3d3d3eHdmd3ZmZ2d3dmZmZ3d3d4qqmYh3d4dlZnZmZ3d3d4d4d3iHd3mYZmZmZmeJmHd3ZneIh3d3d3ZmZmeImZh3h1Vmdnd3d3ZmZlZ3iZh4mqlWZmVmZmZmZ4iZmau7u6upZmVVVmZmZmd3Z3iImZiImmZWZmVVZnZmZmd3d3ZmZmaYh3d2ZVZmd4iHd3d3Zmd3d3d3d3d3d3d3Znd3d3d3d2Z3d3d3eHd3dmZnd3d3d3d3d3d4dnd2ZmZ3Zmd3d3d3d3Znd2d3ZmZmZmZmZ3d3d2ZWeHd4iHVVZmZmZmZnd3dmZVZmZnd1ZmVmZmd2Z4iIVmZ3d3Z3d3d3iIiHZ4mZiWZ2Znd3ZmebuZiHZlVomIdWZlVmd3d2Z3iId3ZmVVZmVVVVVmZ3d3eImHd3ZmZmZmVVZmZmeImqqqmYiIh3d4h3d2Znd3d3eJq7qZmIeIiId3d3d3d3d3d2Z3d3d3d3d2d3d3dnd3ZmZmZ3d3d3d3d3d3d2Z3dmZmZmd3Z3d3d3d2Z3ZndmZ2ZmZmZmZnd3d3iIdnd3dmeYh2ZmZmZ3d3eIiZiHh3ZneIh3ZmZmd4iHiamHd3dmZmeHd3dnd3d3d3iJhmd3Zmd3iId3Znd2VVVoiJh3eId2ZmZ3d3d2d3ZmVneIiGZ3d3ZmZmZmZmeIdlVWiZqph4iIiHd3d3d3iId2ZVZ4iaqYh3d4iIiIiIh4d3d3d2ZmZmZmZmZmZ3Zmd2ZmdmZmZmZmZmZmZmZmZmd3d3ZmZmZVVVZmZmZmZmZneHd3ZmZmdmZmZmZmZmZnd5mHd3d2VmeId2ZmZmZmZmeZmqmHd2ZmeIiHZmZmZmZmmaqHZmdmZmeId3ZmZ2ZmVYiah1VmZmZ3d3d3d3iHVESJmqmHd3d3ZmZ3d3d3d3dmiJmZmHZ2ZmVVVVZmZmZ3dmd4mauph2ZmZmZmZmZmZmZmZ3iJmqmHdmZmZmZmZmZmd3d3dmZmZmZmZmZmZmZmd2ZmZmVWZmZmZmZmZmZmZmdmd2ZmZmZlVVZmZmZmZmZmiJmZdmeaqHZmZmZmZmZmZ3ZmVVZmeJmIdmZmZmZmZmZmVVVVZlV4h3iGZmZmZmZmVVVWZmZVZoh3iHVmdlVVVXVERVZmd2ZmVmZmZoh4q7y3VVZmZmd3d3d3ZmZnd2Z33rmHZmZmeJqquqmYd3iId53sl2VVZmZmZmZnZmZmd3ZnnNt1VFVWZmZmVmZmZmZ2REMzMzMzMzMzMzMzMzMzMzMzREMzMzMzMzMzMzMzMzMzMzMzREMzMzMzMzMzMzMzMzMzMzMzREM0MzMzMzMzMzMzMzMzMzMzRENEQzMzMzM0QzMzMzMzMzMzRENEREQzMzNERDMzMzMzMzMzRENFRFVERDRFVDMzMzMzQzMzRERGZVRDMzRWVERDMzM0RDNERERHmFQ0MzNFVEREMzNEQzRERESIdUNEMzM1VlVUQzNDM0REREaoQzREQ0M0VVZVRDMzREQzREW3Q0RVVEQzRUVVVEQzNEQzM0XIQzVUQzMzRURFVUQzMzMzMzW5Q0ZTMzMzNEQzVVRDMzMzMzWqQ0dTQzMzNDMzRWZEMzMzMzWuZEZUQzMzNDMzRGZUQzMzNDSflDVUQzREREREQ1ZlRDMzRERtxTRUMzNEREREREZ2RDMzRERJ2DREREQzREREVVVmZENDRERGy3RERFRDM0NERERGVURERERVi6ZVVVQzMzMzMzM0VERDM0RESKpkRVVDMzMzMzMzRERDMzM0NKzGNFZlREMzMzMzNDMzMzMzM0rNdDRWZUMzMzMzMzMzMzMzMzSu+lM0RDMzMzMzMzMzMzMzMzM4y4UzMzMzMzMzMzMzMzMzMzMzVUMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzh3d4iIh4maqZiHd4h3iIiHd3iJmZiZmZmZiIiIh3iIh3eImYmZmYiHiJiIiIh3iId4iZmZmYiIiHd3Z3iYiHd3iZmZiHd3d3d2ZneIh3d3eIiIh3d3dmZ2ZWd3d3eIh3iHZnd2VVZmZ3d3d3iHd2ZoiHZmZmeIiHdmZmZmeId3Z3ZUVniIiIiHd3d3d3h3d3ZUVmeIh2ZniHd3d3d3d3d2ZmZniHeIiHd3iIiIiIh3d3Znd4iHd3d3d3d3iIiYiHh3d4iIh4maqZiHd4h3iIiHd3iJmZiZmZmZiIiIh3iIh3eImYmZmYiHiJiIiIh3iId4iZmZmYiIiHd3Z3iYiHd3iZmZiHd3d3d2ZneIh3d3eIiIh3d3dmZ2ZWd3d3eIh3iHZnd2VVZmZ3d3d3iHd2ZoiHZmZmeIiHdmZmZmeId3Z3ZUVniIiIiHd3d3d3h3d3ZUVmeIh2ZniHd3d3d3d3d2ZmZniHeIiHd3iIiIiIh3d3Znd4iHd3d3d3d3iIiYiHd3eIh3d3h3d3d3d3d3d3d3d4iHd3d3d3d3ZmZ3d3d3d4iIiHd3eJqrqYd3d3d4iHiZmZmZmqmZmaqYdmeHd4h4iZmZqqqqmYd3ZVZneId3eIh3iIh3d2Z3d3iHd4d3d3d3eId3ZmZ2Z3d3eIh3d3Zoh3ZVRWiIeIdmZ3d3d3d3hVVVZmd3dmZmVVVmVmZnd3REVnh3d4iHd3d3d3d3d3eFZmZ4iId2d4d3d3iId3d3d4iIiHd4d3d3eIh3eIh3d3d4iYh3iIh3Z3d3d3d3eIh3iJiHd3d3d3d2ZmZmd3eHeIqZh3d3d3dnd2d3d3eIh3eIh3d3d3iIiHdmVmd3eId3iHd4iIiIiHdmRFZ3d3d3eIiJmZmZq6mHdmeHh3h3d3iZqZiIdmZ3d3d3iHdmZmd3dmZ2VVZ3d3eIiIiHd3d3hmZVZniHd3dmZmZmZmZmZnRFZ3d3d3ZmZnd3d3d3d3h2d3h3d4iId3d3d4iHd3d3eJiIiIiIiId3d3eIiHd3d3d3d3d3d3dmd3d3d3d3d3d3eHd2d3d3d3d2ZmZneHd3eIh3d3d3d3d3d4iHd3iId3h3Z3dmZmZmd3eIh2Z3d3d4dmZmZmZmZmVVVnd3d3d3eZiHZVZmZlVFVmd4iId3d3d4iHZmZmd2ZWeIdneHdlVnZnd3ZVVWZ3d4iId3d3d3dmZlZ4iIiIh3eIiIiIiZmYZmZ5mHeJmZh3iJmZmYiIh5mqq7qYd3eImZiHd3d3d3d4mZh3d4iJmYd4iHd3d3d3d3ZmZmZmZmZmd4mHZmZmZndmZmZmZmZmZniZmId2ZmZ3ZmZmZmZmZmZniHd3ZmZmd2ZmZmZmZmZmZ3ZVZmZmZndmVVVVVVVVVUVmdmZmZmaIh2VEVVVWd2VniZiHd3h3d4eIiIdnmqhmZ3mYh2Vnd3eay6hmeJmZmYdniZmIiHdWiXVFZnd3iJqZmIiYiIiIVEVmd4iJqYh3d3iIiHd3d0VmZ3d4iIiIeHd2Znd3d3d2d4iIiId3d3d3dmZmZnd3d3ZmZmZmZmZmd4mId3dmZnZmZmZmZmZmZniZmId2ZmZmZmZmZmZmZmZmZ3d3ZmZnZmZmZmZmZmZmZmVVZmZmZ2ZmVVVWZmd4mruXZmZ3d3dVVVVWiHd5qqmGVnd3d3iHZVVWiJmYiIiHZmZVZneJmGeaqpmXZVVWZmZmZmZmZmaau7p2VmZmZmZmZmZmZmd37cl2ZmZmZmZmZmZmZmZnd5mqmHZmZmZmZmZmZmd3d3eId2ZmZmZmZmZ2ZmZmZnd3d3ZmZmZmZmZmZmZndmZmZnZmZmZmZmZmZmZmVmZmZmZmZmZmZmZmZmZmVWZmZmZnZmZmZmZmZmZmZmeHdmZmd2ZmVVZmZ3d4iryoZmZ3d3dVVmZ4iHeIiKuoZVVmZmZnZmZmeKu5dnmYZ3ZmZ3h2Z3d2V6uodnd3d3d3d3dnd3aZrMuHZmZmZ3iHd3d3dmd33bl2Znd4iHdmZmZmZmZnd3ZlVVVnd3d2ZmZmZmd3d3dmZVZnd3ZmZmZ2ZmZmZnd3d3ZmZmZmZmZmZmZmZmZmZnZmZmZmZmZmZmZmVmZmZmZmZmZmZmZmZmZmVmZmZmZmZmZmZmZmZmZniIvch2d4h2ZmVWd3d3d4iGest2ZmZmZVZomYZWZ3dlerllVmZmZmVWd3VEeahmaJh3ZmZniZq1VEQ1jMp2VVeJiYmHdmZ3iGVYvKhmd3d3d3eIh3ZmZmat64ZlVVVVZnd3ZmZmZmd7l2VVVVVVVmZmZmZmd3d3dmZlVVVVVmZmZ2ZmZmZnd3MzMzMzMzMzMzNEQzNDMzMzMzMzMzMzMzMzMzNEMzNEMzMzMzMzMzMzMzMzMzMzQzM0MzMzMzMzMzMzMzMzMzM0REMzMzMzMzMzMzMzMzMzMzMzREMzMzMzNDMzMzMzMzMzMzMzRTMzMzMzNEMzMzMzMzMzM0NEdlMzMzMzREMzMzMzM0MzRERXdkM0MzMzNEMzMzMzNEQ0RUWHZDNEQzNERFMzMzM0VUREVmh2MzM0MzRFNGMzMzNFZUVVaJhjMzMzMzRnVFMzMzNEVWZUVmZEMzREMzRGREMzMzNEZmVEVVVDMzREMzNEQzMzMzRFh1VEREREREVUQ0M0MzMzQzVVeKlkMzRERVVFVEQzMzM0REVWnNt0M0RERVVVZFQzMzMzVVVr3JZURERENEVFVVZEQzM1aJi8p0NEVVRVVEVVQ1ZlVENVaf7JUzM0RERWZkVWQ0VVRERVa9t0NENEQzREZ1REMzNEQ0RpupQzREVmVEMzNUMzMzMzMzaaljMzNERVVEQzMzMzMzMzMzdmQzMzM0RFVEMzMzMzMzMzMzVDMzMzNDNERDMzMzMzMzMzMzMzM0M0REREMzMzMzMzMzMzMzMzRERERERDMzMzMzMzMzMzMzMzM0M0QzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzd3d3d3d3d4iId3d3d3d3d3d3eIiIiIiZmZmZqqqYd3d3d4mZmZmqmamZmpmIh3d3d3d3d3d3iIiIiIh3d3eIiHiHd4iHZnd4h3dniZiHeIh3d3eIh2Zld3ZWd3h3iHd4d3d3iHd3ZVZmZ3iIiYd2Z0RFZ2VWZmZmZlZmZmZ2ZlVmd3Z3eId3d3dmZ3d2ZniHiIh3eImqmHeHd3d3d3d3doiIiZiIiId3iIiHd3d3iHeId3d3iIiIiIiIh3d3d3d3d3d3d3d3d4iId3d3d3d3d3d3eIiIiIiZmZmZqqqYd3d3d4mZmZmqmamZmpmIh3d3d3d3d3d3iIiIiIh3d3eIiHiHd4iHZnd4h3dniZiHeIh3d3eIh2Zld3ZWd3h3iHd4d3d3iHd3ZVZmZ3iIiYd2Z0RFZ2VWZmZmZlZmZmZ2ZlVmd3Z3eId3d3dmZ3d2ZniHiIh3eImqmHeHd3d3d3d3doiIiZiIiId3iIiHd3d3iHeId3d3iIiIiIiIh3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3dnZnd3d3d3d2ZmZmd3d3d3d3d3dmZmd3eIiHd3d3dnd3iZmZmau6mYiIiIiGZneImZiIiHeJiHd3d5mZh3ZneIiIh2ZmZ2ZmZnmruph3VWVniId3dlVWeIiIh2Znd1VVVnh3d3Z3d3d2Znd3dlWHd4h3dmVVZ3dlZnd2ZWeIiJiHZmZnd4iIiIh3ZmVVZpmHdmd3d3d3d4iIiImId3eIiHd3d3eIiIiImqqYd3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3dmZmd3dmZnd3Z3d3dmZnZmZmZmZmZnd3d2Z3d3d2VVZVVVVVVWZ3ZmZmZmZnZVZmZndmZlVmdmZmZmdmZ3iqmHiZiJq6h2Vnd3d3d2eJmpiId3iaqZd3iHd1V4iIh4iIiIiIiIiImIh1V4h3iJmHZ3d3d3d4mYh3iHd2Z4iHdmZ3d3d3d3d2ZmZ3eIh3d3d3d3d3d3d3d3d3d3iIh3d3eIh3d3d3d3iIiIiIiIh3d3d3d3d3d3iIiIiHd3d3d3d3d3d3d3Znd3d3Z3d3d3d3d3d3d3dmd3d3d2d3h3dmVVZmZmZVVWZ3d3dndmZmVERVVmZlVURFZmZmZ3eIhlVURERVRDNFVWd3d2ZmZmZmZmZnd2ZmZVZmZmZmeJqZqYiId3d3h4iamamHaJmZmYmZiJmImpiamZmpmZmIiJiIiIh3d3d3iZmru6qoiIiZmId3d4d3d3eIiImZl3eIh3eHd2ZmZmZnd3iIiId3d3d3d3d3d3d3d3d3d3d4d3d3d3dmd3d2ZmZmZmd4l3d3ZmZmZmZmZmZmZnd3d4iId3ZlVVVVVmVVRFZ3d4iId3d2VERERVVURERFZ3d3d2Z3dndlVWZ2ZUVWd2dmZmmZmYmZmYh3d3d3iJmIiZmXZmVnmqqqqZmaqqqpdlVWaIiJmHd5qqiIiaqYd4mqiIeIiYd3dmd3d3d3d3iIiZmWZmZmZmZ3d3ZmZnd2Zmd3dmZmZmZmZmZmZmZmd3d3dmd3d3d3d3d3d3d3d3d3d3d4d3dmZmZmZmZmZmZmZmd4mHd3dmZmZmZmZmZmZnd3d4h3dmZlVVZmZmZlVVZmZ3eHd3d3dni8uYiryoZmd3d3d3h3eIdmi7qJzKZmd3d3d3qYmYdmZmZ4mZdmZmZomYidy5dmZmVmZmZmZlZWZnibyHZVZmVVZlZmZmZmZmZmZmVVVmZmZmZmd2ZmZmZmZmZlZmZmZmZ3d3dmZmd2ZmZmZmZmZmZmZmZmZmZmd3dmZmd3d3d3d3d3Znd3d3d3d3d2d3d3ZmZmZmZmZmZmZmd2Z3d3ZmZmZmZmZmZmZmd3d2ZmZmZniId3d3d4iHZmZmZnZmZ3eJq8uXiby5h2ZmZmaIh3ZmVnm8qIvLh2VmZnd3Z4iHZmZmeJqodlVVVniYd8uodmZ3d3d2d3d3d3ZmeatmZmdmZmd3Zmd3d2Znd3ZVZmZmZmZmZnd3dmZmZmZmd2ZmZmZmZ3d3ZmZmd2ZmZmZmZmZndmZmZmZmZnd3dmZmd3d3iIiId3d3d4iIh3d3d2d3iHd3d3d3d3d3d3d4d2Z3d3Znd3Zmd3d3dmZnd3d3d3h3ib3KiIdnib3sl3d3d3d3d3jNpVVmZVV822Znd3eHdmZmebuFVVVpuYZ2Zmd3VVVVZmVnioZniGVVVVVVVYd4mHd3dmd3d3dndmeIh3dVVVVmZmZmZmZ3dmZmZVVEVUVWZmZmZnd3d3d3d3dmZlZmZmZmd3d3ZmZmd2ZmZmdmd3d3d3d2ZmZmZ3d3d3ZmMzMzMzMzMzMzMzMzMzMzM0RDNDMzMzMzMzMzMzMzMzMzM0RDMzMzMzMzMzMzMzMzMzMzM0QzMzMzMzMzMzMzMzMzMzMzMzQzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzNEQzNERDMzMzMzMzMzMzMzMzRmVERWdkMzMzMzMzMzMzMzMzWKhER6t0MzMzMzMzMzM0RDMzSMtkSttjMzNEMzMzMzMzQzRDNYqFaqZDM0M0MzMzMzMzQzMzRFeHiWRDMzMzMzMzMzM0QzM0REV2Z0REQzM0QzMzM0MzQzNEREV1VkNERDM0MzMzNVVURDREMzRDRDMzRENFREQzRnZlZUREQzMzQzM0RERXVWVDaaqIhlVERDM0REM0RFVod5mHru2mVERVRERERERERURFWM78d2ZUNDRFVURERERFVUNERFZnRDM1ZkNFVVVERFVVVDR3VDMzMzRomFMzRFZUNGZEQzR4dkQzRFZndTNDM0QzM0QzNERGZmVUZ3d2ZDMzMzMzMzMzMzM0RWZ2VUREQzMzMzMzMzMzMzMzM0RVQzMzMzMzMzMzMzMzMzMzMzM0MzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMziHd3d3d3iIiIiIiIiId3d4d3d3d3eIiIiIh3iIiId3eHd3d3iHd4iIiIiIiIiId3d3d3eHd3d3iIiIh3d3iIh3d3d3iHZlVmd3d3eIiIiId3d3d3dmZmVVVmd3d3d3ZmZVZ3d3ZmZmZmZmZVZ3d3d2Z3iIZVZ3d3ZmZ3d2ZmZ3eIiId2Zmd3Zmd3iIiHZmZmd3d3d3d3d3d3Zmd3d3d2Znd3d3iIiId3d2Znd2ZmZmZ4iIh3d4iIh3d2ZmZmd3d3iHd3d3d3iIiIiIiIiId3d4d3d3d3eIiIiIh3iIiId3eHd3d3iHd4iIiIiIiIiId3d3d3eHd3d3iIiIh3d3iIh3d3d3iHZlVmd3d3eIiIiId3d3d3dmZmVVVmd3d3d3ZmZVZ3d3ZmZmZmZmZVZ3d3d2Z3iIZVZ3d3ZmZ3d2ZmZ3eIiId2Zmd3Zmd3iIiHZmZmd3d3d3d3d3d3Zmd3d3d2Znd3d3iIiId3d2Znd2ZmZmZ4iIh3d4iIh3d2ZmZmd3d3eIiId3d3d4iJmIh3iIiHd4iIiIh3d4iIiZmIiIiIiHeIiIiId4mZmIiIiIiIiJmIiIiIh2ZniZmZmZqqmZmYiYiIiHd2Z3iIiIiaqZiIiImIiIh3eIiHZmd4iIiIiImZdmd3d3iIiId3iId2Z3eIiIiIiHd3h3d3iZmYdmZniIiIiHd3d3ZmZ3d3eId3ZVRVd3d3d3d3d3d3eIiIiJh2VHiIiIiIiId3d3eIiIh3d2Z3d3eJmHd3d3d4mZiIiId3d3d3d3Z3d3d3d4d3d4iId3d3d3d3d3d3d3d3d3d3iId3d3d3Zmd3d3ZmZ3Z3eIiHd3d3dmVWZndmZnd3d3d3d3d3d3ZlVVVWd3d3dndnd3d3d3d3d2ZVZniId3iYd3ZnZlZnd3d3Z3Znd3ZniId3eHd2ZmeHh3d3eId2ZlZmZmdmZmZmZnd3d3d3d3d2ZVVWd2Z3d3d3d3d3d3d3d3ZmZnd3d3d3d3d3d4iIiIiIh3d3d3d3d4iId3dneIh4iIiYd3d3d3eId3d3d3h3d3iId3d3iId4d3d3d3d3d3d3iIh3iIh3iIh3eHiId3d3d3iHd3h3d3iZh3d3d3d4iHd4iHd3iIiImGZmd3d4h3iId3h3d3iJmpl2ZWZnd3d3iZqpZmd3d3iIh3dnd2ZmeIeIiHd3d3d3d3d4iIdmZlVWZnh3iIh3dnd3d3d3d3iHdlVWiIiIiIh3d4iHd3d3iJmXZXd3d3d3d3iJmId3iZmqqqp3d3d3d3Z3iJqpiIiIiZmZd3d3d3h3d2ZmZmZmZmZnd2d3d3d3d3dmZmZmZmZmZndmZnd3d3ZmZmZmZmZmZmZmZmZmZlVmZmZmZmZmZmZmZmZmZ3ZmZVVVZmZmVVZmZmZ3d3d3dmZVRVVVVVVVVmd2ZmZmZmZlVVVmZlVFZmZmZmZmZmZmZmZmZmdmZVZ4dmZmZmd3dmZnd2ZmZmZlVVVUd3d3d3Znd3d3ZmZmZmVVRHd3d3dmZmd3d3ZmZmZlVVV3d3d3dmZmd3d3ZmZmZmZmd3d3iIiHd2ZmZmZmZmZnd3d3d3d3d3dmZmZmZmZmZnd3Znd3d3d2ZmZmZmZmZmZ3d2ZmZlZ3dmZmZmZmZmZmZ3d3d3d3eKupd3dmVVZmZnd3d3d3iZiJu7qYiHdlVniIeIiHd3eIh3iYiImrmIh3d3d3dnd3ZmZnd3d3eJqqqYh3d3d3d3d3d3d2ZmZmirzLd3d3iId3d3d3iId3d3d4rHd3d3dmZnd3d3d3d3iaqqp3d3d3dmZnd3d3d3d3iIiId3d3d3d3d2ZmZmZmZmZnd3d3d3d2ZmZmZmZmZmZmZnd3Znd3ZmZmZmZmZmZmZmZmd3d3d3d3d2ZmZmZmZmZmZnd3d3dmeay5h3d2ZmZmZmZ3d3dmZmZ6zLqYiId3ZlVVd3iId3d3d3mZiIm8qHd2Z3eId3iHd3d4iIh3ec3JmZh3d3d4h3iIiHd3ZmZnm93bdmZmZmZmd3d4iYh3dmZ4rHd3d3ZmZmZmZ4h3dmVVVVZ3d3d3dmZmZmZnd3d2ZVVmd3d3dmZmZ2ZmZmZmZmZnd2d3d3d2ZmZmZmZmZmZmZndmZ3d3dmZmZmZmZmZmZmZmd3eHebuoh3d3ZmZmZmZmZmZ3d3eKy5eId3d3iHZmZmZ3d3d2Zmm7hmiHZmZ4h2ZWztqHd3iHeJmHiImGVWd2ZqmHeImrqpmGZmZ5qoZVVWZmZmZ4mZmIiZmIh2aJuoZodmZmZmdneId2ZmZmZmeaqHd3d3ZmZmZmZmZmZmVVVWd3d3d3dmZmZmZmZmZmZVVmRERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERGZERERERERERERERERERERERZqERERERERERERERERERERERGmYREREREREREREVEREREREREWIhVREREREREREVEVERERERERIl1RVZkREREREREVEREREREREdVRVZ0REREREQ0RDM0RENDM0VVREZlRDMzMzMzQzREREREM0RERGVVREMzMzMzMzREVFVlQzQzRpmFREQ0MzMzM0RGVEVlRERDRHrMZEREMzMzRERFVFREREREREWuymVEMzREVlQ0VVREVUVVRDNIvvllUzRVVUM0VURVZUREQzMzW/+2ZDRERDMzREVmREQ0RURDNIvKqEMzMzMzMzRUMzRFZ2REMzSJ7YMzMzMzMzMzM0RFRURDMzM1i4MzMzMzMzMzMzRFRERDMzMzNVMzMzMzMzMzMzM0RDNDMzMzMzMzMzMzMzMzMzMzREREQzMzRDMzMzMzMzMzMzMzNERERDM0REMzMzMzMzMzMzMzM0M0QzMzRDMzMzMzMzMzMzMzMzMzMzMzMzd3dmd4iJmZmYd3dnd3d4iXd2ZneImZmaqYh3ZomZmYh3d3d4iJmpmamId2Z4mYiHd3iIiIiZiIh3d4h3d2ZmZoiZmYiIiIiJdmZ4h2ZURVaIiIiYd3iYdlVmZ3d2ZmZmd3d3d4d3d3ZmZnd3d4iIiGZmVWd3h3ZVVmeHd4maqqlmZmZ3d3ZURXd3iIiIiJmYd3dmZmZVVVVmd4iJiJmqqWZ3d3dmVFVnd2d3eKqpiJhmZmZlRFVmeId3Z4iZmHd3d3dmd4iJmZmYd3dnd3d4iXd2ZneImZmaqYh3ZomZmYh3d3d4iJmpmamId2Z4mYiHd3iIiIiZiIh3d4h3d2ZmZoiZmYiIiIiJdmZ4h2ZURVaIiIiYd3iYdlVmZ3d2ZmZmd3d3d4d3d3ZmZnd3d4iIiGZmVWd3h3ZVVmeHd4maqqlmZmZ3d3ZURXd3iIiIiJmYd3dmZmZVVVVmd4iJiJmqqWZ3d3dmVFVnd2d3eKqpiJhmZmZlRFVmeId3Z4iZmHd3d3d3Z3d3d3Z3h4mYd3d3d3d3Znd4iIiYiJmIh2ZomYh3d3d4eIiIiIiYmZmHZ3iId3eJmZmZqqqZiZmaiHd2Znd3d4d3iamYh3eIiHdmVVZ3iId3dmd3ZmZnZmZVZ3dmiJmYiIiHh3ZmZneId3d4iJmYd3d3d3d3dniZqod4mZmId3ZmZ4dlZnd3iIh3eIiJh4d2Z3dlVVVWZ3iIh3d4mYmZmYh1VERFZniJmHeImalmd3d2VUVVZmZ4iIh3d4mZZ2Zmd3d2d3d3eImYd3d3d3dmZnd3Znd3d3eJmHZmZ4h3d3ZmZmd3d3eJmJmHZniYd3dmZmZmd3eIiIiImqqZiHZ3d3iZiHd4iId3iIiamYh2Z3d3iqqYiIiIeImZq7qXiHd3iIdmd3Znh2ZniIiId1VmVnh3d1RWZ3d3iJmXd3iIh2Z3Z4h2ZVZ4d3eamHiId3ZmZmZmVWeZh2d3iIdmeHd3d3dlRERFZmZ3d3iJh3hnd3dmZnd3d3iHd3eImYdmZndmd3d3Z3d3d3d3d3d3d3d2Znd3ZmdmZ4h3iYd3Znh3d3dmZmZnd3eId3iHd4iZd3Z2ZmZmZnd3h3d4mJmaqYd3d3ZmZnd2Z4h2Z4mIiaqIdmdmZnZmZVaJh1eZh4irmHiIiHd3dmVmZmiZmId3eJiHd3eIh2VWd3ZmZmZmZmeaqqqYiIdmd4d3dmZVZ3Z3y6qqmZmHZmZmd3d3d2Z3dph3d3d2VmeIiId3d2ZmeImZiIiIdmeIh4iHiId3eImZdmZmZnd3Zmd3d3d3d3d3dneIh3d3ZmZmZmd3eIdmZmZ3d4iHdmZmZmZmd3Z3dmZnd3dmZmZmZmZmZnZ2Z3ZmZ3dmZnd2ZmZmVVVnd3Z3Zmd3d2i924dmZVVEVlVnd3eId4d2dneIeIdlVWd3d3d2Zoh3iYd3dmd2ZmZ4dmZmZnZmZ4mIiHd2VDRneIiIh2ZmZ3iJmZmZh3eIh3ZmZmdmVoiIiIiId3iIiHd2ZmVWZlWqmZmZh3iIiIiIh2ZmZ3h2iZq6mHd2ZmZ3d3Znd3d3doiZmYd3ZmZmZmZ3d3d2ZmZ3eIiIiHZWZmZmZ3dnd2Zmd3d3eIdmZmZmZmZmZmdmZndmZ3d2ZmZlVVRWd3iJh2Znd2Z3h3Z4rMplV4iJh2d3d3d3Znd3aKupd2ZmZmd2Znd3d3eId5u6dVVmZVVVVVVmZ4h4h2isuERWVWZmZmZmZmeIh3eL2nVmZmZmZmZlVXd3dneb3JZVZndmZmVVVWZ3iImr3aZVZmd4d2ZmZmZneImamHZmZmZmd2Zmd3d3Znd4mId2ZmZlVmZmZmZmZmZ3ZmZmZnZlVVVWZmZmZmVmd2ZmZmdmZmZmZmVmZmZ3h3ZmZlVmZmZmiJhmZneJqZhmZmZDRVVWnMupiJd3h2d3VVZmZVVVVnq7mIdmZmZmZlVFZmVURnm8uIZmZlVVREVVVmZmZmat7JhmZmd3ZmZlZmZmZ3eKu6mHZmZmZmZmVWZmZmZ73bmHd3d2ZmVVVVVmZmZ5zcqXZndnd2ZmVVVmZmZVZmZmZmZmZmZmd3d3Znd2ZmZmZmZlVWZVZmZmZmZ3ZmZmZmZlVVVVVWZmZmVWd3dmZmZmZmZmdmVVVWaJh2d2ZmZmZmZniqqYZWdmeZhmZmVDNFZVQzabuZZlVmZmVVZnd2d3Z2VXq7h2ZmZmZniry5h3iZhmm7h2ZmZmVVR3h3Z3d3d2e9ypdVVVZmZVVWZmZ4dlWLypiId3dmZlVWZmZmZmac7bmJh2ZmVVVVVmZmVURYq6h2ZmZmZmZVVWMzREQzNDMzMzMzMzMzMzMzM0MzQ0MzREMzMzMzMzMzMzMzNEM0RDRDNEQzMzMzMzMzMzMzNEMzQ0QzREMzMzMzMzMzMzMzREMzNERDNEMzMzMzMzMzMzMzREMzM0RENEMzMzMzMzMzNEQzRENDMzREREMzMzMzMzRERWVDRENDMzNEREMzNEQzM0REVVRERUMzNEMzREQzRWZDNEREVURERUM0MzM0M0Q0R6pkRVVEVURERENEQzMzM0QzR7tkRVVFREREREM0MzMzREQzRYhURVVVRERDQ0MzMzM0REMzNGZDREREMzMzM0MzMzNERDMzRWVDNDMzMzMzMzMzMzNEQ0QzRmUzMzMzQzMzMzMzMzNEREREaIZDM0MzQzMzMzMzMzRERFQ1iXVTNFQzRDM0NDMzM0RERWRHy1VURXVERENEREM0REREVlNb/GNDRXZ3dVREREREREVWZlSMuEMzNFVmZmVEREMzQzRneHm8hUVEMzRERFVUM0MzMzRVVovJZnZVQzMzM0QzMzMzMzNENr6lVmVVRDMzMzMzMzMzMzMzWe10NEQ0QzMzMzMzMzMzMzM2vthDMzQzMzMzMzMzMzMzMzNHu3QzMzMzMzMzMzMzMzMzMzM0VTMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMziHd3d3eIiZmZmZiIiId3iId3d4iIiZmJiImZqpiId3iId4iIiZqpmIiIiIiIiIh3iIiIh3d3iHd4iIdmd3eHd3iIiIh3d4d3ZnmXZneIiIiImYiIh3Z4d3eIh3iIiIiIiHdmZmd3Zmd4iHd4h3d3dodlVmZWeIh3iIiId3iHZmd2Z3ZVVneIh3eIiJmIiJiIZ2VURFZmeJmJmIiIiImZiFRFVmZmZnd4iHd3eIiIiIhVZmZmZ2Znd3d3d3d3d3d3iHd3d3eIiZmZmZiIiId3iId3d4iIiZmJiImZqpiId3iId4iIiZqpmIiIiIiIiIh3iIiIh3d3iHd4iIdmd3eHd3iIiIh3d4d3ZnmXZneIiIiImYiIh3Z4d3eIh3iIiIiIiHdmZmd3Zmd4iHd4h3d3dodlVmZWeIh3iIiId3iHZmd2Z3ZVVneIh3eIiJmIiJiIZ2VURFZmeJmJmIiIiImZiFRFVmZmZnd4iHd3eIiIiIhVZmZmZ2Znd3d3d3d3d3d3eIh3d3d3d3d3eIh3eJiHd4h4iIeIiImZmZmZiIiIiHd4iIiZiIiJmYiJmZmIiYiIiIiIiYiHiIdmVniamIiId4iIiHZ3d3d3dmd4iamHiIiImId3Z4iYhmZ4iIh3d3eIiJh2ZmZmd2Z3d3d3d3dnZYiHeIh2Vmd3ZVVWZ3d4iHd3d3dmZ3d3dmVmZ3d3iIiIZmZVV4iIdniIiHZneImZmVVFVnd4iHd4iHd3d3iJmZhVZ3eJmId3d4iIiIiIiJmZd3d3d3h3d3dnd3h3d4iId4iIh3eIh3d3d3d2d3d3iId3iJiHd3dmd3d3d3d4iIiHd4iIiJmId3eIiIh3iZiIiHiId3iIiHd3d4iIiZmId3d3d2ZmZniZh2d4dmeJiHd3iIdmZmZ4iHd3d3d3eIiId4iImZh2Z3iIiZmZmYh3d2ZmeIdmZ4h3d3d3d3d3dmd3ZmVVVWd3dmZmZnd3d3Zmd2ZmZ3d4iId3d4iIiImZiJpWeIiJmIeImYd4iIiIiJmId3d3d3d3ZmZmZmZmZmZnd2d3d3dmZmZmZmZmVWZmZ3d3dmZmZmZmZmZmZVVmZmZ3ZmZmd3dmVVVVRURFVWZmZ2ZmZlVVVURURERERWZmZmdmZlVVREVVVEVnd4Z2Z4iZZmVURFVVVVVWZ3d4iay4ZWZVVVVVVVVVZ4h3d3eJu6llZmd4iqmauZiJmYiJq6mZZlVFirzL3dqHZ3ZmZ3eImFREVnq7mbyod3d3d3d3dmZEVniIeJqpiIh3d3d3d3dmd3d3d3d3ZmZmZmZmZmZnd2d3d3dmZmZmZmZmZmZmZnd3dmZmZmZmZmZmZ3d2ZmZ3d2ZmZmZlVVVURHq5ZVVVZndmZlVVVURUQ0SM64ZmZmZ3ZlVVREVVVERXiZiHZmZmiHZ4h1Vnd2ZWZ3d3d2VVVWZmiZdVV3d3dmZmZmZmZmVmZnZURVZmZnd3d2Z3dmd3iZmJqYZmZVZ4iJmqmHdmZqmZmqqHZmZnd3d3d2ZmZmZ3iJmXdmZ3d3d2ZmZmZmZmd3d3d3d3ZmZmZmZ3iHd3d2d3d3dmZmZmZmZmZ3h3d3d3dmZmZmZmZmZmZndmZmZnd2ZmZmZmZnd3Zmd3d3d2Z3dmZlVniZmaunVniHZnd3d2ZlVoqql3mqhmeId2ZmZmd3d4iZmXeJh2Z3d3dmZ3iWeZmJmqh3d3dmZmZmZmZ4iJl4m6hmZmZnd3ZmZmZmZmmZvcl3ZmZlZmd3d3d2ZlVs3KiIh3ZmZmZ3d3dmZmZmaYd3d3d3d2ZmZmZmZmZmZmd3d3d3d3ZmZmZmZmZmZnd2d3d3dmZmZmZmZmVWZmZmZ3dmZmZmZmZmZ3dmZnZmZ3ZmZmZmZ3d3iYh3Zmd4iId2ZmZniJmamb3JdURWZnd3dmZniau5h3q7h2VVVWZmZmZmiZmrqYeJl3d3dmZmZ3mmeIdmmqmHd3ZmZmZmZWZ5mIh4q7h2ZmZndmZVVWVVVWiJvKdmZmZVVVVVVVVVVVVbzJhmVWZmZmZmZ3ZmZmZmapd2ZWZmZmZmZmZmZmZmZmd3d3d3d3ZmZmZmZmZmZnd2d3d3dmZmZmZmZmVWZmZnd3dmZmZmZmZmd4h3d3d3d3ZmZmZneJmZmJvKZWd3d4h2ZmZ5qpd3d2WapkRVZmZmZmZ5uoZnd2VquWVVVWZmZlZmmqmaiImIqoZmZmZmZniWeIdmZ6uXZ3d3eHiIh2VVeJh2VquodmZ3d3Z3dmVUVVdmV6uXZmVVVmZmVVVVVVVVaLuWVWZmZmZmZ3ZmZmZmbNuGZmZmZmZmZmZmZmZmZmMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzQzMzMzMzMzMzMzMzMzMzMzM0RDMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzRDRUQzM0MzMzMzMzMzMzMzNFVUmFRDMzMzNEMzMzMzMzNERWZGuUQzMzMzMzMzMzMzMzRmZVRKpjMzMzQzMzMzMzMzM0Z3ZUSbgzNEM0QzMzNDMzMzM1mXUza8UzRVQzMzMzRUMzMzM1umRDSXQzRFRDMzMzRUMzMzM2zFQzRlQzRDMzMzMzRUMzMzM0iFRDNEMzNDMzQzM0VlMzMzVERVhTMzMzMzM0ZDM1Z3MzM2ZURJt0MzMzM0Q0dURGd3MzNWZUSqpUREREQ0RFVVZmZVMzVmVlu6VERWZ2VDRmQ0REQ0M0ZkRbqkNERFVmVUNEMzREREM1ZUXLpDNEQzNEREMzMzMzMzNVZH3LMzREQzMzMzMzMzMzMzNFSv6zMzNEREMzMzMzMzMzMzNFzukzMzM0QzMzMzMzMzMzMzSO/WMzMzMzMzMzMzMzMzMzMzWbpDMzMzMzMzMzMzMzMzMzMzNVMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMz"):null;
 const link=standardRefs.size?beamLinkMatcher(standardRefs,cache):null;
 const geometry=standardRefs.size?[
  burst,boardMatcher(standardRefs,cache,verifyShape),
  house,
  ajimMatcher(standardRefs,cache),hyperMatcher(standardRefs,cache),
  angelMatcher(standardRefs,cache),drillMatcher(standardRefs,cache),
  cypherMatcher(standardRefs,cache),specMatcher(standardRefs,cache),
  posture,temMatcher(standardRefs,cache),
  jet,balMatcher(standardRefs,cache),deltaMatcher(standardRefs,cache),
  raidenMatcher(standardRefs,cache),projectionMatcher(standardRefs,cache),
  arcDeploymentMatcher(standardRefs),link,wristMatcher(standardRefs,cache),
  pairMatcher(standardRefs,cache),sphereMatcher(standardRefs,cache),mobileRimMatcher(standardRefs),
  scytheMatcher(standardRefs),returnMatcher(standardRefs,cache),separationMatcher(standardRefs),releaseMatcher(standardRefs)
 ].filter(Boolean):[];
 // Pair products are needed only for signatures chosen as neighbours. Cache
 // them inside this scanner; user packs may have many examples of one move.
 const gram=new WeakMap();
 function product(a,b){
  let row=gram.get(a);
  if(!row){row=new WeakMap();gram.set(a,row)}
  if(!row.has(b))row.set(b,seqDot(a,b));
  return row.get(b);
 }
 function test(q,rank,at){
  if(!q)return;
  let top=-1,label='',other=0,support=-1,third=-1,bestRef,combined=-1,opposition=0;
  for(const [move,signatures] of refs){
   let first=-1,second=-1,last=-1,ref,v2,v3;
   for(const v of signatures){
    const score=seqDot(q,v);
    if(score>first){last=second;v3=v2;second=first;v2=ref;first=score;ref=v}
    else if(score>second){last=second;v3=v2;second=score;v2=v}
    else if(score>last){last=score;v3=v}
   }
   // Cosine against the normalized mean of three different performances.
   const norm2=v3?3+2*(product(ref,v2)+product(ref,v3)+product(v2,v3)):0;
   const mean=norm2>1e-6?(first+second+last)/Math.sqrt(norm2):-1;
   if(first>top){
    other=Math.max(0,top);opposition=Math.max(opposition,combined);top=first;
    label=move;support=second;third=last;bestRef=ref;combined=mean;
   }else{
    other=Math.max(other,first);opposition=Math.max(opposition,mean);
   }
  }
  const gap=top-other;
  if(!label||top<.355||gap<=.055)return;
  // A simple crouch or limb recall can match the beginning of House.
  // Only a strong, complete visual replay may independently corroborate
  // a launch. Weaker matches need the paired physical evidence below.
  if(label==='バルシリーズ／ハウス'&&
     (top<(standardRefs.has(label) ? .765 : .67)||seqPart(q,bestRef,0,7)<.53||
      seqPart(q,bestRef,7,16)<.62||seqPart(q,bestRef,10,16)<.57))return;
  // A melee strike throws sparks over both shoulders. S核 is the sole
  // class for this machine, so an apparent margin over absent rivals is
  // meaningless. Require the actual rising plume (coneMatcher), or
  // strong agreement that continues after the bright impact.
  if(label==='グリスボック／S核'&&
     (top<.60||seqPart(q,bestRef,7,16)<.50||seqPart(q,bestRef,10,16)<.37))return;
  // A forward dash and either forward RW share the same starting
  // motion. Require support in the follow-through even for a small
  // personal pack that has no calibrated thresholds of its own.
  if(label==='ライデン／前スラ'||label==='ライデン／前ビ'){
   if(top<.50||gap<.08||seqPart(q,bestRef,7,16)<.46||
      seqPart(q,bestRef,10,16)<.42||support>=0&&support<.43)return;
  }
  // A small personal pack may have exactly two different recordings of
  // each forward RW. Require both to agree, plus the slide/standing rival.
  const pair=!standardRefs.size&&third<0&&other>0&&gap>=.105&&top>=.50&&support>=.48&&
   (label==='ライデン／前スラ'||label==='ライデン／前ビ')&&
   refs.has('ライデン／前スラ')&&refs.has('ライデン／前ビ')&&
   refs.get(label).some(v=>v.source!==bestRef.source)&&
   refs.get(label).every(v=>seqPart(q,v,0,7)>=.39&&seqPart(q,v,7,16)>=.48&&
    seqPart(q,v,10,16)>=.44&&q.first>=v.first*.67&&q.first<=v.first*1.5&&
    q.last>=v.last*.67&&q.last<=v.last*1.5);
  // A small ring or an isolated arm animation can have a similar phase but
  // cannot explain the extent and duration of the reference contour.
  if(q.total<bestRef.total*.49||q.total>bestRef.total*2.5||q.last<bestRef.last*.40||q.last>bestRef.last*2.5)return;
  const limits=thresholds[label];
  let direct=top>=(limits?.[0]??.61)&&gap>=.065&&(top>=.685||support>=.56);
  const group=support>=.285&&third>=.25&&combined-opposition>.062;
  if(!direct&&!group&&!pair)return;
  if(label==='ライデン／しゃがバズ'&&(q.lateral>.012||top<.69))return;
  if(label==='ライデン／大バズ'&&top<.67)return;
  if(label==='バルシリーズ／ERL設置'){
   // The hand gesture can occur during recall. A deployment also needs the
   // asymmetric departing limb, or the low trajectory of the foot release.
   if(bestRef.low>.52){
    if(q.low<.49||seqPart(q,bestRef,9,16)<.53)return;
   }else if(Math.abs(bestRef.lateral)>.065){
    if(q.lateral*Math.sign(bestRef.lateral)<.063)return;
   }else if(top<.78)return;
  }
  if(label==='ライデン／大バズ'||label==='ライデン／しゃがバズ'){
   // Turning or a light shot can reproduce the starting pose. Confirm both
   // the expansion and its continuing trajectory relative to the reference.
   if(q.strike<bestRef.strike*.68||q.tail<bestRef.tail*.65||q.last<bestRef.last*.70||
      q.strike<q.quiet*1.6||seqPart(q,bestRef,10,16)<.56)return;
  }
  const twoShots=label==='サイファー／空中2段攻撃';
  const pre=seqPart(q,bestRef,0,7),post=seqPart(q,bestRef,7,16);
  // With just one example a near-identical warm-up can dominate the
  // overall score. The release must hold up on its own.
  if(support<0&&(top<.75||pre<.45||post<.63||seqPart(q,bestRef,10,16)<.55||post<pre-.22||
     q.first<bestRef.first*.48||q.first>bestRef.first*2||q.last<bestRef.last*.48||q.last>bestRef.last*2))return;
  direct=direct&&post>=(twoShots ? .60 : .48)&&pre>=(twoShots ? .45 : .30);
  if(!direct&&!pair){
   if(!group||pre<.195||post<.30||seqPart(q,bestRef,10,16)<=.21||
      q.last<=bestRef.last*.42||q.last>bestRef.last*2.2)return;
   const agreement=.37*top+.43*combined+.10*pre+.10*post+.20*Math.min(.20,gap);
   if(agreement<(limits?.[1]??.445))return;
  }
  const previous=rank.get(label);
  if(!previous||previous.score<top)rank.set(label,{move:label,side:'self',score:top,at});
 }
 let lastRide=-Infinity,lastWindow=-Infinity,lastHouse=-Infinity;
 // The late ring stack is visible even after the notice has disappeared.
 // Require two wide horizontal ridges before discounting a rapid volley.
 function ringStack(rows,t,cache){
  let frames=0;
  for(const row of rows){
   if(row.t<t-.13||row.t>t+.36)continue;
   const g=cache.read(row.raw).gray;
   let n=0,last=-1,best=0;
   for(let y=13;y<=32;y++){
    let width=0,peak=0;
    for(let x=41;x<=70;x++){
     const k=y*112+x;
     width=g[k]-.5*(g[k-224]+g[k+224])>40?width+1:0;
     peak=Math.max(peak,width);
    }
    if(peak>=9&&y-last>=3){n++;last=y}
    best=Math.max(best,peak);
   }
   if(n>=2&&best>=14)frames++;
  }
  return frames>0
 }
 function onset(event,end,rows){
  if(event?.move==='バルシリーズ／ハウス')lastHouse=event.at;
  if(event?.move==='バルシリーズ／ラピッド'&&event.at-lastHouse>=1.8&&event.at-lastHouse<=3.45&&
     ringStack(rows,event.at,cache))return null;
  // A board that reappears after contact belongs to the original ride.
  // Do not turn that continuing trail into a second attack. The scanner
  // and this short history are discarded at a seek, round or view change.
  if(event?.move!=='テムジン／サーフィンラム')return event;
  if(event.at-lastRide>1.5||event.at<lastRide-.65)lastRide=event.at;
  else if(event.at-lastRide>.65)return null;
  return event;
 }
 return (rows,supplement)=>{
  if(rows.length<13||!refs.size&&!previousFilms.length)return null;
  const motion=read(rows),end=rows.at(-1).t,rank=new Map();
  if(end<lastWindow||end-lastWindow>1.51)lastRide=lastHouse=-Infinity;
  lastWindow=end;
  for(let i=motion.length-7;i>=5;i--){
   const f=motion[i];if(!f)continue;
   if(end-f.t>1.015)break;
   const seq=seqWindow(motion,i);
   if(!seq)continue;
   for(const scale of [1,.77]){
    const raw=seqSlice(motion,i,scale,seq);
    if(raw){
     if(refs.size)test(seqEmbed(raw),rank,f.t);
     if(scale===1)filmCompare(previousFilms,raw,rank,f.t);
    }
   }
  }
  if(field)rows=field(rows);
  let special=null;
  current=motion;
  try{
   for(const method of geometry){
    const found=method(rows);
    if(!found)continue;
    // Tonfas passing across a jumping BT or C produce the same paired
    // highlights as the initial thrust. Also require the timed movement
    // of the rider's body and its follow-through in the contour sequence.
    if(method===jet&&found.move.endsWith('／ライダーキック')&&
       !posture?.supportsKick(rows,found.move,found.at)&&
       !verifyShape(found.move,found.at,.445,.375,.58))continue;
    if(special&&special.move!==found.move)return null;
    special=found;
   }
  }finally{current=null}
  // The crossing legs and the first, broad pulse of a line attack
  // can fall between samples. Reuse the two offsets only in the absence
  // of a primary result. Disagreeing supplemental moves have no winner.
  if(supplement&&house&&!special&&!rank.size){
   let extra=null,conflict=false;
   const age=end-rows[0].t<1.41?1.215:1.015;
   for(const offset of [1,2]){
    const lane=supplement.filter(r=>r.houseShift===offset);
    if(lane.length<9)continue;
    const view=field(lane);
    for(const found of [house(view),link?.(view)]){
     if(!found||end-found.at>age||found.at>end+.04)continue;
     if(extra&&extra.move!==found.move)conflict=true;
     if(!extra||found.at<extra.at)extra=found;
    }
   }
   if(!conflict)special=extra;
  }
  const ice='エンジェラン／氷結ショット';
  if(standardRefs.has(ice)&&rank.has(ice)&&rank.get(ice).score<.875&&!iceHull(rows,rank.get(ice).at))rank.delete(ice);
  if(burst?.confirmStar){
   const label='フェイイェンKn／ハイパー化';
   const confirm=e=>e?.move!==label||burst.confirmStar(rows,e.at);
   if(!confirm(special))special=null;
   if(!confirm(rank.get(label)))rank.delete(label);
  }
  if(special&&!rank.has(special.move)){
   if(rank.size)return null;
   return onset(special,end,rows);
  }
  const [best,other]=[...rank.values()].sort((a,b)=>b.score-a.score);
  return !best||other&&best.score-other.score<.06?null:onset(best,end,rows);
 };
}
// Protect auxiliary shape checks too. The saved contour uses its own
// smaller common aperture. Extend only playfield samples at the boundaries
// to avoid adding a horizontal ridge at the edge of the excluded strip.
function actionField(machine){
 const screened=new WeakMap(),arms=machine==='バルシリーズ';
 const line=4*112;
 function pad(a,start,end,x1,x2){
  const first=start-1,last=end+1;
  for(let y=start;y<=end;y++){
   const t=(y-first)/(last-first);
   for(let j=4*x1;j<4*(x2+1);j+=4){
    const a0=first*line+j,a1=last*line+j;
    const u=Math.max(a[a0],a[a0+1],a[a0+2]),v=Math.max(a[a1],a[a1+1],a[a1+2]);
    const k=y*line+j;
    a[k]=a[k+1]=a[k+2]=Math.round(u+(v-u)*t);
   }
  }
 }
 function field(raw){
  let a=screened.get(raw);
  if(a)return a;
  a=new Uint8ClampedArray(raw);
  a.fill(0,0,9*line);
  pad(a,47,50,30,46);
  pad(a,47,50,51,60);
  pad(a,47,50,65,81);
  pad(a,37,39,0,21);
  for(let y=49;y<61;y++)a.fill(0,line*y+4*82,line*(y+1));
  if(arms)for(const x of [22,71]){
   pad(a,25,32,x,x+18);
   pad(a,37,43,x,x+18);
  }
  screened.set(raw,a);
  return a;
 }
 return rows=>rows.map(r=>({t:r.t,raw:field(r.raw)}));
}
// Complementary geometric evidence when the camera starts after the wind-up.
// All tests use unsigned contrast or edges. No machine colour is required.
function radialEvidence(gray,edge){
 let peak=0;
 for(let y=17;y<49;y+=2)for(let x=32;x<80;x+=2)peak=Math.max(peak,gray[y*W+x]);
 if(peak<95)return {count:0,score:0};
 const high=.76*peak,sharp=.20*peak;
 let need=0;
 for(let y=16;y<49;y++)for(let i=y*W+32;i<y*W+80;i++)if(gray[i]>=high&&edge[i]>=sharp)need++;
 if(need<49)return {count:0,score:0};
 // Accumulate oriented ridges, then count distinct spoke directions.
 let score=0,loc=null;
 for(let cy=32;cy<=46;cy+=2)for(let cx=50;cx<=62;cx+=2){
  const strength=new Float32Array(8);let count=0;
  for(let n=0;n<48;n++){
   const dx=Math.cos(n*Math.PI/24),dy=Math.sin(n*Math.PI/24);
   let sum=0,outer=0,total=0,first=0;
   for(let d=5;d<=22;d++){
    const y=Math.round(cy+d*dy),x=Math.round(cx+d*dx);
    if(y<15||y>50||x<25||x>86)break;
    const p=y*W+x,off=Math.round(2.8*dx)*W-Math.round(2.8*dy);
    const v=gray[p];
    if(v>high&&v-.5*(gray[p-off]+gray[p+off])>sharp){
     sum++;if(d>13)outer++;if(d<10)first++;
    }
    total++;
   }
   if(total<12||sum<6||outer<3||!first)continue;
   count++;strength[Math.floor(n/6)]=Math.max(strength[Math.floor(n/6)],sum/total);
  }
  const total=strength.reduce((s,v)=>s+v,0);
  const sides=Math.min(strength[3]+strength[4]+strength[5],strength[0]+strength[6]+strength[7]);
  const v=total+.14*count+.5*sides;
  if(v>score){score=v;loc={score,count,cx,cy,sides,total}}
 }
 return loc||{score:0,count:0};
}
function dischargeEvidence(gray,edge){
 let peak=0;
 for(let y=15;y<45;y+=2)for(let x=24;x<88;x+=2)peak=Math.max(peak,gray[y*W+x]);
 const high=.83*peak,sharp=.38*peak;
 function box(x,y,w,h){
  let surface=0,ridge=0,mx=0,my=0;
  for(let j=y;j<y+h;j++)for(let k=x;k<x+w;k++){
   const p=j*W+k;
   if(gray[p]<high)continue;
   surface++;mx+=k;my+=j;if(edge[p]>sharp)ridge++;
  }
  return {area:surface/(w*h),ridge:ridge/(w*h),x:mx/(surface||1),y:my/(surface||1)};
 }
 const a=box(31,18,20,21),b=box(61,18,20,21),shoulder=box(49,20,14,11),body=box(48,31,16,14);
 return {peak,wings:Math.min(a.area,b.area),large:Math.max(a.area,b.area),
  shoulder:shoulder.area,body:body.area,detail:Math.min(a.ridge,b.ridge),span:b.x-a.x,slope:Math.abs(b.y-a.y),
  center:(a.x+b.x)/2,height:(a.y+b.y)/2};
}
function burstMatcher(refs,cache){
 const beam=refs.has('ライデン／レーザー'),star=refs.has('フェイイェンKn／ハイパー化');
 if(!beam&&!star)return ()=>null;
 const memo=new WeakMap();
 function geometry(r){
  if(memo.has(r.raw))return memo.get(r.raw);
  const {gray,edge}=cache.read(r.raw);
  const m=beam?dischargeEvidence(gray,edge):radialEvidence(gray,edge);
  let torso=0;
  for(let y=31;y<48;y++)for(let x=47;x<=65;x++)if(edge[y*W+x]>78)torso++;
  m.torso=torso;
  memo.set(r.raw,m);return m;
 }
 function flash(p){
  return p.peak>110&&p.wings>=.36&&p.shoulder>=.535&&p.shoulder-p.body>.34&&
   p.body>.044&&p.body<.24&&p.slope<2.1&&Math.abs(p.center-56)<3.1&&p.span>26.2&&p.span<36&&
   p.height>=20&&p.height<31&&p.torso>=41;
 }
 function search(rows){
  const end=rows.at(-1).t;
  const start=rows.findIndex(r=>end-r.t<=1.35);
  for(let i=rows.length-3;i>=Math.max(start,1);i--){
   const t=rows[i].t;
   if(end-t>1)break;
   const f=geometry(rows[i]);
   if(star){
    if(f.count<7||f.score<4.05||f.sides<.85||f.cy<35||f.torso<50)continue;
    let strong=0,earliest=t,latest=t,quiet=false,after=false;
    for(let j=i;j>=start&&t-rows[j].t<=.36;j--){
     const p=geometry(rows[j]);
     if(t-rows[j].t>=.075&&p.score<=2.4)quiet=true;
     if(p.count>=5&&p.score>3.55&&p.sides>=.7&&p.cy>=34){strong++;earliest=rows[j].t}
    }
    for(let j=i+1;j<rows.length&&rows[j].t-t<=.42;j++){
     const p=geometry(rows[j]);
     if(rows[j].t-t<=.17&&p.count>=5&&p.score>3.55&&p.sides>=.7&&p.cy>=34){strong++;latest=rows[j].t}
     if(rows[j].t-t>=.14&&p.score<2.30&&p.torso>=32)after=true;
    }
    // If the first active frame already contains a star, require at least
    // four strong frames and eight distinct rays before accepting the decay.
    const onEntry=earliest-rows[0].t<.055&&strong>=4&&f.count>=8&&f.score>=4.5;
    if((quiet||onEntry)&&after&&strong>=3&&latest-earliest>=.085&&latest-earliest<=.32)
     return {move:'フェイイェンKn／ハイパー化',side:'self',score:Math.min(.975,.78+.023*strong+.012*f.score),at:t};
    continue;
   }
   if(!flash(f)||!flash(geometry(rows[i+1]))||rows[i+1].t-t>.09)continue;
   let min=1,minFront=1,pre=0,spread=0,other=0,tail=0;
   let blocked=false,compact=0,pair=0;
   for(let j=i-1;j>=start&&t-rows[j].t<=.42;j--){
    const p=geometry(rows[j]);
    // A forward dash can open two bright plumes above the back. It briefly
    // hides the torso before narrowing. Beam launchers instead open outwards.
    if(t-rows[j].t<.145&&p.body>.56&&p.wings>.50)blocked=true;
    if(p.torso<32)continue;
    if(t-rows[j].t<.20&&p.wings<.32&&p.body<.16&&p.span>15&&p.span<f.span-3.5)compact++;
    min=Math.min(min,p.wings);
    minFront=Math.min(minFront,p.shoulder);
    if(p.detail>.053&&p.wings>.07&&p.wings<.36&&p.body<.25&&p.span>20)pre++;
   }
   if(blocked||f.wings-min<.23||f.shoulder-minFront<.24)continue;
   for(let j=i+1;j<rows.length&&rows[j].t-t<=.41;j++){
    const p=geometry(rows[j]),delta=rows[j].t-t;
    if(delta<.21&&flash(p))spread++;
    if(delta<.22&&flash(p)&&p.span>29&&p.shoulder-p.body>.40&&p.detail>.027)pair++;
    if(delta<.08||p.torso<33||p.body>.32)continue;
    if(p.large>=.18&&p.wings>.06&&p.wings<f.wings-.095&&p.shoulder<f.shoulder-.22&&p.span>19&&p.span<36){
     tail++;if(p.detail>.055&&p.slope<2.6&&Math.abs(p.center-56)<3)other++;
    }
   }
   // Missed wind-up: both wide arcs must then contract to a pair
   // of clearly outlined shoulder plumes. One-frame flashes never suffice.
   const abrupt=f.wings>.64&&f.shoulder>.65&&min<.12&&minFront<.22&&other>=2&&tail>=3;
   const split=compact>=2&&f.span>=29&&f.wings>=.42&&f.shoulder-f.body>.40&&pair>=2&&spread>=3;
   if(split||spread>=1&&tail>=2&&(pre>=2||abrupt))
    return {move:'ライデン／レーザー',side:'self',score:Math.min(.975,.81+.012*(tail+spread)+.01*other),at:t};
  }
  return null;
 }
 // In a jump LW the impact sends two or three isolated shards past the
 // body. Hyper mode makes a broad star at the torso on consecutive frames.
 if(star)search.confirmStar=(rows,t)=>{
  let strong=0,full=false;
  for(const r of rows){
   if(Math.abs(r.t-t)>.34)continue;
   const p=geometry(r);
   if(p.count<5||p.score<3.45||p.sides<.65||p.cy<33)continue;
   strong++;
   if(p.count>=6&&p.score>=4.0)full=true;
   if(full&&strong>=2)return true;
  }
  return false;
 };
 return search;
}
// Geometry inside the active picture. All evidence comes from edge responses
// and temporal changes in the support of a ray, never a weapon colour.
function boardShape(frame){
 const {gray:g,edge:e}=frame;
 let peak=0;
 for(let y=16;y<50;y+=2)for(let x=33;x<79;x+=2)peak=Math.max(peak,g[y*W+x]);
 const high=peak*.92,flat=peak*.16,contrast=peak*.29;
 function box(x0,y0,width,height){
  let solid=0,ridge=0,dense=0,plain=0,cx=0,cy=0;
  for(let y=y0;y<y0+height;y++)for(let x=x0;x<x0+width;x++){
   const j=y*W+x;
   if(g[j]>=high){
    solid++;cx+=x;cy+=y;
    if(e[j]<flat)plain++;
    if(e[j]>contrast)ridge++;
   }
   if(e[j]>contrast)dense++;
  }
  const area=width*height;
  return {fill:solid/area,flat:plain/area,ridge:ridge/area,dense:dense/area,x:cx/(solid||1),y:cy/(solid||1)};
 }
 const a=box(33,20,16,25),b=box(63,20,16,25),trunk=box(49,22,14,20);
 const l=box(35,38,14,12),r=box(63,38,14,12),foot=box(49,42,14,8);
 const cap=box(41,14,30,8);
 // Look for a long, sloping contour immediately below the torso. A single
 // bright pixel or either of two disconnected thruster plumes is inadequate.
 let length=0,outline=0;
 for(const slope of [-.48,-.24,0,.24,.48])for(let y=41;y<=49;y+=2){
  let run=0,gap=0,edges=0;
  for(let x=37;x<=75;x++){
   const iy=Math.round(y+(x-56)*slope);
   if(iy>50||iy<34){run=0;edges=0;continue}
   const k=iy*W+x;
   const bright=Math.max(g[k-W],g[k],g[k+W]);
   if(bright>=high){
    run++;gap=0;
    if(bright-Math.min(g[k-3*W],g[k-5*W])>contrast)edges++;
    if(x>=59&&x-run<=55&&(run>length||run===length&&edges>outline)){length=run;outline=edges}
   }else if(++gap>=2){run=0;edges=0}
  }
 }
 return {peak,a,b,trunk,l,r,foot,cap,length,outline};
}
function rayShape(frame){
 const g=frame.gray,e=frame.edge;
 let peak=0;
 for(let y=16;y<50;y+=2)for(let x=33;x<79;x+=2)peak=Math.max(peak,g[y*W+x]);
 const high=.83*peak,contrast=peak*.17;
 // A projected sword rotates from the top right to the bottom right. Require
 // both sides of the bright spine to differ from its surroundings.
 function direction(slopes,ystart,yend){
  let best=0;
  for(const slope of slopes)for(let y=ystart;y<=yend;y+=2){
   let count=0,longest=0,gaps=0,run=0;
   for(let x=55;x<=78;x++){
    const iy=Math.round(y+(x-56)*slope),k=iy*W+x;
    if(iy<15||iy>46||g[k]<high){if(++gaps>2)run=0;continue}
    const a=Math.min(g[k-4*W],g[k-3*W]),b=Math.min(g[k+3*W],g[k+4*W]);
    if(g[k]-Math.max(a,b)>contrast){count++;run++;gaps=0;longest=Math.max(longest,run)}
    else if(++gaps>2)run=0;
   }
   best=Math.max(best,.6*count+.4*longest);
  }
  return best;
 }
 const down=direction([.38,.54,.7,.9,1.12],22,34),up=direction([-.2,-.4,-.6,-.8,-1],18,36);
 return {down:down/24,up:up/24};
}
function boardMatcher(refs,cache,verifyShape){
 const board='テムジン／サーフィンラム',glide='10／80SP／グライディングラム';
 const surf=refs.has(board);
 if(!surf&&!refs.has(glide))return ()=>null;
 const storage=new WeakMap();
 function measure(r){
  if(storage.has(r.raw))return storage.get(r.raw);
  const frame=cache.read(r.raw);
  const g=boardShape(frame);
  if(!surf)Object.assign(g,rayShape(frame));
  storage.set(r.raw,g);return g;
 }
 function active(g){
  if(g.peak<115||g.trunk.dense<.28)return false;
  if(!surf)return g.down>=.395&&g.down-g.up>.165&&g.trunk.fill<.36;
  return g.length>=14&&g.outline>=6&&g.foot.fill>=.18&&g.trunk.fill<.35;
 }
 function quiet(g){
  if(g.trunk.dense<.24)return false;
  return surf?g.length<6&&g.foot.fill<=.11&&g.l.fill+g.r.fill<.22:g.down<.24&&g.b.fill<.13;
 }
 return rows=>{
  const end=rows.at(-1).t;
  for(let i=rows.length-3;i>=2;i--){
   const t=rows[i].t;
   if(end-t>1.015)break;
   const origin=measure(rows[i]);
   if(!active(origin))continue;
   let pre=0,earlier=0,riding=0,change=false;
   for(let j=i-1;j>=0&&t-rows[j].t<=.46;j--){
    const g=measure(rows[j]);
    if(quiet(g)){pre++;if(t-rows[j].t<=.26)change=true}
    if(t-rows[j].t<=.21&&active(g)&&(!surf||g.length>=18))earlier++;
    // 衝突時の短い遮蔽から同じボードが再び見えても発動は一度。
    if(surf&&active(g))riding++;
   }
   if(earlier>0||riding>=3||pre<2||!change)continue;
   let alive=0,wide=0,strong=0,last=t,span=0,full=0,trailing=0;
   for(let j=i;j<rows.length&&rows[j].t-t<=.34;j++){
    const g=measure(rows[j]);
    if(!active(g))continue;
    alive++;last=rows[j].t;
    if(surf){
     if(g.length>=20&&g.foot.fill>=.24)wide++;
     if(g.outline>=11&&g.trunk.dense>=.34)strong++;
     span=Math.max(span,g.l.fill,g.r.fill);
     if(g.b.fill>=.11&&g.foot.fill>.29)trailing++;
     if(g.length>=24&&g.foot.fill>.49&&g.outline>=8)full++;
    }else{
     if(g.down>.47&&g.down-g.up>.23)wide++;
     if(g.b.fill>.085&&g.trunk.dense>=.38)strong++;
    }
   }
   if(surf){
    if(origin.length<18||alive<3||wide<1||strong<2||last-t<.095||span<.24||!trailing)continue;
    if(!(full>=3&&trailing>=4&&alive>=5)&&!verifyShape(board,t,.295,.195))continue;
   }else if(alive<4||wide<2||strong<2||last-t<.14)continue;
   else if(!verifyShape(glide,t,.295,.222))continue;
   return {move:surf?board:glide,side:'self',at:t,score:Math.min(.94,.77+.015*(alive+wide))};
  }
  return null;
 };
}
// 補助照合。機体の周辺に続く縦の筋、左右へ伸びる放射線、爆風による
// 輪郭消失の順を確認する。自機見本を使うスキャナーごとにキャッシュする。
function ajimMatcher(refs,cache){
 const move='アジム／自爆';
 if(!refs.has(move))return ()=>null;
 const memo=new WeakMap();
 // 戦闘画面の中央左右だけを使う。外周、上下の表示、中央の照準は集計しない。
 function planeAt(row){
  let p=memo.get(row.raw);
  if(p)return p;
  const {gray:g,edge:e}=cache.read(row.raw);
  let flat=0,n=0;
  for(let y=15;y<=48;y+=2)for(let x=13;x<100;x+=2){
   if(x>=45&&x<67)continue;
   if(e[y*112+x]<12)flat++;
   n++;
  }
  p={g,e,flat:flat/n};
  memo.set(row.raw,p);
  return p;
 }
 // 縦長の筋の芯を探す。照準の外で機体の両脇に現れることを確認。
 function pillars(p){
  if(p.column!==undefined)return p.column;
  const {g,e}=p;
  let sides=0;
  for(let d=-1;d<=1;d+=2){
   for(let u=5;u<=17;u++){
    let length=0,high=0;
    for(let y=22;y<=41;y++){
     const k=y*112+56+d*u;
     if(2*g[k]>g[k-3]+g[k+3]+41&&Math.max(e[k-1],e[k+1])>33){
      length++;if(y<=33)high++;
     }
    }
    if(length>=6&&high>=2){sides++;break}
   }
  }
  return p.column=sides===2;
 }
 function active(p,prev){
  const {g,e}=p;
  let body=0,change=0;
  for(let y=33;y<=46;y++)for(let x=47;x<=64;x++){
   const k=y*112+x;
   if(e[k]>=36){
    body++;
    if(Math.abs(g[k]-prev.g[k])>20)change++;
   }
  }
  return body>=38&&change>=14;
 }
 // 水平に広がる細線。障害物で一方が隠れる場合に備え、隣接コマも調べる。
 function span(p){
  if(p.width!==undefined)return p.width;
  let width=0,short=0;
  for(let y=32;y<=38;y++){
   let l=0,r=0;
   for(let x=13;x<99;x++){
    if(x>=45&&x<67)continue;
    const k=y*112+x,g=p.g;
    if(g[k]>Math.max(g[k-336],g[k+336])+22){
     if(x<45)l++;else r++;
    }
   }
   if(l+r>width){width=l+r;short=Math.min(l,r)}
  }
  p.short=short;
  return p.width=width;
 }
 // 同一点から左右へ放射する線を、その法線方向の局所コントラストで数える。
 function fan(p){
  if(p.radial!==undefined)return p.radial;
  const g=p.g;
  for(let y=34;y<=36;y++){
   let left=0,right=0,total=0;
   for(const slope of [-2.5,-1.42,-.72,0,.72,1.42,2.5]){
    let longest=0;
    for(const delta of [-.12,0,.12]){
     if(!slope&&delta)continue;
     const s=slope+delta;
     const off=Math.abs(slope)>1.1?224+Math.sign(s):3+Math.round(2*s)*112;
     let inner=0,outer=0;
     for(let d=5;d<=17;d++){
      const k=(y-d)*112+Math.round(55.5+d*s);
      for(let i=k-1;i<=k+1;i++){
       if(2*g[i]>g[i-off]+g[i+off]+53&&g[i]>Math.max(g[i-off],g[i+off])+9){
        if(d<11)inner++;else outer++;
        break;
       }
      }
     }
     if(inner>=2&&outer>=1)longest=Math.max(longest,inner+outer);
    }
    if(longest>=6){
     if(slope<0)left++;else if(slope>0)right++;
     total+=longest;
    }
   }
   if(left>=2&&right>=2&&total>=38)return p.radial=true;
  }
  return p.radial=false;
 }
 return rows=>{
  if(!rows||rows.length<9)return null;
  const end=rows.at(-1).t;
  // まず平坦な領域の急増を探す。通常のフレームでは放射線探索を行わない。
  for(let j=rows.length-2;j>=6&&end-rows[j].t<=1.015;j--){
   const b=planeAt(rows[j]);
   if(b.flat<.76||rows[j+1].t-rows[j].t>.086||planeAt(rows[j+1]).flat<.76)continue;
   for(let i=j-1;i>=5;i--){
    const t=rows[i].t,dt=rows[j].t-t;
    if(end-t>1.015||dt>.215)break;
    if(dt<.03)continue;
    const a=planeAt(rows[i]);
    if(a.flat>.59||b.flat-a.flat<.28||span(a)<21)continue;
    let wide=false;
    for(let h=i-1;h<=i+1;h++){
     if(Math.abs(rows[h].t-t)>.083)continue;
     const q=planeAt(rows[h]);
     if(span(q)>=35&&q.short>=9)wide=true;
    }
    if(!wide||!fan(a))continue;
    let count=0,recent=0,oldest=0;
    for(let h=i-1;h>0&&t-rows[h].t<=.68;h--){
     const lag=t-rows[h].t;
     if(lag<.09)continue;
     const p=planeAt(rows[h]);
     if(p.flat>.68||!pillars(p)||!active(p,planeAt(rows[h-1])))continue;
     if(!count)recent=lag;
     oldest=lag;count++;
    }
    if(count>=4&&recent<.32&&oldest-recent>=.185)
     return {move,side:'self',score:.8,at:t};
   }
  }
  return null;
 };
}
// Affarmd C / BT / ST, self view. The caller filters the references by player.
// Only the central action area of the 112 x 64 contrast planes is sampled.
function hyperMatcher(refs,cache){
 const moves=['アファームドC／ハイパー化','アファームドBT／ハイパー化','アファームドST／ハイパー化'];
 const eligible=moves.filter(move=>refs.has(move));
 if(eligible.length!==1)return ()=>null;
 const move=eligible[0],memo=new WeakMap(),width=112;

 function shape(row){
  if(memo.has(row.raw))return memo.get(row.raw);
  const {gray:g,edge}=cache.read(row.raw);
  let peak=0;
  for(let y=16;y<=50;y+=2)for(let x=26;x<=85;x+=2)peak=Math.max(peak,g[y*width+x]);
  const scale=1/(peak||1),hi=.81*peak,contrast=.28*peak;
  function ridge(p){
   return g[p]>hi&&Math.max(2*g[p]-g[p-4]-g[p+4],2*g[p]-g[p-3*width]-g[p+3*width])>contrast;
  }
  function near(p){return ridge(p-1)||ridge(p+1)||ridge(p-width)||ridge(p+width)}
  let floor=0,lower=0,arm=0,pair=0,spread=0,pillar=0,body=0,moment=0;
  for(let y=16;y<=50;y++)for(let dx=0;dx<=27;dx++){
   const i=width*y+55-dx,j=i+1+dx*2,mean=(g[i]+g[j])*.5*scale;
   if(y>=44&&dx>=18)floor+=mean/70;
   if(y>=39&&dx>=5&&dx<10&&mean>.80)pillar++;
   if(dx<7){
    if(y>=42)lower+=mean/63;
    const n=+(edge[i]>.26*peak)+(edge[j]>.26*peak);
    body+=n;moment+=n*y;
   }
   if(dx>=7&&dx<=19&&y>=29&&y<=46&&mean<.5&&edge[i]+edge[j]>.38*peak)arm++;
   // Tracks on both sides must match to within one pixel. Ignore the HUD.
   if(dx<5||y<18||y>47)continue;
   const a=ridge(i),b=ridge(j);
   if((a&&b)||(a&&near(j))||(b&&near(i))){
    pair++;
    if(dx>=14)spread++;
   }
  }
  const p={peak,floor,lower,arm,pair,spread,pillar,body,mid:moment/(body||1)};
  memo.set(row.raw,p);
  return p;
 }

 // Mirrored radial segments. With a bright backdrop, the same rays leave
 // dark seams. Both sides of the axis must have the same contrast sign.
 function fan(g,peak){
  let best=0;
  for(let y0=33;y0<=43;y0+=2){
   let mask=0,count=0;
   for(let a=-12;a<=12;a++){
    const c=Math.cos(a*Math.PI/24),s=Math.sin(a*Math.PI/24);
    const off=Math.round(2.6*c)*width,ox=Math.round(2.6*s);
    let aligned=0,n=0;
    for(let d=9;d<=25;d++){
     const y=Math.round(y0+d*s);
     if(y<15||y>50)break;
     const dx=Math.round(d*c-.5),i=y*width+55-dx,j=i+dx*2+1;
     const p=g[i]*2-g[i+off+ox]-g[i-off-ox],q=g[j]*2-g[j+off-ox]-g[j-off+ox];
     if(p*q>0&&Math.min(g[i],g[j])>.61*peak&&Math.min(Math.abs(p),Math.abs(q))>.10*peak)aligned++;
     n++;
    }
    if(n>=8&&aligned>=Math.max(4,n*.29)){mask|=1<<Math.floor((a+12)/3);count++}
   }
   let sectors=0;
   for(let j=mask;j;j>>=1)sectors+=j&1;
   best=Math.max(best,sectors+.25*count);
  }
  return best;
 }

 // A pair of intersecting spokes projected above the shoulders. The
 // ridges have to follow the same slant on the two sides. A broad
 // horizontal band or a smooth expanding dome lacks this structure.
 function diagonals(g,peak){
  let best=0;
  for(let cy=30;cy<=41;cy++)for(let u=10;u<=22;u++){
   let support=0,far=0;
   for(let dx=5;dx<=23;dx++){
    const y=cy-Math.round(dx*u/16);if(y<14)break;
    let both=Infinity;
    for(const x of [55-dx,56+dx]){
     const i=112*y+x;
     const mid=Math.max(g[i],g[i-112],g[i+112]);
     both=Math.min(both,mid-peak*.51,mid-g[i-336],mid-g[i+336]);
    }
    if(both>peak*.15){support++;if(dx>=12)far++}
   }
   best=Math.max(best,support+Math.min(6,far));
  }
  return best;
 }
 // A wide incoming attack can cover both arms and create paired
 // highlights. Unlike a radial fan, the band crosses almost the entire
 // playfield at one height and has a sharp gap on both vertical sides.
 function crossesField(row){
  const data=shape(row);
  if(data.across!==undefined)return data.across;
  const g=cache.read(row.raw).gray;
  for(let y=18;y<=40;y++){
   let broad=0,bounded=0;
   for(let x=6;x<106;x++){
    const j=112*y+x,v=Math.max(g[j-112],g[j],g[j+112]);
    if(v<175)continue;
    const a=Math.min(g[j-560],g[j-448],g[j-336]),b=Math.min(g[j+336],g[j+448],g[j+560]);
    if(v-Math.min(a,b)>=100)broad++;
    if(v-Math.max(a,b)>=100)bounded++;
   }
   if(broad>=90&&bounded>=52)return data.across=true;
  }
  return data.across=false;
 }
 return rows=>{
  if(rows.length<12)return null;
  const end=rows.at(-1).t;
  let best=0,at=null;
  // Keep older peaks in competition to prevent a fading tail from
  // becoming a second activation as the scan window advances.
  for(let i=rows.length-3;i>=3;i--){
   const t=rows[i].t;
   if(end-t>1.50)break;
   const f=shape(rows[i]);
   // Bright floor markings alone can look radial when the camera rises.
   // Require the fan to intersect a forming column beside the torso.
   if(f.pair<48||f.spread<28||f.peak<64||f.pillar<12)continue;

   // The arms are visible before the paired streaks spread out.
   let pre=0,streak=0,maxY=0,maxArm=0,minSpread=Infinity;
   for(let j=i-1;j>=0&&t-rows[j].t<=.42;j--){
    if(t-rows[j].t<.124)continue;
    const p=shape(rows[j]);
    if(p.lower>.56||p.floor>.80||p.body<115||p.arm<36||p.pillar>17)continue;
    pre++;
    minSpread=Math.min(minSpread,p.spread);
    maxY=Math.max(maxY,p.mid);maxArm=Math.max(maxArm,p.arm);
    if(p.pair>=9)streak++;
   }
   if(pre<2||streak<1||f.spread<minSpread+10)continue;

   // The low column persists as the central edge mass rises. On ST the
   // column follows the fan by several more frames than on BT or C.
   let post=0,rise=0,upward=0;
   for(let j=i+1;j<rows.length&&rows[j].t-t<.61;j++){
    if(rows[j].t-t<.085)continue;
    const p=shape(rows[j]);
    // In air the converging rays may cross the lower torso instead of
    // flanking it. Verify repeated mirrored spokes and a simultaneous
    // upward shift of the body before accepting the narrower column.
    if(p.pillar>=14&&p.lower>.63&&p.mid<maxY-1.45&&p.arm<.49*maxArm&&
       p.pair>=100&&p.spread>=49&&p.body>135){
     if(p.rays==null)p.rays=fan(cache.read(rows[j].raw).gray,p.peak);
     if(p.rays>=5)upward++;
    }
    if(p.floor<.875||p.pillar<34||p.lower<.41||p.body<85||p.arm>maxArm*.72)continue;
    post++;
    if(p.mid<maxY-1.5)rise++;
   }
   const rising=upward>=3&&f.lower>.46&&f.pillar>=20&&f.pair>=84&&
       f.spread>=minSpread+38&&maxArm>=78;
   if((post<2||rise<1)&&!rising){
    // An aerial activation can wash out the silhouette completely for
    // one exposure. Verify its return, and the radial pattern across
    // several exposures either side of this brief occlusion.
    if(f.spread<minSpread+48||f.pair<105||maxArm<85||f.body<200)continue;
    let burst=false,spokes=0,wide=0,paired=0;
    for(let j=i;j+1<rows.length&&rows[j].t-t<=.41;j++){
     const p=shape(rows[j]);
     if(j>i&&p.body<76&&p.pillar>=50&&p.arm<=8&&p.lower>.72&&p.floor>.72&&
        shape(rows[j-1]).body>=150&&shape(rows[j+1]).body>=150&&
        rows[j+1].t-rows[j-1].t<=.145)burst=true;
     if(p.pair<105||p.spread<48||p.pillar<10||p.body<195)continue;
     if(p.rays==null)p.rays=fan(cache.read(rows[j].raw).gray,p.peak);
     if(p.rays>=5)spokes++;
     if(p.rays>=6&&p.spread>=65)wide++;
     if(p.rays>=5){
      if(p.diagonal==null)p.diagonal=diagonals(cache.read(rows[j].raw).gray,p.peak);
      if(p.diagonal>=15)paired++;
     }
    }
    if(!burst||spokes<4||wide<2||paired<2)continue;
   }

   // Only the remaining candidates need the more costly radial test.
   let rays=0,strong=0;
   for(let j=i-2;j<=i+2;j++){
    if(Math.abs(rows[j].t-t)>.12)continue;
    const p=shape(rows[j]);
    if(p.pair<44||p.spread<15)continue;
    if(p.rays==null)p.rays=fan(cache.read(rows[j].raw).gray,p.peak);
    if(p.rays>=3.25){rays++;strong=Math.max(strong,p.rays)}
   }
   if(rays<2||strong<4)continue;
   // Even with a visible column, reject horizontal impact bands and
   // a general screen flash unless one of the upper rays stays sharp.
   let sloped=false;
   for(let j=Math.max(i-3,0);j<rows.length&&rows[j].t-t<=.35;j++){
    const p=shape(rows[j]);
    if(p.pair<54||p.spread<25)continue;
    if(p.diagonal==null)p.diagonal=diagonals(cache.read(rows[j].raw).gray,p.peak);
    if(p.diagonal>=14){sloped=true;break}
   }
   if(!sloped)continue;
   if(rows.some(r=>Math.abs(r.t-t)<=.32&&crossesField(r))){
    // A real fan can also have a horizontal spoke. Require the two
    // upward spokes to recur while the torso is still well defined.
    let confirmed=0;
    for(let j=Math.max(i-2,0);j<rows.length&&rows[j].t-t<=.35;j++){
     const p=shape(rows[j]);
     if(p.body<195||p.pair<105||p.spread<48||p.pillar<10)continue;
     const g=cache.read(rows[j].raw).gray;
     if(p.rays==null)p.rays=fan(g,p.peak);
     if(p.rays<5)continue;
     if(p.diagonal==null)p.diagonal=diagonals(g,p.peak);
     if(p.diagonal>=15&&++confirmed>=2)break;
    }
    if(confirmed<2)continue;
   }
   const confidence=strong+rays+.01*f.spread;
   // The onset leads the middle of the fan by about two samples at 20 Hz.
   if(confidence>best){best=confidence;at=t-.1}
  }
  return at==null||end-at>1.015?null:{move,side:'self',score:.8,at};
 };
}
// 自機中央の姿勢変化と、そこから飛び出した形の推移を照合する。
// 色、表示部、壁や地面の固定線を特徴に含めない。
function angelMatcher(refs,cache){
 const wing='エンジェラン／エクロージョンモード',ice='エンジェラン／氷結ショット';
 const wantWing=refs.has(wing),wantIce=refs.has(ice);
 if(!wantWing&&!wantIce)return ()=>null;
 const memo=new WeakMap(),mask=new Uint8Array(112*51);
 function region(a,l,r,t,b){
  let sum=0;
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)sum+=a[y*112+x];
  return sum;
 }
 // 約1/4秒前には無かった明るい輪郭を取り出す。明るさの基準は各コマで変える。
 function evidence(current,prev){
  let past=memo.get(current.raw);
  if(!past){past=new WeakMap();memo.set(current.raw,past)}
  const seen=past.get(prev.raw);
  if(seen)return seen;
  const {gray:g,edge:e}=cache.read(current.raw),old=cache.read(prev.raw).gray;
  let peak=0,active=0,body=0;
  for(let y=27;y<=47;y++)for(let x=45;x<=66;x++){
   const k=y*112+x;
   if(g[k]>peak)peak=g[k];
   if(y>=35&&x>=48&&x<=63&&e[k]>=35){
    body++;
    if(Math.abs(g[k]-old[k])>24)active++;
   }
  }
  const cut=peak*.81;
  for(let y=15;y<=48;y++)for(let x=30;x<=81;x++){
   const k=y*112+x;
   mask[k]=+(g[k]>=cut&&g[k]>old[k]+25);
  }
  const q={body,active};
  past.set(prev.raw,q);
  if(wantWing)wingShapes(q,g,cut);
  if(wantIce)iceShapes(q);
  return q;
 }
 function wingShapes(q,g,cut){
  const a=mask;
  // 両肩から外側に離れつつ下がる二本。奥行きに応じて起点の高さを動かす。
  const narrow=region(a,30,39,15,48)+region(a,72,81,15,48)<37;
  if(narrow&&q.active>=12&&q.body>=31&&region(a,54,57,35,47)<=17&&
     region(a,41,51,35,47)>=12&&region(a,60,70,35,47)>=12){
   for(let y=31;y<=39&&!q.open;y++){
    let l=0,r=0;
    for(let d=4;d<=14;d++){
     const k=Math.round(y+.68*d)*112;
     for(let s=-1;s<=1;s+=2){
      const i=k+Math.round(55.5+s*d);
      if(a[i-224]||a[i-112]||a[i]||a[i+112]||a[i+224]){
       if(s<0)l++;else r++;
      }
     }
    }
    q.open=l>=7&&r>=7;
   }
  }
  // 機体が回転し、左下から右上に長い斜線が通る。
  if(region(a,61,77,19,36)>=8){
   for(let y=33;y<=40&&!q.turn;y++)for(const slope of [.32,.5,.71]){
    let l=0,r=0;
    for(let d=5;d<=21;d++)for(let s=-1;s<=1;s+=2){
     const v=Math.round(y-s*d*slope);
     if(v<17||v>48)continue;
     const i=v*112+Math.round(55.5+s*d);
     if(a[i-224]||a[i-112]||a[i]||a[i+112]||a[i+224]){
      if(s<0)l++;else r++;
     }
    }
    if((r>=6&&l+r>=14)||r>=10){q.turn=true;break}
   }
  }
  // 上下に大きく開く羽根。両側を一様に覆う爆発は除外する。
  if(region(a,33,50,16,35)>=112&&region(a,36,55,39,48)>=13&&
     region(a,61,77,16,35)<25&&region(a,63,78,36,47)<39){
   let lower=0;
   for(let y=39;y<=48;y++)for(let x=36;x<=55;x++)if(g[y*112+x]>=cut)lower++;
   q.fan=lower>=44;
  }
 }
 function iceShapes(q){
  const a=mask;
  q.flash=region(a,48,63,37,47)>=30&&region(a,48,63,29,36)>=13&&q.active>=18;
  q.burst=region(a,36,49,17,31)>=39&&region(a,62,75,17,31)>=39&&region(a,48,63,37,47)<19;
  if(region(a,46,66,36,48)>21)return;
  // 星形の弾頭の重心と、そこから伸びる細い枝・尾を追う。
  let n=0,sx=0,sy=0,l=82,r=0,t=49,b=0;
  for(let y=17;y<=35;y++)for(let x=30;x<=81;x++){
   if(!a[y*112+x])continue;
   n++;sx+=x;sy+=y;
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
  }
  // 正面向きの射撃では、枝のある弾頭に続く縦長の尾だけが見えることがある。
  if(n>=12&&n<=42&&r-l<=4&&b-t>=10&&Math.abs(sx/n-55.5)<=4)q.trail={x:sx/n,y:sy/n};
  if(n<13||n>76||r-l>23||b-t<4||r-l<4)return;
  const x=sx/n,y=sy/n;
  let split=false,wide=false;
  for(let v=t;v<=b;v++){
   let first=-1,gap=false,hits=0;
   for(let u=l;u<=r;u++){
    if(a[112*v+u]){
     hits++;
     if(first<0)first=u;
     if(gap&&u-first>=4)split=true;
    }else if(first>=0)gap=true;
   }
   if(hits>=5)wide=true;
  }
  // A spreading hollow ring also has two branches in a horizontal
  // section. An ice projectile has a dense core and a growing tail.
  let core=0;
  for(let v=Math.ceil(y-1.65);v<=y+1.65;v++)
   for(let u=Math.ceil(x-1.65);u<=x+1.65;u++)core+=a[112*v+u];
  q.shot={x,y,branched:split&&wide,width:r-l,height:b-t,core};
  q.launch=Math.abs(x-55.5)<7&&y>=28&&y<=33&&n>=23&&r-l>=6&&r-l<=17&&q.body>=35&&q.active>=12;
 }
 return rows=>{
  if(!rows||rows.length<10)return null;
  const end=rows.at(-1).t;
  const at=i=>evidence(rows[i],rows[i-5]);
  for(let i=5;i<rows.length-4;i++){
   const t=rows[i].t;
   if(end-t>1.015||t-rows[i-5].t>.34||t-rows[i-5].t<.17)continue;
   const q=at(i);
   if(q.open){
    let more=false,turn=0;
    for(let j=i+1;j<rows.length&&rows[j].t-t<.68;j++){
     const p=at(j),dt=rows[j].t-t;
     if(turn&&dt-turn>=.04&&dt-turn<.26&&dt>=.24&&p.fan)return {move:wing,side:'self',score:.8,at:t};
     if(more&&dt>=.13&&dt<.52&&p.turn)turn=dt;
     if(dt<=.19&&p.open)more=true;
    }
   }
   if(q.launch){
    let flash=false;
    for(let j=i-1;j>=5&&t-rows[j].t<.16;j--)if(at(j).flash)flash=true;
    // 明滅がコマ間に落ちる場合は、肩の中心付近から斜めに
    // 飛び出す軌跡と、発射姿勢の強い変化をともに要求する。
    const start=q.shot;
    // 発射直後の明滅を取りこぼした時は、中央の星形が連続して上がり、
    // その先で細い尾に変わるところまで見えた場合に限り認める。
    if(!flash&&start.branched&&start.y>=29&&Math.abs(start.x-55.5)<3&&q.active>=55){
     // 中央を上昇する星形の枝が複数コマ続くときは、尾が機体と重なっても
     // 射出点から縦に離れる軌道で確認する。枝の欠落は最初の1コマだけ許す。
     let count=0,previous=start.y,dense=0;
     for(let j=i+1;j<rows.length&&rows[j].t-t<.35;j++){
      const next=at(j).shot;
      if(!next&&j===i+1)continue;
      if(!next?.branched||Math.abs(next.x-start.x)>2.2||next.y>previous+.45||
         next.width>start.width+3||next.core<2)break;
      if(next.core>=5)dense++;
      previous=next.y;count++;
      if(start.core>=4&&dense>=2&&count>=3&&next.height>next.width+3&&
         rows[j].t-t>=.185&&start.y-next.y>=5.9&&next.y<26&&q.body>=105)
       return {move:ice,side:'self',score:.81,at:t};
     }
     let last=start;
     for(let j=i+1;j<rows.length&&rows[j].t-t<.40;j++){
      const {shot,trail}=at(j);
      if(trail&&j-i>=4&&last.y<start.y-4&&trail.y<last.y&&Math.abs(trail.x-last.x)<3)
       return {move:ice,side:'self',score:.8,at:t};
      if(!shot?.branched||Math.abs(shot.x-start.x)>3||shot.y>last.y+.5)break;
      last=shot;
     }
    }
    if(!flash&&!(start.y>32&&Math.abs(start.x-55.5)<3&&q.active>=42))continue;
    let rising=null,branched=start.branched;
    for(let j=i+1;j<rows.length&&rows[j].t-t<.49;j++){
     const p=at(j),dt=rows[j].t-t,next=p.shot;
     if(rising&&branched&&dt>=.19){
      const away=next&&next.y<=start.y-4&&Math.abs(next.x-rising.x)<15&&next.y<=rising.y-1.35;
      const diagonal=away&&Math.abs(next.x-start.x)>10&&(next.x-rising.x)*(rising.x-start.x)>0;
      if((flash&&(p.burst||away))||diagonal)return {move:ice,side:'self',score:.8,at:t};
     }
     if(dt>=.07&&dt<=.175&&next&&next.y<=start.y-1&&Math.abs(next.x-start.x)<12){
      rising=next;
      branched=branched||next.branched;
     }
    }
   }
  }
  return null;
 };
}
// Dordray charges, 112 x 64, self camera. This classifier sees only the
// centre of the playfield. It does not read the training metadata or HUD.
function drillGeometry(){
 const moves=['ドリル特攻','スライディングドリル特攻','空中ドリル特攻','CD特攻','スライディングCD特攻','空中CD特攻'].map(t=>'ドルドレイ／'+t);
 // All offsets are relative to a prospective onset in a sliding 20 Hz window.
 const groups=[[-8,-7,-6],[-5,-4],[-3],[-2],[-1],[0,1],[2,3,4],[5,6,7,8]];
 const dimensions=192;
 function normalize(v){
  for(let start=0;start<dimensions;start+=96){
   let mu=0,n=0;
   for(let i=start;i<start+96;i++)mu+=v[i];
   mu/=96;
   for(let i=start;i<start+96;i++){v[i]-=mu;n+=v[i]*v[i]}
   n=Math.sqrt(n)||1;
   for(let i=start;i<start+96;i++)v[i]/=n;
  }
  return v;
 }

 // Measure where each mirrored jet meets the shoulders. A sliding CD
 // starts its upward sweep below a standing CD, before the fan obscures it.
 function exhaust(g,peak){
  let near=0,far=0,nearCount=0,farCount=0,low=0,core=0;
  for(let dx=0;dx<20;dx++){
   let best=0,row=0;
   for(let y=30;y<=46;y++){
    const i=y*112+55-dx,j=i+1+2*dx,v=Math.min(g[i],g[j]);
    if(dx<5&&v>=.55*peak)core++;
    if(dx>=8&&y>=39&&v>=.78*peak)low++;
    if(dx<6||y<32)continue;
    const a=v+Math.min(g[i+112],g[j+112]);
    if(a>best){best=a;row=y}
   }
   if(!best||best<1.35*peak)continue;
   if(dx>=6&&dx<=10){near+=row;nearCount++}
   if(dx>=15){far+=row;farCount++}
  }
  const root=near/(nearCount||1),slope=root-far/(farCount||1);
  const sweep=nearCount>=3&&farCount>=3&&root>=37.6&&slope>=1&&slope<=5;
  return {low,core,sweep};
 }

 // A short burst of low, symmetric jets after a quiet stance marks the
 // start of a ground dash. Measure the ensuing attack relative to that
 // burst, not relative to the beginning or end of the video.
 function ground(p,i,recent){
  for(let j=i-5;j>=Math.max(3,i-10);j--){
   if(p[j].low<38||p[j-1].low>=25||p[j-2].low>=25||p[j-3].low>=25||
      Math.max(p[j].light,p[j+1].light)<48||Math.max(p[j].sym,p[j+1].sym)<.60)continue;
   if(Math.abs(recent[i].t-recent[j-3].t-(i-j+3)*.05)>.035)return null;
   let plume=0,stopped=0,sweep=0;
   for(let k=4;k<=10;k++){
    const f=p[j+k];
    if(k>=7&&f.core>=23)plume++;
    if(k>=5&&k<=8&&f.low<=4&&f.core<=20)stopped++;
    if(k<=8&&f.sweep)sweep++;
   }
   // The standing drill lights the centre continuously. In a slide
   // both low jets disappear while the centre is still dark.
   const kind=plume>=3?0:stopped>=2?1:-1;
   return {kind,sweep,d:i-j};
  }
  return null;
 }

 // Preserve vertical position at full resolution, pool horizontally over
 // the arms and torso. Signed and unsigned vertical contrast are normalised
 // independently. Neither the stage horizon nor any RGB channel is a key.
 function frame(g){
  const v=new Float32Array(dimensions);
  let peak=0,energy=0,asym=0,arm=0,side=0,light=0,glow=0;
  for(let y=22;y<47;y++)for(let x=36;x<76;x++){
   const p=y*112+x;
   peak=Math.max(peak,g[p]);
   if(y<31)continue;
   const k=(y-31)*6+Math.floor((x-36)*.15),d=g[p+112]-g[p-112];
   v[k]+=d;v[k+96]+=Math.abs(d);
  }
  const bright=.8*peak;
  for(let x=6;x<20;x++)for(let y=23;y<46;y++){
   const i=112*y+55-x,j=i+1+2*x,a=g[i],b=g[j];
   if(y>=31){
    const l=g[i+112]-g[i-112],r=g[j+112]-g[j-112];
    energy+=Math.abs(l)+Math.abs(r);
    asym+=Math.abs(l-r);
    arm+=a-b;side+=Math.abs(a-b);
    if(y>=35&&a>bright&&b>bright)light++;
   }
   if(y<35&&Math.min(a,b)>bright)glow++;
  }
  const scale=1/(210*(peak||1));
  return {g,peak,...exhaust(g,peak),v:normalize(v),sym:1-asym/(energy||1),arm:arm*scale,side:side*scale,light,glow};
 }

 // One signed nibble per pooled gradient coefficient. Each entry is the
 // mean of verified performances, across palettes and backgrounds.
 function unpack(encoded){
  const bytes=atob(encoded);
  if(bytes.length!==moves.length*groups.length*dimensions/2)throw Error('Invalid charge descriptor');
  let k=0;
  return moves.map(()=>groups.map(()=>{
   const v=new Float32Array(dimensions);
   for(let j=0;j<v.length;j+=2){
    const b=bytes.charCodeAt(k++);
    v[j]=(b>>4)-7;v[j+1]=(b&15)-7;
   }
   return normalize(v);
  }));
 }
 function dot(a,b){
  let s=0;
  for(let i=0;i<dimensions;i++)s+=a[i]*b[i];
  return s*.5;
 }

 // A wall can truncate the fan before its arc reaches peak brightness.
 // Look above both shoulders for a brief paired change, separated from
 // the ending jets. Both sides must rise and fade at the same positions.
 function shortFan(p,i){
  for(let k=i;k<=i+3;k++){
   if(p[k].light>8||p[k].peak<64)continue;
   const g=p[k].g,a=p[k-3].g,b=p[k+3].g,delta=p[k].peak*.09;
   let changed=0;
   for(let dx=6;dx<20;dx++)for(let y=23;y<35;y++){
    const x=112*y+55-dx,z=x+1+2*dx;
    if(g[x]-Math.max(a[x],b[x])>=delta&&g[z]-Math.max(a[z],b[z])>=delta)changed++;
   }
   if(changed>=38)return true;
  }
  return false;
 }

 // An unbroken pair of low dash jets followed by the outstretched arm
 // can look like the airborne charge. Takeoff first clears the low jets.
 function grounded(p,i){
  let paired=0,symmetry=0;
  for(let j=i-8;j<=i-3;j++){
   const f=p[j];
   if(f.low>=10){paired++;symmetry=Math.max(symmetry,f.sym)}
  }
  if(paired<5||symmetry<.78)return false;
  // A strong, asymmetric plume at release also supports an air drill
  // even when the camera keeps both thrusters low in the picture.
  for(let j=i-1;j<=i+3;j++)if(p[j].arm>=.29)return false;
  return true;
 }
 function scanner(refs,cache,encoded){
  if(!moves.some(m=>refs.has(m)))return ()=>null;
  const bank=unpack(encoded),memo=new WeakMap();
  function get(row){
   if(!memo.has(row.raw))memo.set(row.raw,frame(cache.read(row.raw).gray));
   return memo.get(row.raw);
  }
  return rows=>{
   if(rows.length<19)return null;
   const end=rows.at(-1).t,rank=Array(6).fill(null);
   const recent=rows.slice(-39),p=recent.map(get);
   for(let i=8;i+8<p.length;i++){
    const at=recent[i].t;
    if(end-at>1.515)continue;
    let continuous=true;
    for(let k=-8;k<=8;k++)if(Math.abs(recent[i+k].t-at-k*.05)>.035){continuous=false;break}
    if(!continuous)continue;

    // A forward dash opens two matching jets. In the drill follow-through
    // the opposite arm rises. CD keeps the two arms spread symmetrically
    // and a luminous arc opens above them. Leave an undecided band.
    let streak=0,jet=0,fan=0,sym=0,side=0,arm=0;
    for(let k=i-8;k<=i-2;k++){
     streak=Math.max(streak,p[k].sym);jet=Math.max(jet,p[k].light);
    }
    if(streak<.54)continue;
    for(let k=i;k<=i+8;k++){
     fan=Math.max(fan,p[k].glow);
     if(k<=i+6){sym+=p[k].sym;side+=p[k].side;arm+=p[k].arm}
    }
    const cd=sym>7*.445;
    // Contact on one side may hide the symmetry of a sliding CD.
    // Its low pair of jets starts rising before the impact. Let that
    // attack compete only when its approach and release both agree.
    const dash=!cd&&jet>=42&&arm<-7*.065&&fan>=10?ground(p,i,recent):null;
    const swept=dash&&dash.sweep>=1&&dash.d<=8;
    const short=cd&&fan<30&&jet<40&&jet>=14&&side<7*.15&&shortFan(p,i);
    if(cd?fan<30&&!short:(sym>7*.395||side<7*.153)&&!swept)continue;
    for(let m=cd?3:0;m<(cd?6:swept?5:3);m++){
     if(!cd&&m===3||short&&m!==5)continue;
     // Ground jets cross the lower shoulder line. In the air the drill
     // must also have a sustained left-sided plume.
     if(m%3!==2&&jet<42)continue;
     if(m===2&&(arm<7*.137||grounded(p,i)))continue;
     let score=0,approach=0,release=-1;
     for(let k=0;k<groups.length;k++){
      let s=0;
      for(const d of groups[k])s+=dot(p[i+d].v,bank[m][k]);
      s/=groups[k].length;
      if(k<3)approach+=s/3;
      else if(k<6)release=Math.max(release,s);
      // Impact flashes can hide a contour. An occluded bin adds no evidence.
      score+=Math.max(0,s)*(k<3?1:k<6?1.3:.7);
     }
     score/=8.3;
     // A near impact can suppress the far arm of a CD. Reject a single
     // drill when the fan is present and only the dash matched strongly.
     if(m===1&&arm<-.40&&fan>=10&&release<.44)continue;
     if(!cd&&m===4){
      if(score<.37||approach<.50||release<.39)continue;
      score+=.075;
     }
     if(short){
      if(score<.315||approach<.17||release<.50)continue;
      score+=.06;
     }
     // Only reinforce an existing sequence match when the dash relative
     // geometry also explains the weapon and posture. The rival shapes
     // stay in competition, even if their references were not requested.
     if(score>=.225&&approach>=.155&&release>=.24&&m%3!==2){
      const a=ground(p,i,recent);
      if(a){
       if(m===0&&a.kind===0&&a.d>=7)score+=.075;
       if(m===1&&a.kind===1&&a.d<=8)score+=.075;
       if(m===4&&a.sweep>=2&&a.d<=8)score+=.12;
       // For grounded CD, put more weight on the arm opening itself
       // than on the ring shared by the standing and sliding finishes.
       if(m>=3&&approach>=.30)score+=.15*Math.max(0,release-.45);
      }
     }
     if(!rank[m]||score>rank[m].score)rank[m]={move:moves[m],air:m%3===2,score,approach,release,at};
    }
   }
   // Even an unregistered class may veto a near tie. Do not promote a
   // lower-ranked registered move when the best explanation is absent.
   const ordered=rank.filter(Boolean).sort((a,b)=>b.score-a.score);
   const a=ordered[0];
   // Air approaches include a second pulse from the jump. A partial match
   // to that pulse alone is weaker than the full airborne attack.
   if(!a||!refs.has(a.move)||a.score<(a.air ? .36 : .28)||a.score-(ordered[1]?.score||0)<.045||
      a.approach<.155||a.release<.24||end-a.at>1.015||end-a.at<.48)return null;
   return {move:a.move,side:'self',score:.8,at:a.at};
  };
 }
 return {moves,groups,dimensions,frame,normalize,grounded,scanner};
}

// Numeric motion profiles for drill recognition.
function drillMatcher(refs,cache){
 const encoded='ZnZnZmd3VVZmVIhGZalGiIh3iWaXikS3zVbs7KvNqJmJdlVWVFU1RHdERXdVZWZmZkRmVVVVZ2VleGeVeIeGZ1V1aESEenelzWXq65u9hatWR6t0WauFd4lmdXdWVkVUd3Znd2d3h3iHeHd3ZYdHZalmeIeHmkW57GjczIiqdVVGIWUSBIhBV4mGh4h4h3doRVZkZlVFZVVlVlZVd2aGeId2Z2d1epiX22fLqomoR2eGzWfb6GaddVZnVVZmVUVkd3dnhmVnh3dnd6t3dql3d3WIaFbremzrzXmY21M3o3UDUohDJIh2NnZ2V1VoeVdoNUZjRlZjVUV1Znh2aGZlZ1hmeHnZiVvpvYZDyHqTi3jqrGd5yVeVlkhmdWh3VVVmZndmZ3dXh4lHh6pnd5ZmZmWWd0npeF7qaIu6i3Z6zGRX14RXooRXYoNlJXRVR2VGR1VTRjVzRFeEZWaHZ1Z3e2eXZ3rZan3naFmWfHZHq3hUu4ljrFiFrVlVqVlldkd0d3dmaHdjVpdCZ5ZFmGRphGWHZTmWaE6pda6MVKhpe4iFvYeH13aIs2aIY2VmNGVmNTeFRUiXRYiZR3aFaGdneoiGeHmYWZ6XV52KWaWJaWV3rnVmulVmq0V1i0VEdzVTg3BFdWOFZkh1V2hGVYRWc0KoZjjLZ36sZLx8Zrlqiah3q6eXp5h4hYdodohXRohmKG2IKFhmOIiIRlSFR1iGaWuEZne4aZ2Ld8qJrKZnmYWEfmSGfGZ1eVWEiTSEdSRjdlOJdjV5ZkVnZFZmcmJXhEFoaFZ4RoyGRq2EV5l1aUeJhlloo7lVyNpnycp6eLaZJUZ2NmVkV3ZkaFeTWozDR1qVVmuIVXqKd4uYWWh4OZSFWoaGu7lny7VnzIRjeVRidYJGdCR2cxOGVWN3UnSHVFmZV36KZq16d8poi7mFvIiXlliJc5h3hLhoZ5hoN4dnVmqlN5eFSKekSWiTOkmlSFimVZ2JV6t4epaGnJeFjpdzmYdzindymHV1qER2dzNSVnZ5VUVYVFZVVcxFZKkXhmVHimW1e1XmrTbqqZmLdrh3Z2WleFaWmHpYhmg6dGRXZ1V2RmZUeHeGini1ina2aDWlWTSUaUW2qmW46GidyKx5RZpkNoqCWIxkVYl2VFdVd3d3d3h3d3d3ZnZnZZlWdqpneYeHiTSY3Gfczarch2Z4Q0MlInciNZljV4h2d3d3VkVlVUVVVlVVZ1ZlaHeGWId1Z1Z1aZmFymXKvKvaRHdEe5rGy4jMp2d6hWZXVURUd3Znd2d3h3eHeHd4VWY3Q5lFZ4mGiESYzGa7zYjLlnZYQocDFnhBaXjYZ3jKdWZXRUZjVlRFVVVlVkVUZ1aFeYiWZlV1V4iEumWom3ioZ4d0zojZ6oecumeoaHinVUZjZ4hneIZoh2V4dWZ2Z3h3VnhXdWdWqIiGy6mHq4d3mmVWiXV2JHe4EFjqEVXsRXVZRjVjRlZjZkRldkVWd2VkZWZVaYmVZ4aGqqlWrYWEi6eEjJeUrWinrHvXvGjIdzZkZ2iHdoZ5yFZo2mlXiHlmRop1Z6uGiYenmYSHVYR2IYWmJFa5JkfLRHasVnVMeVUZV1VSRkRRd1RiqFZjmWVkmYdVqmZmnph1fZd2q5emrHioimeYqni2V2e3Z1anNyWFiNm5l7SJd3VHV2hkRarHUqnbdUSKaUOaRoadQnZcZlU0emZDmYdVh4dTZnhliJh4pmdjuolUrnlVeplWeZiFa3mJW4lZW2t0imnHi2aHW1h4d1inZ2Z1WDVoVzNGJRE0dkeXZWeFVYJWVYE5VqVJR6iHV5i3V4aodmaIZVaJNFaMpGaM6GiX7HloqXUqh3ZIU4Vkc6ZXdMmXZZu2VWqXZliEd1elemeli2d0jYllzGmWummlmVdTmUdTa0qVNzViZ6uFeKaId2R6dkeJhUnIdmbpVISoQ3RJVFE4ZFJHeZhanLyJjIqWeEaYg1R4hYZXNFlWNmmEJoqnJ5eEOchzSYvFaUrFaEqFeH2YiIuZmGqHp1mWqliGVmiGWVmWJSVUlpiKvGWYiiRnRSZmVXimisvJiruoaqlmV5lXQ6k1MoYjZFVGd2d3V3Z1VmaFqla5REVTVldURYmCdoaHd3iGaImUZ3dkimdlmoq2vnnnrGfYi0bGZ0SFh0RniVWXWUSVdod4mHd3iVZnZ1ZnVmd2dniGiKmXh6loRKolNqhFaXeGh1aHZUNmNiSDbkXmrnjrRFVUVlZURndTVWd1ZndmZ3d1VodkWJhlanrFi3ameVWVaGWEWHd1ipiozonsjmjYeIeIeZuHh3h3dFRoZVVodmhnh5hGdrlWV4d2eYdHdal1QXjWWkiZ3kRo1THFg0TINVVUNWdUNVVTNmhTRldTRlh0RmiUWIh2aYiHWHmGa6u3fHjJemirrnl6qouHaXylqYiJqImah2V4d1RmdldGdXlGZqdmVnVFVmdEZ2lUdHqoYXvceWiJvjaFxFbUgXW3Vmdmd2hVRXZVRlZUNmWFNWZ1RWd1WHdlV3d2R4vFSXzmW2nKWlmKrnqJuX2naVqUeHZ3iGZWmHdGp2RWlUNXhURFdWU1Y4ZlYmWFVluKRHyrVIuJaI55mI2oqZnXioa3VkVVRkVlVVdmZldlVneFNZh2N1eGSmelSWi1SYuZW5zKSpmISI53XpyYa3i3S0SVmppVmIc1mHRFl1N2hiN3hSN3clSGcGWoc1mrd2ydZYx7ZKp4eKiXe5eme3d2eGdmd2iGZVeGZEiGZFl1VKmERqh0OneVPmemOnm6OJysSauaOKh2SoeFTYaFS3Z0N1ZkmJc1mIV3l1WXhyOIhjOHc2OmcFOqc0uueH6LdZtoZKdneZanfHeHeVdXeGdWZ3ZmZWiWZVeVZFeUVaiFVoiFSWm2Tmq4SZucSa6ZSJmFSoZlSoZ0ToZ1SIdkR3ZkRlZUd4ZmiIWnh1N4lxJohTaGgnSXcFO8c02deX55dptnZJdneZaXfHeHeWdXeGdXZ3dnVVd1ZFakVGiVZbqWV4eWWVnGTmm6SZycSa6HSJmFSYZ1SoZ0XodkSYZkR2ZkRlVUVnZnRVZoVFZVZapFZbk3h3ZniVame0TXvkXr2putl6mIZ2WWZlV2dXlHZWc4ZVVWZkRlVlVVeHZ1eXeVeYeWZ0WVaTSUema2vGXJ6Xqup6xoRZtjN5tyWIpkZYh2VUZUd3Znd3d3d3iHZ3dnZYdXZqpWeYiHmUSo3GfczJrLdlVnMkQUA3gxNol0d4h3h4d3VkZlZlVWVlZlZlZlZ2Z1aId2Z2Z1eZmF2mbLvJrKRXdTnHnY6ne9llZpZWZWVUVkd3ZXd2Z3d3iXd5l3Zak4Z4dnq1bI7WfsqmeqRFZFEmYiFXhCR4llh4h4p3ZqmHdoRVZkVVZEZUVlR2ZUZ3WFd4iGeoemynfJzIjKvInKy2a711aLhlZnVVdlZkd2VUVUeId3dmZoh3Z4hapXl5l5zFbbrHjZRmZkAEQBJHhDaYmHiYh4l3dpmGVoh3Vnd4dnRVVURlZTVVRkaYd2d2d2u3fJnVbomoio7onsyVaad2dmdlZlZkaHhlh3h0dmVjRUiIh3h2h4l3Z5yLl7zIm7i2bHJGdDAFYBQ3dFeIiWeXeImXZ5iWZ4eIZmdoZGdndXR1VUR1VTVUVUp4aIq2ipfmjmq4mp7njrimeYZldmZ1aFd2eFdlZWdlZXZ0aGV1RlqJp5yom6u4iqaniHF3dTIocTQ5k0WYimaXa6aWaaWXiFaHhkd4mFhodnhnMHhnYnZUVUhld0iXmVi3eVvIrXroroemioiImFd3iHhmaHV1eXVlZ3N1VHRlZER2vVJUWTh6l5hXZ5hCI4YyImRWZkR5l0SKqGSpm3Wna4a3e3e5m2mqqXl5pog3YnlFVIp4d6JERSJmZTOJuTWZuliZyXmYqXmZuXmqyXeYqGZ1iGWVaWV0Z0Rmh1S3vEenqWRDREmIiZiJmJdGRIYzE4RFRmI2djF4lQSpqWeovLe3i2aYaFdohoiIdph4eKtGVrt2Z5VCRTVDRSV1eDWZujeKujmZuIm66ceIyXd3qHWHqWWVeHZldXVGlndFZYp2h4V1dlV3Z5VEVYVFZUZ81mZIkHhFQ2enW1e2bnrEfKh4dpVZd2V3a1eYmnmntZp2hLhVNoV1V2R2ZliYeWi4nFina3aTbFWTSkajS2uGWX11eNyZt6Rol0NmmCZ3tkZIl3Q1hFdnd3d3h4d2d3ZXdWZalWd6l3iXeXiTSXzFbb3avcmHeIZDI2QlUkNJlDRollZ3dnVjRlVUVFVlVVZ1Z1aIeFWId1aFV1aZl1u2Xa3azcZJlEWJuVi5q4qXiJlmZ3VjRkd3dod3d3h3iHd3d4ZXdXZapWeJmGmUWo7FfczJrLhmVoMlQjBYhAR4h0dohnh4hnVlZkZlVVVlVlVmZlZ1Z2eIeGZ2ZlaZmVymW6q4rJRmdkvnjp6na+llZoZ2dlVURkaHZXZ2Z3hoeIiXh4VDQnQ2VEZ6mlhpl5mXh53His2ZmclYhYdjNXbEbHKHmUMVYjRUd0V1VUZVZ1V1VUZ3aFd1Z2dVV1RlVkZVVmilWnuIiIrprnu4nJrnfqe4inV1ZmeZh3l5Vqt2Z6qGmYipmoeYmJh4lpl4iZp6maeKmYOUWWJkZiEFQgQGQjZYlVd4h2V0ZjVlVkdlVld0RUaFV1VUZleGh2mom3nHimu4mpvnrnm5m4mnmZimeIVVVVNEREm6jaq6jZiYloiYpnmaqHd6mHJGhTAkYhM3VVVWVmRHZEV5lkiJl4loZ6ZnZ4iImISniTd2eFmFaHqXiXq1e3inmmvHipzarqe3mWZ2l0VldlV2d1ZmdUVWdUVEZDIyNCmpZqmJY3mKpWa8vnerrnZ6l1NYdUVmRkZ3ZWV4h2OJl1NqqIVneIJEVkNFZnh3d6ZmaTdomEd4mViXjYh3fmemmHu3uquYuaiIh2h3ZmlWhGhEhGZGdGlZhXdXhCEzUhp2mtuXh8qoZaipV4mKmYlqt4hnZphTJqQzNVGIdhOqlzSat0VYlmk1VZZVRnV3d3ZVRVZEVEVldkVVhUVViEVkh1RlqDSJ1ziZ2G25uqymqZ2XuJmmiaiYpneGiFdTZUhpmKu2aIijRnVjZnVmeWibvIit2parlmV6hFMpgUM4YzdmZnd2aHVmeFR1WEq1XKRFVTVldkRYhyZoeGdoh2aIqUVphkiolUiorGvnjnnEbHalW1V0R0h2V3m2a4alalhZiKh1d4hzd3d2Z4d3ZYdnhVZZlldqloZdxXNuxGaXiFqkbIjDPIaBKWWBKWW1a2RGVUNVVDNXVDRUZTRWZUZmZlZmdkSJh0WaiUfKq2epiXm3e4eYini4mnvJnajGfHyYislmeKZldodnlnhodoldlap6lqumeqrGjJaVeWEkUyA1UyR3ZleVSGeVSGdoh2VVVWRVVUNWVTNUVTNWVDR3Z0WHaFeoeWioinm4jIvIrKzHjKunipmXeImWeHd1V1ymW8qGaamHiZlol6tppquqqqiomoR3dVI2QTIVQjRVZVZ2ZmRXd3SXeYamaWeHh1ZlVnVURFRFRDVURUVWVUV2Z0eYeWrIjZrYnovHjZrIm4iHdmiXeYl2Z2d2ZXZkVVyYecuGabqGeZqYiamImJeXiGR2dkIncDIZcCNHdVWFWpemaoaXemaIiHd3dldndmdlRYdVVHVERUVkRlV1Z0aYiFinimzZrpvnnpmommeYmWeHd3WFaHV1Z1V2hmR1ZkqZibqHiaiGaXiIiXhnhocjM4YlUoRMsmOKpkS3bHbHfYeneWhFVFgmUllXdnmIiIVWVmZVRFRVZURVVDR2ZjS6qke4m0q6u2q6q4ipq3anmlWWeWW3i3XHm2ZndlVVZUmHeZiHeZmIiJmIiJl3Z4gzJIUUQoJLsnJ6tjS3fFfIjIiHd2glQmg2Y2h4h3mYmYVUVVVUVVVUVVVVVVVndkWauUjJrEu4nGu5q5iZmoamelSmemXHm2W3imVWdFVFVEiIiJiIiJiHeIiHeIhTNYciE5Q5g4JsxUOoikbXjXi4iXc1Q2gmU2hod3iIiImZmZVERVVURVVUVVVWZUWKp1bLy1q4m1u5q5mpqpeni2WmelW3m2bHm3ZmdmVGZFVVVV';
 return drillGeometry().scanner(refs,cache,encoded);
}
// Cypher, 112 x 64 self view. Only unsigned contrast planes from the
// central action area are accessed. No colour, gauges or match state.
function cypherMatcher(refs,cache){
 const moves=['SLC','変形','空中近接','空中2段攻撃'].map(t=>'サイファー／'+t);
 const enabled=moves.map(move=>refs.has(move));
 if(!enabled.some(Boolean))return ()=>null;
 const memo=new WeakMap(),ascent=new WeakMap();
 function geometry(row){
  if(memo.has(row.raw))return memo.get(row.raw);
  const g=cache.read(row.raw).gray;
  let peak=0;
  for(let y=14;y<=46;y++)for(let x=32;x<80;x++)peak=Math.max(peak,g[112*y+x]);
  const hi=.87*peak,hot=.94*peak,lo=.6*peak;
  let left=0,right=0,wingL=0,wingR=0,star=0,shadow=0,muzzle=0;
  let head=0,edge=0,broadL=0,broadR=0,core=0,tail=0,jetL=0,jetR=0;
  let flareL=0,flareR=0,plume=0,spine=0,white=0,shaft=0;
  for(let y=14;y<=46;y++)for(let x=32;x<80;x++){
   const i=112*y+x,a=g[i],dx=Math.abs(x-55.5);
   if(dx<=9&&y>=34&&y<=44)edge+=Math.abs(g[i+112]-g[i-112])/(peak||1);
   if(y>=36&&y<=44&&dx<4&&a<lo)core++;
   if(a<hi)continue;
   if(y>=34&&dx>=14)tail++;
   if(y>=38&&dx>=5&&dx<=12){if(x<56)jetL++;else jetR++}
   if(y>=39&&dx<5)spine++;
   if(y>=29&&y<=40&&dx>=12){if(x<56)flareL++;else flareR++}
   if(y>=29&&y<=39&&dx<10)white++;
   if(y>=38&&x<56&&dx>=5&&dx<=13&&g[y*112+111-x]>hi)plume++;
   if(y>=39){if(x<=48)left++;else if(x>=63)right++}
   if(y>=29&&y<=39&&dx>=8){if(x<56)wingL++;else wingR++}
   if(y>=28&&y<=41&&dx<10)muzzle++;
   if(y<=29&&dx<6)head++;
   if(y<=35&&dx>=8){if(x<56)broadL++;else broadR++}
   // Separated broad dagger flares with a dark lobe just underneath.
   if(y>=25&&y<=39&&a>=hot&&Math.min(g[i-2],g[i+2],g[i-224],g[i+224])>.78*peak){
    star++;
    if(Math.min(g[i+560],g[i+672],g[i+784])<.48*peak)shadow++;
   }
  }
  // The two narrow symmetric exhaust columns of the preceding jump.
  let paired=0,wide=0,narrow=0,upper=0;
  for(let x=0;x<=18;x++)for(let y=36;y<=46;y++){
   const i=112*y+55-x;
   if(g[i]<.83*peak||g[i+1+2*x]<.83*peak)continue;
   if(x<4)narrow++;
   if(x>10)wide++;
   if(x>=5&&x<=9){paired++;if(y<42)upper++}
  }
  const launch=paired>=32&&upper>=11&&narrow<=18&&wide<=16;
  if(enabled[2]){
   // Long, near-vertical edge of the raised blade, before its lateral sweep.
   for(let x=52;x<=60;x++)for(let m=-1;m<=2;m++){
    let n=0;
    for(let y=15;y<=34;y++){
     const i=y*112+x+Math.round(m*.12*(y-25));
     if(g[i]>.83*peak&&g[i]-.5*(g[i-6]+g[i+6])>.15*peak)n++;
    }
    shaft=Math.max(shaft,n);
   }
  }
  // A close target can put the dagger fan below the usual wing line.
  // Count only the central muzzle edges and the two moving lower lobes.
  let dark=0,cap=0,stem=0,fan=0,coreL=0,coreR=0,top=0;
  let bolt=0,widePair=0,lowerL=0,lowerR=0;
  if(enabled[3])for(let y=24;y<=46;y++)for(let x=33;x<=78;x++){
   const i=y*112+x,d=Math.abs(x-55.5),v=g[i];
   const mate=g[y*112+111-x];
   if(x<56&&d<=10){
    if(y<40&&d>=3&&Math.max(v,mate)<.24*peak){
     dark++;
     if(y<=32)top++;
     if(y>=26)for(let k=3;k<=8;k++){
      if(Math.min(g[i-112*k],g[112*(y-k)+111-x])>=.53*peak){cap++;break}
     }
    }
    if(d<=4&&y>=31&&y<43&&Math.max(v,mate)>.75*peak)stem++;
    if(y>=35&&y<=44&&d>=2&&d<=8){
     if(v>.68*peak)coreL++;
     if(mate>.68*peak)coreR++;
    }
    if(y>=37&&d>=3&&Math.min(v,mate)>.61*peak)fan++;
   }
   if(d<=6&&y>=29&&y<=42&&v>.61*peak&&v-g[i+336]>.25*peak)bolt++;
   if(y>=40&&d>=8&&v>.72*peak){
    if(x<56)lowerL++;else lowerR++;
   }
   if(x<56&&d>=8&&v>.75*peak&&g[112*y+111-x]>.75*peak)widePair++;
  }
  const p={dark,cap,stem,fan,coreL,coreR,top,bolt,widePair,lowerL,lowerR,launch,core,tail,jet:Math.min(jetL,jetR),plume,spine,
   flare:Math.min(flareL,flareR),white,left,right,wingL,wingR,muzzle,star,
   shadow,head,broadL,broadR,shaft,edge};
  memo.set(row.raw,p);
  return p;
 }
 const flash=p=>p.flare>=104&&p.white>=166&&p.tail>=148&&p.core>=8&&p.edge>=12;
 const flying=p=>p.jet>=11&&p.jet<=33&&p.plume>=10&&p.spine<8&&p.core>=42&&p.flare<36&&p.white<70;
 return rows=>{
  if(rows.length<19)return null;
  const recent=rows.slice(-58),q=recent.map(geometry),end=recent.at(-1).t;
  // Preserve only a launch timestamp across overlapping two-second scans.
  // A new stream has no matching frame identity, so it starts empty.
  const first=recent[0],overlap=ascent.get(first.raw);
  const carried=overlap?.time===first.t?overlap.jump:-Infinity;
  let jump=carried;
  for(let j=0;j<recent.length;j++){
   const r=recent[j];
   if(q[j].launch)jump=r.t;
   ascent.set(r.raw,{time:r.t,jump});
  }
  const hits=new Map();
  function put(m,i){
   const at=recent[i].t;
   if(!enabled[m]||end-at>1.015||hits.has(m))return;
   hits.set(m,{move:moves[m],side:'self',score:.8,at});
  }
  for(let i=10;i<q.length-7;i++){
   const f=q[i],time=recent[i].t;
   if(end-time>1.16)continue;
   let launch=time-carried<=1.72,continuous=true;
   for(let j=i-6;j>=Math.max(0,i-34);j--){
    if(q[j].launch&&time-recent[j].t<=1.72){launch=true;break}
   }
   if(!launch)continue;
   for(let j=i-10;j<=Math.min(i+8,q.length-1);j++){
    if(Math.abs(recent[j].t-time-(j-i)*.05)>.038){continuous=false;break}
   }
   if(!continuous)continue;
   function max(a,b,key){
    let v=0;for(let k=i+a;k<=i+b;k++)v=Math.max(v,q[k][key]);
    return v;
   }
   function mean(a,b,key){
    let v=0;for(let k=i+a;k<=i+b;k++)v+=q[k][key];
    return v/(b-a+1);
   }
   function count(a,b,fn){
    let n=0;for(let k=i+a;k<=i+b;k++)if(fn(q[k]))n++;
    return n;
   }
   // Compare the dark centre before takeoff, the wide luminous front and
   // the continuing central silhouette. A uniform flash fails the test.
   if(enabled[0]&&flash(f)&&count(0,4,flash)>=3&&
      count(-7,-1,p=>p.flare<=78&&p.core>26&&p.white<105)>=3)put(0,i);
   if(i+8<q.length){
    // The initial plume narrows into sustained bilateral fighter exhaust.
    if(enabled[1]&&f.jet>=21&&f.plume>=25&&f.spine>=6&&f.white<55&&
       count(2,8,flying)>=5&&max(-5,-1,'white')<75)put(1,i);
    if(enabled[2]&&f.shaft>=6&&max(-7,-2,'shaft')<6&&mean(-4,-1,'muzzle')<24&&
       mean(-4,-1,'edge')>10&&mean(-4,-1,'spine')<18){
     const upright=max(0,3,'shaft')>=13&&count(0,5,p=>p.shaft>=10)>=3&&max(0,4,'head')>=17;
     const sweep=count(0,3,p=>p.broadR>p.broadL+138)>0&&max(0,3,'head')>=16;
     if((upright||sweep)&&(count(3,8,p=>p.shaft<7)>0||max(3,8,'right')>=85||
        max(3,8,'broadR')-max(0,1,'broadR')>85))put(2,i);
    }
   }
   if(enabled[3]&&i>=15){
    // Forward under a steep camera: the paired dagger flares stay close
    // to the body. A separate dark projectile with a bright curved lip
    // moves through the central line, before or after that pair.
    if(max(-8,5,'head')<22&&max(-8,5,'muzzle')<40){
     const pair=p=>p.fan>=10&&p.coreR>=9&&p.coreL>=10;
     if(max(-8,-1,'dark')>=7&&max(-8,-1,'cap')>=4&&max(-6,-1,'stem')>=10&&
        count(0,1,pair)>=1&&mean(-6,-1,'coreL')<4&&mean(-8,-2,'fan')<5&&count(0,5,pair)>=3&&
        count(0,4,p=>p.dark<=2)>=3&&mean(0,4,'muzzle')<14&&max(0,4,'right')>=18)put(3,i);
     if(count(-7,-1,pair)>=3&&max(-7,-1,'stem')>=10&&max(-7,-1,'dark')<=6&&
        count(0,4,p=>p.dark>=18&&p.top>=8)>=3&&max(0,4,'cap')>=12&&
        mean(0,3,'stem')<3&&mean(0,4,'fan')<9)put(3,i);
    }
    const intense=mean(-11,-4,'right')<12&&mean(-8,-3,'widePair')<28&&mean(1,6,'widePair')<76&&max(-15,-4,'left')>=38&&max(-15,-4,'left')>=max(-15,-4,'right')+20;
    // The narrow repeated salvo must be on the opposite side in time
    // from the expanding dagger pair. Either direction of weapon order.
    if(intense&&count(-7,-1,p=>p.bolt>=12)>=4&&max(-5,-1,'star')<=5&&
       max(0,3,'lowerR')>=18&&max(0,3,'lowerL')>=35&&max(1,6,'wingR')>=40&&
       max(1,7,'wingL')>=20&&max(1,6,'star')>=13&&max(1,7,'shadow')>=6&&
       mean(1,6,'head')<25&&mean(3,7,'right')<20)put(3,i+1);
    if(intense&&max(-7,4,'star')<14&&mean(-10,-3,'left')>=26&&max(-8,-3,'widePair')>=13&&
       max(-8,-3,'lowerR')>=32&&mean(-7,-2,'bolt')<=16&&
       mean(1,6,'bolt')>=22&&mean(1,6,'muzzle')>=17&&mean(1,6,'left')<12&&
       mean(1,5,'head')<25&&max(1,7,'wingR')<24)put(3,i+1);
   }
   // A side dash can release the narrow central shot before or after the
   // daggers. A single burst must not count as a two-weapon sequence.
   if(enabled[3]&&f.star>=17&&f.star<=115&&f.star>=max(-2,2,'star')&&
      max(-1,2,'wingL')>=33&&max(-1,2,'wingR')>=24&&max(-1,3,'shadow')>=4&&
      max(-3,0,'left')>=52&&mean(-3,2,'head')<25){
    const pre=mean(-10,-6,'muzzle'),post=mean(4,7,'muzzle');
    if(pre>=21&&post<=20&&pre>post+9)put(3,i-3);
    if(post>=23&&pre<=18&&post>pre+10)put(3,i+2);
   }
  }
  // Flight can legitimately precede an SLC. In that overlap the newer
  // attack wins. Hold other combinations when the evidence conflicts.
  if(hits.size===2&&hits.has(0)&&hits.has(1)&&hits.get(0).at>hits.get(1).at+.4)return hits.get(0);
  return hits.size===1?hits.values().next().value:null;
 };
}
// 低い姿勢で突進する自機、その背後で広がる光と、右下に伸びる武器の輪郭。
function specMatcher(refs,cache){
 const move='スペシネフ／特攻';
 if(!refs.has(move))return ()=>null;
 const full=specAtWidth(move,cache,1),narrow=specAtWidth(move,cache,2/3);
 return rows=>full(rows)||narrow(rows);
}
function specAtWidth(move,cache,width){
 const memo=new WeakMap();
 // A wide camera compresses the silhouette, the disc and the scythe
 // together. Sample the same geometry with a narrower horizontal span.
 const columns=Array.from({length:112},(_,x)=>Math.round(55.5+(x-55.5)*width));
 function read(r){
  let p=memo.get(r.raw);
  if(p)return p;
  let {gray:g,edge:e}=cache.read(r.raw);
  if(width!==1){
   const a=new Uint8Array(112*51),b=new Uint8Array(112*51);
   for(let y=28;y<=50;y++)for(let x=30;x<=80;x++){
    const src=y*112+columns[x],dst=y*112+x;
    a[dst]=g[src];b[dst]=e[src];
   }
   g=a;e=b;
  }
  let body=0,peak=0;
  for(let y=31;y<=47;y++)for(let x=35;x<=75;x++){
   const i=112*y+x;
   if(g[i]>peak)peak=g[i];
   if(y>=33&&x>=43&&x<=68&&e[i]>=36)body++;
  }
  p={g,e,body,peak,left:mean(g,35,33,9,14),right:mean(g,64,33,10,14)};
  memo.set(r.raw,p);
  return p;
 }
 function mean(g,x,y,w,h){
  let v=0;
  for(let i=0;i<h;i++)for(let j=0;j<w;j++)v+=g[(y+i)*112+x+j];
  return v/(w*h);
 }
 function shape(p){
  if(p.shape)return p.shape;
  const g=p.g;
  let best={score:0};
  const unit=Math.max(p.peak,130)/255;
  for(let y=36;y<=44;y++)for(let x=54;x<=58;x+=2){
   const left=mean(g,x-18,y-4,6,5),top=mean(g,x+11,y-5,5,3);
   const bottom=mean(g,x+6,y+3,6,2),body=mean(g,x-10,y,10,4);
   const halo=(left+top+bottom)/3;
   if(halo<177*unit||halo-body<63*unit||Math.min(left,top,bottom)<140*unit)continue;
   // 左の弧は腕の外を回る。下端へ伸び続けるダッシュの噴射と区別する。
   const arc=mean(g,x-22,y-1,6,5),arm=mean(g,x-14,y+2,8,3);
   if(arc<180*unit||arc-arm<56*unit)continue;
   let line=0,rise=0,fall=0;
   for(let u=5;u<=18;u++){
    const k=(y+Math.round((u-12)*.34))*112+x+u;
    const a=g[k-448],b=g[Math.min(k+448,48*112+x+u)];
    const v=(g[k-112]+g[k]+g[k+112])/3;
    if(a>v+36*unit)rise++;
    if(b>v+36*unit)fall++;
    if(Math.min(a,b)>v+30*unit)line++;
   }
   const score=(halo-body+Math.min(left,top,bottom)*.4)/unit+line*9+Math.min(rise,fall)*3;
   if(score>best.score)best={x,y,score,left,top,bottom,body,halo,rise,fall,line};
  }
  return p.shape=best;
 }
 // 射撃前の姿勢変化を、胴と肩の動く輪郭から測る。
 function prepare(rows,j){
  let upper=0,lower=0;
  for(let h=j-5;h<j;h++){
   const p=read(rows[h]),b=read(rows[h-1]);
   const edge=Math.max(32,p.peak*.245);
   for(let y=29;y<=46;y++)for(let x=45;x<=66;x++){
    if(y<34&&x>=50&&x<62)continue;
    const i=y*112+x;
    if(p.e[i]<edge||Math.abs(p.g[i]-b.g[i])<=p.peak*.11)continue;
    if(y<38)upper++;else lower++;
   }
  }
  return upper>=115&&lower>=95&&upper>=.40*lower;
 }
 return rows=>{
  if(!rows||rows.length<8)return null;
  const end=rows.at(-1).t;
  for(let j=6;j<rows.length-1;j++){
   const t=rows[j].t;
   if(end-t>1.015||t-rows[j-6].t>.36||t-rows[j-6].t<.24)continue;
   const p=read(rows[j]),b=read(rows[j-1]),a=read(rows[j-2]);
   const u=Math.max(p.peak,130)/255;
   if(p.left<120*u||p.right<100*u||p.left+p.right<235*u)continue;
   // 正面の障害物で片側の弧が遅れて見える場合も、直前の両側の暗部からの立ち上がりを要求。
   const c=read(rows[j-3]);
   if(Math.min(a.left+a.right,b.left+b.right,c.left+c.right)>261*u)continue;
   if(p.left-Math.min(a.left,b.left,c.left)<25*u||p.right-Math.min(a.right,b.right,c.right)<18*u)continue;
   if(b.body<110||a.body<110||!prepare(rows,j))continue;
   let prior=false;
   // 相手と重なった後に同じ姿勢が再度見えても再発動とは扱わない。
   for(let i=j-1;i>=0&&t-rows[i].t<=.64;i--){
    if(shape(read(rows[i])).score>=294){prior=true;break}
   }
   if(prior)continue;
   let first=null,consecutive=0,lastY=0;
   for(let k=j;k<rows.length&&rows[k].t-t<.47;k++){
    if(rows[k].t-rows[k-1].t>.084||rows[k].t<=rows[k-1].t)break;
    const q=shape(read(rows[k]));
    if(width!==1){
     // Reject thin rays and single launch flashes. The same descending
     // blade must divide the arc over three distinct observations.
     if(q.score<310||q.line<9||q.y<37||first===rows[k].raw){
      consecutive=0;continue;
     }
     consecutive=consecutive&&Math.abs(q.y-lastY)<=3?consecutive+1:1;
     lastY=q.y;first=rows[k].raw;
     if(consecutive>=3)return {move,side:'self',score:.8,at:t};
     continue;
    }
    if(q.score<294||q.line<7)continue;
    if(first&&first!==rows[k].raw)return {move,side:'self',score:.8,at:t};
    first=rows[k].raw;
   }
  }
  return null;
 };
}
// Average of the *change* of a local contour over time. A static edge has
// zero weight at every spatial position. No intensity or tint is encoded.
function poseFeatures(){
 const dims=384,grid=96;
 const groups=[[-8,-7,-6],[-5,-4],[-3,-2],[-1],[0],[1],[2,3],[4,5],[6,7,8]];
 const bins=groups.length,size=dims*bins;
 function frame({gray:g},scale=1,down=0){
  const v=new Float32Array(dims);
  let energy=0;
  // The outside counters, round clock and lower strip never enter these cells.
  for(let y=18;y<46;y++){
   const row=((y-18)>>1)*6;
   for(let x=35;x<77;x++){
    // Include the derivative footprint. On a wide source the inner
    // edge of an ERL panel sits closer to the centre of the frame.
    if(y>=23&&(x<43||x>68))continue;
    const col=scale===1?Math.floor((x-35)/7):Math.floor(3+(x-55.5)/(7*scale));
    if(col<0||col>=6)continue;
    const p=(y+down)*112+x,k=row+col;
    const dy=g[p+112]-g[p-112],dx=g[p+1]-g[p-1];
    const a=Math.min(140,Math.abs(dy)),b=Math.min(140,Math.abs(dx));
    v[k]+=a;v[k+grid]+=b;v[k+2*grid]+=dy>=0?a:-a;v[k+3*grid]+=dx>=0?b:-b;
    energy+=a+b;
   }
  }
  // Normalize each orientation separately. Both signs describe spatial
  // gradients. Per-window centering below removes stationary paint lines.
  for(let n=0;n<dims;n+=grid){
   let mean=0,sum=0;
   for(let i=n;i<n+grid;i++)mean+=v[i];
   mean/=grid;
   for(let i=n;i<n+grid;i++){v[i]-=mean;sum+=v[i]*v[i]}
   const u=1/Math.max(600,Math.sqrt(sum));
   for(let i=n;i<n+grid;i++)v[i]*=u;
  }
  return {v,energy};
 }
 function center(v,mask=15){
  let sum=0,before=0,after=0;
  for(let j=0;j<dims;j++){
   let mean=0;
   for(let i=j;i<size;i+=dims)mean+=v[i];
   mean/=bins;
   const use=mask&(1<<Math.floor(j/grid));
   for(let i=j;i<size;i+=dims){
    const z=use?v[i]-mean:0;
    v[i]=z;sum+=z*z;
    if(i<dims*4)before+=z*z;else after+=z*z;
   }
  }
  const norm=1/Math.sqrt(sum||1);
  for(let i=0;i<size;i++)v[i]*=norm;
  return {v,sum,before,after};
 }
 function describe(rows,at,mask=15){
  const v=new Float32Array(size);
  let k=0;
  for(const offsets of groups){
   for(const d of offsets){
    const a=rows[at+d].v;
    for(let j=0;j<dims;j++)v[k+j]+=a[j]/offsets.length;
   }
   k+=dims;
  }
  return center(v,mask);
 }
 function decode(s,mask=15){
  const bytes=atob(s),v=new Float32Array(size);
  if(bytes.length!==size/2)throw Error('Invalid time profile');
  for(let j=0;j<size;j+=2){
   const x=bytes.charCodeAt(j/2);
   v[j]=(x>>4)-7;v[j+1]=(x&15)-7;
  }
  return center(v,mask);
 }
 function score(q,p){
  let a=0,b=0;
  const x=q.v,y=p.v;
  for(let i=0;i<4*dims;i++)a+=x[i]*y[i];
  for(let i=4*dims;i<size;i++)b+=x[i]*y[i];
  const pre=a*Math.sqrt(q.sum*p.sum/(q.before*p.before||1));
  const post=b*Math.sqrt(q.sum*p.sum/(q.after*p.after||1));
  return {a:a+b,pre,post};
 }
 function window(rows,i){
  const t=rows[i].t;
  if(i<8||i+8>=rows.length)return false;
  for(let k=-8;k<=8;k++)if(Math.abs(rows[i+k].t-t-.05*k)>.039)return false;
  return true;
 }
 return {grid,dims,groups,bins,size,frame,center,describe,decode,score,window};
}

function poseRelease(rows,i){
 // The limb lifts for recall as well. Look for the momentary narrow
 // outline expanding outside the limb before accepting a pose alone.
 for(let j=i-3;j<=i+2;j++){
  const a=rows[j-2].raw,b=rows[j].raw,c=rows[j+2].raw;
  let ridges=0,outer=0;
  for(let y=18;y<=44;y++)for(let x=38;x<=73;x++){
   if(y>=22&&(x<44||x>67))continue;
   const k=(y*112+x)*4;
   let r=0;
   for(let u=k;u<k+3;u++){
    const s=b[u]-Math.max(a[u],c[u]);
    if(s<52)continue;
    r=Math.max(r,Math.min(s,b[u]-Math.min(Math.max(b[u-8],b[u+8]),Math.max(b[u-896],b[u+896]))));
   }
   if(r>=52){
    ridges++;
    if(Math.abs(55.5-x)>8||y<32)outer++;
   }
  }
  if(ridges>=37&&outer>=9)return true;
 }
 return false;
}
function poseSpread(rows,i,cache){
 // A missed slide can briefly show the same prepared pose as the V. Both
 // shoulders must open, with two resolvable flares above a visible torso.
 let count=0;
 for(let j=i-1;j<=i+4;j++){
  const {gray,edge}=cache.read(rows[j].raw),q=dischargeEvidence(gray,edge);
  if(q.peak>110&&q.wings>=.37&&q.shoulder>=.46&&q.shoulder-q.body>.28&&
     q.body>.036&&q.body<.32&&q.span>28&&q.span<37&&Math.abs(q.center-56)<4&&
     q.height>=19&&q.height<32&&q.slope<3.1&&++count>=2)return true;
 }
 return false;
}
function poseAccept(a,pre,post,energy,gap){
 if(a<.215||pre<.12||post<.165||energy<2.3||gap<.055)return 0;
 return .65*a+.18*post+.17*pre+.1*Math.min(gap,.24);
}
// Use only observed pictures at their own timestamps. A late callback may
// put the expected pose outside the fixed row index even at a 60 Hz input.
function alignPose(rows,i){
 const t=rows[i].t,ids=[];
 let j=Math.max(0,i-13),unique=0,loose=0;
 for(let k=-8;k<=8;k++){
  const target=t+k*.05;
  while(j+1<rows.length&&Math.abs(rows[j+1].t-target)<Math.abs(rows[j].t-target)-.000001)j++;
  const error=Math.abs(rows[j].t-target);
  if(error>.05001||error>.035&&(k===-8||k===8||++loose>1))return null;
  if(j!==ids.at(-1))unique++;
  ids.push(j);
 }
 if(unique<14||ids[8]!==i)return null;
 for(let j=ids[0]+1;j<=ids[16];j++)if(rows[j].t-rows[j-1].t>.10001)return null;
 return ids;
}
function poseMatcher(refs,cache,verifyShape){
 const spec=/* measured profiles */{"mask":15,"items":[["ライデン／レーザー","ordinary",0.628,"iYiZyomsm5vKeYiXenendplXdGVneGZndIUXdjQHdacndGZneyKneUiHd3d3d3d3iYiImYeJeIiXemS3dqmHeWhXdJpneVNneTA3eXQndYo3dXi3eSK3fEind3d3d3d3aHiGM3QzQUEUeJmHdp1neUS3frrHeFWncEAHes6Xenvne1RHekVncpqXd3d3d3d3lohZh6VYaJV4eLN3fGgHfkZXdLOnfLUXcOHXe6CHfjlXe4VHdHkneUTHd3d3d3d3yIq76nnNnMvqenbHeniHc5oXcUMndmVXeXZHd2cXeGMHd0VXemJndWRnd3d3d3d3u7ma3aiLrtiZfIind4h3c3YXcmU3dVVXeDJ3fVaHeDQnd0ZneXRXdlRnd3d3d3d3eKuHJLhRMBEEdZwXdbp3ewDXfbvXfHjHeVQ3cLo3fjfnd6hneKeXczZ3d3d3d3d3dVmYd5V2iqRYecNHeeBXfkkHddKne0snfgw3fHJnfGlncHdncndHeGeXd3d3d3d3dmVndkRmhol4eme3emeXdqlHc2ZHdmVnfojXeYe3elVXd1ZXdodndVRnd3d3d3d3iFV4mFV4m3ZpfLqHeoendac3dHZXdGZXd0WHeWbHejRXd1Y3dZdHdWZnd3d3d3d3p4dZdYl3RTRmdHcXdbdXeBOneXiXe3eXfnbXcJkHdUWHdbiHebyXdVZXd3d3d3d3V3alaISIl7R2eaN3deCnfnc3d6WHeUtXfQ4Hc1tHeGhXcmd3dqZ3eKV3d3d3d3d3RDNFRBEzUzIldmVnd3Z3d4h3eJqHeIiHeom3emfXeIqneomXd5p3d5l3d3d3d3d3VERVVDNVdjJXeGZnemZ3d4hneZmHeImHeIiXd1eHeIeXeYd3d5pndod3d3d3d3d3d5h3dohphlVodkd3eIV3d2d3dTNXeJh3fHnXeZlnc1I3c2iXeJqHeFR3d3d3d3d3d4V3aJR2Z8KHdpaXddKndsN3d3d3dnaXeypXdGpXdllXd2eHeHh3dnh3d3d3d3d3RUNFExARQhEEhWZIhWZoiHaIiauIh4h4iYnIinjoi4vIiYmIhs14h6p4iIiIiIiIVFVVVDNEZBFGhVZYiHd4h6l4iZmIh4h4h4mIhYmYiIioiYd4h6t4hql4iIiIiIiIdoh3lnmLlmdpdjVneXWHdXhXdBJXdndne5vXfoiHcEEHc3iHd+6HeKl3d3d3d3d3iHV3d6R3dcKXdoaXdZWnc9KXeHhndnaXeVlHdy4ndGhneWh3eIaHduFnd3d3d3d3Z3ZVI0MhQzE0dWZHdXZnd2Z3eauHeImHdnmXeZm3eYrHeZmHdqyHeamHd3d3d3d3ZmVVU0VEUyJFdFRXdWdnd4iHe5mneYmneJuXdHh3d5i3eIiHeJqXd5l3d3d3d3d3eJd3x4p6qGl4eESXeHWHd7tndSJ3dIhXeJu3fkXHcHUHdHh3dndneoh3d3d3d3d3eXZ3eHeHZLKYdYaXeGd3cdKHdkpnc3a3dIaXdz6HcZS3eHineHa3dqdnd3d3d3d3eHd3aYiXZnZlc2Y3dHdXd0WHeoiXd3iHdGd3dqmXd3ind4d3dnh3eId3d3d3d3d3d3dmZndmY2dWc3dXdWZneGenemaXeJmHd7yHdYlnd5mXd4h3eIiHd4d3d3d3d3d3eHd33Iisq6rKZ4d2aUWGZstWY2dGZHdGZImGaSKWZqg2aWd2ZTNmaodmZmZmZmZmd2h3lFmWc0q2dTuXdxyHcHineTtHdYWndLSXdnmndbSHenhneWaXdlpXd3d3d3d3eJmHau64iKuIdIlHdYhneVaXemWXd3d3c1ZXc6lXdFZndod3dVZnd3Z3d3d3d3d3Z4l3Z7yYZr6Xc4lXdVVXeUSneUSHd4mHdqt3dZhndYh3dnd3d2d3d2Znd3d3d3d3ZkR2fDO2jd7oeJaXeDZndstHc6pHdXdXcodXdBJ3fNuXe2d3dSJXeXZ3d3d3d3d3d3dndyxndw5Wdh13dw6HcC63eTpXdYaXdMOndcXHd6SHend3eWaXdzxnd3d3d3d3eLuIqu6rjKu5eqm3eJhXelXHeESXdmVncWU3cmU3cmRXdGZ3djNXdVZ3d3d3d3d3Z6uYad64ac7Hd4mXd3dneTTHdkR3dXZndHdXdoZndXZndXd3dDRneGV3d3d3d3d3diN2SEVUbOzXfYbndTaHdLkndrtXdWZHcmc3dXSnfbyXe0ZndTNXd5iHd3d3d3d3d4hXZzxYew43eh03dQ53cx2neGh3d3d3c8Ond9OXd3aXeIaHeVhndzpnd3d3d3d3"],["ライデン／レーザー","low",0.357,"iHiIyHeLiay5ab2ma6rGaoiWaXaWZiJmZENGZUMGZ6dmZlWWZFaWZVZmZmZmZmZmiXV4mHVoeamHarmWau62a5qmaLqWZyCGZTFGZoY2ZYhGZ0SmZgK2aEWGZmZmZmZmaYiXVVVFYEEEdEV3c4o3dENXeJhner2XeXWnfs3ndkfHdUWXdXZ3eOxnd3d3d3d3lodoZ5WFWoV3ebF3d+FHdeDndeCnfME3fTonfQhXdwxXeZZnd5iHd2Wnd3d3d3d3l2WKtmZpiHu4ea7He6vnfKrHeom3d0R3dFRXcTMHd3U3eUNXeWZ3dDOnd3d3d3d3l2V5uHV5moaIfJeXftqnfduXe9yHd3R3c1M3dEQ3c2Ynd1RXeCN3dTOXd3d3d3d3h1RZZ2VVZXmFd3VXdXcXdEe3dZoneLqXeROHfs3nenSnfHeHcGW3dpp3d3d3d3d3WWeGdoSZkoaJcbS3dqN3eqGHduGHedB3fkhHfEhXeStnezZnc0hndXjnd3d3d3d3ZURVQzNDY0NGdkNndXd3d4d3eJh3eKqHdpl3epm3eId3eIeXe4d3eKa3d3d3d3d3ZlRmdTNWhjNXhjJYh1Roh3doiJh4h7t4hpqIiXeYh4Z4iJZoipWIiJZ4iIiIiIiId4eHh4l5hWhXdppXeWSHeHmXdkV3dkRndkaHckInfLh3eISHd3iHc5end3d3d3d3d2Z3d6OXhMGodpSneoRnd6RXdpWHd3WndcDHd7S3doWHekhXd1aXeFh3d3d3d3d3ZURVZTNGU0Q1hjNYhERohJhohnhoh6qIiKuYiorIiEaYiqt4ineYioh4iIiIiIiIZlRmZTNWdkNXhjJYhyF4hWVYiGWIh5p4h6uYhmeIila4iZl4is1Ih6l4iIiIiIiIh6mIZXhmhWhpdppHepaXfFbHeGqndyF3cmdHcFM3eGVHe7tnd4l3dVNnd3d3d3d3d4SHh6OHhbOHdJaHenZXeWond1h3dmendLLHdODXdeGHeUhndnZXeGhXd3d3d3d3dmdVRFZDZFRGhTJog0NYgmY4hHg4h6toiJx4jKzoh0mIh6xoiIZ4ipp4iIiIiIiIZmZmZUVVZDRWhDNohCJohFRIhWZYhr14iquoiXjIiVe4iHloiMxYiLtYiIiIiIiId6l3dnh4dmc3d5tnfJjHfZvHekTHdTJ3c2lncEEHc3dHeKt3fYpHdEGHd3d3d3d3aFiHZ3aWZcOndoaHeVhXeEw3eR03dUq3cMHncuO3dcKndod3fFdneIcnd3d3d3d3mXeJapmodXZXdTNXcURHcEMXcncndrtHeJqneonHd2qHd3mHdqlXd7dnd3d3d3d3d3d3ZnhndGdHc0VHcjNHclQ3ckZHdLxHeYuHeEu3eXq3dstnd+pnd6h3d3d3d3d3iFV4y6neeKppdqx3e5iHe6mneULXdTR3dqpHcEMXdHk3drNXejVndjdnd3d3d3d3iHh3llp2dWimdXiXeFlneEtHeh1HdCyXcNaXc5hndaZndVh3dYeHdqRnd3d3d3d3d4iHSIiFiHaHdVVHcmYnc3cXd4dneYineWmXd3mXeHeHd6hndphnd5l3d3d3d3d3d3h3eHiXdoh3c3hHcmg3c3hHdmd3d2l3eEqXeHeXeLiHdrpHdppnd3iHd3d3d3d3dmZ2qpipjJnIdrl3e0WneXaHdXd3dEUHdLpndphnd2UncnlnemineSRXd3d3d3d3d3hneHhXd1lndiyHeQ5ndR5XdEx3c01ndWlHd3pndod3dJaHeKWHd5hHd3d3d3d3aKmHeaqIipmXeal3e4hHeWaXeFaXd2VneWSHdHVHdYd3dVV3dXh3dmhXd3d3d3d3eJmHaKqnaKunaLyGaYl2Z2emZkV2aTV2Z4V2Z7hmZmdWZ1aWZEZ2Z1h2ZmZmZmZmZnh1aGV1e2W4eUOncleXdacHdZc3ebuXfJhneXqneHmXdTeHdYZHenh3d3d3d3d3dZhnaGpHeyxGfDsncnqndGqneWhnd1tXeR43dTwneklndJend3h3d2eHd3d3d3d3Z8uHmtyqi6mna+yWbpmmbmbmakSmZyJ2Z0JGY2MGZZVmZENmZEd2ZSZGZmZmZmZmd96XaO63ar3Ga962ar2Wa2jGaESGaSCWZmFGZaU2ZXVGZSOWYwOGZzZmZmZmZmZmZlVmNFZCa5bGfADHcWlHcHQHd8tHeu2XfYanfnrndXnHdidndadnfKqHd3d3d3d3Znh3Zy1Ibg4HfisHcXjXdnTHd5WXeqU3fRw3ewtHekpndbaHeXhneFd3d3d3d3d3"],["シュタインボック／Wレーザー","self-wBeam",0.397,"ZlRWiJh3i7qoeZmXepeHeYiXeXmndapXclUndCFHdlZne4i3dndndndnd3d3d3d3dndnhnh3doh3eJiHeGeHeXh3eneHd5h3cYgXdWRHdHZHebyHd7x3eJlnd3d3d3d3VRFWUzRFZGVWeId3dnl3dpmHdHQneUaXe5m3eO6HfMvHfYjXc3cndIhXd3d3d3d3hmeHdVindVqXdqV3dJZ3ekaXecKXdbOXdmiHdKSndbOXdqV3c8KndaSHd3d3d3d3ZkRWiId3irqoeZiXepiHeIiHd3iHeGeHd2d3dkV3d2V3dGVXeXaXd3eHd3d3d3d3dnh3hnh4dnd3eJmXeGeHd3hndWZXeWWXd3d3eIeHd5h3dENHd3Z3eKt3d3d3d3d3VRJWUzRGZHZWeIh3d3h3eZind4VHeZuneqqneKmXdHhHdYdXfHfXd4hXd3d3d3d3hmeHdWindVmXdqR3dJd3dUbXcLLndsGHeVhXdFm3d5WHd3h3eWpHc6WXd3d3d3d3QxJFIjM0QiNFhENYg1VYg2VIg1Q4hiJoiVaYi+6oi964iqq4i6rIjKnYiIiIiIiIZWVmVFRFdUNXhURYhTNYhEVIgjM4giI4ijOojLvIjrvojLvYi4fIi4bYiIiIiIiIiFWIh3d4iLqIdleHeoaXd4lneZund+x3cYcndQBXdQBXdFdXdWZ3fYeXd3d3d3d3dll3hVmHdZWXdWiXdneXccSncIfHcXfXdsKHfh0HfQ4nejpHeFhncmnHd3d3d3d3mHeaZmdnUzNFhDNIg0RYgkRIg0NIhRFoiUOYiu6oiu6ohploiJmYioeoiIiIiIiIh2d4dmZWdURXhURYhSNYhEVYgjI4giMojjPojKrIjJvIjJrIi4jIiVSYiIiIiIiIqpmpuomqmcuZdleHepaHdnhXeYund+x3caoXdgBncgAXdWdXdmd3eFR3d3d3d3d3aGh3d2h3dZaHdVmXd2iXcdSHcXencGjncNHnfi0Hfg4HfB0Xeks3eFh3d3d3d3d3u5m8mGeKdTRWdVRHcjVHdEVXdENHeCN3esyneN6XeHiXd3d3dWZndmZ3d3d3d3d3qneJiGZ4dmZndVVXdTNXdUZndDNndzNnfojne6vHe4i3d3d3dWRHeFSHd3d3d3d3irupvJm6qZmZdmd3eZeHdndHeIu3dclXcBEHdwB3dmZnclUndnZnemeXd3d3d3d3aXd3a2lHaGhndlqHd2iHcrR3dIZ3d2iHfJUXfC0Xd0p3d3eHeFlnd1mHd3d3d3d3eqqoiVeYdlVodWVXdUVneGZ3d3lnepmXesyndmd3dlVnc2ZHd2Z3dmdnd3d3d3d3enaYm1WpimaYeFV3eESHeFaXeWeXfInHeLyHdnh3dmdnczM3dVRXdnhnd3d3d3d3eLuIfKq3emeXdph3dnZndFUneGaXdUNXdCRHeIeHdIhHdXZXe3e3d4h3d3d3d3d3eHdna2gna2g3ekpne1lXeKVHeWhHfTsHe1o3cpbHdJWXdneHeFlnd3d3d3d3d3d3aKl2eHiHiGeIeHiXeXiXepmXepmne6mndqpndCJHdERHdVVHeXdnd1ZXd3d3d3d3Z3eGenenfHi3e3enepineJeXeqqnfLvHc5lHckQnczQ3c0M3d1VXdZlHd3d3d3d3d6lmWKl2Z2aGdnZndEVXeVOHemandTVXdkRneM2HdphnepmHe4endHhnd3d3d3d3d4dniYdHfGc3fVg3e3c3eWhXfDsnfjsHdVmXcMLndJWnd3eHd2h3eXdHd3d3d3d3dppVd5h2iZqXebuXebqHe4iXeoiXecyXdGZHdiFndENHeHeHdWZHdURHd3d3d3d3ZohmZ6p2aLt2d6qHd+13eLmHfMyneLuHcHcHdlRnckIndlVndZlXc1ZHd3d3d3d3dodWVJdGVUVWd0R3dmeHene3d2ZndBE3fonndsxnecyXfIi3dodXdHhnd3d3d3d3d4Z3dqSHd6R3d5VndoZ3ejtnfh0HeWlXdViXdZSnc5Wnd4WHdZSXeJVnd3d3d3d3dYlVh5lmedyXaLyWa7qWaYmWabqWYromZUNWZiBmZmVmaGaGZFZGZKo2ZmZmZmZmZYhmZZpmZbtmdqtnd+53erqXeu2XdbtXc3Y3cTIXdGZHd4l3dVZndWZXd3d3d3d3VHdWZERFZTNWeKh3dGlXd3eXckIHfRPHfqnndu5nfszneXiXcogXdmeHd3d3d3d3dpWHdbOndYaXdoWHd4Znfh0Xe3dXd4ZneStXcdHXdNCncsHHdbOnfEknd3d3d3d3"],["シュタインボック／メロン","special-melon",0.305,"qIiHiIiIeHeId4h3d4Z3d3eHdkV3eEKXeFWXeFV3dGVHdoZneYiXd3d3d3d3d3d3eJmIaJiIeImHeJmHdnhndohXdVZndURHdhFXeTSXeHiHeIiHeIeXdcxXd3d3d3d3R2Z3d1Z3d3d3d2d3eHV3eWaHeFVndVZndplndadnd3iHenindYhXd5lnd3d3d3d3aXd3eHeHd1l3d3d3dXiXdSqndEincmfHdSuneEh3eWZ3fDwneko3d+Bnd3d3d3d3iHd3qHd4aIiHd3eHeIWHdHY3dEQ3dTNXdnZ3enWnepeXeMqHddtXeFWHd3d3d3d3Z4d3ZmZ3Zmd3d2d3eHiXeIeXeHZ3eVKHdxBXeGRneXV3eO6Hdd5neUKnd3d3d3d3d2Z3V1Z3h2d3d2d3eFWHd4V3eVSHd2d3esyndsx3dLtXcoc3fAC3dHZHd3d3d3d3doWHd3eHd3eHd2h3dWmHcHnHcni3ckm3chzHc6PHeGaHdsKHfNEXfg4Xd3d3d3d3eGd3iHeHiIiHd3d3eHaHdWZHdVRHd1ZneKuHd5lnc4k3drlneHeXd2Z3d3d3d3d3Z2Z3ZldnZnd3dnhneYiXeIiXeIeHeHSHd4d3eVWXdplndZhXd2SXdMxXd3d3d3d3d2d3ZnZnd2Z3eHZ3eEWXdmZ3eXWHdd1XdO5HdgB3d2V3eyS3dLtHd6pnd3d3d3d3dod3dnd3d3d3d3d3dliHcHm3c3inc3aneeBneZVXd5V3e0s3eSxXdeCXd3d3d3d3d3d3eHd3h3d3d3d3dmdneGiHdlZ3d1eHeoi3dZxnc4o3dYdXeFaHdnhnd3d3d3d3Z3d3Z3h3d3d3d3ZndoZndnZndpdndmh3drt3e53HdWhXdXZXeUKHc803d3d3d3d3d2d3dnZ3Z3Z3d3Z3eHeXeGiHd5hndu53dJlHdQBndzJnezW3dNxHd7p3d3d3d3d3d3h3dnh3dnd3dneHd1l3dHiHdWiHc8K3eOBne4gneodHfCwneB1ndOCXd3d3d3d3Znd3Z3d3dmZnd2Zndmdnd3d3d3d3d6qHd6yHeXiXdoqHc4k3dlVneId3d3d3d3d3d3h3d4h3d3d3d2Z3dWZXdHhHdXVXdViHdu6HedqneGindGhHd2VndkNXd3d3d3d3d2d3d3d3Z2Z3d3Z3d4l3eVWHeN2HeO6XdwB3dc5ncjEXeDN3e2W3c6tHd3d3d3d3h3h3hnh3d2h3dnh3doaHdViXd2aHdOCHdLSHe0w3eUxHfYYXeg5HeWhHd3d3d3d3Znd3ZndndmZndnd3dmdnd2d3d5eXeHiXd5hneYqXeYmnd1l3c4g3dnZnd3d3d3d3d3d3d4d3d3d3d2Z3dXdXdWdXdERndmeHd52Hdr6HeGeXeCOHdptXeFOHd3d3d3d3d3d3d3Z3d3d3doh3eIh3eGeXed6neYeHeke3d8t3cVUXcnQXegG3eVSHd3d3d3d3h3d3h3hndnd3doZ3doWHdYWXdpdXd5WHdOGHdZSnd4d3eGlXelhHew43d3d3d3d3d3Z3Znd3dndndndndmZneXeXeYeneFaHeEVneXeneXaXd2l3dIlHdmZnd3d3d3d3h3d3h3d3hnd3d4h3dnhndndXdkVnd3l3eJt3d4lneGWXeTSXdohXeVSXd3d3d3d3d4d3h3h3eJl3d4d3eHZ3epmXer23d5mHeWeXd0NHclUnc4Y3eBGHeVWXd3d3d3d3dnd3d3d3dnd3d5V3d4Z3d2d3d4dXdpd3dmiXdYaXd1l3eFlneUpXeg5Xd3d3d3d3Znd3Zndmdnd3d2d3d4mHeomXe5qneZl3dIhHdHZHd2RnejKneiOneWeXd3d3d3d3h2d3hnZnh2d3d2d3d3d3d2d3e3inecyXd4iHdXVXdUNHd1V3dlZ3eGeHd3d3d3d3d5h3h4h3d4iHd2Z3d4h3d6tnclY3cwA3eAGHekOXe5q3et2neLuHd4l3d3d3d3d3d3d3d4V3eIZneWdneHdnfKQnfkgnfhsHfQ4neSw3c0mnc4a3cODncrPnd3d3d3d3Znh3Vnd2d4h3eHh3epqnd4iXeM5ndOondSFHc0E3ezK3fBHHeWendcxnd3d3d3d3h3d2iHd3eId3eXeHenanfXfXeu2XdrpneQCHcAAHdrtnelWneVWHe1eXd3d3d3d3iJh3iamHd3d3d5h3caoncHYXcQA3fgCndIZHe7y3fu7nd813cu4HewDHd3d3d3d3aGh3aYZnaIVneWZnfZQXfrIHfsM3fg4HfQ4ncaTHdNCncODncODncR3Hd3d3d3d3"],["シュタインボック／大メロン","s01",0.305,"qZiIiZmYeZmYeJiHeqiHeZmXeni3d4Z3dkRXdCJHckQneVWHelWXdURXd3d3d3d3d4iHaJiHeJmHeJmHd3l3eZmHeIiXdqlndnhndGZXc2cnc2Y3d1R3dXg3d3d3d3d3V3eIiGd4h3d3iHiIhnZohoiIg1IYhQFIgwA4hVRYjnfojYjYhqpYgN4YiIiIiIiIeHZ3eHeHd0p3d3dndXh3fDlXe2dXfWgnfSwXfEk3d5SXdKKncLHncODnd3d3d3d3mYmIqZmIebqYeIiHeaiHeZeXd3aHdmR3dTJ3dyF3dkRndndndJlHdFNHd3d3d3d3eJh4d2eId4iHd4l3d4p3eJt3d4l3dqh3dXZHdWZXd1NXdVZnc8tHdFRnd3d3d3d3d3eIV2d3h3d3iIh4h2h4iaaYiFRohkZ4hlRYhZZIh3iIhGNYhwJog5s4iIiIiIiIdoWHd3eHd2mHd2hndXh3dkendXanc3andDqXc2fXdWXHeXZnepVXew5Hd3d3d3d3d2d3h2Z3d3d3dmZnd3Znd2d3dVVHdFRHdWZXdnpnd95neKyHc6o3d6uHd3d3d3d3Z2Z3ZmdndmZndnZnd3Znd4dneJd3d5ZndoRHdmZXd5x3ecuXc9sndniHd3d3d3d3iHh4Z4d3d3d3eHZ3d2Znd3eHd1R3d1Vnd8xned6HdxOXcUEXc8lHfADXd3d3d3d3dod3d3d3eHd3d3d3dmd3dXeXdneXdViHdWeHdbGXfA4nejtXeOB3fkoHd3d3d3d3Z3d3Z2Z3dmdnd2ZndmZndmZndFRHdVdHd4h3dplneu6Xd4d3dURXfK7Hd3d3d3d3Z3d3Z3h3eHZ3d3ZndoZXdndnd4ZndlVndkRXdqtXeOqndpendZeHeZeXd3d3d3d3d2d3d4d3d2ZndnVndlZndnd3d1R3d5pXe+6neXencIw3c5ondXdXfgDnd3d3d3d3d3h3d3d3d3d3d3d3d2eHdXeXdneXdoaHdqR3eJRXeeA3dOBHeuEHe+AXd3d3d3d3Z3d3d3d3d3d3d2Z3d3Z3d2d3dWVXdjNnd3ZneMyHeXiXdmZneHiHec2Xd3d3d3d3ZndnZ3d3d2Z3dmVndWVndmZ3d2VndSNXdGdXd3hXelanfmfnflbnfLq3d3d3d3d3d2d3d3d3ZmVndmVndmZndldnd5hndXiHeu23e+6XcXgXdjRneWaXfUXHd3d3d3d3d3h3d3dnd4Z3d3d3d3eHdYaXdYaXdYd3dbKne4VXfWcnfg4Hfg4Hfg4Hd3d3d3d3ZnZmZmZmdlZmdmZ3dmZ3dndndmVXdTVXd7x3d7t3epq3eKuHe3jHeHeXd3d3d3d3dnZmd3Zmd2Znd3V3dYV3dXVndlZXdlVXdIl3dVV3epqne7u3e3ine2i3d3d3d3d3dmZmdmZ3ZmZmZmVmZWZWZohmaJdWaJyGa97GaYS2YGMGaFd2bb3mZs12ZmZmZmZmh3h3h3dnd3d3eGeHd2eHdoaXd5SHdqOXdtF3fDonfg4Xfik3fjkXflgXd3d3d3d3ZmVmVWZmZVVmdWZndmVXdWZnd1Vnd6t3edyXerunekbHeHeHeWWXelSnd3d3d3d3h2Z3hmZndndndnh3dmd3dmd3dlZndleHeXind5uXdop3d4lXeFZndmh3d3d3d3d3d4d3d3d3d3d3dlZndnZndplnepyneu6negC3cwA3cJYHe6qnermXd+6Hd3d3d3d3d3d3d3d3d3d3d3d3dneHdpWHd5V3d7R3fA4Xci6nc5iXdbSHd2d3caLnd3d3d3d3dmZ3ZmZ3d3d3eIiHdleHdkNXeLuHfczXfpnXeXV3djFndlZndXdXc1MXd3d3d3d3h2d3lndnh3d3eHenemWnd0R3eGaHe4m3fonnfHWneEN3dRE3dkRXdmVHd3d3d3d3dodmdndmdlZ3aJl2aqqmaHZWaO7Ga2KmYog2ZQOGbojmaYimZCJGYboGZmZmZmZmd3d3d3d3d3d3d3Z3eXZXeIc3eHZHfisHdqSXeJdXdJiXcpfXcB7ncJrnd3d3d3d3Znh3Z3iHdlZ3eHl3dmuXebuXfN7HerqndDRHdiJ3cyI3dURXeYiHdVVXd3d3d3d3h3h3iHeHiXeIeFd3eomHeWeneIqXeZqHeYiHe3andUNXclYndTVXdFZHd3d3d3d3h4h3iJiHeryXd4yXerm3eCR3dAGXdYVHcyEndmZHfpjXebqHdmVndWZXd3d3d3d3aGh3d3dneJV3d4Z3eaVXeakXeS4Xc3u3dYincqTHcLTncJTncGfncHXnd3d3d3d3"],["ライデン／レーザー","half",0.703,"uYmqymm8m4rZeYmnelinc7pHclU3dmVXeHUndmYHdoYXdkRXe1OHd1d3d3d3d3d3q7eavJeLnZipfJind6mndJkncVY3d0NHeCA3e2ZHdkc3dkV3emJ3eViHd3d3d3d3aZqWM5hjQUIEdGZXdc5HegCnfanHe1anc1IHdO6XfBbXepZnd6qHckd3d3d3d3d3hod5iaSGXOBJeuB3euA3flYnd6SHe3kXd3dnfmFHfVlXc3dHcIdXeWSnd3d3d3d3uHirt2mrmLype2rneXmHc5gncUQndUNnfnfne1anfCIndkU3dVNXcyJXd3d3d3d3zJac3aebruqKfqqXepanc3UncXY3ckUneDKnfSXnfgEndUYXdGUXc0NXd3d3d3d3mpiLZqd1NBR0cJoHdclneAGneomXfnfXfmXncIkHc0anccqHfJqnc1ZHd3d3d3d3dHimRoenl6d4eKQ3deCXfkkXddKnfB0nfg4HcldXd1pXcGeXd7g3d4h3d3d3d3d3QzM1EAACMAADhHY4hWZoiXeoibuYh4mIi4nIi4joi63YiomYh6uIiKmIiIiIiIiIUzRWUzNFZBA3hWZIiHhoiJmIiaqIiHh4h4h4hXmIiYi4iXd4h6uIhql4iIiIiIiIdpd3mIq6mHl6dgJ3eIRXcogndBJXdodnfZrnfpmXcCEHc4iXd7qHeYd3d3d3d3d3aHWGd4SGdcOWdYandaS3cuCneGhXd3eHeVpHeA4Xc3dneHhneIaHdsR3d3d3d3d3UyNGIAATMAAEg3UohWVoiWaIi7yoiJqYiImYi3jIiq3YiZmYh72IibuIiIiIiIiIYzRmQxJWYgBHc0VXd3hneJmHepqXeZmXeKuHdYhnd5m3eYeHeJqXd6mHd3d3d3d3ZpiIuIuqqGl6dgJ3eHNnc5lHcwBXdZhnequ3fna3cEIHdWiHdrp3eqt3d3d3d3d3mXRWiJRUdcJ2dYaHdpZ3ceCneFlXdYaXd3eHeg5HdHaHeneHeHand+Fnd3d3d3d3Z3VUdmRUZVVVdWZXdnZ3d1d3eap3eImHdnh3d4mHd4mHeJiHdpuHeZl3d3d3d3d3ZWZVVEVUY1VVdHZnd1d3eIh3eoiXeYineaqHdnlndqmHd4eHeIiXd5l3d3d3d3d3V5dmZWdYqUd4eVeXd2Z3d6qXdkWHdph3d5mHe0SXc4dXdmdndnd3eoh3d3d3d3d3iWR3iXR3hoSIdld3d1hncrSHd0pXdIandZaXdlmXdIWXeXeHeHandpd3d3d3d3d3eoh2qalmd6h2dXZXdmdnd1Z3eHeHd4l3dWdndaqHdXaHdoiHdmh3eHZ3d3d3d3d3Z2hlZWhVY4dmdIdndnVnd3d3eWaHeJmHeKuHdohndqiHd4eHeHiXd3d3d3d3d3d3mWh3h2ZHiJSHd8t3eWaXeauXd5l3dYhXc3dndCJ3erp3e2d3djJ3eWV3d3d3d3d3ZmqHlVt3dEqndlmXd0p3dVl3eUpXdYWXdKSXc8XHdpSHenZ3eGaXdj1nd3d3d3d3Z4iHerqpmaqZdWdHdod3d2aHeWWHd4h3dGZXdalndWZnd3d3dWdneHd3d3d3d3d3V4l2Z3mHZYp3dHdndlVneFaHeUWHeJmHeLuHdphndph3d3d3eHiHd3dnd3d3d3d3ZkVmalKXepqod9l3eDeHect3dqpndohnc3dXcyNnfLmnemd3dkR3eWV3d3d3d3d3Z2hndll4dg6VdUuXdyyHdB2HeFlndZSXdLSXdcPXd6SHeXZ3eGaXdjtnd3d3d3d3aLqHa9y4i6qpeZiHeIeHeGaHeFWHd3Z3cmU3dWVHdGVndmd3d1Vndnh3d3d3d3d3Z5qGacynaJy2dmiHdnZneUWnd1VneHh3dZlXdshXdWd3d3eHdUZXeWd3d3d3d3d3ZTVmaVSGaOuGe5i3d1d3eal3dphXdnhXc4dHdUSXfLyHeUR3dmZXd4eXd3d3d3d3dYhoZ0poaR5XeVpXdyyHciyXeVlndYWHdKWXd8SXdZaHeZZ3ellneDiHd3d3d3d3eJiHebuYnavJfHe3eIhXeXiXd1SXd1R3coZHcjI3dGNXdXaHeFGHdFWHd3d3d3d3d5qHeaqYeJyneXend3hXeFa3dpmndGWHcyFndjJndHVndpiXdlR3eGSHd3d3d3d3ZVVmd3dHaIiHfajXdza3dnVXd7pXdUNXcTQHdsq3frvXeGZHdiRHdIh3d3d3d3d3aHhnZohoaStXeVpHdx5HeQx3crLXeXd3c8OnebJnfTt3eEmHeVpHd0h3d3d3d3d3"],["ライデン／大バズ","special-bazu",0.39,"eHdWmFZliHmnd4yHd5mHd3ZndmWHd3JXd5RnfGU3eaWHeUZ3djaXeGpXd3d3d3d3iHhleFdldziFdnuXdZ2Xend3cYZXeHBnd7JXdcRHd4d3eGW3djTHeouXd3d3d3d3iFVnl1AUZmI2dhFndp5ndau3epdHeIzXcZRXfkZnc4rHdWVXeVmHd+yXd3d3d3d3aVh3d1aadTWqdWN3c0K3dxLnemHneOCXcdTHeXGndnWXfIRndJd3eGSXd3d3d3d3d2VWh2Zlh3modo2HeHl3d2ZndlR3d3JneJeXenZ3eKaXeVZXeSeHeWtXd3d3d3d3h1ZVhzdEdkhldYp3dZ6HeWh3cVNneHGHeLd3d8aHeYdnemSXdyWne5uHd3d3d3d3iFVmiGEUdmFGdiBXdI5ndJq3fJdXd67HdYmHekRndIeXeFZneXp3d+ynd3d3d3d3aHeHd1aZdiapdGN3c1OnewPneWHneeC3crLHemdXd4aHeJSnc4eneGSnd3d3d3d3iGVWeFZleGmndouHeJmneGdXd0RXdYNXd6eXdWmHd4eXend3eEeHeGlXd3d3d3d3iGZld1dVdlhldnp3eH2neVeHdUZHdXJ3eWl3eXineHeXend3d0eHeGtXd3d3d3d3Z2Znd3EVdlE1djVndGkndLfneqt3d+ynewmXcmp3eoKneZhXdjdXduqXd3d3d3d3d3iHd1aZdieZdGR3cYZXdxlneoDneYC3eHV3emlHeomndXi3cZand2Wnd3d3d3d3iHVlZ1Vkd1h2dmq3doind2iXd0ZndneHdqZXd3hXeGpXd3i3eJpndniHd3d3d3d3eGd1d2eld0iVdVqXdXd3dWqXemlndFlHd3Z3dkh3dmeHd5t3epuHdVZnd3d3d3d3Z2Znh2ImhlRWdnqXd1nXd8RXeLzHd3dHd4mXeUhHeGuHd6jndHNHd0Mnd3d3d3d3d2iHeFWpdieadmSHdHt3dE2XdZHXd1iHenc3dneHc7OHdYo3eJhXdKlHd3d3d3d3dlilZoZmZWJGdlSndXiXd0rHd1d3dlmHd4hXdnhndotndomneKtXd4mXd3d3d3d3Z1Z2ZnaXdnXodnandoVHdXp3eWpndFg3eFd3dll3dZiXdop3equHdWd3d3d3d3d3Z2vYd7psdqYod3m3eDPnd6EHeYvneHgndomndlY3dVt3eJjndoNHeSInd3d3d3d3dmh1d7egdtVmenWXe1p3dcaneJOXeCl3e2ZHeXZ3dsN3dplHe4hXdbhHd3d3d3d3domqdqi5ZpVneJEXeHlXeE3XdmVndllXdldXd2dHdolXdqqXdqhXd2eXd3d3d3d3ZoiKZsi7d+U4e5Mne5Mnd4pneHhHdFc3dzRndThXdqd3ddp3eImHdVZnd3d3d3d3d7grZ43leG3qeJlXeXA3dJAHeF3XeUd3dohndmhXdpl3d0LXd6hneDU3d3d3d3d3dpaDd5gLeao4e22Heal3dODnd9DXd0a3eWcnd2ZneFVXdVpXelendqc3d3d3d3d3ZomKdph3ZnVGd4Fnd2OHdpZ3d6lXd2h3d1m3d3ind2d3dYkndrpXdqZnd3d3d3d3ZoisZqd4d6Z4eHN3eECHdnVnd5mHenyXd1yXekl3eDZHdHkXdJo3dpZ3d3d3d3d3d5hYV43Jd4yqeNl3eoQnehVnc0O3eZWXdodHdKZHdzgndolnd3WneEhXd3d3d3d3dpVZd6k5eLoXeZs3fmgXd9YHdpoHdV5Hd3iHdrS3eIOXeXRHeVhXeYdXd3d3d3d3Z6mqZ5h9eJQXeXI3eEMXdsMXeLyXeay3eEd3dHe3dkSHdXV3dpSHdoRnd3d3d3d3d7iqd6hbeaYre2Q3eVFHeIJHe4anep7HdXiHd3Z3d1d3dURndKQ3doOHd3d3d3d3h4jUZ27taZuFeMlXeJaXeg2nc0AHczAnenRXdNbneoRHd2gHeHrHdiOnd3d3d3d3doVLd4tgeamAeJuHepiXd70HdC4HdD4Hdjt3c2uHdzxnd1WXeVZXeSq3d3d3d3d3Z2ZFZ2iHiXy4eFiHd2VXd5Q3esunepqHdzZndJand0R3dnNXdlKXdnCXd3d3d3d3h2ZViFdoiGmJdmeHdUindISHepbXerm3dYd3eKSHd4h3djOHdpNHd4KHd3d3d3d3h2dmd3dleZ3od5qHeIeXe17HcTAHdAFXenN3ddjXe4FHd2oXd4eHdSfnd3d3d3d3l2eHh2Z2h5VldZlneJZ3el0HdQ4HdIxXdjx3cn1XeB4ndUmnd2Znd0lnd3d3d3d3"],["ライデン／しゃがバズ","special-lowbaz",0.461,"eImImIiYiJmYeKqHeah3eXaHeGWXdzRXdmYnemUHeIZnd3iHdCWndkhnd3d3d3d3h4h3eHiHeHeXeKqHeO2HfZqnd4uXeEN3d0Enc2MHeJl3dVi3dQGXezWnd3d3d3d3iGZ3qGVWZndndzJ3dpcncDIHeFAXeJuXdLa3flvnc663dCNneSZXdOy3d3d3d3d3aXh3d3h4dniHdneHdJSndZDndbDXduAncV4Xegw3dyp3fih3dXe3c7PHd3d3d3d3d3eIiIiIiJmYeKp3eZiHeWaHd1WXdyNXdmYnelYHeJdnd3mHdTWXdkl3d3d3d3d3h3d3d3h3d4iHd7p3eO2HfYqnd3mXeDN3d1Enc2QHeJp3dVi3dgGXezWnd3d3d3d3h2dniHVmd3Z3d0J3dYg3cCIHeFAHd6yndKa3fm3ndK63dDJnehZXdO23d3d3d3d3eIh3d3iHd1mHd4eHdYS3dZDndbDHdtAncV4Xegw3dytnfilndIe3c7PXd3d3d3d3mHeIeIiIeJmYeKqHeaiHeWaHeFR3dyNndnc3eFUHeYZHeHl3dkWHd1h3d3d3d3d3d3aHd4iId5iHd7p3edyXe4mXeIqXd0N3eCE3dFIXeJlneHmXeAKHeyWXd3d3d3d3Znd3h4ZWd2ZmeFSHdnU3cSEHd1AHeKyHdpXXfmvnds6ndjN3eBZHdOynd3d3d3d3d4h3d3iId0qHd3d3dYSndJHndcDHdcBHcm0Hegw3eDp3fBl3doa3c6W3d3d3d3d3iId3aIiHeIiHeIaHd5Znd2ZXd3WHdmjHeFqHdFRXd1RXeJlHeKcnd5iHd3d3d3d3eIiHd5iHd4h3eIh3d0VndXdXd5qnd2m3dieHdQFXeoSHds03d50HeUVnd3d3d3d3V3d3dnZndmVnd5l3d1Rne0JndFNXdTgHd5qnd6jnec1nedl3ewNXc6e3d3d3d3d3d3l3iGh4d1p3d3d3d2hneQxndWDncIPXdE4Hdnw3dMaXdyt3fEHXdKh3d3d3d3d3d3Znd2ZmZlZmd1R3dljXdWhXdYsndYtXdpnXdJa3dlaHdql3eXdXd9Y3d3d3d3d3d3d3d3V3d2Z3d0V3diRndGhndYkndI1nc4qXd4m3dzRnesiHd+tXdKlHd3d3d3d3Z3Z3Z2Z3d2Znd4h3d3zneqy3dom3dVYneYkHdmRHdmOHesl3drVndwZ3d3d3d3d3dmd3d2dndmd3dld3dl1neE5Hd25Xdk3ndtPndZVndYVXcYh3eFZ3dlWnd3d3d3d3Zndnd2ZnZmZnd1WXdllnd3m3dndXdptHdYeXdInndWmHdmV3d4eHd4Wnd3d3d3d3d3d3d2Zmd2ZndlV3djZ3dXdXdmQ3dKo3dK6XeJ3Xdmd3d2Rnd7mHdLh3d3d3d3d3d3d2Z1Z3d2Z3dpqneHtne73ndnvndHZXd1c3dJQHeTBXd4l3dcq3eiMnd3d3d3d3dmZ3d3dmdnd3dld3d1tndnsXdV43dW7HeLPnc+THd5V3crZndokneksnd3d3d3d3ZmZmdmZmZmdmdldndldndniXd4p3d6iHeHZnd4rXdomXeUOHeLl3eFaXd3d3d3d3Z2Z3dlVWdmdndlZ3dlVndGVXdmR3eKd3eauXfKu3dpmXd0RHeKiHdah3d3d3d3d3h3dnVmd2d2d3d6t3eHd3erzneJ63eXSHeVaHcIUHeiA3dmmHdMqXfENHd3d3d3d3dnZ3dnZ2dnZ3dnaHd4R3d4oHeV0nej1XfmK3dOLneaWHdeN3d4g3fksHd3d3d3d3VmZmZ3Zmdnhnd2Z3dlZXdZZXeJqXebiXeYa3eJmndmhndYZneIdndpdHd3d3d3d3Z2Z3dnh3dmd3d1Z3d1N3dHRneWWHeaiXebq3equ3dTVXeHVXdrhnc6lHd3d3d3d3d3d3dnh4eLyYeJpnd3V3eoiHeJ63eXO3eScncFInd0B3eoh3deiXdwZHd3d3d3d3dnZ3dnZ3d7N3eZZ3eoZHepgXe1gne0hHfnC3eqN3d4ZndLWneHo3eUaXd3d3d3d3d3hnZmZWdUM2dlRXdVVHdYc3d4d3ebeHeYaXeIrXd4mneWWXeaqHeIeXd3d3d3d3h3h3eGh3eFZnd0RndkJndWRXd1JneJZ3ebmne6m3dneHeFVXebmHdLh3d3d3d3d3h6qIeM3KaWiXdmdHeWOHebt3d56neUKXd0dncIUHeSBHd3qHdNqXfBI3d3d3d3d3d3Z3aJVnesQ4eXlXe2gneZgXfCsHfQtHfVKXdeO3eKWHdMV3d5g3fFsXd3d3d3d3"],["ライデン／脱衣","special-purge",0.324,"dURTZolVapqFaZp2Z0VmaTSGaWeWaWamaYimaYiWacumaJqGZ5iGZnZ2ZmZmZmZmVTJAFWYxSHdUaXdWaYp2ZlSGaYiGaGemaLuGaN2WZsyGacuWaKt2Z5iGZmZmZmZmdSE2AFUWZ5dmeoa3c51ndISXfpfHfHune4qXdlaHd3aHdql3dkVXeJZ3d3d3d3d3dh2HhUmLV0l6d6N3d6SXe1TnddDndLWXdTqXdi1ndQ53eA53dU4XdA53d3d3d3d3VCEhRHY0SHhkbO6GbGe2Z0RmaFaWaWamaXaWaYemaKu2acuGaKp2aJh2ZmZmZmZmVTJAFVUwNlVDZ6tGbap2Z1OWaVV2amfmasy2ae62aJqma8qGaJhmaHeGZmZmZmZmliRXI2U5VYVWhkJYgI1ohIWojnVoir6Ih2d4hSR4jJVoh+6YiiFoiam4iIiIiIiIdSx3hGl6V1lqdsGHeeDnfoDnduDncOCndcKndqc3dTnHdDo3c7cHckhXd3d3d3d3ZUNCRWVEVnZVeJhneKqHeJmHdoZ3d4iHeIiHeIineJmXeImXdohndph3d3d3d3d3ZkNQNlVSR1VVdodHdqlXeImHeJeXd4h3eJmHeZiXeJmXeYi3dpl3dYiHd3d3d3d3ZURnVWdYZ3dndnZXdlWHdGZneJmXeO5XeXenfVXHdGdXdIhHdpdne1and3d3d3d3hjx3pWlqZllpd4Z3d2eHeTindcGndcSXddGXd2l3dytXc4iXdYV3dWh3d3d3d3d3eZqGmnaHloVJlWM5k9sZk+5JkbY5k3RZk2U5kkVJlERZlDRJk1RJk0NZmZmZmZmZmYiIuFV6t1Vql8hJlJc5md5ZkrdJkqcpkzQ5lDRZk0RZkjVZkUQ5kjJJmZmZmZmZaruXeoeXdzd5aEiGZQB2au6GaZ7GaOt2ZnVWaFR2Y4mGZndWZod2aDJ2ZmZmZmZmmJZnumhVp2hldw5neQ5XcOhndQ5ndg53dmd3d1h3eFhnenh3e1gnektHd3d3d3d3eZmaqWWYllVodkRndmV3d2d3eYl3eHhndmZndndndWRHdlV3dlWXd3eHd3d3d3d3iKl9uHaLpoZpdlV3dmaHeYmHeGiHd3hXdkV3dkRXdVVHdUVXeFWXdnd3d3d3d3d3aLuYu4i2h2eXdneHenVneWlXdGZXcjFXeFV3drhHdGh3eVaneIiHdIlHd3d3d3d3h9FneZVyl6STd3iHdYdXdLcHeD0XfAtXd2h3eGZ3dpR3epV3fGfHesOHd3d3d3d3rL297Ge6tVdphEVohXZYhIhohHZYhVVIg1Q4h1U4hkRIhERYhWVohlZoiIiIiIiIyrye6Xiutol6hniYhVVohohohFVohFUohCM4hTQ4hkRIg0RYhlVohkVYiIiIiIiIad6X7ofll3eHaHqGa4WGaIpWZmmWZXR2ZmVWYnZWaHiWZ2V2ZnZ2ZWhmZmZmZmZmWeBnO4WRh5WSdyyHd0pXc5k3dixHeA5ndmh3d1iHeXdneXh3end3e2lXd3d3d3d3eLqsmYnJl2epdUSndkSHeEV3eXh3d2hXdnZndndXdlVHd1V3eHWXeYeHd3d3d3d3h8uuuJq7l4nJdkW3d1WneGZ3eFdndmZHdVVndkVXdkVXdlRXeVSHeId3d3d3d3d3eMmXypmWl3eXdniHeneHemhXcmZHcyFXdlaHdqhHdmd3enWneYmHdIlHd3d3d3d3aNFoOaSDd6SEd4ZXdJZHdLcXeTwnewtnd2lXd3d3eJZnepWHe2fXesOHd3d3d3d3ZneJVXh4Z4iXZmeWZ2amaEWWaWeGaJl2aIiGZ4l2Z2Z2aHd2aoiGa5iGZmZmZmZmZnmIZ5uYd5inZ1amZ2a2ZlR2aGd2aHh2aoeWZ1V2aHZ2aWdmaYima6mGZmZmZmZmdnZ3dmh3d4h2dohnepp3eUOHcXU3dQNndnWHdq1Xd3ZneUSHeZqndXV3d3d3d3d3Z2aXZoWJZpVodrV3dZR3eUk3eUk3eXZHemlHd5WHecNHeKN3eITnd7Knd3d3d3d3dWZoJIlXSImHaFd2aXiWaFWWaHiWZ5mGaqqmaIimamiWaJiGaXlmZ3hmZmZmZmZmV2d2J6l3SYmHaFaGZ1VmZDJWZ4iGbHi2aoiWaXembZjGaommaYpmaYuGZmZmZmZmlSNoRHdJaIl3hqdYiZ2YhTJoglE4iBWYhcxIi4nIineIhSM4g4l4iXiIiIiIiIiIeCyHhVpdV0pKeKV3eWhXfAx3eoR3d+Fne1lXeNGXduC3cMKHcIRXdJSXd3d3d3d3"],["グリスボック／S核","g01",0.305,"JENCN3hkWJmFZndmaGVmaEWGanmWaKqGaZiGaJeGZ6iGaYemaXaWat2mZmZmZmZmRERDRFRDVFVFdWZndUZXd2ZneoeXeamXeIeXeJaXd8p3dtx3ermnetyXd3d3d3d3hFNHg0NYhFVIh4h4hWZ4hYZ4gkIYgwMoiTSIiXeYioiYjpnoiruYhIlYiIiIiIiIZ4VpR4aKSFtpeIdHdmpXeCqHdtGXeNJXeYZXemhHeLNnc9C3cODnc3fXd3d3d3d3JFVDN4dkWJqGZ2dmaGZmZ1V2Z1iGaHiWaZmWapmmaZqmZ7qGZ7iGaZiWZmZmZmZmRVZDRlVjVVVVdnZndXZnd4lndXZ3doZ3eIZ3eIiHeqmneLmXd8l3d9t3d3d3d3d3hCJHgkJYg1VIh4h4hmh4h3aIh2Roh2iIhlZ4hVRIhlVYiWV4inioi7u4iIiIiIiIaIZpN4aKSGl5eJZHdnlXeDmHdpWHdZSXdWl3c4aXdJWnd5WHeVh3dpSnd3d3d3d3I0RDNohkWImGdmdneFZndzV3d1iHeHiHeYmXeYmHeHiHecynd8yHd9p3d3d3d3d3RTZENFZUVGVVdodndXZnd4h3dWZ3doZ3d3Z3dmZ3d5iHery3d+53d7mHd3d3d3d3hERIg0JYhFRYh4d4hld4h3eIh2RoiHiIh2d4h3ZoiImIhodIhVRYjTTYiIiIiIiISYV5OXaKSGl5eJZHd3hneDmHdpWHdoSXdll3dGeXdFe3dKOnd+CXeGeXd3d3d3d3NVZTV3hld4hnd2dneFZ3d0V3eGZ3eGeHeXeHeYiXeZmXenaneJiXeOuXd3d3d3d3NkZUNmdkVWZVdXZndWVXdWVndmV3d2SHeJaXeIaXeZenfJfHerq3eqm3d3d3d3d3ZWVHdFRXdWRnd4d3d3l3eJmXeJh3eHeHd4h3d7tnd813dIpHcqoneSWXd3d3d3d3V4SJSHd5WGlpeXdneWdneGd3eYdXeXZXeGdneWdnenVXe5Q3fsIXfaM3d3d3d3d3eHhot3drx3d7eoineGiXd3Znd4dneHZ3d3Z3d3V3dlR3djNneSKXekPHd3d3d3d3q6mqmpeJeHdndUVXdoZnd5aXeIeXd3aHdoeHd2WHd0OHeCGXfBHHfjPnd3d3d3d3WKqXacuVXezEW7q1W6qlWayFWKylV6eFV5h1V5h1V3dlU3dFUHgVUGgFVVVVVVVVaHd3eWlWiXdmeVmHeWaHdsVXeFo3eEs3eYc3fHgXfGgHfkkHfisHfmcHd3d3d3d366us6YmsyFZ6h4Z4hpl4hslohqdoh5d4hnZYhFRIgzM4gTIogjI4gyJIiIiIiIiI6JeO6amevczLfKq3erqneZeHd3Z3dWVXdGZHc1M3cjIncCEXcRAnchE3d3d3d3d3ju7pbu7mXLvDVSV1V1F1Vqo1V3u1WOmVVphlVlZlV0RVV1V1V3d1VHdFVVVVVVVVmWpj2XhA17Nhd0qXeUiXdOVXeA0neA5neJV3eIZnd3h3d1mHeSt3fElXd3d3d3d32HaMpUR6plVod3l3dqpndstndqp3dYl3dHlndFdHd0ZXeUZHdTZXdSZHd3d3d3d3x5eM2KmbqKmad3h3dnhndWZndWdndGhXc2lXc2hHc1dHdldHd0dnd2lnd3d3d3d3nu3pS6ulWWilZyWGZ2F2apt2aWrGaOh2Z5dWZ0V2Y0RmYlN2aYeGaHV2ZmZmZmZml4ahx4WQt7Kid0nHd2bHc9OXdkmHdUqndKOndaSndIW3coa3cmmHc5aHd3d3d3d3mIaYmYW4iZWnd3WHd4WHd3WHd3SHdlRndkVndTRXdkdXeItneIxneEhnd3d3d3d3aHi3aGqneFmnaEiWaTl2Z0h2altmbEx2bE12a0yGaTp2ZzdmZjdGZDZGZmZmZmZmZDZHlzZYeBdIh1Q4iIhYh1WIh3dYhyd4h3d4h2aYiHSoh8qoh1C4hIRoiIiIiIiIo1qXo2eYgnZ4cZV3cKWHdWiHc6aHdMdnc6eHc6eXcpm3coq3cGrXcInnd3d3d3d3ve7cRVZ1EjQyhnhohomYh6uYhWRIhEM4hWVYhphohql4hYdoh4dogzM4iIiIiIiIScqld4dXiGV4ebiHe6jHeYmHd8h3eKZ3eHV3eKl3d3ZndXdHdEVHcUMnd3d3d3d3QwAjd0U4ppd7hbl4hqxohQBoh3VohiVoh4mIiJqYh4hoiFZojke4iauYiIiIiIiIdkpZdGlbZFh6daOHerQ3fkhXe1XHemSneim3eTuHex03fA43cQ6HcDund3d3d3d3"],["テムジン／サーフィンラム","special-surf",0.305,"VWZWRHl0U5qGc5mndJqndqqndam3dpq3dqund5h3eHdneYZXeHNXeDN3d3d3d3d3VWiGJHulQ5u2daq3dau3dpqXdmqXdniXdVeHdWZ3dmZXdkR3d1eXd1m3d3d3d3d3iFQ0mWIziGFXeFaHdnuHc3l3dapXdVh3d6yneZ3XdoaXekVXeGBXdscnd3d3d3d3l1WptkSaphOphiG4hRS4hSXYg5OYhZJoiIRYiqNoiKOoiJV4iTdohzSIiIiIiIiIN4iXWIiWaJimd5aneHSXeHeneYe3d4nXeIfHdnqHdnVndlNndlFHdjRnd3d3d3d3V6eJV5mZZ4i5d3aneGSXd2SHeXWHeXWXd4WndoV3doNHdXRXdWZndmh3d3d3d3d3mYI0m4FFi3ZGiHt4h2iohYrIgFg4hZ2IhaiIjHfIhkq4iBBIhyIYh7U4iIiIiIiIh3V9pyWNmAOchgCoiAOYiwSoihWIjGUYjpIojrBYjKJ4imlYiSl4jROoiIiIiIiIZodoVnd5ZkZndlaHd2V3dmZ3d3inecenepe3eIV3dlVndkN3eFVXeVhHd3d3d3d3VHd7RFd7YyiJgxZ4g0ZogzZohEeoh3ioilfIiHa4h2Z4iEaIiGiIiXyYiIiIiIiIapd2maQ1m7NHi5hYiWWYi3WIhXZYgClYg1iIhErYhzbYikJYhnUYirk4iIiIiIiIealFiZhTiXR1eUN3djZ3eAeXfAaHeEN3fHGXfnKnfHeneT53dA6Hczqnd3d3d3d3iGZYZ2U3eWYne4g3d3hXeVhXeph3emZ3eWdXeFY3eiknezg3fXpHe0xnd3d3d3d3VlZqNFVJVFdYdEdndFlXdStXdluXeWiXenh3eVlXel03ejt3eW53el5nd3d3d3d3aK3MmGiId2ZodEJnezBne4hndDaHd3uXdnqXd4bXejVXdyA3d3EHee03d3d3d3d3aZpQaKtAaJpSaKp2ZoqWYmyGYmm2YJrGYJ2GY252Yz6WYS62Yi7GZQrmZmZmZmZmd2ZHmHVYaGVWdnVneJiHdqV3doRndoZneFZHdlhndziHdmm3dZ2Xdn23d3d3d3d3WGZXVlVHZmVWd5SHeZqnd4mndpWXdYSHd3d3d2pHeFqXdXnHc31ndYlnd3d3d3d3l6ubaFupZHdWdkRXdFBHdWhHeF2ne5SneHqHeWNHdUIHd3U3dbuXeO7Hd3d3d3d3aXhjSKiDWbhVaeRWaLaWZaa2Y+LGZba2Y3uWZT6GZRrmYTvWYqTWZLNmZmZmZmZmd2h0mXh4iGV4eIZneGp3d2h3d1hHeVpHdmdXdneXdGaHdJend3yndZi3d3d3d3d3dXh0hmeGiXZoeZVneZyXeXiXeIZneGdneHlXeId3dXendLdndJhndrKHd3d3d3d3U1qmaWiphGt2dGZXdVNXd7uHeZV3emN3eHZ3d1UXeIQ3d3zHdX63drbXd3d3d3d3d2d6WWh4ZqlYeqo3d4pHc9hndeZHeKV3dYhnc4aXcmhHcrNncdY3decXd3d3d3d3mYeWmHaXiIeIeGdnd2d3d3ZXd1dHdVdHdXRHdmaHdpiXeJh3dYandIaHd3d3d3d3h3iUmneFm5Zme6h3eYdneqVneYVHdoc3dYZHeJhndYWXd6VneJOHdpFnd3d3d3d3eImIU3eYVVynZmdmZrxmZ3eGanSGaJNWakRmZnUmZohWZK6maNvWZhSmZmZmZmZmd2d5d3aJV7h3dpxXeLkneuYneckXd4pHd2lnclhHdJYXd3VXetM3eeY3d3d3d3d3mImqh3iHhpiHdldnd2VXd3NXdVdXdkZHdWc3eGZ3eJeXeMeXdIuXdpOXd3d3d3d3mneHvIZ2q5dmeYlHd3M3eqNndpVXdopHdYdHd4dHd3SXeJeHeaWHdoB3d3d3d3d3ZURmQ5uYdnvId4eXes6HdVZHeoOHe4RneGNndYM3eFwXdOnHed6ndATXd3d3d3d3c3eIVYd5Zahoc8x3d9hneOYXd6onektnd1iXc0endWY3epFXfNB3d+VXd3d3d3d3lmZ4l3d3hlmYd2h3d3Znd2lXd1VHdWJHdXeXd5eXeOmXdHx3d4KXeOUnd3d3d3d325Z266dlqZdWeVhHeWI3d4hneHlXdmVXdZdndWXHeah3eolHelBneFc3d3d3d3d3dURmZHmIZ4nJeO3Hdox3elBXfJiHdolnd3MXdYsXdunneM6ndwHXeABHd3d3d3d3dWZ3g2ZpZHmHZmyWacZ2a4lGbBx2ayqWZ0iWZqI2brA2btBWbZVGak5mZmZmZmZm"],["テムジン／メガスピンソード","special-sword",0.305,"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"],["10／80SP／グライディングラム","special-glide",0.305,"VmZ1VnNlZZNmdpVXdZdnd3iHeZpXeat3e5iHeniHeGiHeHlnd2dnd1Znd3d3d3d3dzNmdkJmdmRmdYVndnV3eHVneJdneYZne1R3e2OHe3WHe5WHfLaXfMmXd3d3d3d3fch3h7h4dGAnZEIWYy02YiR2ZVNmaVW2aZbGaqqmat6WbIl2bKuWamt2ZmZmZmZmejemiiemiTeneWDXd3DHdlG3dZKXdlV3dziHegqXfCmHfSlXfgtXfgxXd3d3d3d3ZWV4RHJ4ZZJXd8VXdsh3drqHdc6Hd5uHeIeHd3V3dmNnd2RneIVneHZ3d3d3d3d3VVRqZEOKdlOJd4N3eIOHdaZ3dciHd5mXd4mXd4mndmeXdWeXdmendjmnd3d3d3d3iHeGZoRndXJGdrUHdUsneq7Xed5ndWrXdTLHdTnXd2q3eFfHdTWXdRWHd3d3d3d3eVWpeUWaeTW5eWDneHDneWDXeVF3eHIXd2gXdz4Xd14HeG4Hdm4Hd24Hd3d3d3d3dlV3dmJnZ3JYe4NHepd3eql3drtndZlndZh3dld3dmV3eJZ3eId3eWmHd3d3d3d3Zlh5ZkNZdjNoeWNXeYNnd4ZndqlndatXdZtndpp3d4eHdpeXdniHd2l3d3d3d3d3dmmZYkJnZqBHeIknea03fNmXecw3d1qXdRq3d22XeGy3dkmndAS3chOXd3d3d3d3l1ebhlmLeCq5elLneYDHeYC3epCXe6Bne7CnesCXd9Bnd9FXdMdHcOpHd3d3d3d3l4OGiZR2eJdmeqdne8dne1iHeUVXd3dndXh3dWh3dWeHdnaHd3d3eXaHd3d3d3d3dnZ2eGRliVZmeodXe7ZXfKhne6Znebd3d5dnd4dndoV3doSHdpR3dnZXd3d3d3d3h2qLNFqIVapHesxHeudXfTmXe0and1aXdYJ3dXeHdYaXdlVndkZndGdXd3d3d3d3h2eJaFmJbEtoeoZneMBnd+B3ddBneJBneXCnemKXemSHeVdndnaHdnaXd3d3d3d3hYp2iHqGZ32GdXq3d4l3dGmnd1d3dld3dWd3d1lneWZ3dlZ3dXZndGeHd3d3d3d3d67Hh5u2d6yWeGund2t3eGp3d1endXeHdWd3dFiHdUR3dVNXdGNXclNXd3d3d3d3d4SIjWpJZ56YepfndaCndQYHeGhXeXRHdqE3dXB3dGdndopndZhnd4mHd3d3d3d3Y6wVZmw2eFhHdW0HeV43doxneGqHd1t3dWmHdkm3dWi3eFfHeIO3d6Snd3d3d3d3ZmZXmW5nmGyYdlq3dTeXdHR3dmPHdnPHdmZndnZHeHhXeFl3dGpnc4h3d3d3d3d3ZZamZ4m3ZYqXc3yXc2uXdFl3dTindEfnc2eHdElnczt3dU2HdGxnc4lnd3d3d3d3p1KGiHCJjXmHhDbYiGPYhJg4hCg4iakIiapYhrZ4h4N4g4aYhIhohqZoiIiIiIiIdroFd3smdzpmeA4Xdx4ndx5XdU53dU6HdH0XdVs3eB1XexuXfUmXepZnd3d3d3d3ZmR3Z3hXmGuYdjp3dBendkVnd4SHd4NneGaHeJeHeLmHd5h3dneHd4eHd3d3d3d3Z3RXaHhneIl3dqlndWiXdliHd2Znd0RXdmRnd4dnd4pXd3xneXtneHd3d3d3d3d3d2h3lkKGmVzXdGyXeBK3d5aHc1W3dsZHemgneqgXeFRHeHdXdFh3dsl3d3d3d3d3eYJ1enVzc6dkdZdndl43eB43d05HeV2neG2Hd4hndnSXdVOndmS3dpLHd3d3d3d3iZmZiHqIeGhndkdXeEVneHRHeWNXekNHeGRneLeHd6mHeHiHeGeHeJdXd3d3d3d3qohWiapWebhXeHdnd1lnd3aHd1dXeEVHe1VneoJneaZne3VXeWdneoVnd3d3d3d3U2ZUlp62mm6pdUZ3enmHdYWnd6HXdlV3ealHeWUneEIHdWQ3ecQne7d3d3d3d3d3ZZWVgeRlcuBlc+h3dZw3dq0Hd44ndJ53dZ6HdOiHc5WXcLWHcMN3dIKnd3d3d3d3fp6IZ2qbdkaHdlaHeGZXdkZXdxV3d0hneGl3d2Z3dldndnh3eIeHeGd3d3d3d3d3i6tWeKxXhmh3dkeHd1dndlWHdkV3eFdXeIl3eHh3eYhneIZXd3VXd3Vnd3d3d3d3VYhFea5DczWlemPHdXWHdYJHd3NXdol3dn53dkZndoVXd9VXfrh3e5Z3d3d3d3d3V2i4Z6KndcYndY0ndYtndKiXdlq3dHindYeXdbd3dcZ3c+OHdbKXdoOXd3d3d3d3"],["エンジェラン／エクロージョンモード","special-wing",0.357,"iHiIqIiIiKmYd4h3eIiXeJmHeJmXeIeHdiaHdxNndTNXdCRndnZndodnd3d3d3d3aHd4eHeIZ3d3d4h3eJqneJq3eIuXeJp3d1h3dxB3dlFnc1RndpdneYhnd3d3d3d3Z2ZnVmZnd2Z3eId3dnhXd2V3d4end1hndQFXdTVXdetXeNmHermHe2ind3d3d3d3Z3d2d3d3d3d3d3Z3d3dnd2Wnd3WXd4Z3dUuHdJancMPncODndsGXeXSHd3d3d3d3iIiIiZiYiZmYeIh3eIiXeJiXeJmXeJiHdiZ3dxNndTNXdCJ3dYVndndnd3d3d3d3Z4h4eJmIeIiHeJl3d5eXeJq3eJ2XeJqHd1iHdwB3dlFnclNndKhneHZnd3d3d3d3d2d3dmZnZ3Z3d5h3d2hHd2d3d4endzV3dAFXdCVXdexHedmHermHe2mXd3d3d3d3d3d2d2hod3d3d4Z3eGdnd2S3d3O3d4hXdEyHcrW3cOLncODndcKHeYOHd3d3d3d3iIiIiJmIiIiIeJiHeJmHeIiHeIqXeIiHdkh3dzVndTNHdCNndHVndXdXd3d3d3d3d4h4iIiHeJiHeJl3d3iXeIq3eJyXeJqHd3l3eCJndlJnc1NXdJlnd1ZHd3d3d3d3d3d3d1V3Z3Z2d4d3d3dnd3d3d3iXd1Z3dQRXdBNXdexHedmHe7mXeZmXd3d3d3d3lnd3l2hnh2h3d3dnd3WXd2S3d3aXd3hndVqHc7S3cOLncODnd6KXeXR3d3d3d3d3d3Z3d3h3d3d3d4d3d4h3d3h3d3hnd1Z3dpt3drtXdKpHdDdXdlZndXlXd3d3d3d3h3Z3h3Z3h4d3d3d3d2hnd3hnd3h3d3h3drtnd+4ndmQ3dWVHdnU3dlhXd3d3d3d3dnd3d3dnd3d2d2d3d3aXd3R3d2lnd4lnda5XdQRXdkBXeOxnfWS3d9mHd3d3d3d3hnd3hnd3d2h3d3dndnd3d2hndnd3d4SXdYWndaO3cZXnd6OHeMCnfA1Xd3d3d3d3d3Z3Z2Z3d2Z3d3d3d3Z3dmdnd2Znd1ZndYZndctHd+tneIuHeUOXeHZXd3d3d3d3h2Z3hnZndmd3d2Z3d2ZndmVXd2RndmZ3dXZnde43drt3eXiHeEWXdmd3d3d3d3d3d3d3d4d3d3h3d2d3d3eHd3d3d2Znd1ZndLtnde5XewCHe7G3dmZndneXd3d3d3d3dnd3d3Z3d2h3d3d3d3hneGpXdnhnd3WXdKOnc4eneXsnfg4HeKVXd3h3d3d3d3d3d3d3Z2ZnZmZmd3Z3d3ZndmZndmVndlVndXVXdclneaaHfOyHfEiXe1SHd3d3d3d3hmZ3dnZndmZ3d2Z3d2ZndmRXdmNndkVndVVXdelneKunfGmnfCbHd1Xnd3d3d3d3d3d3d4h3d3h3d2d3d4eHd3d3d3dnd1V3dJlXde6HfjynewCndqKHcEaHd3d3d3d3d3d3d4aHd3d3d3d3d4d3d2lXd3lnd2iHdZSnc51Xfi4HfR4HeFsncIWXd3d3d3d3ZndnZmZmZmZmd1Z3dmZndmVndmVXdlZndKNnd7SXfRrHfud3eot3eWa3d3d3d3d3dnh2d2Zmd2Z3d1V3d2ZXdmVHdlNXdkRndWVXeJSne07XfI2XeYqHdne3d3d3d3d3d3d3d3eHd3h3d2d3d3eHd4h3d2Znd2Z3ddR3eeqnfq3ndgyHcUBndjg3d3d3d3d3d3d3d3d3d4Z3d3h3d3d3dohXd3lXd1mHddGHe2ZnfnQHey4Hcw4Hdnqnd3d3d3d3dndnZnZmZmZmdmZndlZndmVndlVnd5ZnfeSnehXHenendqmXdLeXdniXd3d3d3d3d3hmZld3d2Z3dlVndoVXdmVXd1NndmVnesanewnneV5nd9x3dHa3dId3d3d3d3d3d3d3iHiHd3d3dnZneHeHd3h3d2Vnd+d3fuW3fYvncBXXcCYXdxkHdnU3d3d3d3d3WHZ3aHd2Z4V3d2d3d2d3dphXd3hXd3Z3fgo3fgQXfisHfA6HfgrHeJdnd3d3d3d3ZmZmVWZmZVVWdmZ3dmZ3dmZ3dmd3dol3e22HeLuHdomHdjeHeKtnd5h3d3d3d3d3aGd3V3h3Z4d3d4d3d3Znd2Znd3V3d3eHemendXZndbRnepaHe3gnesk3d3d3d3d3h4iHiJqIiIeId3d3eHeHd4p3eJlneMynfn3XfQBXclAHcZgncF6HdnFXd3d3d3d3d3d3d3d2d4d3d3iHeHeHd5hXeIlHeIpHfscHeC4HdwfHeQLndHuXc7k3d3d3d3d3"],["エンジェラン／氷結ショット","self-freeze",0.395,"iHiYiZmpiampeHZ3eIl3d2eHd2eXdmR3d1eHeHeXd1VneQCXeWOndFNnd3d3d3d3d3d4eFeHeHZ3eKpnd4mHeHqXdTh3dldXd4lXd1aHd1OneyO3e5jneCGXd3d3d3d3eFZWhURWZ2Nld2R3dUc3dSJnd2W3eq6nd9dndst3ed6HeACXd4hne86Hd3d3d3d3aXh2d1lpZ0mId1h3dwx3eAznclbncVu3dB2ndHancqW3d6KXdzmHd0eXd3d3d3d3mYeYiaqoiYi4eJiHeKd3d1Vnd1V3dkNnd0SHeYiXd3V3eSGHemWXdkR3d3d3d3d3eHaHeMuHd8t2eNx3d1ZneGdHdSNXdSZHdpdHeF1Xd0SHfTWnfHrHeCOXd3d3d3d3V1ZmdURGZ2NleGeHdTdndUFnd2R3ebyXeLlnd953eMqnd1BneSaneO5Xd3d3d3d3aHhmdzt5aById0pndh5XeA6XcVrXcWrHc3e3d0endIiHdaOndGqHeipnd3d3d3d3iIiHeXiYeHiYeGaHd2VndnVndnVndlRndzN3eImHdmZ3d5l3eKl3d5hnd3d3d3d3eJh3eIeHeGZ3eId3d0dXd3dHdlVXd0ZXdmhXdppXeXiHemeXeYh3ebl3d3d3d3d3VmZmZkRmZmZmd0V3dUd3dXRneJeHe5yXdst3eIV3eLyXd3dneXeXeFWHd3d3d3d3Z3h3d2hpdzmYd1hndjxneA6XcnfXdUi3doWndJWneKOHc9OXd2aXexw3d3d3d3d3Znd2ZlV2ZlVmdjRndURHdclXdtpXd4lHeYpneKxnd8pXd4tndWlnd7tnd3d3d3d3ZodlVkRlZ0NmdjNndiRHdXZHd5hneVl3dnyXdqx3eN5ndexndTZHd7t3d3d3d3d3ZmZWVkV2ZmZmZjVmZodmZe5mae52bIi2YkNma6NWZkmWZVeGZr1ma2bWZmZmZmZmdneJZ2h4d1h3d0pndkxneJSHd+CXfqFHeuEneOB3fkBHeeE3esM3fogHd3d3d3d3Z2Znh1Z3d2ZXdVRnd7pnd62HeLh3d6iXdkdndndnd6hnd3hndVdXd4lXd3d3d3d3ZmZmZjR2ZkV2djRnd5hnd7mHepe3e5u3eVt3eJSHeMtXdclndTRHdphXd3d3d3d3h2ZnRmZ2dmeGd2VXeO13eO6XeoaHdxJnd5l3dzBndVV3dkh3drp3eWWnd3d3d3d3dneIZnaYd0xXd1p3dpdXeOA3fsYHfoQXfIRHfKQ3fkN3d5V3d5dXeoknd3d3d3d3ZlVWd1Vnd5dXd6p3eJ2nd3Z3eIiHd5p3dYlndmRnd1indnlndmZXd2dXd3d3d3d3Z2Z2ZkVmZkZmd2aHecu3d5eHe6q3e7vXeVi3eHS3dmVndFZXdXRHdWVHd3d3d3d3d2eHVndmZ5mHeMp3ee63e5mndzRHcyJne4iXdhOHcmIXeHp3d5iHdkOHd3d3d3d3dmh4ZniHeFtnd4Z3d+BXd+AnfmkHfHkXez4XfA4HdF1XdzqHdmmHdVqXd3d3d3d3VmdlaHiGiJiIeN2neGmXeFeXd1d3d2l3dpdndWNXd1indplndoZXd2dnd3d3d3d3Z2d1Z2hneHmneIqXeLqXeHeHesuneLW3d2Ond2WHdkRndFZXdIVHdWVXd3d3d3d3h2eId4lmaJqHeO6HeYaXfTTHdVdXcmJXflrHdRWXc1EHd6pnd4h3dTNnd3d3d3d3dneHZoald5Vnd+CHd+CnduFXelkXdrVneGlXeg4Hcm5HeCx3dneHdGe3d3d3d3d3ZodnZIdHdnhod2eHd1SHd0VndlZneHiHeKh3dlZ3d2dndqh3d4eHeYeXd3d3d3d3hpl4h8qImauZeHaXd3SHdlaHdXZHdIRHdoJXdmRXdWRndXdXdZtXdnZ3d3d3d3d3iKmIm8vKqKyadmh3eSGXdyNXdVZndYRHdRNXdnp3ekSXd8p3d3RnczVHd3d3d3d3lpR4l7NXduCWd7N3eIWXdIhndzp3doaHdHanc3e3dIh3eA5XeHZ3crPHd3d3d3d3lod5ZHUlQjQThUVYhUJYiGWIh0doiYeIiKl4h1d4h3doh7l4iIqYinjIiIiIiIiIuHiK2Id6lndZhFY4hlNoh0SIhGVIg4Q4hpNohmRYhmZohnhYhoh4ia6oiIiIiIiIp9qpvN66p2d7eEV3dyFndRM3dVVndYVHdBJXd4p3e0WneO6HdSBHcokXd3d3d3d3mnVkmqRTl+BVd2eHejindWpXdjt3dFiHdIWncpXHdIiHeB1XeYV3cODnd3d3d3d3"],["アジム／自爆","self-boom",0.345,"aZqIeZl4iIuYeJp3d0VndiJXdmd3d3h3d4pndIdHdYdHdVRHd1V3fLzHd3d3d3d3WYeGWZd2apiGanaGanaGaEKGaneGaWaGaKiGZ5d2ZodmZlZWani2aXiWZmZmZmZmZWVWd3d2dYZld5eHeo2XeGWXeIeXemeneIuHeHmHdphneKqHd7t3cgAXd3d3d3d3eUlZeTtXejl2enSHeHZ3egtnd2h3d2aneBx3dzuHdmiHeVlXfWkHe4Y3d3d3d3d3mJmZd7qIh5lneYqHd0Z3dSR3dWaHdmdndodXdZhXdHdXdFRHdod3fLvXd3d3d3d3e6eZi8eaerd4aXR2aIaGZmJ2Z3Z2Z1V2Z4h2ZphmZpdmZXdGZnhmaHeGZmZmZmZmRnd4h3dmeKeWd6aHeG2HeHaHd6eXd0iXd3dneGuHdYZneaqXeMt3cQAHd3d3d3d3fQp2bgt0fgqkfTTHeyXXfAmneUeXdla3dyuHdjmXdVmXdkmHd2h3eXZXd3d3d3d3iJmJiJiJiquYeHmHdjRndiJndUV3dWd3dohndphXdodXdlRHd2Vne87Hd3d3d3d3qamKyKh7qLl5aWV2Z3Z2ZlJ2Z3Z2Z2V2aId2Zph2ZodmZmhWZnhmaHeGZmZmZmZmdXdYhWZXh4Z3eKenepuHeHeHeIaHeGmnd3ZneWaHdWdXd6yXesqHcgAHd3d3d3d3eldYWndmaXaVeaKXd5Onejd3eIV3d4Wnd1l3dlmXdViXdIiHdZd3eIZXd3d3d3d3RmZWVmdmZ2d3aWiWaEWWZxKGaVaGaZuGaniWaommarmWaMmWZ4uGZ3d2ZmZmZmZmVVdWdFdWdVdWdiRnd0VndVN3eZyHecqXeLqHdplnebqHeeundplndnZ3d3d3d3d3dWdXh4iIhoeHdmRneaxXdlWXeIWHd55XeHWHdVRneIZ3eQV3dmJneqqXd3d3d3d3Z5ZZZaR3dbV2dOB3c+BXe6VHd+C3duIXeeBHd9J3ecNHe7CXdoeHd2Z3d3d3d3d3t3aJulWXikWma0WWaSKmaSKmbEVmbEambDa2bUfGbGbWa7zGaaqGZDRWZmZmZmZmt5mJuYmni3jGbCS2aWiWZ2SWalZWaiKGZ0ZWZ2dmakimarm2aIZ2ZmZmZmZmZmZmiWaUZ3iUd3h4ephndt5ndJfHeXd3cWUHfmfncIUHfmjXcwAncxNneZu3d3d3d3d3ctHSk+CydeFnceBnecQXfoSXdrOXfrUHebNneYZXfnYHeKeHd3d3dnind3d3d3d3uGaZyWbMhmWpZHeWZzOmaRFmaSRWaEmGZ0iGaFamZlaWa862bNvGZXZGZmZmZmZmyZqpuprah6vZY4umaFi2ZhBGZgFWZhZmZDZmaki2ZVdmaHi2aJiGZndWZmZmZmZmi4e0S3eISphsdsxnc963e4eXckEXejGHdFtXeYWXeGl3cAAncgMXecvHd3d3d3d3kOLR0eCasNJNd5cXfpdndoZ3e4gnenZndneXfXgHdkp3djtHdmZ3dneXd3d3d3d3VWZlRWZWZHVGhHVIhe1Ihu5ohctohYVohYVYhWdoh3dohlVohlVYhENIiIiIiIiIVUVlREVVZEVHg8pIg5g4ic54hKh4hLpYhlV4hlZ4hmVohkVYhmZohnhoiIiIiIiIiIh5d3d4dzh3did3diB3d5xHd3xnd7Z3dZZXeHaHdFZXeKmHeGeHeaqXd3d3d3d3d3lpdmlpd2l3dw53dS53cOZ3di5HdQ6Hdnh3doaHdHendndnd3eHdniHd3d3d3d3VmZlRWZEZXU2lZU5le45lu55let5lbVZlZVZlXZplVZplCNZlDRJkyIpmZmZmZmZRUVlNDVEZDQ2lLtJk5k5mu6JlLqJlctZl3Z5lmV5lkVplSNJlURZlmZpmZmZmZmZh4h5dnd3dzZ2dgd3dxBnd6w3dluHd7Z3doZXeIiHdXdnesuneYineZqnd3d3d3d3eFpZZ1poZ1p3dg53dD13cOdndR5XdA6Xdnh3dYaXdYaXd4Z3d4V3dneXd3d3d3d3RWVUNGZEZWVGhmZYicyYiO2YhqiIhpZ4hoZ4hndoiHd4h2Z4hVVohWVIiIiIiIiINEREIzQ0VDQ2hohoiIiIiKqIhoh4h4iIiHeIiGZ4ineYiUaYh2aYiImIiIiIiIiIh3h5hnd4dVZldlZndBAncyInd2d3dneHdmVXeImXdod3ebmXenene923d3d3d3d3aGpaZ1tpZ1t3dk5nc0t3dHd3dIeHdJWXdniHdYaXd4d3dnd3dXa3dGiHd3d3d3d3"],["フェイイェンKn／ハイパー化","f01",0.305,"aJmHepmXiaqYd5l3d4dndmdndXd3dXdndodndYhndYlndXhndnZHdnZXd3d3d3d3SaWXSYaVWGaFd2d3dlZndFVndVZndXhHeIhHd6mHeIyXeWqXeZind4WXd3d3d3d3aHZ2d2d2dodndqhnd4t3d3V3dYZneFl3eShXdlenenqHc8JnfUWncHQnd3d3d3d3iDqIeEmHeCx3endHeWpHew13enW3dNJnc9RXdmeHcMZXd6gXdViHccS3d3d3d3d3eYiHepmXiauYd4l3d3dndmZndWd3dWdXdYdndXh3dXlndXhndmd3dndXd3d3d3d3SHWXSWaGV2aGd3eHdmZXdFVXdEVndWhHd5hXd7l3eHqXeXqneZqnd4aHd3d3d3d3V3d2d3d2dpd3h6hohntohnV4hIZ4iFp4iTdohliYinqYg8FojUV4gHM4iIiIiIiIdzt4eEmHeDtnendXeVpHew13enanc+NnctRXdXaHccdHd5oXdVmXccWXd3d3d3d3WZmHiZmXiZqYeJl3d4hndXdXdXhndXdXdYdndXhndXhndXh3dXeHdohHd3d3d3d3WIaXSYimWHaWeHd3dWZXdFVXdGZXdXhHeIhXd5l3d3mXeXineZmHd5dnd3d3d3d3Z2aHVnd2Z5Zndphndnpndnd3dYZ3eUl3eTZndmmneoqndKJHfGWXcHM3d3d3d3d3eDtodzt4eDxoeXdHelpHew13eXW3c+JnctZHdXaXcbhHeJkXdVp3ccSXd3d3d3d3R4h0I2dSQ4VEppdapu5ape46o+sqo6UaolYqohQqohIqoxMqoRMqoTIqqqqqqqqqWFd0R2dzaVZ3p+pqpetKqu5Kouk6o9g6oxQqogIqohE6pQQ6pBA6pCE6qqqqqqqqmYmHmpibiReZdQVXcgBHdu5ndq6XeOZ3eMhHdmiXeyXHctcXehSXc3ZHd3d3d3d3h4hjd2pWeVlIeQ5HfA5XcOdneg53dQ5Xdbc3erBndrWXeKZXc+GXdNOnd3d3d3d3lWVmdWVXZVRWeGVXeXZneYd3eYZ3eIaHeYeHeWdneHWHemZ3eIZneHeHd3d3d3d3l0pWlmpYh2pYeWlXempnenp3epiHeIWXdmeHdlZndlRndHVndGR3d1dnd3d3d3d3h3h4iIh5iWh4eFVndmSHeHh3drWXdZRnd3l3d5WHdXY3fVqncKV3fnt3d3d3d3d3hpZ4hoZndZRYcndXeIanc7OXeUSHfRpHeEqHeJXHfTaHeFeXdotHfWhXd3d3d3d3lmRnllRod1RnaGV2aDOGaiKWaGaWZ3emapemaoiGa3fGanmmaaemamimZmZmZmZmpmpYtXhZpopJaUhmalmGaVWmaYemZnW2Z4mWZ5eGaGWGZZZmZoeWZ1d2ZmZmZmZmdododndneHhnanZ2aZqmaVR2aXKWYoRWZmiWZ7N2ZXcGbTzWYOdWbo6mZmZmZmZmhsN5drN3dcBocdGHdODXdsCHd5B3fglXeRrHd3mnfSaXeDfHeVxXfko3d3d3d3d3llVollVpdlVnZ1V2ZyOWaSKmaVaWZ3e2aXeGapimaoe2aYmmaZq2anfGZmZmZmZmtXhptXdZlYlYZ1Z2aWeWaWSmanimZ3WmZ4eWZ4eWaIZ2ZpdmZ3l2ZneGZmZmZmZmdodnhmZndndmeWaXeqqXeUR3e0VndIVndIWneJZHdHY3eyvHcdsnfozHd3d3d3d3d9J3d8J3duCHdNG3c+C3d9Bnc8NXfSp3fAjHd3tXfDeHeDbHekhnfDpHd3d3d3d3dmdoh2ZodkZnZkaWZiSmaCOma0aGbGeWaVeGapamaoiGaKeGa4mWaqm2ZmZmZmZmhpZploVohZZ4ZWSGZ4SmZ3KWa0eGbUeWaJWmaneWaJZmZ4ZmaHlWaJyWZmZmZmZmh3Z2dmZmdYeGdnineqp3d1RneylXeFeHdbWneXkncoNneBqXeKw3e1jXd3d3d3d3aJR1eKN3d7O1eJTXcrN3eKNnccoXd3enfgeXeE0HfEiHdWXXfGRnexdXd3d3d3d3Z3h4iIiIiYmXZ3iWZlaGZlaGaFeGaViGaFiGaIZ2Z5dWZ6ZmaHh2Z2l2ZmZmZmZmZoV4ZoaIZoSWdoSXdoSXdGJ3eFZ3e0iXeXeXenaHeMpnead3eHdneauHd3d3d3d3dnd2V3d1d4aGdpiHd4tndmR3d1hHekmnd7ZneFhXdqS3dWc3eymXdXOXd3d3d3d3V0p3d1mHeEuleneXd2lHeQx3dZw3cMPXd4dHdldHdkqXdJaneLF3dxpnd3d3d3d3"],["スペシネフ／鬼火","sp01",0.305,"kzMnpFV5d5h2clRHc1VnckVXd2eHeIqXeZmHeahneYiHeGineFineHqXd3d3d3d3kiE4YjEVUkIFgVQogRAIhGdYhml4iXuYinuYi4moipuYjKu4jqzIjrroiIiIiIiIrceGe6uIVI24ZHVmZlaGbKq2ZoZmZVVGZTVmZjV2Z2h2ZZdmaWZmaKqGZmZmZmZmnERIekVZrDdle2VXeKKXepGXeoO3d4KHdqKXdYaHdyt3eUpnd0iXdWand3d3d3d3lTdYllR4h5ZodHVXdYZ3dGVndoaHd4and3aHd3iHeHmHeJmXd2iHdnmHd3d3d3d3UiVHQ1IlVVMmc2ZXczJHeHhneIl3eJiHeYh3eJmnd5y3eKvXeMrHd7rHd3d3d3d3XKZiaayHhIq6ZFaGZmiGbJq2Z4d2aGVWZmhGaIlmZmdmZlVmZ2V2aImmZmZmZmZmiUZ4myZZmwhne3Rnd7GXe2SXeoWXemaHekeXeVZ3eUhnd3hXeVSneEiHd3d3d3d3hnuZd3WJdXZmdZlndolndWlXdniHdmd3dnmXdlmXdneHdql3dXqHdDhnd3d3d3d3NVeIR6VZVXZGdIhndppXd3hneoeHeZd3eKmnd4q3dnmndamHdJlndJdXd3d3d3d3S8iCaazIdJubaByGZ5lmanS2aJu2ZoVWZ1U2Zrt2ZWVGZgGGZnl2aIh2ZmZmZmZmejZarDOHmaCWeXpXeEhneVhneHlneniHeXhneJOHeMJneXV3eXWHeHV3d3d3d3d3yKmXmIpphWZHdamneLiHdqi3d3Z3dlZ3dnZndnd3dnaHdndXdndndFNXd3d3d3d3mlmniptmdWZGdpind9vHeJineHd3dnZ3dWeHdIiHdZV3dXRHdWRHdnVHd3d3d3d3JyZTpEO4pmjpee7Xd4dHeBEHeXl3d4ZXdoZXdoaXeGd3eGV3dlt3eYh3d3d3d3d3fkFonXCFemO1eWmXfg4nfC1HeFeXd3aXdoSnd4SXeHdXeCl3eFhnd1dnd3d3d3d3uojJeYu6ZVp5dmlXd4l3d5iXdndnd2dndmZ3doeHdnaHdlZXdmVXdVNXd3d3d3d3y6jJp3mLh2d3eWV3eb2Xd5ind3iHd2d3dWdndGVXdWRXdTQ3dkVHdlZHd3d3d3d3AldIoTRXqnJlebq3dryHdDU3eodneYineIaHd0dnd3aHeIh3dqmHepd3d3d3d3d3iZWgtKjAk2yTdXi3c1unc2qXdGmHdnhnd2lneEl3eGeHdmiHd3lnd2l3d3d3d3d3TLundnyWeGbMfmWXfFV3flVHd2ZXd2ZXeGdndnd3dnZndWZndoVXdGRXd3d3d3d3eeyYqDrqi3jqflQ3fnZneVVHd3Z3dlZndFZndmZHdmVXdURHdWVXdmZXd3d3d3d3gBA8PqAGbngAfudne4jXcHqXdWh3dZmneWmnd2V3dqd3d3d3ecaHeYeHd3d3d3d3QO6AM45lcG4ZgWc4hzZohIdYhZg4hphYiHo4h4pIhaaYhcaYhZp4h3iIiIiIiIiIDudiWo10mGjafUW3fFV3fGVHd2Znd2ZXdmVXd2Rnd2ZXeHZXeHZXeIWHd3d3d3d3O+tiWpzih3nnfGaHfVV3d2VXdXZndWZ3dlZnd2ZHeWZHeHZHdmY3dmdHd3d3d3d3sAJpM4AULpUBjag4i5mogrq4hmeIh3iohqq4hnd4h2mYiJd4i5WIhmQ4iIiIiIiIUM56Aq5dB50OcoVHdoc3dVo3d3g3d2o3dok3dplHddV3dNZ3dalndml3d3d3d3d3QlNVatJUjapjeX6HdXundWd3eIdnd3ZndmZXd1VXd2dXd3Z3eJd3fKqXd3d3d3d3VERkWKdji9y2dYvnc0rHdmeHd4d3d3h3eHZXeHVHdmZXeFh3d2eHd2V3d3d3d3d3zo2rYA1mUDFKgCBIhmMojuuIiGZ4iImIiJiYiYh4iJeYh6t4hzd4gDI4iIiIiIiIiFWLcpWMVdOpeLaHdpsXeHs3d2hndWlndGh3eFlnd1hnd4R3dqR3dqZXd3d3d3d3YiNJMyEkRVQjdIRXdXVneLvHeomXebiXeamHeYh3eXh3eXaXe4eXe7qHd3d3d3d3mUZrmXdMiopZeKuHdaiHd5aXdWVXdoVneIRneFV3eVVnd3aXd1WndzaHd3d3d3d3vu7Ky77JpGe6cwJHdBE3dgIHdVNHd0hXeHZnd4R3d3dneJuHckZHdUend3d3d3d3eINqtbF3maK1eGjXc+HncuDXdYaHdXeneGandWeHdkiHeEd3eGVXd6dHd3d3d3d3"],["スペシネフ／特攻","special-dash",2,"ZWdVuYiYusuadYdXeLp3eXnneHl3ducnd0RHcyVHcDk3c1c3d3WneqqHd3d3d3d3Q2hkRVZ1ZWhWdbpHdJ5nfp2XfZ6HdXpXdSZncWs3dnsHdSZHeoPHfrLnd3d3d3d3mGaYc0Z3NVdFeIeHeoZncoQHcHA3dAmHfqqXdNx3eryXe6LHe5und1snd3d3d3d3anSJZ4Sod4iHeZZHdZhXdzDXfZDXd+IHcXqHehnXdx1XfhwHfjQ3eOC3d3d3d3d3VFdWmJiHqsubdYdXeLpnd4qneFmHeJdXdmZXdUNHc0c3dEdHeFeneaqXd3d3d3d3U1lVRjZ2ZXhWdctHdLtXeq13emyHeGt3d0hnc1g3dVoXdlhHenTHfqXnd3d3d3d3h2aIdEaHRWVEeJeHenmHdXRHcYA3cghnekiHeal3eM6neoSne6mHeGo3d3d3d3d3aYOJaHWneHl3epZHd3hHdjSXeLDHeNBndYlXdim3dy13fA4HfkhHeaOnd3d3d3d3dUZ1iIqXirqadphndpd3dnlXdUVXejend5eHdYVXeVaneUmHdmaXdXiHd3d3d3d3VUR1VUdnZZlnd8qHd5eHdYlXc1Vnelx3eplneFlnd1anfLmndleXdWhXd3d3d3d3Z3Z4U1VGZmV2eoiHeGmXeFWXeJt3dINXeDQ3eDendbqHd2onerSHeKWXd3d3d3d3aKVYaXWYaVpnepZXeWlHdkxnc6h3d3LndWdHdByHdLaXdLdXeGiXeg1Hd3d3d3d3h2e3d2qGebqId4dndod3dphXdmZnelaHdqWndnd3eGWXeDZ3d0Z3dXiXd3d3d3d3VUN2VWdXZplod7lnd5ZndYlXc2VneGl3drhXe0qXd5LnfbandjaXeHhnd3d3d3d3RWRFZoVXdkaWeYdnd4mndTV3eItnd7d3eAFHdKm3dYlHeXk3epN3eNmnd3d3d3d3d4hVa2dYakpXe2dneWh3dWtncba3dXbHdWZ3dS5HcuDXeeNXcoOXewV3d3d3d3d3mKy4V4dmeHeIeYh3d3Z3d6lneaiXdoaneFVnd1WHdmR3dpVndYU3dnNXd3d3d3d3Zod4Z4iIaIhneHeHdodndnZneYdXd9h3eZh3e5V3d2Z3d1U3eZk3dbpHd3d3d3d3VmNFaXaYh0aHdplndYmHeISHdzZneXk3dUeXdZRXd6qneed3e1aXdWZXd3d3d3d3elhzbEhmbBtWeDm3eXeHdolndWqXeFmHeExHcnpXecgHd8Y3ddJ3ctCnd3d3d3d3eIhneLlpdleHeomHemeHeHd3eqineHh3d1Rnd1hndmZndld3dngHeGY3d3d3d3d3aZdZaKtXaph2eWmXfFiXd3Z3e5l3epiHe3mHeYZXeUdHd0cXdmYHc3cnd3d3d3d3eJuZQzVzjKineXiHcmdnd1eHerh3dIJndURXdYwneGmneGWXeIhHd3aXd3d3d3d3eHOWd2iGeWZ2dUmnc4THdZmXdh5ndx1XeyqHfEWHfIZXd4aXdqZXeXZHd3d3d3d3iZVZZGRWQ0RDdneHdlZ3dlaHeIZ3dVd3dVh3eap3ecqHeKend6l3eGand3d3d3d3mYVnl6Zlh2WHd1SHeFWXdmOHdqaHdYaHdGiHdpeXeKmHdnandYhXczZnd3d3d3d3Z3mWiZuHnNy6dkNndnZneWu3e4eHebdXceund1aHeDBXeGhnckc3dVVnd3d3d3d3dViJk2lXdJWIc4WncnTHdadndz5HeAyne3aXeOFHeJkndFjHc3t3dWl3d3d3d3d3RnRVZUNVUwAjhzSIhTR4hWRYhZhoh3mIi76oicm4jLiIish4iIqIhVeYiIiIiIiIqpqIqXaHqUSHdgB3eCN3dVN3dGN3dnCXd6WndbTXd4andZmXdpt3dTpXd3d3d3d3mGmJnsuKlYdqZFZ2ZmNGaap2aV3GbevWZ+mGbUFGYwBGYEhGYBeGZ1jGZmZmZmZmk3t1c6hkc6SHc3iXeGlXfHkne2wHd4wneMOneLKHdgTHclPncnm3c35Xd3d3d3d3mYaqVUV4RCRieFaHeEZ3eENHdkVHdDZXd4uHe7u3eqiHeKjHeYiHdmUnd3d3d3d37KrLzJa6mUS5eBOXeFOHdTGnc0OHczBndGN3eHOXd4aXcpm3dplndEdHd3d3d3d3iLlmvMl4lohIY2dWaXV2a7yWalmmaueWZMh2aSKGZyNGYhuWYGl2aGNmZmZmZmZmg314k5lIkdCIdHdne2ZnecZHd2ondmlnerCHeOEneSSXdTLndV2XdV5Hd3d3d3d3"],["スペシネフ／鎌回し","self-blade",0.563,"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"],["スペシネフ／封印レーザー","self-seal",0.305,"d3d3iJiIiZmZdohnd5lneJqndppXdMknd1RXdUNHckc3dFZneHane4eXd3d3d3d3d3h3eGiHd4h3d5h3d4mHe4uXd3o3cHkHdGg3dIpXc4gndiRneoi3fpnXd3d3d3d3dkVmdURmdmVmdYdXdGdHd3VXd5OHehrHfs63c6pXdmZneaeXeYq3dyRnd3d3d3d3aXZ3d3eHdneHdqSHdaSXeXDHfpCXeLUncT13fQxXe2hXd5ZHeoVXc+S3d3d3d3d3iGeHiZmIiZmZdpl3eKl3eZmHdapXc6pHdFRHdUNXdGVHdWVHeJh3emWnd3d3d3d3d2aHd4iId5h3d6mHeHeHeomncqk3cYcHdIg3dYdndXZXdkJne7uneYi3d3d3d3d3VlVmZVVWdlRmdohnc2dHdXdneVR3flXXee7HdodndohneZl3eYm3dzN3d3d3d3d3eHZ3d2eHd1mHdqSHdLSHdpLHeeB3dcGHeCxneywneYWXdMDHeHZXeGZ3d3d3d3d3mId3iYmYipmZd6h3eKl3dplXdIhndmZndERHd4hnd3d3d3ZndlVnc1ZHd3d3d3d3eJmIiamYeJmYeaqXeHmHd5l3cndHdWVXdlNndzN3d1V3eJuHdYZnc3ZHd3d3d3d3RVVmdlVmdmZndndndHhXeoeneoeXdqpneZmndBJHfKm3doh3dWZneWZ3d3d3d3d3eHZ4aHeId1mIdqR3dLWHe0hne4Y3ekZne0hXdaSneHc3coeHdEu3dZSnd3d3d3d3iJh3mpmIipmZd4h3d5hndplXdnh3d1Z3dDRHdolnd2d3d2Z3dlZndFZHd3d3d3d3eKmIiZiYeYiXeJmHeHmHd5l3dGZnd1V3dUNXd0R3djRnd7t3dYhndGc3d3d3d3d3VlVmVkRmdVZmdYhXdHhne4ene4eXdatXeYmXdRFXfKq3dpp3dVVXeWV3d3d3d3d3d3Z3aHaHd2iHdqR3c8WHe0hneXdneEeXfEhXdMK3d4ZHdIh3c1q3dKSXd3d3d3d3Z3dmmHd3eIh4dndneId3eoiXeneXeUWXdzR3d3d3eXeXeHaHdndXdWZXd3d3d3d3d4d3d2aHd2Z3d3d3d3d3d4eHeGeXemandURneFWHd1WHeLx3dYlXdXdXd3d3d3d3ZmVmRUVmdlVmdndnd3iHfofneXencrond5pneFWHe5mndLtXdVVneWV3d3d3d3d3dnd3d3d3d3eHdpWHdaWHd1mHcjy3cQ3ndzqHcNLHd4VHdlpndGmHdoaHd3d3d3d3VlVmh2ZneHd3enenfYjXdohneneXdzNneXiXeHeXeXeHeGaHdXdXdVVnd3d3d3d3dmVndlZndlZnd2Z3eKmHdKlXeqqXeZiXdZmHeUSHd1V3eKp3dJhHdVVnd3d3d3d3dmZmVWVmd1V2eoenforneqmncZondMtHdURHfFW3d5mHc6pHdlZ3eVR3d3d3d3d3dod3doZ3d4Z3dneXeBx3dw5HeA4neg5neB5XcLO3eIY3d0uHd3l3eHd3d3d3d3d3mWeqh4iJZXhmeIl3dFZHdlVnekSXdyGHeO6Xdpl3d1VndFVXdFZHdlVnd3d3d3d3iHeIdohnd3hndWdXdYZXdVVnfnXnfWXXecu3eER3dmZnc3ZXc1ZHdURXd3d3d3d3qXequ6qriqqpequneKhncooncos3eNp3dwB3d0R3c2ZHdZpHd1WHeGRnd3d3d3d3hXiGhUt2hUp2dg6Hegx3dLk3dHtHe2sXc+CndXdneIZ3dJTneKZXd4Z3d3d3d3d3dqp4IkQ0QhIjdiNXdCNXeUOXdkRne7zHet6neYiXeJl3eLt3eXaHed63d3d3d3d3dndWZWVFZVRWdiNXdjJXdzOHe3Wne5i3fYm3dqp3e8ynd2Z3eCJ3eYiHd3d3d3d3u+6qmd2HeKuIeFaHeHN3cFcHd2mHeACHcxBHdu5ndUNHeDSHdlNndu6nd3d3d3d3hUx2dpdXd9JXeVpXe2dXceF3cOS3duBXeKVnfi0Hc0rnfldHeJVHfBwXd3d3d3d3RFVVNDRVUzNEdkR3dTRndDNHdmd3equXe2a3epmne7m3fL3He7vHeound3d3d3d3ZlVmZmVWd3VndzN3dlR3dCFXdEQneYmXfHineO6HfMvHeiKnfUOneImXd3d3d3d3eLt2nMy4isuYeDSHekKHdEZXdTR3dxBncMwXe96nchMnfQC3e+4ncd6Hd3d3d3d3eIdneZZHipU3fCsnfSo3d5ZndWaXdOCndeCneGh3cWnXfkkHe3OHeg4nd3d3d3d3"],["バルシリーズ／ERL設置","right-arm",0.514,"ZVZ3l2V3d4h3d2dnd2V3d2V3dVZ3dlaHdamndnuXeKe3dYiHeUa3c3W3d3d3d3d3RHaHZWVoZWRndnRXd3N3d2Z3dUZ3dVVXeliXeEXHeJ6nfGjnemjnd1jnd3d3d3d3dGZnV4ZnZ3Z3d4aHd1h3dml3eHd3dXlneEVXd0Knd+lHcnyHfENndLind3d3d3d3lYZ3hmeHeIWXeHWXeGeHd1l3doiHeGl3d6R3cIq3dCmneCwXdyxnckt3d3d3d3d3dXZ3d4V3eHaHd4d3d3V3d2V3dVd3dmeXdaiXeHuHdpindXiXeEanc3XHd3d3d3d3Y4d3doZ3dpVnd3NndmNndlR3dTZ3dlRneUineVe3eHyXeWfneVjneWfnd3d3d3d3dFV3d3V3dodnd3Z3d3iHdmp3d3Z3dnlXeDR3dmWXeNpHc0iHemRndrind3d3d3d3toZ3p2eHh2aXd3WXd3eHd2l3dnh3d3iHdrOXcGmndStXeRsndkt3dFmHd3d3d3d3dXV3hnZ4d4eHd4d3eIR3d2SHdVaHdlR3dmZneHiHd3pneI13dmpndGqnd3d3d3d3g3Z4pXV4hZVnd3V3eFV3eGaXdzWHeHR3e3lXemx3dmSXdHq3eZZ3d2Wnd3d3d3d3c4Znd4Z3d3h3d2d3d4aHdnh3eFZ3dIund3hneUhXexBnce6nd2dnfoRHd3d3d3d3lIWHhnaWd2eXeGWXd3eHd1l3dXh3eFl3dnxHdtRncnqndEuncOV3cIt3d3d3d3d3dWV4enV3d5d3eZd3eaV3eHV3eaeHeHd3djhnd1V3d0RXdXdXdLlXeYZHd3d3d3d3g2Z3nHNnjGRnerZnepSHeJWHeraHdptndmlHeVU3eINHdVdXd5ZXdoc3d3d3d3d3YnZng5dneWiHeXeHeWZ3dmd3cnh3diinerpne6lndTN3dquXdpZXfHFnd3d3d3d3dnV3ZmaGd2aHc7SHdYZ3eDl3eGl3e5hneR5He8VXcOeHcuZ3epVnfAp3d3d3d3d3fFRWWVVWVmdWd2Zndotneshne7dXe7dHfmRHdoBHfFMneaUnfMw3foY3d3d3d3d3nGNmfXU2e21HeW1Hd7tXeOZXeudXd5lHcOMncsEXeKIXenUXdbgXdYUHd3d3d3d3i5Z3dm1neHl3d3d3d7R3fLJ3e4x3fIKXdMpndalncgZ3e1iXeHxHcgRXd3d3d3d3Wnl4h6R4d5OId3Wnd6OHeeB3fTV3dmN3fQlHfiRHdeCHduB3fTZndOCHd3d3d3d3bc5WV452ZUhWdkp3dU53dn5nd4lXe4dHeVVHdXBHeiQnemQndog3fXs3d3d3d3d3jYlmeX6FeE7Hdi63dk53dG5XdrtndmlXcLYncoIHeGAXdHUXcnMXdIUHd3d3d3d3fr53eSiXlGV3dmlHdndnd8F3fqV3fHOXcedndnhncQiHfteXdFNHcw1Xd3d3d3d3eHl3eJwIho4Hd14Hd2pXduBneJRndER3fiVHfGRHeLCHduB3epNne+B3d3d3d3d3fZuHhoeXd3eHd2aXd2aXd3eHe5l3dnd3dTeHdXh3dmdXdzRHdYNXeXpXd3d3d3d3noyHdlfXdnXHdmTHdpeXd2mHeYqHeHi3eFeXdmtXc3NXcHY3dnhHdok3d3d3d3d3blWHeXSXd4h3dodneHpndlh3cmZ3dVV3eZqHeHtnfDSXeHOndIdHeLdnd3d3d3d3OWlnSGhmZ5SGeGdnd3o3d1lndpZ3eIhncKh3fpVnfjpncy5ndotHeGpXd3d3d3d3c1V3dXZ3h4iHd4d3d2V3d2V3dlaHdXqXdZiXeouHdKu3d3end2N3dGWHd3d3d3d3ZVZnY2ZnZIRXdoRXd3N3eFV3djV3eYine2bHeZvHdkvXeKhnd0h3eWmXd3d3d3d3Y2ZniJd3Z3Z3d4aHdmh3dll3dWV3d5g3eBSXdYZ3d+yXegB3dqqHeJhnd3d3d3d3V2aHWGaGZ2aXeHWHeGaHdll3dYd3daaHc9HHdjuHeyxHfRfHeiqXfVp3d3d3d3d3k3aXdnZ3h2aHd4d3d3R3dmR3dVZ3dWmHdLh3eXp3dKmndnjnd1TXc2SHd3d3d3d3VHeXVad4ZpVnd4Vnd1R3dlR3dTZ3eGaXeVe3eom3d13He4dXeVc3emind3d3d3d3lGaXd4dnZ3d3d2eHdnZ3d2l3dmd3dohHeBSHdXWHeOyHdxAHd4rnd6mnd3d3d3d3d1h3dnaIeFiXeHWXd3eHd1mHdXh3doeHdNG3cUuXdztXewa3eCDHelmHd3d3d3d3"],["バルシリーズ／ERL設置","right-leg",2,"hkd3Zmd3Z3d3dodnd3d3d3d3d3h3eZmHd5qXenuHeMaHdqhHd1WHdHZ3d3d3d3d3ZUVmVFdWZXdmdYZXdmVndmZndmVnenZneZqXfMane7pXe8WnepW3ene3d3d3d3d3eHhnmHd3h3Z3d4eHd2h3d2d3d3Z3dXdXdiJ3dhKHdu5Hdipne6V3drWnd3d3d3d3WnZ3d3d2d2h3d4d3eXZ3d3dnd3dndoZ3c8OncGjneGmHew43dT5nejw3d3d3d3d3uaiIeHmIaHaIeKiHeKiHeJiHd4iHd3d3eGZ3dVR3dBAXdGQHdpUneJs3d3d3d3d3eJqYecqpeaqYeauneIqXeaqXeKqXd5hnd3ZXdFQnckAHcEAHdTAXd7g3d3d3d3d3NmeHmHd4h4h3dld3d5Z3d3d3d3d3d2aHd3h3doh3d3dXeJ6Xcod3eVdnd3d3d3d3a1dnaXd4eEl3eIZ3d4d3eFeHdnZ3d3V3eElneGbHd2mXd6dneIdHe5Ynd3d3d3d3hnVWZEVWVTNWhkVohURohlVohmRYhURYhlVYhcpojNuYjqjYi5a4inqoiIiIiIiIdodnZoR3eGZ3hzV4hldohmR4h2ZohlVYhVVIhHcojIa4jgTojSLog2DoiIiIiIiIV3d3eWeHh3hnZVZWZ4Z2Z3ZmZmh2Z3Z2Z5l2ae6WbgLGZ4WWZ0UWaJ4WZmZmZmZmaHd4eIdod3d3d1h3dniHd3d3d2hneGh3eFl3e8GXflsHd2pXdQbncEHnd3d3d3d3ZmZnllZmVWZmdlZndmZnd2Znd2ZndkVndppXeZu3exTnd1PndcrXdJOXd3d3d3d3Z4ZoZkR3dlZ3dlZ3d3h3d2d3d1Z3dndXdnlXfa7HfTnncgfHdIpHcaAHd3d3d3d3hnd3SGeHmGd3dndnd2d3d4Z3d2d3eJiXee53fCTXdUFXdugHcnwXdhnnd3d3d3d3dYWHd3d3d5V3d2h3dneHdod3eHhneGhneZVnflsHdFw3cnXnfkA3foBXd3d3d3d3eHiIqXeHiJqHd3d3eIiHeIiHeIeHd3iHd2ZHdlRndiRneZt3c9VHdXI3d3d3d3d3Z3d3Z1d3ZVZ3d3d3eJiHeImHd3iXdorXdmindDuXcjVneponduknc4cHd3d3d3d3hnd3Rnd3eHeHeIeHd2d3d3Z3d4hnd3hneIeXdoUndXWHcp6ndVinfVJnd3d3d3d3dYd3dnd2eJV3d3d3d3dnd3d3d3eXd3pXeUs3eHRHdXDndeMnfuIHd9k3d3d3d3d3aGeHiXeIiImHd3h3d3h3d3h3d3eHd3eHd2aHdXJHd61XeFp3dxQnezs3d3d3d3d3aGeHd1h3d3d3d4d3eKeHeHh3d4iHdneXdWWnczOXdMQ3d+wHdE4Hdy4Hd3d3d3d3h3d4ZndnaIeHeJeHd1d3d3d3eJiHeHiXd3cXd3hHdSjHcKDXfnGHcHRnd3d3d3d3hoh3dneIeIZ3eHh3eFh3d4d3eIend3eneEpHeHcHccCnceKHdehHcOpHd3d3d3d3aIiHaZiImIiIeIh3d3h3d4h3d4h3d3d3d2Z3dVV3dGpXcyZneCqHeDi3d3d3d3d3eImHipqHepiHeKh3dpZ3d4h3d5h3dnhXdmVHc0M3cZsncIsndTu3elfnd3d3d3d3iGeHdXZnVodnd4d3eHiHd3l3eJeHeGeXd3d3d5lndyNXe2S3c1WXdoQnd3d3d3d3l2lXhnh4hneHd4Z3d2d3d4Znd4Z3d2eHeEpnd3aXdGtHeRPXcIHncKDnd3d3d3d3Vod3Vph3h3Z3d4d3d4d3d3h3d3h3dmZ3eFV3dlWHdllHd3d3eZy3eru3d3d3d3d3mIhnqZiHiKh3d4d3d2d3d4h3d3d3dndXdmZHdURXdCh3cyeneIaXere3d3d3d3d3h3d3h4eHZndnd2d3eIiHd3d3d3Z3d3iHdmZ3d4ZndmRnezYnc17XeHVnd3d3d3d3lmd3h2d2dmh3d4Z3doZ3eHd3d3dneGZ3eElndpbHdaLndlS3cT5new4Xd3d3d3d3ZnZ3Z4d3iIeHZ3d2Z3Z2Z2Z2Z3d2aquGZ8qma4t2ZdiGZZZWZzVWZGFmZmZmZmZmlkVmlXVGhVZWdjVndjRndUNXdlRXe3Z3fKnHfui3fLo3franeHiXezqnd3d3d3d3h4dnloh3Z2d3eHiHdnZ3d4Z3dmdndXYndgCncxKHd+5XexF3esN3dqu3d3d3d3d3dXeHZoZ2d3d3d2d3dnd3eGd3dmhndLWHcODncF3ne2wnfg4HeQ1nfkhXd3d3d3d3"],["バルシリーズ／デルタエンド","d04",2,"RWZjh5mGl4eIY2dGZnVmZ2d2aHeGaIiGaJiGaauGZ+6GaEOGaRWGaVeGZmZmZmZmMFRTcmQ2QzNkdVVXd0Vnd2Znd2V3d2Z3d3d3d9x3eO6XeO6neO6nd8t3d3d3d3d3doZWIyRVMjVEe6q3d3ZnebiHeHmXd4mHd2Z3eFV3dgBneACHee6Xdrx3d3d3d3d3hoZnd3Z4mIZHdqd3dndnd3hXeHd3d2h3d2d3d3eHdVincw7Hcw7Hd1h3d3d3d3d3RYlUaHp1d0OXZVZmZWZmZndmZ3d2Z4h2aJiGaM6GZ4l2Z1V2aL12aO52ZmZmZmZmYWRTlENFVhB0dSJXdFRXdWVXdWhXdlZndapndu6Hd8q3dblnde5Xdu5nd3d3d3d3eEFmRAFmUXkkesmneYl3eZiHeIiHd1eHdyJ3eFZ3dkN3eHR3eEiHdu53d3d3d3d3eHhmVYaIh7JndpeHdod3d5dXd2hneGh3d2h3dpSXdZS3dyqHdx13dzx3d3d3d3d3VGZUZXlkdVV3dFZHdWdXdmdnd3d3d3d3d3d3eHZ3d4l3d4l3eO53eO53d3d3d3d3Y2U0kyVGVCN0dVNXdpVXd3dnd2Z3d3d3eGd3d0V3d2h3d6t3d+53eO6Hd3d3d3d3h2VXVyOWY4dVebmneHl3eYiHeJiHd4mHd4l3d3d3eId3eER3dwB3eEN3d3d3d3d3Z5SGKWZ2eJVmeJeHd3d3eHdnd3eHd3d3d3d3eHhneHd3d6R3dyyHdw53d3d3d3d3RUJWZndVdYl4c3VXdWdXdmdnd2iHeHeHeHd3eHaHeGaHeJmHeIZ3eO13d3d3d3d3ViBWIiVGhGVWdslneKZ3eryneXeXeamXeYeXeVWHeVaHeGaHeTSHeWaXd3d3d3d3ZmlmZoWYhWVneZqHeHd3eXiHeId3d4mHd5h3d3d3eJl3d4l3dmV3eAB3d3d3d3d3WKR3WVh1WXiFdsWneHd3eUeHdoV3d5V3d3d3d3d3d3dneKVneJRnd6R3d3d3d3d3R3ZWWIdmh3h4dXZXd2ZXdmdnd3eHeJiHeHeHeHaHeGaHeJmHeHWHeEN3d3d3d3d3KFhnFnpXaIdneqh3eYd3eamneJeXeJmHeIeHeEWHeFZ3eFaHeBKHeCKHd3d3d3d3Z3pWVceIhkR3d4eXeHZXeHiHeKh3d2d3d4h3dnd3d5l3d5p3dnV3d2Z3d3d3d3d3hnZndneHeEpXdMZ3eHlneEiXdpSHdqR3d3d3d3d3d3dnd6VneKRXd6R3d3d3d3d3rau2iZendmZ3d2dneFVndmVnd3Z3d4h3d3d3d3V3d2V3d5l3d3V3dzJ3d3d3d3d3TV7nXs7pma2peHeHd1Vnd3d3dph3dnh3dmZ3djRndjVndzV3dgF3dgF3d3d3d3d3mGh2d4g4ZTWYd3end3RHeIqHeKh3d0V3d4h3dnd3d5l3d6t3d3V3d3d3d3d3d3d3ekh1Z0hqhWl4dqhnd2lnd2eHd4V3d3d3d3d3d3d3eHdnd6VneKNnd6N3d3d3d3d36+7OqUOKWFZ2enaHeFZndmdndmVXdndndmZndlRnd1R3doh3dmV3diJ3d3d3d3d37e2u7cmMmWY6d5hHdpl3d2Zndpl3dmh3dmZndjNndjRXdjRndwFndwBnd3d3d3d3pjKZlnlWVWd3eZuHdWRXd4h3d4iHd2Z3d3d3d4h3d5l3d6t3d2V3d2d3d3d3d3d3ZDmnwmiIWWW4dJend5WHd3ZneIZ3d3d3d3d3eHdneHdneKVneLNnd6N3d3d3d3d3qUR6lmZ5SaiZjLnIiLi4h3V4h3ZYhlVohmZohkRohlRohndohlRohSJoiIiIiIiIztU1jqVinuyHeXmXeG2Xdndnd1Vnd2V3dmZ3d0Nnd0Rnd0RndwFndwB3d3d3d3d3Nqupu6yGvZrbciIHchSXd4NHdTeHd5hnd3d3d4h3d5l3dpp3dmVnd0V3d3d3d3d3d4dqu7ZVdHeGfQsXdneHd3h3eFl3d2l3d4d3eHdneHdXeKVnd7Rnd7N3d3d3d3d3NSJ7VmVqi6o0jpvYjMzojcvIiIuYhUVYhVZYhDNYhkNYhlVYhDJYhCNoiIiIiIiIZWbrZHnZhr7LeFzXeZm3dEN3d3d3d2Z3d2Z3d0Nnd0RXd0RndwFndwBnd3d3d3d3aMyo3d26ruuqcAAHeM3ncAFXcxEXd4RXd3h3d4h3doh3dYlnd2Znd0SHd3d3d3d3d4t4p7h1lUuIeQZXeGWHdMWXdmt3d2l3d3d3d3h3d3dnd6Vnd6R3drSHd3d3d3d3"],["バルシリーズ／ブラックホール","special-hole",0.347,"NHRTZXdWholnhs5oh6h4h3Z4h2V4h3doh4qIh2doh2N4h3V4h2Z4h2doiIiIiIiIQpZTcqkmhbtnh5t4iGeIiFV4iJSIiHaIiGdoiFZIh2Z4h2Voh3Zoh0doiIiIiIiIdsx3aM6HaFeHeACHdgBnd3d3d4iHd4qHd3RneJmHd1d3d4iHd4eHd2dnd3d3d3d3Z+B5lOCGh+BXduF3dnd3dolHd2lnd2mHdZV3dnWHdYaHdodneIaXdoeHd3d3d3d3RIdUVnpneGGHeXaHd4eHd4iXd3lneFR3eLnXd3aHd3Rnd3OHd2d3eHh3d3d3d3d3c8t0pZpnmWaHeHiHdmZ3d5h3d5yXeXp3egQHd2Vnd1pnd3dnd4V3d2hnd3d3d3d3d1eIiXKZh75nd8dneHmHd2dXd5iHdZbXeBAHd56HdkNnd3p3d5d3d1d3d3d3d3d3WUd3cku4dFmod2iHdYZ3d4Z3d3eHd3anc+CXdkXHdrZHd1eXd0and3hnd3d3d3d3REZkZZVXeGR3eGaHeGl3d4iHd3l3d2d3d5mXd4iXd3Z3d3d3d3h3eIeHd3d3d3d3c3pklamHh1R3d2R3dpdnd4h3d3iHeHmHd1ZXd3Z3d2h3d3h3d4eHd3d3d3d3d3d3h3lYekS3d7mHdp1nd5l3d1dnd4V3domHd1NXd4qHd1Vnd3d3d3dnd3d3d3d3d3d3aFaIVCu3dlqHeGh3dpWHd4Z3d3eHd2eHd5V3d2and5Znd4Z3d3d3d3d3d3d3d3d3RCNldYdXd1pndlVneHh3d1hXd4eXdpqXdjMneGZ3eI6HeI13eKmXeJeHd3d3d3d3VnaEcWNHdERXdoZnd4R3d3eHeARHdWNXc+rnd6vHd6iXd4iXd2l3d7and3d3d3d3hrxXaEeXeMaXd4x3doh3d4aXdzRXeFUXdb7Xd0BHd613d0JXdkdnd7eXd3d3d3d3STiYR4aVaC13eHd3eHZ3eHeHd4Zndpc3ew2Hd6sndxm3d5Znd5k3d3eHd3d3d3d3NRZFZdd3h1p3dmZ3eHZ3d2dXd4aXdpuXdzMnd2d3d46Hd4t3d5iHd4eHd3d3d3d3OElkYYo3dIl3dnZneHeHd2Z3dzRHdVNXdNnnd5qnd5eHd3mHd1h3d5aXd3d3d3d3l5lneDhnaOind5mHdXZXd5eXd1ZXeEQndb7Xd0BHd6qHd1NXd1d3d6eXd3d3d3d3aByIVh2XeA5neIZneWhneGeHd3Znd5Y3ew53eKs3eCmnd4ZndolHd2d3d3d3d3d3VkNVVctniGR3eIWHd4Z3d3dXd5eHdrqHd0Q3d3l3d3yHd3lnd3h3d3eHd3d3d3d3KGdkVLlnZ7yHeJd3d3iHd2ZndnhXdXZndbjHd3h3d4R3d3d3d1d3d2Znd3d3d3d3ptlniAd4V+6Xd4eHd2Z3dpiHd3dneCMnday3d1NXd4h3d2Vndmd3d4eHd3d3d3d3dxuHY1i5dQ6Hd3d3eFl3d2d3d4Z3d4dHeixXeIlHd0iXd4dnd4hXd3eHd3d3d3d3l4h1dXxnZ1CHeYeHdod3d4d3d5h3dplndolnd4h3d3R3d3d3d2d3d2d3d3d3d3d3JYuVaqx3aqqHeViHdnlndmZndpl3doeHd4eXd1Y3d2V3d2Znd3dnd1dnd3d3d3d3p2e3mUOnd95ndphneIeHdoh3d3Z3d0dnd3ZndnZ3d2Z3d3d3dnd3d3d3d3d3d3d3bBp3Yw6ZdQ6Hd1l3d2h3d3Z3d3eHd2iHd5lHd3Z3d4dnd2h3d3d3d3dnd3d3d3d3znjsuzfHZ5iHd2ZndmVnd3eHd2Znd0RXd6q3doV3d3Bnd3N3d1Znd2dnd3d3d3d3vmKsbjPGaEZ3Z0Z2ZmlmaIh2Z5emaYqGaTgWZ4V2Z2h2Z4d2Z5eGZ3l2ZmZmZmZmFKd2lTBGlwBXd5l3eImHeGZnd4mHdrvHeVA3d5uHd2aHd5qHeJeHd0dXd3d3d3d3t6NWnrQFd3d2d1l3d3d3d3h3eGh3d2indOKHd2WHeLU3d1eHd2aXd3dnd3d3d3d37O6uzgCqZe5nZUVmZkZ2Z2eGZ1ZWZ0NmaHiWZmZmZmNmZmRmZlZmZlZWZmZmZmZm7jB+jgDpaTGXZnZ2Z4d2Z5iGZ5eWaYmGaTU2Z3Z2Z3d2Z3Z2Z5eGZ4d2ZmZmZmZmLQCFMO4GhQAniJaIh6qIiEdoh5mYh7moiXJoiJ6YiIWIiJqYiId4iFhYiIiIiIiIwOlTvqEGjOA3d1l3d3d3d3d3d3eHd3aXdKSHd1and5ZXeGeHeGaHd2d3d3d3d3d3"],["バルシリーズ／リフレ","special-reflect2",0.452,"Q2VUl4iZh2eHeJqXeXiHdVZXe2dneZZXeHhnerhXdUm3c5jXd3aHdIhXd3d3d3d3RXd2dnh3Z3d2eGd3eZmndmZ3e3Vne7Y3epZHe4QndVvXcmfneYWHdEhXd3d3d3d3iGd5pnZ2d2eGdEMnepqXdGencoZ3d3rHdU3Hdje3dMBHe+w3elYHdWVnd3d3d3d3dnZXZmdXZWdHZWZWZ3VWaHVmZnc2YOdmYO5Gbo42bl5WbpfWbtC2btIGZmZmZmZmh3Z3dneIeHiHd3Z3eYiXd3d3d4hnfJZXdWaXdCWXcWrXdFXHdWs3d2c3d3d3d3d3V3Z3Zod5Znd4eHh3eHeHd4uHd7l3eWZHeDV3eZBXc5bXc4HndYiXc4e3d3d3d3d3V3hohoZ2h4iHeoh3d3h3eJiHd4iHcCfHcTmXdGh3erpXeGEHfcUXeWlXd3d3d3d3Z2VmV3ZWdmZlZldmZlZ2ZldWZ1ZWaWlWbs5GZO6GZed2bOKGboV2bsAGZmZmZmZmiIeHpnd2dneHdmZneId3eHeHd4d3eIhXd2aHdoRHd0GneZWne3RHeISnd3d3d3d3Z3Z3dneGdXd3d3h3dpl3eJiHeJh3dndHd4ZHdsuHdXOHd9Und3ZXdpPHd3d3d3d3VWZnRod3hnd3eph3dohneXaHeGiXdDa3dxGXeeiHeYwXdzYHdZdneXfnd3d3d3d3V3aGeId4iHd3dpZnd3Z3eGdXd4Znd4pHcp5neRvndTnndgXXcOB3d1cXd3d3d3d3d3eHh3d2l2d2dWd3dXZ3d4eHd3Znd1iXdnd3d3o3fIcnd4dHdqYHd6mnd3d3d3d3Z2Z3aHd3dnd3d1d3doh3eId3d3h3dlp3dHiHdImHeZNne6lXdaQ3dcgXd3d3d3d3h3d3VniHVXd3eHiHeZdnd1d3eFeXdnM3d6MHeu5ne1bneCOXdXQ3dnnnd3d3d3d3aIeHd4iGeYiHh6d4h5eIikpoiIhoiYlYijHojEBIigGoiQKoigkYhCdYiIiIiIiIeHd3WHZ3iHd3dmd3dmZnd5d3dmd3dFa3doeHeJU3eHlnd2lHdZlnd5bHd3d3d3d3eHd3aHeHaId4d3h3dlZnd3dndlhndVindXWndml3d2lndmt3dK0Hdqk3d3d3d3d3h3d3iHh3ZHd3eHd3d4d3d2h3d2dnd3cHfNqXeJeHdkBneIi3dTWXd2fnd3d3d3d3aHeHd4iHdoiIiJiIh4h4iXd4iXloiIZoi0coilcIhnQIiBRoiUWYiA54iIiIiIiIeHd4Z2dmZ4d3eHd3dWd3d4hndmZ3dHZ3d4iHdnTndmhXdnknd4bneWiXd3d3d3d3eHd3eHd2eHd2d4h3dmZndnZXdlVXdneXd5eXdzZndk0Xdm4neJqHe6l3d3d3d3d3h3d3Z2d4iYd2dGZ3eHd3d3dnd4dneqiHe6WXdlYHeGXHd5bnejvnc1gnd3d3d3d3d3h4l3d5dniId3iHd4d3d5aHeXh3eWkneVZHc4BndIBHdGgHdw5XeA7nd3d3d3d3d3d4Z2dnZ3doeHd3dld3d2d3dna3dneHdmc3dlqXdpkXdoh3dmjnd1mXd3d3d3d3d4h3Z3d3eHd3d3Z3d2Z3d2Z3dlW3dobndluHdQhnd1sHd2hXeWmneknHd3d3d3d3h3Z2eHd3eHdndWeHdlVndmVXeIcHe7lXd2Z3dkG3eJm3eI3nd03ndnMHd3d3d3d3h3h4eGeHd3d3eGeHd4eHdZaXdoandXDnd1DndXDndUoncw4HcW6HcKfnd3d3d3d3d3h4Z3dmd3dnd4d3eIhneFeHd3l3d4ZXeHVnd2qHd7aXeHc3eViHd0cnd3d3d3d3l4h3h2dnh2Z3dnZ3doh3d1Z3d2aHd6dXeKdnd5fHebOneWEHelW3eieHd3d3d3d3d3eGeHdneHdod4iHdUZ3d3ZXeHSXeXindnuHeFVndRoXdalXdsmneZVnd3d3d3d3p3l3mGeHiHeHiFiIiGiIhpiYhYbIiDfIhGpohU4IhD5IgOoogOQogOQIiIiIiIiIiHh4Z3d3Znd4d4Z3eHZneId3d3dndnmHeYiHeGeHenRnfFaHd0Vnd2RXd3d3d3d3t4d3t3dnl3dnd4Z3d2Vnd3Z3dohnd1ZneGd3eZl3e3V3ezfHdzSXdzJXd3d3d3d3h5iGiGd3eXd4d4iHdVWHd6p3d1iXe5VXdpUXdSXHc4uncTZnc6M3ebtnd3d3d3d3dXd3Z2d2eGaGd0d3d1h3dHeHdniXeEl3dlM3cmTHdHPXdOXneJbneODnd3d3d3d3"],["バルシリーズ／ラピッド","special-rapid",0.347,"d0FSiDaFd3mGd5l3eJmneGeXd4iHdnindkqXd3R3eKZHeKdneYZndYqHd3d3d3d3iEN1dxV3dzlneFl3eEuneFynd2uHd1ynd0mneFWneGV3eFV3eYd3domXd3d3d3d3dzSaZRcmd7qHdyB3dwqXdoJnd+hXd2pneMZ3d7yHdWuHeEfXdYWndh6Hd3d3d3d3iDaEiAmIhyaJiESYhQmohwy4hiXIhjOohweYiFCYiHFoiUd4hqLYhMaYiIiIiIiIh0FSiEaFd4uGd6l3eKm3eGeHd5qHd2mnd0ineGWXeXV3fXdneZhHd3dHd3d3d3d3iEN1hxV3dzlndlqHeCu3eGund22Hd12neFmneVS3eVWXeGV3d1pndXtXd3d3d3d3dzWaVRcmeMt3dwCHdziXdXNnd8pHd4dXd6RXd31Xd+7Xd4rncVeHdYJ3d3d3d3d3mCaEiAmIhyaYiFN4hQmoiQvYhiXIhUO4hgaoiDK4hnCYipCYibHIiVeYiIiIiIiId0FTiEaGd3mWd4qXd5m3d2i3eHvXeGq3eDiXeFSHeIRXeXdHeVdnendnd3d3d3d3iEN1hxWHdxiXdlqXdzy3eGvXd07XdzrHd2eXeHSXeGWHeGd3eGl3dnZHd3d3d3d3dzSaVhcmd4lWdzKHdki3d2I3d7o3dnSHd+2Hdrmnd26neErXdmeHc7B3d3d3d3d3iDaEiAmJhyaJhnGYhQm4hwvYhTPIhVG4hxaIh3KIhnN4h1iYhl14hGe4iIiIiIiIdliKd3qXd4mnd4qndomXeHbHeHm3d4qXd2eHd0aHd0R3dURXdUZndmZnd3d3d3d3d0iYdki4dmrJdnmndpmnd4jHd3q3d2indlaHd1WXdlWHdnR3dlRndVNnd3d3d3d3d0VEZlM0eFh2d2SXdkd3dUVneJpXeKN3dn2HeKi3eGu3doaneYqHeKNXd3d3d3d3mEdZiFVqh1VphmR4hilohgtohGaohXKYhVSIhZZIhTxYhniIhzqIhlqIiIiIiIiIZW7eZouJZpmYdXmndYeHd9Z3doZXdodndnaXdVmndVZ3dGU3dEeHdWaHd3d3d3d3Zn6rZayZZcmXdZW3deeXdtR3drVXdaVndUeXdVeHdYhXdWc3dGRndkV3d3d3d3d3d2QAdpJ2eGlHd3iHdmRXdnS3eniHd46HdoeXeV3ndZjHdlWHepkneoR3d3d3d3d3h3dtd7B6dnOHdmdndnM3dVkXdlh3d3VndqNnd2pXdZ1ndp1XeGtHeHp3d3d3d3d3ZpiIZod9aGZ6dnZ3eFhnd4iHeGSXeIiHd4lndoRXdXhXdIeHdGiXdniXd3d3d3d3Zpi4Z5ioZpaYeHaXeGdXeER3eEOXeGV3d3dHd5hHdadndplndaVnd3i3d3d3d3d3d7aIdqrcekaYdpk3eZQneE2Xd4e3d1WHdKV3dwlHdqB3dTU3eXlne3hHd3d3d3d3ZsSHaMVyaKmja01ma4ZWZ8ZGbVs2bktGaopWaz5GaKs2Zpi2Z3dWaJo2ZmZmZmZmd6hFiKREh3Ilh2NIh1IoiWUoiYAoiGEoh8Moias4iI6YhoiIh3m4iJioiIiIiIiIiLcjeNQUiKIVh3QYiJEIiIQYiJAoh5IYicUoh8sIh6soh7toiLiIiam4iIiIiIiId76qdtvId3KIeM6Hd8Rndnpndwi3eXh3d0KHdVAnd0AHeIcXemhne5g3d3d3d3d3VbqFVeh1VelWVrx1V+d1VeJlVuolVe5FVuxFWV5FVoxlVHd1V0hVVXc1VVVVVVVVeLp4dqZnd1RXh1RIhWY4hXg4hmdIhoJIh6VYho6Ih2q4iFeYiGaIiWV4iIiIiIiId6lYeMdHeLVXd6UndrMndpUnd6RHd7FHdsRndnlneGi3eFeHeFqHd2ZXd3d3d3d3eMhVmajHYzOHeN5nd9t3eqyHdhF3eGh3eAl3eIBHdzFHeLxXd2VXdISHd3d3d3d3Zrdqdrh2Z6pXZblmZ+ZWZeA2Z+YmZtlWaORmZbh2Z2XmZnZ2ZnpmZ0SGZmZmZmZmeayKd7hndmRXeURHeENXdlc3dUg3dmg3d6hHd5RXdYSHdorneNdneIZnd3d3d3d3dJhYdrhWeYV2eYVXd2JXdFMndlRHepdHd5pXd5pneHmHeIe3eXaHepdXd3d3d3d3dq2prtm4dFR4dcxXebZneqt3dDKXc2R3egRXd3ZHe0g3d8IHdZOndi7nd3d3d3d3Rqp3ZrplaZpWaKpmatV2auJmbIomal42aZp2ZOSma2hWalYGZ5E2bINWZmZmZmZm"],["バルシリーズ／鬼リング","self-ring",2,"AhNVAyVVQ1eGg3eIhHh4hGaIhXiIhWeIhWiIiYmIju6oiM3ojaNogopIiIiIiIiIJQSVEwSGQVd3cmhndVh3eYmXeLqXd4qXeXiXe0WHfESXeGand8xndp2Xd3d3d3d3eIhpZag1mql4iFd4h4aIiJioh2iYiGioimqIiomIg3BYgAA4jbAIhg6IiIiIiIiIlnpZhohad4ZodLN3dYaXeFeHdoaHdnh3d0p3dw5XdoiHcb5HcODndBDnd3d3d3d3ExRWBTZ3RZmIdqqHeJeXeXiXdniXdoqXd4qXeHiHd5aXeISndZVncXynd3d3d3d3JAOWEgSGQVdnc4lneGiXe3fHeGmXd82XeY2nel3HeVmXe1SHeTSndjaHd3d3d3d3enhnUogWiu2JeSOndoaXdlRXeKuXeZl3eRB3eDGHdrB3d4xXc0NXdj5Xd3d3d3d3lnpVhphYdZdodohXdaeXell3doendoiHdliXeDanegundwuXdjjncYmXd3d3d3d3JDWJSFaYaqmId4uXdpeXdYl3eGd3d4iHdleXdzm3e0W3fVWneHdHdnQ3d3d3d3d3NhXHJEa5VGeJdZqHdYindoindliHd4iHeZmneUnHeSa3d2SXdguHdWpXd3d3d3d3eXdnNHk2dbp3dpNneVmXeXWHe9uXejdnejV3dwQ3eOWXeN63cVUHcKBHd3d3d3d3dntVhnqEeKd2eMSHd7WXfGaneIaXd4d3d0iHdgnHdwjHe1OXdmTHegSnd3d3d3d3NFmIRkaXZ4mJdml3dJh3c3dneHZ3d4Z3d0mHdmuXeFiXeVmHeFh3fHZnd3d3d3d3Rki2IzeHVDaIdYiHdHiXdXqHd3iHd2WHeLaHeYiHeXnHe3qHek6Hd1YXd3d3d3d3imZmVXlXZ5mldLh3d1l3eoaXe8aHeBZ3eJyHeWOHe5p3enqHckMHcLCnd3d3d3d3Z3aolzmZiixWeoZXeZh3e2aXeHeXd2l3d3h3djx3dHeHdyiHdQ53dSPHd3d3d3d3R1eoR4e4Z3aJdEZndYdndHZndlRndVVndGdndKdndYhXeJlXdm2nfaq3d3d3d3d3aHiJV2eIVVeIc0WXcmZ3dFWHdXR3dmV3dmdnd5hXd9xneKtneraHe9iXd3d3d3d3l1aDiDfWY4ZVZIZ2andmZlRmZ2d2Zllmadl2aemGai5mbDF2ZX2Wa7KWZmZmZmZmK1aLiixIh2pmeohneXlXeGpndoiHdJh3dph3dsRXdZdXdoV3dU4Hd4hHd3d3d3d3iomXl5iJhWd4dnVneHlneHWHdoh3dllndWZndJVXdHVXdYdHd3qXd4ind3d3d3d3aLh5mal5dqh3dlZnd2VXdWZXdYdndnhndVdndYZHdshHdplXdcRXd7e3d3d3d3d3lWhz2DjpVIFoeJeHeVdndWVXczhXdZp3d8Z3esh3eTpndTR3eIy3fKiHd3d3d3d3TTeXWqSFV4l2eTmHdzh3dGlXdXhndKZ3eKZ3d+FXdZdXd3V3fEVneNwHd3d3d3d3yciHxqh4llVleYV3eGZ3eWVneGh3eWdnebVnd6NXdnZHdIZHcmqXdWeXd3d3d3d3t8c46rhYnHV2emVXeXZXd3ZHeHdneFZXdpZXdbVHdaQ3dJlHcqRndne3d3d3d3d3VHilqVTJZ0Z4dotnd2ZXdnt3dUdXdNV3dKZ3e3eHcwh3cGlne6znfYc3d3d3d3d3aHOmK4KUhWTGdWiXdVd3c5ZneGdXeIR3dsJ3eaNnd4ZneId3fGhHer0Xd3d3d3d36+hG6Kg2mGZWe2RneTZnenhneIdneodne6VneoNXdDZHc1U3dmeHd2Z3d3d3d3d36ukX69g2vpZmfmZ3fFdneHZHeHZXeERXdnNXdJRHc3U3c2hndXRnd3WHd3d3d3d3Z2VpO4V4igZXd2lnc6Z3dpxXdkRXdqN3dpd3cUh3dTx3eJZ3fpzne6V3d3d3d3d3dXSTg3Wmd1WYdFeneVZndJVneVdHeWV3eJOHd6Vnd7dXd5pnfko3ebwnd3d3d3d37ulY7clFvHZVe3VnemVneppneIdXeaVnenV3eDd3czRndkVXeHA3ejA3d3d3d3d32utG7etW3ul1fqdne8hXeHZHd2RHdVNXdRRndDVndDd3dXJ3eDRXeCInd3d3d3d3ZMeMm7Q2lwOHeWlndnhnd4mHdWJXdnZncQhncI1XeaWXfemnd0WXeXSHd3d3d3d3wMYpdZZKZ5NJdTpHeFZHc5RneVc3fAhneEpHeLdne+NXe+BndeYnebJ3d3d3d3d3"],["エンジェラン／エンジェルクライ","self-cry",0.442,"eHd4dnZpeXaHeul3cRnHd4RHdw2HfgqHfICHc+dXdsdndp1XdQSnd4hXd3d3d3d3dXZ3c5Z2Z3d2eKaHdkaXd4dXdot3fAl3eNJXcOZncudHdOo3dliHdMdnd3d3d3d3ZnaIeWhnaVZ3eut3cRnXd3Mnd+JncC6XdCCHfCdnfkeHc4GHeusnd3iHd3d3d3d3V3aGWjakdyiWcReHeLZHd2eneRxXfuEHeO5XcOeXcOe3cOfHd4Dnejlnd3d3d3d3d3d4ZXd4ZnaHe8d3cVyndnV3djlXeimXflOXdqd3dadnd4lXdmd3d5aHd3d3d3d3dXeHYnh1ZIeHeLeHdXeHd3dndXd3d0pXfmaHc+ZncudHdOdHeYhndqWHd3d3d3d3dnZ5eGd2eFdnfNl3cly3d2V3d7R3dF1HcmOneEd3fUeHdZWHeqdXdIhXd3d3d3d3doZ4eFaTeDeXchiXeWRnd3eHeDtXeIU3fmoncOeXcOe3cOe3eWTnfCl3d3d3d3d3dndoZYd4ZXaHe7Z3cnuHd3aHdkZXeDiXe1aHeXeHdZdnd2dnd4lXeJand3d3d3d3dWl3YmllY5iXd7d3dYh3d3eHdmZ3dkxnfWineHdncudHdbZXeKhneLWHd3d3d3d3d3ZqeGaGd2dmfKd3cnyXd2eXd6eHdldHc2eHdneXe0eHd4d3emWHc4hHd3d3d3d3hoZ5eEmEd1iGcwiHeUR3d3dXeGlXd4ZXfmYnd4iHcOencNineoiXfTeHd3d3d3d3dndpZYd4dHaHe6Z3cop3dmeXdkVXd0iHeliHeWeXdpdnd2Z3eJlXeYa3d3d3d3d3dVp3Yml1Y6eHd7d3dZlnd3eXdmZndVpnfGqneldndLdHdaZneKlneZeHd3d3d3d3d3ZbeGeGd2dmfJeHc4t3d2i3d5mHd2RHdGlndYeneVeHeHh3ekWXdIcnd3d3d3d3hoV4d0qEd2l3chl3eTKHd3c3eGhndodXfXRXe1h3cuincNiXdqpXemeHd3d3d3d3dmd4dmeHdWd3eXd3d7hXdmiHdmRndWh3d2qHeVeXeGd3eGV3d7pneXend3d3d3d3d0h4dWeXdod2d3Zndph3d3eXdmZ3dZZ3eWqHfDd3eWd3dpaHd8l3fIeHd3d3d3d3d5Z6d4iXdmd3emeHd7hXd2iXd3lneHJndnpndJeXdnd3eHlneCOHeGc3d3d3d3d3hpaGeHlld5lWdZlnd0WXd3dHeIdndkl3e2R3fjd3e2dnc8dncrw3c6d3d3d3d3d3d3eFiVZ1iFdnhCd4iUBIiHdoiJWIhYRIhYc4h2h4h1iIh2aIhnVoh1dYiIiIiIiIenRWi0RWmUVXhiZoiGVoiIh4iIeIhqNohHZYh0h4iRiYhkeIhFVohkdoiIiIiIiIeGiFd4d3hYiHczZneEA3d3ZHd2qHeoW3eoZHeJdndJd3eHl3d3mXe2iXd3d3d3d3eYeFiZV4d7Z3feZ3d5uHd3eXd4V3dmt3c2jHeCeHewdndzd3dHdXcKZ3d3d3d3d3d5eGeYh2iYl3gih4ijFIiHdoiHOIhYE4goYohWh4iFiYhmWIh2RohVdYiIiIiIiIhpd3eIdqeUdohxiIiVV4iIhoiGd4h2JYgXVIhEiIiAiYhgeIhCRohTdYiIiIiIiId1iCdHhodbiIcTZ3eTE3d3ZXd3yHemXHfIUneYdncqdnd4l3dYqXeWe3d3d3d3d3dyl5gYdtgqSIfdVndqx3d3end5WHdpp3cGm3dTd3fAdXewd3d1ZHc6dnd3d3d3d3d4d1eIh1eIhmYzZ2bsdmZ3p2Z9eWY+d2YayGZ1ZmaTeGZ3WGaKiGZlhWZmZmZmZmd7iIe7iLammIZzqGaXiGZmZmZ3Z2ZtWWYGhmaTeGbQembAaWaHaWZkh2ZmZmZmZmd2lzdoZpd5aHciV3fsdnd4qHdxZneqJ3e72XdYdncadneGlnczVneXWXd3d3d3d3eEtXgsdLd4VofcZXdJhXd3d3dqOXdTnncGSnfjdXfgcnfgYneksHdaV3d3d3d3d3aFZ1i2Z1iXdXYCZmbrRmaIp2aOqWZOeGYoyWZ1ZmZzaGaJeGaIaWZVlGZmZmZmZmfGVnnmV5nGZXZ2ZmaYdmZmZma4d2aNWmYWhmajeWbga2bQemaVeWZzl2ZmZmZmZmd4h2dodneHeHcBRnfrVndomHdwRne+VXe6yndodXc6dneEdncldneHWnd3d3d3d3eIhma6RMW6ZIfNZ3dIqXd3d3ccO3c0fncHSXfic3fgcXfgYXeTknd5V3d3d3d3d3"],["バルシリーズ／ラピッド","self-doubleR",0.347,"lkNjtUaGlml2dHpndXmneIiHd2iHdnqHdjiHdWZ3eblneKl3eZZXdpt3d3d3d3d3mROGqAR3mQZXdkl3eGyneWund3qHd3qXd1mndlWXeVV3eGZneJdndpqHd3d3d3d3elaqWVc3eNl3cjSHc0eXdlR3d4hXdTR3eOpnfNuHdnlndkOXeYWHdg6Xd3d3d3d3iCt0eRt3fAmHe0WXd1mneRq3dIancsSXcniXdmO3d6B3dod3dtDndbOXd3d3d3d3lkNjtkaGhnqGdYlndpqXeYineImHd5qXdlmXdlaHeXV3emZneJlndohXd3d3d3d3mRSGuAR2iChXd0h3eFqneXyneJuHd4uHdlmXdkind1Z3d2SHdlV3d4qHd3d3d3d3ekepSFc3eeqHdAKHdDmHdWV3doZndiVHeMZ3fKtXdNyHeJe3d3uXeGdnd3d3d3d3hyt1iBt3fAmHekWXdlmneRq3dZa3csO3cXi3dlOneFGnebC3d6DHd2lHd3d3d3d3iFNTplaFhYqGdZqXeJmneoeneJmnd3qXdkmHdUaHd2VneGhXeGhXe4dXd3d3d3d3miN1qRR3iElneVqXekmne3rHeJuXd56XdmmHdlSHd2WHd1dnd0lndmcnd3d3d3d3d0apSVc3eet3cwGXd1iXdXVXdohXdmZneMd3e6h3d66neWmXd1V3caFnd3d3d3d3hytkeCt3ewiHfUV3dYmXeRy3dZWnctO3cYendmSHdLGHdKSndmendlW3d3d3d3d3iXRjmWiGhYuXaIu2Z7q2aHqmaJvWZ3qmZjiWZUR2Z1RWZlVmZkd2Z3ZmZmZmZmZmimV1h1aXhlnYZ3umaHumZ3nGZ2zWZnzGZVmGZkaGZlZ2ZlZ2ZlRWZmR2ZmZmZmZmZTWZN2Y3eMxWdUGXdzq3dGJXd5kXd1aXeOdne8mnd2yHeGaneHmXe6NHd3d3d3d3aQ51aB5ndzl4eoNnc5pXeRx3d4PHcuR3cJiHdoR3dGlXdIeXeEiXd0l3d3d3d3d3d3mIiHh4dWaoaHmmZpiWZoiGaJmWZ7l2Z2iGZleWZ1WWZlV2ZUZ2ZlZmZmZmZmZmeJiodaindZioZpimZ8iWaJeGZ6iWaKeGaKeGZ1aWZlWGZmRmZUNWZURmZmZmZmZmZ1ZDR4VmeGiGd5Z3dphnd2R3eIV3ekhneYqHd4m3eIiXeFZneIiXeZU3d3d3d3d3aaV6aLWHhpWHeXVnd5RnemZXeWSXemOHeEhHd3VXdmpXd1h3eEandWh3d3d3d3d3Zp6+ZJp7ZHaId4eXdGZXdnZneKVXd7Vnd4Z3eIeXdYZ3dIdnc2iHdXiXd3d3d3d3Zt6LY+x5YtdodJV3drdXd6M3d7NXebJXeLVndpVndpVndphXdYRndmeXd3d3d3d3ZpUAaKOWdyaFeNhHeJVHeHWXd5mHe4yXekeHda2neTW3eEd3d4p3eXaXd3d3d3d3aOBsaOB5duJYeIZXfWI3eoJHfDZ3fgVnflE3e2UXfHdHe1h3eHhHeJlnd3d3d3d3Z6d4OqZnanNXi2NIiURIhmVYhlRIh0NYh5RYiaZYh3p4h4d4hneohneYiIiIiIiIVLdXR9dnZ7Vnh3NIhWNIhVRIhjJIhjNYh1VYh7lIhrtIh6toh6m4iIm4iIiIiIiIlreHw4m5eBR4ft1Xd6VXeouXdmind8iHdBVncQNndmBXdWZHdmYneXhnd3d3d3d3dbV5hLV2cOhXcJt3d2dncuNXd3o3eh5He3lXeD5XdY43d243eG4Hd5lnd3d3d3d3WZhWKpRFXJFGmmApmUEZlmQ5l1EpmUA5muEpmq45l16pmFeJmGaZmWWpmZmZmZmZRKg1OqYlarMmiaMohmEYhXQohlEohlIYiKMYi9oYiJyIiJqYiJyoiYd4iIiIiIiIhL26w3rZdgOIjt6Ih6NoiI14iUe4hbl4gwmIggAoiGAIhIpIhmQYhZaoiIiIiIiIdFWWY3aFUOiGYM6WZ2mmYOV2ZH4mZj5ma6tmZL5mZk7WZTt2ZD5WZVWWZmZmZmZmZYusNol5WVVYdDNneTVHdGc3dEZHdkZ3eKl3ebiHdZWHd5m3e8ZneIVnd3d3d3d3Y6t7RquJV4iHeHV3dnJXc1M3dTRndzN3d1h3eXmHeGmXeZene4l3eoZHd3d3d3d3eLhGybjGcRFXdp1nfqhXeZ6XdkOHdrVndgOHcyRHeTmHd+k3dna3dUmnd3d3d3d3dtN4l7JneoZndnpneIVHduI3e1kHfDo3fXNneqOne3R3eoUneJcXfYZHd3d3d3d3"],["バルシリーズ／ラピッド","self-twinR",0.354,"EwFCZiaGZWd2dnd3d5iXeXeneHaXepiXeld3eIJnestndrynerZndatnd3d3d3d3NgOFVhSHZSR3dVaHeWi3eWqneWeneminelWHeVBnemNneIiXd8xnds2nd3d3d3d33UTLU1U3Z3dWd2OHeBqndlFndNlHeTZ3du2Hde53dItneTCneoJ3eQ2nd3d3d3d3p0eDeAx3ZziYdYOndRqXdQy3dFa3dGSncxuXdXh3d+BXdehHduCneIOnd3d3d3d3IwFSZzaFZXiGdph3eZmneXWneKiXeZqnenuXd3R3dJVXdpd3d6iHdZ23d3d3d3d3JgN0VRR3ZTZndVaHeEenemm3e3iHeYqXeVqXeGind3hneoeHenaXd4mXd3d3d3d33US7QlUXWLp2eQCXdhp3dINndLdHd0hnd6ZncsuHdqyXfXe3dme3eF5nd3d3d3d3t0eDiAx3dzeXdmWHcxuXdA6ndEa3dGW3cwm3d5C3ecCHeVZ3e3Wnd7h3d3d3d3d3IwFSZzeFZYmGdZl3eJm3enaneJqXeYqneWeXd2SXd2Zneolne6tneYdnd3d3d3d3JgN0VhR3ZTVndmeHeEe3eXnHeXqHeXqXeneneVW3d1and4eHd1p3eZt3d3d3d3d3zUS7Q1QnV7xmeQCXeEindHNXc6pHeFRXd5ZXc35nd+63eqm3dGiXepKHd3d3d3d3p0eDiAx3dzeXd3RncxqndAy3c1a3c3S3dAm3dmTHdeDXfLCnebKXfUhnd3d3d3d3Z4eHZoeJd5mYeIqHdXh3dIp3dYqHdniHd2iHdVeHdmaHeGdndlZXenZXd3d3d3d3Zni5d5moeIeHd5t3dmtndZp3doqXd0eHd3aHeGd3d3WneEZ3dkhXdUQnd3d3d3d3l1dXZmdmdHeGeHRHeGeHd1Rnd8t3d1WHeKl3dViHeYqHdml3dmeHccCHd3d3d3d3dlhYd3VpdpV3doWXd3WHdSendWWneGOXd1ZneIJ3d3Ond1e3dkuXd2XHd3d3d3d3qr2tZ6lqd3p4eGmHdmhndIhXdmlndHdndph3dk2XdzandjR3czRXdkNXd3d3d3d3h7yNd7x4dtx4d7t3dapXdJhXc5p3dXiHdYl3dmt3dFeXdERndEJndTFHd3d3d3d3EaUDi1eWqFemdLw3eKV3eFiHe2SHdqp3dkqHfFSXdTO3dIlHdXh3eJN3d3d3d3d3h5Zdd8Fqh2dYdIdXeJRHd6NXeHSHeHRne6FHfFRHeQ4neDiHdj1ndViHd3d3d3d3ub29h6l4eIiId3iXdnd3d4hnd3lndXlndXl3dnqndzWXdjNXdDR3dUNXd3d3d3d3qbyZd6yZZp2odYiXdbuHdpdXdZtndJl3c3t3dGmHdmdndURXdEJ3dTFXd3d3d3d3QocQiXiHinZ3dHp3drVXeWiXekV3dbiHeEZ3eTbXeUV3dYd3dohXd4VXd3d3d3d3aoSMd7KIeHZYiFdYh4VIiZVIiGZoh3VYiaNIh1lIiA44hltYhTtohWh4iIiIiIiIqbl5d5hoeGeIeHeXd1d3d3iHd4Z3dlZndXZ3dnVndndXdYZ3dWiHdneHd3d3d3d3h6h5eKmHeoiXeWind3eHdlSHdnZ3dWVXdXZndadndZhXdplXd5Z3d3end3d3d3d3JIdVl4iIh3Z5eqlnd4ZXd2mXeGeXdbh3dlOHeolndzSXdVZXe4pneHdnd3d3d3d3RrZoaKWGeJeGazpmapVWaqVma1tGa1tWarZmaG1WZntWZnp2aFlWZZpGZmZmZmZmyuc0qZNEmWAmiFE4iEEYiEM4iEA4iHE4h6Ioisgoip14iJh4iIm4iZi4iIiIiIiI2tUSubIkqXAliWEoiYAYiWIYimAoh5EIiLQoiNkIirwYiLxoiLiIiqrIiIiIiIiIVZ7LiOvZZ2KId86XdrVneJtXdwe3eGZ3eEN3eWAXeEAHdmYXeWhXeYlHd3d3d3d3JbmEU+pkZul0WZ2FWeiVWONlWOslV85FV95lVW5FVT5lVGhlVThlVIg1VVVVVVVVqsuaiJh4iGVXd1RndlVHdmhHdkZndlVXdoVnd3l3dnWHeGiXeJV3eFVnd3d3d3d3qMlomblniaeHeIVXdoRHdlQ3dUNndmRndnVndnd3d2iXd4eHeXmHeGZXd3d3d3d3VbpWrZjGhTZndsyHdpZXer6HdzKHeId3d0d3dzBHd0d3dapndYZndWWHd3d3d3d3WHiIhrV3h4dnd5lne7RXeuIXfJgHe3knecNnd7KXd1LHdnZXd2oneWV3d3d3d3d3"],["バルシリーズ／ERL回収","arm-return",0.421,"VniYV4m6iXeGeHi3eXuXeJl3d6tndVVHd1VHcnd3eVR3dHZHd3gnd3dXd3d3d3d3eImHl3qYh4rIeZjHecq3eduXeM2HcmuHd2c3djJndIV3dEcHdXYHc0Q3d3d3d3d3eGmmeGZldZeId1dXd4p3d0aHd8V3dFOXeWoHeVTXc3Vneb2neSJ3d7kXd3d3d3d3SHZ3dztHd4dIeYdnd4Z3eklneVpXeIpHd4dndKLHdSvXdlq3c4h3cKSHd3d3d3d3eGV3aIZ4mKl4d5h3eHeneGe3eHuXdWRXdyUncoZXeFaXdXeXdok3dndXd3d3d3d3Z2aHhnd3dqhneKl3eXeneZeneavHco2neXknc0N3dJa3dEc3dnYHc2Q3d3d3d3d3iZl3Z7hnZ1aHeHaXdmd3d3dnd5VndCand3kHdWR3eGSXed7XeRKHd7kXd3d3d3d3VpaGd1eHeFhndoZ3d3hnd3hXeGd3dnpnd15HdrKndTrndVqndHl3cKSXd3d3d3d3d4iHeZh3iXeIeJh3doZnd5d3eGeHdlWHeFVXc3WHeVandHdnd3hXd3dXd3d3d3d3WImXacuIeXiHd4p3d2l3eHd3eIiHdmineHqHdDVndpbHdldXd3ZXdVRHd3d3d3d3iGZ2eJd4Znlmd2d3eXZ3d5h3eImncyM3dmYneFWndnZneJyXeTPHeLknd3d3d3d3Z3eHZaWWd2eHdoaHeGhndneHd4aHdmendKeHd6S3dirXc3tHc4h3cLWnd3d3d3d3l5p3d3l4d1aIeHh3dphnd5hnd3Z3eGZ3d1dndmeXeGWndXd3dmZndnZHd3d3d3d3Zpp3aqmYeXeHeHh3dopneIp3d4lndWZHd1hHdlOHeZeneGdXeXZXd2U3d3d3d3d3qXZneFWHZ4lndoh3eXd3d5d3eGh3dDd3eHRHdGVneIdneGnXdmSXeag3d3d3d3d3eIh3dqZ2doaHd3Z3d4Z3d3eHd4aHdYd3c6WXdIXXeio3dTw3cojHcLXXd3d3d3d3dmZVZEVFZFVWdUZXdmVXdlVXdmRXeYeHeNvHeJqnerhnerqHe5mXeai3d3d3d3d3ZIZHVjFmZ0RndjRXdlZXdUVndjNXd1JHeYiXeIaXe66HerinfNyHebyHd3d3d3d3hXd5mFeXaGZ3dodndmdndoZ3d0d3fOyndezXezdHejNncLl3e4pHchOnd3d3d3d3iYZoiIdmd4d3d1l3d3aHdpaHd3d3ezh3fgkHe3oHdOCXd+BXfnE3fA4Hd3d3d3d3VlVWZDRVU1ZFdDRHdkVXdjVXdVNHepiHeezneIuXd8lHfayXe5rHepfnd3d3d3d3dGNWUzI1dTNWdSNXdkRXdDNXdSJXenJXeZjXdqlneq53d8jnee23eN7Xd3d3d3d3ZYh4p1d3eXWHZndmZWZmZnZmZ0hmbu3WYu7mbEkWbgKGYOsGbK4mYADmZmZmZmZml3hoiWlXd3dnd1l3dmh3dod3dmhnfghnfg4HfW4HceDndeDnflBXfg4Hd3d3d3d3d1eHiah4Znh3d2d3eHh3d2d3d3Z3eHiHdneHe2dXc3hneVZ3dmand2Z3d3d3d3d3l1aHhVdndXdndnZneIZ3dmd3d3V3eoZ3dWWHeZpneFdHeIa3dkbHeXind3d3d3d3ZmZndFdnmZZ3eIiHdmd3d1eHd4dneHdXd1O3drt3d4lneCFHdbp3eGend3d3d3d3lmh3d2iHd3d3d3d3d2h3d3aHdnd3doV3dIW3dkpneHgneVhnd2l3fHaHd3d3d3d3qIh3iJh3aYiHeYeHd3h3d4h3d4h3dot3dVZnfHVHdGlnd1RndFR3dlZnd3d3d3d3mXiHeJuHeJl3d5h3dpVnd3d3dodnepiHdHR3eqx3dhAneHaXdBO3eWWnd3d3d3d3NlV3V4d4lohnd4d3eJiHeFmHdoZ3dlU3eRGXdMl3dL2HfgBHcbl3fKmHd3d3d3d3Z2d3aHaYZ2eHd3aHdoZ3d3V3dYZ3c8SHcODndja3fDwHeyxHdXt3fOK3d3d3d3d3aIZ4p3d3iJiId5d3d4Z3d4d3eIeHd3qHdVZnfGZHdGlnd1RndGSHdmZ3d3d3d3d3i3Z3mnZ3iIdnd4hndmdnd2d3d2VnepeHdHWHeqx3diAneHandSTXeWa3d3d3d3d3Zpd1NnmId1Z3eHeHd3Z3d4h3dmd3dmc3eRGXdLl3dM2HfQBHcbl3fKmXd3d3d3d3hGd3d4V3d3d3dndnd3Z3dmd3d4Z3c8OHcODndja3fDwHeyxHdXp3e+Knd3d3d3d3"],["アファームドC／ライダーキック","special-ckick",0.305,"eWZ2aGZ2ZIhmdHhXcoc3dIdndZhndKpndqlndYh3dqineHenenaXe4aHd3d3d3d3eEWYZ0V1ZolmdKpXdYlXdYlXdKhHdKs3dIhHdWZHeIdXe3eXfGeHfZZ3d3d3d3d3qWaYqux3ic2Ii2WoiFaYgFU4hLxYilV4hxOYh3N4hhM4hRJIhXVYhoRoiIiIiIiIeVtViGljiXdleIVXdzpneQx3d9NXeONneJZnd0qHc3e3cIfXcInXcXe3d3d3d3d3eGaYeFV1ZGVmc1Q3coZHdIhXdoh3datndKtndIhXdqhXdth3ebmXermHd3d3d3d3h0aYhkR3ZkR2dHVXc4ZHdnhXd5lndqt3dpuHdWdXdnRHeJV3eLmnerqXd3d3d3d3uamoV6p4i6l3eruXdod3czJndIk3d3dXdyRXeHR3dXaHdlVXdlN3dxNXd3d3d3d3h1pjloeChIeFdpR3dnd3ejhne5VnepVXeYZHd3Z3dXe3dHjXd1rHd0fnd3d3d3d3mZd6ipZ4iZWIdWRndHZneYh3eZm3dKm3dEe3d1VndkRndWaXd3h3eZdXd3d3d3d3budZfuZafdRoeZRXeGNnelNneWi3dljndTS3dlRndlV3dmZ3dodHd6dHd3d3d3d3ZyeKlDirZXh5eMp3ddaHdnaHdQOHdBdnd2QHeZYnd4WndWm3d3zHdmeHd3d3d3d3fgpabQprexp3bVV2bHOWa3SGZ4S2ZZfWZnimYXW2YWXmZHXWZYS2Y5TGZmZmZmZmeKhph4uKiHeZdlV3d2ZndYdXdWZ3eVaXeVbXflWneVhHeFZndkZXeHh3d3d3d3d3ZelKZbxbZJtpdWmHdWdndoZXdlZ3d0aXelWnfUSneWindlmXeDindEp3d3d3d3d3NEFHRmJHV3eGe4eHfMyXeniXejLXfmg3d9c3cJh3cUmXcLqXd42HeymXd3d3d3d3hHt7dV2JZ02mdHyXcJq3cmyXciy3cQzncEencHOHcGkXeGonfmlXfI03d3d3d3d3ZWuXVrmFipp3eGmHeVynekqneFWHd2RndmNncmaXc1eHdUlndXp3c2iHd3d3d3d3U1e1VHamZFZ3dVmXdVqXdWyXdIt3dHlXdKhXc7iHc6nHcoqXdGqHc1yXd3d3d3d3Z1JlUwEzYUeWd77Hfo5nfruXe6ZHdZaXdqrHd5zndia3dDE3dZFHdLo3d3d3d3d3hqO3dllsZllqd6iXerZXeZVHdFJ3coDXd4CnfHcHeq0HdpwHdXlndolnd3d3d3d3VUaGdnipd2uHepiHeGiHd1d3dldXeWdnenZXeXiHdFWXdmZ3dpandImnd3d3d3d3hUeEdFe3hmvadYm3eGeXdlSHeFZ3eVV3eYh3d4d3dXaHdIdXdad3c4WXd3d3d3d3aZhXiWNVhyMmcUdnemqXfbi3dpVncni3d3iXfnSXeYNHdFhHdocndsyHd3d3d3d3Z6domYOZiXJrhIhIg4sog5hIgWiYg0x4gWuIgmyIhCjIhAqYhwh4hyd4iIiIiIiIVmVWdUVmZUZneZiXeoeHeWZneGZHelVXeZh3eXeneVeXeGeHeJdnd4l3d3d3d3d3h1Zml1dmhUV3dlR3eIh3eGVneYNXeaNXeIVneIiHeIZXeoc3eLg3eLhnd3d3d3d3mJl2uoepdnU2dTNXdCOXcXiXdppHfJlHfKmXeVN3czdneXiXeWV3eIV3d3d3d3d3haZ3Zoh3Z3iIeEpXeU0ncNxXcOxndMonc5pHdXZ3dFiHcl13cIqHc1qXd3d3d3d3ZndWdndWd2ZneZqXeoaXdnWXd2WHd0SHd2dndodXeIZ3fKlnd3mHdkZnd3d3d3d3ZnhVZmhkeFdVfGV3eYend3ind1aHeFWHd1d3d4qXeXl3eId3d3d3eEN3d3d3d3d3ZXl1mIqomoaZZCA2YiE2ZWYmZ4mmZ6h2ZZqmYxdWaclGbtyWanqmaIm2ZmZmZmZmdqN2ZcJ0ZaR1aDd2aFPGaIDWayiGbUg2bnaWbpa2bqW2bZCmaZN2aJRWZmZmZmZmlndniHZWeYZ2eoeXemWXeaaHeYeHeIZXeXcneJk3fclXdmVHdCJHdRFXd3d3d3d3p2doqIhnjIZ2fHd3fHaHebaXeoaHeXVXemhXeYpXeHlXdjRndhFXdwFnd3d3d3d3dryXR5p1d1WGZVNGYWNGZ2lmaWemYpWmZWl2Z65Gbu6WbcmWZ2aGZ2RmZmZmZmZmVMOHVuF2ddNmdYSHeJCnfINnfjgHfjoXfksnfohHfqIXftAHfrIHfsEHd3d3d3d3"],["アファームドC／ハイパー化","special-cyon",0.305,"WIeGV3h2ZYdWdZlXdYdnd2eHd4h3dKhXc4hXdoh3d5mHd4mHeKqHebiHd3d3d3d3WGWGN2VlVnZmdndneGeHeWind4iHdndndndndlVndmWHeIeXe4anfmrXd3d3d3d3d1ZoeLp5eM2IeGSHeEeHdYdndrtXdFdHcUU3c0VHdHNnfemXfnuHeAeHd3d3d3d3l1pYpktXlmhmeHdndWiHeSqXeJaXdqVndpVnd6VndaWHdKaHc4WHc6hHd3d3d3d3dnd2d4h2Z3d2Znd2aHZ2aIZmaJeGZpl2Zph2Z5iWZ3mWZWiWZYeWZZimZmZmZmZmh2aFhmZ1dlZ2d2WHd1V3eGaHeoWHeXiHene3enbHelWndmXHdma3eXe3d3d3d3d3l4lniJmHeHl3eJh3eIqXdkiXd5dXdIMnclUnc0Znc1VXe5Z3fsunc2e3d3d3d3d3OTtXWFpHaFpXd4ZXd4dXeWlHd6hHeMRHd8RXc8SXcLWndKXncaLndMGnd3d3d3d3hWZnlmVohlRYdWVXdndnd6hXeKx3d3mHdnaHeFWXflfneljXdGWHdYZ3d3d3d3d3hDNGpDJHlDJIdENHdjRHeFZXfIp3fZnHfmnHfmfXfmbne2S3d0KHdzKnd3d3d3d3uIh4plZolndYd4d3d3d3fDanejCXeYm3enineXincHcHdZUHdpdXc6mHd3d3d3d3SGloN2l5V3hqd5Z3dpZndWhHcLaHcMbncLnncHnnd1x3d2hnc6OXdsB3d3d3d3d3RWdmVVZmZld3dWZHdHZHd4qHdodndplXdphneXeHeXaHflW3fGXHd3and3d3d3d3VTRFVDRVZTNWhGZYhFdYhHpYgmlIhHtYiYiIinmYjHm4jnrYiWeoiWSYiIiIiIiIh4h3eHh2eHV3iYeIiHmIhWJoh4doh0d4hzR4i2q4jEfIgpdohbgIgIQIiIiIiIiIaGlnh2hmd3hnd2h3d1lnekpXe0pHd0pnclq3cKjHcKqXdm4neT1HeWaHd3d3d3d3ZndWVWlmZopmd3VndYlHdYZnd5eHd6l3dmhXeVdneFhHfHY3flQ3fWi3d3d3d3d3dmdXZWhXdopnd3pndppXdKhXc3lncopHdKk3daond5sneL03eHo3eHZnd3d3d3d3ZXdXeJWIaEJ3eHh3eYSnebiHeHu3diV3dmlneFWXe323cXWHcHeXfqoHd3d3d3d3eGhnh2d3dzl2d0iHeTd3eQ1nfAtXfB03fQ1HeyxHeC1Hdmwndp5XeLmXd3d3d3d3iHdnhlVXllRYhlVohlVohlR4iUWIiEN4hndohnhohERYiZc4jq6YjneIiIiIiIiIh6lpmLlpl6hod4Z3d4dndZhnd4d3eGZ3d2d3dXdHclQndFQ3e6hndMhnd3d3d3d3V3d3h4mId3lneHiHeZWHeZynenindbhndHVXd2dne2e3cViHcAAXfpSnd3d3d3d3eJN4SaJ6abF3eJSHeaKHd+BneXV3fmVXfqFHfWYnelhHekk3fopXeVh3d3d3d3d3mGZ5mERpiER4d1WHdlV3d1VneFZ3dlVndmVnd2ZndlZHdoeHeth3esuXd3d3d3d3iImamYmaiYiJeHeXeIiXd4iHdnZ3dnZndnVndXZXc0Q3dVQ3eKl3dJpHd3d3d3d3aHd3Z3iHdnp3d3iHeaaHeIuHeFd3dKhXdZhXeJpXdnSXdld3eFE3fSLnd3d3d3d3hsKHhsKWd9GGd6WHebRneOFHeXVnfGZHfaM3fKQ3fXY3erR3e9AndkpXd3d3d3d3mWipqpm4i6rIfmrXe4rXeHmHdVZXe1anfGiXdmdHdLcncIUHcFMHcCIHd3d3d3d3iYy5eqvIfKrHfXm3e4m3eXSHeGR3d2R3c2cnc3gndJoXcosHcmkXclcnd3d3d3d3SYa0RxZVZjSHcYZncnYXdWY3dXV3fajnfs7HdXdXeeuXeliXfUWXcod3d3d3d3d3tJPTpKOlhYanc5eHdlt3c3bHc3XXd2e3eR1nfBw3e2g3eoVHdjpHeSlnd3d3d3d3abiXedmXaauGd7uXe4jHeHiHdlV3d0WHe2XHdraHcqZncIeHcBaHcCYnd3d3d3d3adiXabmXaZuXeKqHeLeHemWXd2WHd2OHdGOHdYWncdmXcnWHcHVncXknd3d3d3d3d0R4ZWJmeKOHdUhHczg3dHNHcmhHemhXfrXXeuSHemY3fQmXe57ncK2nd3d3d3d3h4d3h0t3eDx3eh1ndlinc5XHdXeXc3andmZ3eFOXeHDndyDndgjHeRxnd3d3d3d3"],["アファームドBT／ライダーキック","special-bkick",0.305,"Z2V1aGaGZIlmdGdXcmY3dGZndHlndKpXdKpXdbmHdsmXeZineWeneXeHd3d3d3d3iEWYdkV2dXhndIpXc3pndXhHdZg3c5s3dJlHdYVHd5ZnfIenfHaHfGeHd3d3d3d3llaHqrl3i9yHiXe4iUWIg4lIg7tYiWWYiUSIhzOIhDMohwFIhEJIhbiYiIiIiIiImVpUeGllemZWeWdXeBtneRtnepRHe8NXeMJXd2aHcsHXcLPncJfncGm3d3d3d3d3mXeGZmd2ZXZ3dGRHc4dHdHdndZl3dapHdJlXdJdHdIdndqqHeayXecqHd3d3d3d3l0aYh0R3dlV4dYdXdIhHdXpXdqtXdapHdptndnc3dnNHeIR3eLiHecuHd3d3d3d3mZmImap4Z6iYe6qXd2eHdGZndLgneERneFl3d3V3dlVXdWVXdTBneEJ3d3d3d3d3hml0pnd0h3Zmd4Z3eElXehpnfIVHfYRHeoVHeHSHdYTHdaLneITHeFPXd3d3d3d3iZh5iqhoeXd3dmRXdZeHeXp3eKqXdZeXdFeXdmWHdWV3dGi3dXZnd6Z3d3d3d3d3btdYbthafadYeZRHeGR3eUWHeXindmbHdmXHdmWndFWXdVZndZdHdoRXd3d3d3d3aTealxaqc1mIc+x3duhXeXWHcxJHcze3eUQXfMZHeGd3dyjndZm3dVZXd3d3d3d3bglqfQxreQxobEdmbmN2bVRmZ6R2Z6TWZ3bmYmbmZETmZUTmZ1XGY4TmZmZmZmZmeJhriYtah2h5d1Vndlh3dWh3dlaHd0XHeVbXflVneEhHeHdneHdHeYZnd3d3d3d3VtlLZb1cZotqd2iHd1l3eWd3eEV3eTTHezO3ezOXeUaXdlpneFd3dZdnd3d3d3d3NlI6JEI3nGWIe8q3e47Xe3WXemPne3gHdrcHcKdnckq3cLmne3qHeyiHd3d3d3d3dGt9dluMdkuYdErHcYvncnyndA63cB3XcFWXcHKHc1ZXdIlHe4lXe4pHd3d3d3d3dnqHZnqXe6eZeFZneEt3elqXd1R3elN3eVN3dUe3dFindTpndFl3dViXd3d3d3d3VGqlVIimZoiFd1ZXdkgndlpXdWhndmdXdYdndJiXdKvndGu3dHy3cm23d3d3d3d3RkRVVoeFUQmWdnx3eYynfbc3fYQXeZdXdJjneL3ndWrncxYndpdHdnpHd3d3d3d3dYS4hXa1domHc7xnd8o3eLdHdmKHcnC3eFCnfWQ3e6sHdq4HdY4Hd64Hd3d3d3d3ZXZ3d3aId2ZXeKyXeWaHdmaHd1hneWhXeadneXd3eGSHdlOHdIW3dnind3d3d3d3hGZldXVldWZ2doeHdoeXdoaXeGa3eXd3d5dneZmXeIh3dYRnc5eXdYmXd3d3d3d3h5mFViRol2ZZdiNHfYWHdZeHd3mHd8eHdEaHfkZHeLBXeJdHdouHdphXd3d3d3d3aKZ1h7hWhph5h4h4gscog4WIgZfYhjjIgmvIgLmogFl4hwO4iQO4hkOoiIiIiIiIVmZ2ZFV2h1Z4eoiXfJeHepZneFZneGdneYh3d4eHd2V3eFZHeHhnd2hnd3d3d3d3ZlVldkWFhFWGd3Z3ebeHdoR3eIR3eZVneYVneIaHeIdHeplHenhHeodXd3d3d3d3mId2hnZld5VWd0Vnc3SHc0iXe6t3d3lHfpWHeUZ3dXaHdViXeVd3eIVHd3d3d3d3Zph1V4d3Zod2d3hHdphXdcp3crmHcOlXcbh3dmaneDiXc1qXcZuHcWqnd3d3d3d3d2d2iHZ3d4h2eZmneYaXeZV3eHV3d2WHeGeHdmd3eVd3epZneodXdlVHd3d3d3d3d1eGiGeFiGaHe2aXeoW3eYend3aHeGWHd1aXeHmHeWh3d3d3d2ZHdkI3d3d3d3d3h6h2h6qHZoNWdTJHc0IXdUdnd4qHdpi3dZuXdSZXeGdXfciXeruXesmXd3d3d3d3VKV3VaVnZ5N2eWVndmLHdKDXelaHelk3fnlXfJlXfIlnfGlnd5dXeYVHd3d3d3d3dmZWdnVldneGd4ineYWXd6Z3eZd3eIhnd2hHd2s3fKpXeJZXdkJndkNnd3d3d3d3lnhnl3h2iZeXeHjHe1SXepaHeGhndmhXeHpHd2xHeHpXd3VndiKHdyOHd3d3d3d3ZruGZ6mGanV2Z0I2YUUmaoqmZBXGY2imY5iGZaxWbu5mbupmZWR2ZGbGZmZmZmZmhNGHdeBnduB3dpCnemKHeYVXe0sHfj4Hfi4Hfn4HfosHfnQHfoMHfpUHd3d3d3d3"],["アファームドBT／ハイパー化","special-byon",0.305,"V3d2R4h2VZpmdKhXdXZndmZ3d4hndJhHc5c3dpl3eKqHeYmHe7qHereXd3d3d3d3V2aGNlZlVndWdndnd3eHeWeXd4eHdYdndoZ3dmR3dnSHeZWnfJanfnnXd3d3d3d3d2ZoZplneM2YeUWXeEeHdZhndrtXdHdHcWQXckVXc2I3ebmHflunfTmnd3d3d3d3l0pml0lmhmh2d1lndUqXd0t3eGhneIZXeKRXeaNndsKXdKWndKTHcqdnd3d3d3d3d4h3dodWZndmZ3d2ZnVmaIdmaKmGZrl2ZqdmZpiWZomWZ4iGZ5eGZpamZmZmZmZmdXdmdWZmdmZmdlV3dmR3eIV3eXeHenaXeoaXeZWnemaneGXXenW3eYand3d3d3d3qYmIh3Zmd5mGeIl3eHuXdmiXd0VncnYncKIXdHZHdCZ3eaZXfsm3eGfXd3d3d3d3SEtnV0pnd0p3d1hnd2hneIhXeF03eT4HeKZHcdOXcaWndpXncsHndJG3d3d3d3d3hWZXlWVXhnZYdWRXdnVXeKlneKtnd3l3dWVneFSHfkbnfVfndmaHdnZ3d3d3d3d3lERGtERHlERIdUNHdkNHd1VXfIh3fYm3fWjHflXHflXnfFTHd1KHd0KXd3d3d3d3lmd4p3eJhWVIdoh3d3l3fFanezGXeZineWaXeGiXcHcHcIYHdndndtuHd3d3d3d3N2lpN2pqV2pqdod3dYhndGlHcJlncLfncJnncGnnd0uHdneHdLSnd9F3d3d3d3d3VXdVVXZWdVZndUZXdWdHdXdXeIiHdnlndodXeXeHeVaXfXXnfmXneWWXd3d3d3d3VkRVRURFZDVWhFVYhWhIg3pIg3hIhWpYiniYjGi4jmjIjnfojJa4iFKYiIiIiIiIh3iIZndmiId4iIWIh3d4iIeohXhIh0h4iTKIi0rIjEbIgZhIgKgIgJQIiIiIiIiIZ2lnZ2lnZ2lnd3h3eFpnejxXeztHdlpncFrXcKbncKjXd2tXeFw3eZSHd3d3d3d3VodWRnl3Z4l3eHZ3dptXdZlXdnh3d6lndWhHdmhXdWlHdYhXeJd3fVm3d3d3d3d3ZmZnVmdmZ3d3d3h3d4lndatXc4pXcoo3c6lHdLpHdZlHd8xndopXendnd3d3d3d3Z4l3aIeHZ1KHeYp3eJKXeWWHebq3dRRHd2pneGOHe2ynd3eHd3incGkHd3d3d3d3d2hniHh2d1l2d3eHeWhneg1XfBxXfgw3fQ03eytXeDtnemoXdE5XcLmHd3d3d3d3l4d4l3Zpl1Vpd1RndkNndURneDSHeTSHd2iHdnhndEVXdGc3fX2nfryXd3d3d3d3h7p4qKp6mKlod4dnd4Z3dXZnd3Z3d2WHd3eXdXl3cmU3dVM3eWd3d8p3d3d3d3d3ZodXmYiKdmd2d5uHeJuHeoqXe5m3d7d3dEFHdkZXe5eneZqXcCEXfkC3d3d3d3d3aYVoaJRqeJR3eKJ3eLF3ebJXeaJ3fZJXfqFHfkcnezk3eEhHfnRnelmHd3d3d3d3mGaJmFWJh0WId1SHd0R3d0V3eFaHd1Z3eGZ3eWeHd1dndmdndod3d7uHd3d3d3d3mZmKqJmaiIiYeHeXeGaXd3aHdnaHdnZ3d3Z3dYZnc1VHc1U3dnhncopHd3d3d3d3Z3ZneIh3Znh2eJmHeJqHeYiHeGSXc4ZHdHhHeKtneISXe3incYNHfgHnd3d3d3d3h7N3d6KHh7OGdtCHeNFnesI3ebJ3eqNXfKNHfaRHfVY3d5R3foBHfDlXd3d3d3d3mXmomqq3irq3fHnXe4nXeYqndVVHekWnelendlZXdKVHcoUXcFQHcBEHd3d3d3d3ipqoe5q3a6rHfJvHeoq3eYaXeGWHd1V3clY3c2c3c4oncYsXcWoXcVc3d3d3d3d3OFOURiVmaHVnc4dXc2gndGUndYdnfqjnfb7XdmVXeep3dyiXezW3d6h3d3d3d3d3w5PUtYalhnaXdoeHdopXc5XXc5PXd4SnehxXfBwneXZHd5NXd0pHeipXd3d3d3d3eWaXimaXeYeWeM6Heq63enW3d3SHeISHfIjXdqVnc5ZHc2cncBMHcCUHd3d3d3d3eYeXaYenaXeXeLqHd7uXemeneGaXeHSXdWdXdWlHcrwnc1sXcXkncXk3d3d3d3d3Z3h3Z3Z1dzd3dRBHdVBHcYYncWkne3mnfq7neemHeWmHewK3eqqnds5nd3d3d3d3l5V3iJV2h5V2eA5XdjfHcaLndITHcZTndZaXeHlHeYRnd0pHdh5XehxXd3d3d3d3"],["アファームドST／ライダーパンチ","special-punch",0.305,"aHd2aIeGVXd2dHhncodndJh3d4h3d6iHdqqXdYmndoeHdXaXdmSHeYSXd3d3d3d3iXeZaHeHZ6d3dah3dYqHdpl3eMhneJl3doh3dXd3d0Z3dyWXdzR3d0Nnd3d3d3d3mXeZmbpJmu6oeGOXeEaHdVVHdNpndld3c0aXdGe3eSJHdlMXdWhXeYZnd3d3d3d3mGllp1lmiHZneaJneHaHeDendeCXdeB3dcJXc9ZHdOO3ddW3cshndZknd3d3d3d3iYinV3eGZWV3c2dXcphXcnhndph3d4lXdZl3dZhXdZlndZl3d5uHeJl3d3d3d3d3iXipd2aJd4V4dYZndYlndItndqpnd6pXd3qHdVZXdVVXdGlndWmXeGhnd3d3d3d3mYdomd2JicuYeneXeEaHd0RndNtXd0Z3czZ3c2l3dYRHdmVXd3c3eFNXd3d3d3d3p1l0tnZ3pYV2drF3dnh3eRt3d5VXdLRXdpR3d3Z3eqVXfaN3fIZ3foNHd3d3d3d3l4iIiHiIdkWGdUaHd3qXeWiXdoeHdplndXdndmWHeHZ3eJa3d3andnbHd3d3d3d3d4h3lnh3dlR3dUWHdWmXeWq3eWineImHd0iHdjR3eWeHeXeneWe3eUeXd3d3d3d3dpmHepmnd5dXepZXdFc3cEdXedlHdid3cyOHeIe3fsvXeWnneAOndVIHd3d3d3d3Z2doaWhmeWdmeoRneHOHeXVnfZI3esAHedIHfKNHfmWneHtncI6ncJ23d3d3d3d3hndnupmbh0WJdVV3dWZ3eHdnd4iHdXdneUMnfoVneo2ndzqXcjeHdVhnd3d3d3d3VFZmVnZWdVZndWZ3dFVXd2ZXdmRXdkhHdUVnfoVnfth3fbtnealnepyXd3d3d3d3VmdEUzI0WaaVe713c1pHc6eHdhY3dEE3fsZHfuy3dq7nfkW3dVWHcIqHd3d3d3d3h3iId3eIaXh3elhneXdHddcXdtgHe8YXfoFnfmFXfGUneJUHehdHdpGXd3d3d3d3dWZohEZWqXu5dlZ3dmZneHVXd3dHeHVnfldnfHZ3eXeHeWh3dneHd1Z3d3d3d3d3dmZnhmZXhUdndGZnc2VXdWdHdkdHdlc3fIdXfLeXeaeHepaHfbWXfIaXd3d3d3d3RTVVd2RkVpVneZyHe2iHcIi3cimXfeg3fmE3fLo3cYeXfFaHclhncIm3d3d3d3d3eIeIZ4aXeYd3eneHeWhXdpk3epxnfnxXe2d3dwWXcERXciV3eDKHeIDXd3d3d3d3iYiZd2aGd1pmd2uHdVV3d1VneWdXe1dneHd3dFh3dGiHdod3fKdXeIlXd3d3d3d3qIhnh4eHh2mHdEp3dGV3d1Rnelpnemhne4hXdnhndViHdmaHeHaHd6OHd3d3d3d3V1VoWJaYiHVXdGZHe2qndErHdXSnerx3c3xXcHRnemAneIg3eoiXdom3d3d3d3d3WIZWaId1aYSHeHWHd4dXdJdXeEt3eS2HcD5ncNeHdqa3eGHnddDndNDHd3d3d3d3aIeIdld4hjl3eHineVWXeFVnd2ZneHiHd5ind3iXeFV3doZXd3dXdXdXd3d3d3d3eJd3eImHd2uHd3iHd2WHd2V3eYh3eqeXeJeHeGindUaXc2VXc3hHc3lHd3d3d3d3iYiHhkR3d4ZXdkdnd1endluXdXSHdLVndKiXeCNXe2lXd5p3eXqneyh3d3d3d3d3Z4VnSHd3V3WHeUh3doZnc6eHdVq3dkm3d4i3eqTXeEfXeGaXeKVXdohHd3d3d3d3Z4hnd3d4d5ZneseXfGaXd3mHeVeXd2WndXaXdFV3dkR3eGZXdlZ3d0h3d3d3d3d3aIeHeHiHeZeHeqWXfHa3eXeXeHW3d1THdnWXdnd3dlZndWZXdEdXdFdXd3d3d3d3l5eIh3iIdUZXdAJncqhnfJaXfkN3dyW3dM2XdndXeGY3cIpXcnhnfKind3d3d3d3ZYaJVod4ZoWYdGindaPXd5THdDjHcAzXcUzXc22HdVxnc3pndKpneF1Hd3d3d3d3Q0QzRqUzauY1jrYojrpIi5mYhHeIg1WIgVZohIhIiJMoiIQ4iphYiKdoiIiIiIiIVFVVVnZVa6hWfolHfqo3eZV3cmOXcWKXcIVncptndLtXdalXdalHcqlXd3d3d3d3h4h3Ywd3cwSXcbaXeuFXfuUHfiendZ3Hc3iXcBRHcFh3csdXfuRXfpdnd3d3d3d3hoaYdXd5Yk5ocF5ndk6Hezendwi3cwfXdwuXdQ5Xcz4neE4nfg43fg4nd3d3d3d3"],["アファームドST／ハイパー化","special-syon",0.305,"Z4h3dolXdKtWcqtXcVZndDBXdadHd7p3dqpnd2lXd2lnc2d3e7uXfNyHd3d3d3d3eXeXZnZXdYhXdIhndTiHd3Z3dqhnd6l3dtxnd1ZXeCRndHV3eHZ3fmp3d3d3d3d3llZYdYhpicyYe1GHeqeHcu53er63d4lXeQCXdgV3cEEHcOpHfJ1Xfgind3d3d3d3iCtYhytoh0p3dWiHcxq3ew1HeIZXeLNXeaM3daOHcqWncOPHc+DXcelXd3d3d3d3iJp3dquHdYp3dHqHc0iXd1BXdolXeK2Hd4lHdldndkZ3dXdnecp3dcpHd3d3d3d3d3h3doh3doqXdXqndDi3eHZ3d4iHeKqHeLx3d0V3eSSHd1Z3dnhHdLpHd3d3d3d3dodoeHZHeYNXenNnetuXcc7HfImndGN3dxGXdjaHdXdHcaeXedpXd1Y3d3d3d3d3WTtZeDp3dwmndWG3dDKnfkY3fbM3fpBHepOHcqXHc5jHcOXncNPnc8Dnd3d3d3d3ZXdndad3d5h4dXeXcmendXVXeJxXeIZXdneXfBPnfhWHc2V3dKd3dLdHd3d3d3d3ZERGY2VndpWId5aHdUWHdodnd5pnd4hXdohXeUTnfjPXfGaHeoZ3dodXd3d3d3d3hmdoh0ZXZVV1eHRneel3cr6nezCndURnennXfjfnfoIHcOoncJhXc1U3d3d3d3d3aFlod1l3c3l4ccV3dHZnfJcHe7Q3eYcneJoHdqqneQ7ncHbncMDncHDnd3d3d3d3ZXdmdododmZYdlRHd4Q3eMt3eImHeIZneHanfFbHdiWXeWaHc5dnc0VHd3d3d3d3ZERFdEVHdDM3hlRIiWNIh6lIiKp4h5lohnd4iobYinjIiJiYh4eYhZdoiIiIiIiIl4dXVlZmdmZ3eYeXd6lndUhXemKXdVhneofHfFfHd8WXermXdRVndYYnd3d3d3d3WFlndll2dllnc4eXd3eHeMVHd4Z3eGk3eXhHfhwHfg4XfEa3eybnfBnXd3d3d3d3dnZmZmZ2d3aXd2Z3eXdnebp3d3iXd2Z3dlRnd1ZndJeXerp3dmeHdlVnd3d3d3d3dod3d2eFd2Z2dmZ3d5d3d6pneYiXd3h3d1Vnd4V3dahndYlXdJh3dId3d3d3d3d3dXd2mImXaGZWe4iXcJl3eiJnd3V3dmdneZd3c2cXcuvHfTiHeER3daZ3d3d3d3d3Z3d3d4d2d5ZndZZ3fXdXd9N3dGind3lnc3e3d0lndrNnfJWHeywXejond3d3d3d3eGaIWVWWeGWGdmaHe4dneYqHeFWnd1V3dkNndpZXdKd3eblneFaXeUWXd3d3d3d3eIiJW4mXeYiWdnd3drlndmd3d1WHdlV3d0SHdoVHc6lHdolnd4iHeGWnd3d3d3d3SHeVeIiGiGd2eIpncEdHfjC3c3gneYiHd5dXc5cXdL7HfRV3ekS3d6WHd3d3d3d3laSlh6N3eaN2eXhnfmg3c5endUqXdlmXc2fXd0eHdMFnfXYnfj0HeWk3d3d3d3d3iGd3eVV2d1WHeGZ3e4eHd3uHeVSXd0WHeGZ3dbhXdbdneYd3d0Z3eUWnd3d3d3d3iIiIeoiYeXiXdmh3d6d3d1aHd0V3d1WHd0OHdphXc6tHd3d3d2eHeEWnd3d3d3d3WXeWd4eIeGh4dIpncRVnfkCHcXknepiXdZlHdOgndly3fQWXeES3d5WXd3d3d3d3laSVd6R3eKV3ellXfnlXcXjHdVqXdGi3c2fHd0h3d5JHfjgHfDwHenk3d3d3d3d3iGaHl1ZoiGVofIaHepiHd2mHd1R3dkV3eIh3dLlHd6lneFeHeDVXeEand3d3d3d3iJmXiIh5iIh4end3eZd3d0aHdkRnd1V3d1V3dZxHc7lHd3d3d2Z3eFWHd3d3d3d3eHeXd3eXd2h3cWpnegN3eWA3c3hHeZiXdLwndepXeBinezSXd3WHd5qnd3d3d3d3hqWHZ6SHd5V3fFpXdalncljXdVmHcmjHd1iHd4VneLM3fhsHeksXenknd3d3d3d3eHaHiGZ4e1V2fZd3eYl3d2mXdmVXdlZ3eImHdJhXeZhXd0R3eDRXd1iHd3d3d3d3eHeHiHeHeXd3fXh3eplnd2aHdlV3d2Z3eHiXdoxHdIdXdmaHd0Z3dlVnd3d3d3d3h3h4dnd3c4h4clp3fiOnc4EXd2iHd4hXdLtHdZdnfAR3eVVndblndqy3d3d3d3d3d5V4aJV4eYZ3fVpXcOaXdVa3dWmHcmm3ektHeLNHeHknfQ0Hd3knemond3d3d3d3"],["アファームドST／置きグレ","st01",2,"d3d3dmd3d3d3dndndmdnd3d3eal3eO53dXR3dCYndYgneImHfD3XdHi3d3d3d3d3ZXZmZlZmZmdndlZXdYVHdmZXebVnfN2Hep7Xdma3eGZ3dVyXdKjXcpeHd3d3d3d3mGdnuWiId5aHdXdneHd3d1eHdydndABnde5XeiA3cqiHcd5nfqDndm4Hd3d3d3d3aXZ3Z3d3dpWWdneHd3Z3doZ3dqdncrXHcE6HcLsHdw4HfixXfgbnd8Dnd3d3d3d3iFZ3Vmd3Z3d3dndnd4d3d3d3eIh3eOyHdXSHdDQXdYk3eHmHfDznc2fnd3d3d3d3ZlR3VWZnZodmdoZXdlR3dVV3d5Vne9yHeY7neWendlaHdDi3drnncoeXd3d3d3d3Z2d3mJl5d4Z3d4iHd2Znd1eHd0dndABXdtw3eWFndXaXdO53frDncm4Hd3d3d3d3aIZ3d2eGd2d2dnZ3d4Z3d3Z3dpdndZWncTxXcMoHfA4Hfh4HfgnneKDnd3d3d3d3mIh3Z4d3Z2aGeIeXeIeHd4d3dnd3d3Z3dqh3drZXdod3dzZ3dRmndEvnd3d3d3d3Z4d3Z5iYZ4eGeGaHd0iHdnZ3dmhndmVnd7l3ecy3eJqndCR3dTiHc3qnd3d3d3d3R4d3iHaIh4lndmeHd3dnd5h3d4Z3d2eHdTRneEVndzJ3eIaHde7HdCS3d3d3d3d3d3d3eGeGd3d3d2d3d4d3eHZ3d2d3eHdXeKNnd2kHdbkHeTpXfmwHfk63d3d3d3d3hoh3h4d3Z3Z3eHiHd4d3d3h3d4Z3dkV3eHh3eZmnesqnd6WHcnIXdChXd3d3d3d3d6hnd5d3eHZneGeHd2qHd5d3d2iHdlZ3dlRXd3dXeJlndtm3dUNXd1l3d3d3d3d3Z4d3d2V3d3l3d2d3d5iHd5dnd4d3eKqHeFaHdXqXdlSHfDCHd84HchOXd3d3d3d3dnd3aHdoZ3h4d3dndYeHeGh3d3d3eGdneYZ3eWbndsTHdYSXcqQ3dKkHd3d3d3d3dnd3l3dnZ4d3d2hnd3d3d4h3d2Z3d0V3eHh3eIiXeVR3doU3daiHeXVXd3d3d3d3eIh3d2Z2d1Znd2d3d3p3eHd3d1eHdmZ3d2RXd3dXepVXd6QHd6s3eoind3d3d3d3hnZ3R3d2h2h3d3Z3d4h3d4Z3d4d3eLt3eFaHdpqHeYiHdlKndTcXeWlnd3d3d3d3dnd3Z4Z4d3d4d3d3dnd3d3dnd2d3eGhneYV3elXXemPncqLncJW3cmsHd3d3d3d3Z3aHmGZ3Zodnd2Znd3d3d4h3d2Z3dlV3eGhneIiXeER3dmdHdq23eaNXd3d3d3d3eHeHd2Zmd1Z3dnd3eId3eHl3d2h3dmZ3dmRXdmZXd1VXeXMHeLyHfKh3d3d3d3d3h3d3Rohmh1aIeIh3dndnd3Z3d4iHeLt3eFWHdpqHeoiHdpjncQIHeFlXd3d3d3d3dnd3Z3ZoeHdnd3d3d3dnd3d3eGeHeHdneYV3elXXd5PndrDncWh3c14Hd3d3d3d3Z3d3eGeHh4h3d2Z3d1d3d3d3d2Z3d1Z3eHh3eIiXdkR3dmmXeMRHe7Qnd3d3d3d3aGeHaHh4Z2iYd3iHd6d3eIhnd3h3dlZ3dmRXdmZXdFVXd3ZXerZnemhHd3d3d3d3h3eHVnhmZ2V3eIh3d2Znd2d3d5iHeLt3eFWHdpqHeYmHeZRncAkHeca3d3d3d3d3dnd3hneHeIdneHd3eGdndnd3eGiHeGdneYV3emXndbPnd5KncZcHc20Hd3d3d3d3Z4h3Z4d3h2d3eHd3dmd3d3d3d3d3d0V3eGh3eHeXdlaXeGm3eMAHe6cXd3d3d3d3h3h3iZmYeJiYeJiXdpV3d3d3d3iHdVZ3dmRXdmZXdFVXd4nHekNHeWMnd3d3d3d3h3h3dlZ3V4Znd3ZneGh3d3l3d5Z3eKqHeFWHdpqHeJlXeGEHcg5Xe+DHd3d3d3d3l3d3lnl2hoaHd3d3eGeHd4eHeHaHeGhneXaHemXndbPndXVHcOcHeGQnd3d3d3d3Zmd3Z4d4h3d3d4d3d3d3d2Z3d2d3d0V3eHh3eHeXeJvXeKNndEIHeHtHd3d3d3d3p2d3qHdnl5hXd4hneGeHd3eXd1aHdlV3dmRXdnZXebqnfYi3dwMXd1RXd3d3d3d3h3d3hnd3Z3h3d1Z3d3eHd4dnd4d3eLuHeFV3dpmHd0cXeARXc+l3fHGnd3d3d3d3d2h3hnd4d2h3eHd3d3h3eHiHd2h3eWhneoaHe2XXdsZHcN0HcLcXfEgXd3d3d3d3"],["サイファー／SLC","special-slc",0.336,"eHd2ZmZlZFZWY1ZGYUMWY1NGaKl2aryWacyWacx2aKl2Z1R2apmmbN3WZmZmZmZmd2aHd1aGZnhmZohmZ4h2aJuGaruGac2Wasymaal2aENmZgBGaDOWbYjmZmZmZmZmmIeIiLuIeLyJdiOXcwA3cAAHc5cnd1d3dleHeYendrtndu5ndnZXe9y3d3d3d3d3iFd2iGZ2iHVmdnhndFyXdgy3dZW3dKWXdIeHdnh3epdHfdQHeeAXfuIHd3d3d3d3mZmYiYeYdnZ2ZVVGZGU2ZGZWaJl2aLqWabymaLyGZ5l2ZjR2aER2aZiWZmZmZmZmiImZeXioeGaXaHZ2Z3d2aJp2aap2aauWa8yWaLyGZ2d2ZgBWaBOGaUOGZmZmZmZmZomHmrqqmYeZdnlXcxI3cwBHdoZXd0h3dodnd3mHeZuXd92HdHU3d2Rnd3d3d3d3iFeFmGeEeGeHd4Z3dXl3dym3dYW3dYWHdliXeHdneqRHfrUHeuA3eMNnd3d3d3d3iZqZmJmIiZiYZVVmZVVGZXZGabuGa8umaquWaaqWZ3d2ZRJmZjNmaEWGZmZmZmZmZohnZYlnZ4iHaJiGZ4d2aKpmaryGaqqWabuWZ7x2Z2d2ZRJWaEaGaSOWZmZmZmZmVFRVhneHm6rJd3eHcRMndCBHd4dXd2WHeFh3d5uHetyXee2XdEM3dSOHd3d3d3d3eElnaGZ4aFh3d4Z3dmp3eiqXeGeXeIV3d0mHd2eHeoRXfmYHfmYneKR3d3d3d3d3ZniZvLy6eZiHZnd2ZUNGZmVWaqqWaZqGaLqWaZmGZ2ZmZRFmZTNmaUWGZmZmZmZmZ3dmZohmZndmaKmWaKqGaap2aryGaaqWaLyGZ6tmZnhWY0U2ZkVWaCKGZmZmZmZmVmZ3MiI0eXaHiLu4giM4giFIipiIhndoiFeIiqioibt4iO54hER4iESIiIiIiIiIdXhXeFh2aFhoeFh3dmmHeyqXemh3eIZ3eFl3dGineHZ3fmYHfIUndqSXd3d3d3d3VWVWiIqZm6upd3d3eGZneZqXd3eHdlVndVRXdFVHdnZneHeHd2d3dWZXd3d3d3d3Z3dmZ4dmd3hnd4iHd4h3eHeHdmZ3dmZndVRXdFVHc6pHee6ndHdHc2c3d3d3d3d3iYh3RERVQzM0epmneJh3es2XeHind4h3d4d3eGaHdVVHdkRneZqndppnd3d3d3d3hZdneGhnd2h3eFl3eGZ3drVXeFlXeEp3eHdnd2l3eSxXeQ5Xdx2Hdg5nd3d3d3d3VmVmRFVVeZqoi6qoiYm4iXiIhURohENYhTNYi0S4jIjIh8x4gakIgjQoiIiIiIiId3ZmZ3dmd3dnhndohmZ4hmZ4hERohERYhDJYjUTYju3oh+6IgbsIgQEYiIiIiIiIeWZmZ2d3YkM1aHdmbO3Wa86mZ1eGZ4Z2ZodmYVUGZwGGblXmZe5WZ6t2ZmZmZmZmdaZ4dohod3eGeIdnenVXdOQ3dmlXd0pneIZneFlncJbncCznfA43eEpnd3d3d3d3ZnZnVmZmZmZmi6qoipq4iYmYhURohTRYhTNYhkR4hohohd1YhKpIhIg4iIiIiIiId3dmd3d3h3d4hlZ4hlVohUR4hENohDNohTJYhzOIiKqYhe5YhctYg904iIiIiIiId2ZniomYdmZ3dWU3fNzHe963eGeXd4d3d4d3dVVHeRGXeACHdopnd5pnd3d3d3d3d4eHdoZ4dodod3aHeXVndrVHd4dXd3dneIZneIZncJXncxy3dA2ndyt3d3d3d3d3l3dmVFRFZVVWiHeIipq4ipq4hlV4hURYhTNYgzNIhURYiLuIjKq4h4h4iIiIiIiIh2d3h2Z4iHZ3h1V4h2aIhlSIhjN4hTNohTJYhDNYgzI4ipmoi6m4iO6IiIiIiIiIl3h4iHd3d2d2d3ZXerqXfe7Hd2eXeJd3eId3eGZ3dWZncwAnfCPHdURHd3d3d3d3aIaHdpaHd5dnd3Z3d5SHdrRXd3dXeHdneIZXeJVneUpHcMLncJTncljHd3d3d3d3hmZmhVRWdERGh2ZojM3YiGaIhTRYhjRohlVohEVIhlZoiaqYjIjIh3d4iIiIiIiIp3eJp2Z4h2d3iEVoh1VohDJYhSNohjNohkRohVVYgzNIi4jIjJnYidyYiIiIiIiIhomImGZ3iImHd3dnfO3He7uXdlZ3d4d3d4d3eGZ3dGVXcgAnfDS3d0Vnd3d3d3d3WIZ5ZZaJhKSHdId3d6NndqVnd4Znd4dnd4Znd5V3eVhXcODncNLndGa3d3d3d3d3"],["サイファー／変形","special-plane",0.406,"Z2aFeJmndplnZJlWZXdmZEVWZnZWZadWZ5h2a8uWat22adyWYzM2aUSmZmZmZmZmeWi3eHiYdpl3Z2h2aIiGaWWWaXZ2aGZmZ5d2aIdmZ5iGaJiWalSmbDLGZmZmZmZmdnZpiMypiLqIe3jHdzaHdXVndYlndTVXdnZHdJhneauHeO6HcFQHd1Z3d3d3d3d3eEiGl2aGl3aGd0mHdFmXcoincJe3cLbHcKXHdaWXdrOnfjsHfpYHfnkHd3d3d3d3iKqZmcyYiZqXaZmGaImGZod2ZneWZ3eGZ3l2ZolmZnhmYlU2YlUmaWmWZmZmZmZmeLqZibqpeau4aYq2aYm2aHeWZ3Z2aGZ2ZlZWZYhGZ3dmaWWGZxOGaQKWZmZmZmZmh5mImampiqq4e92neJqHd3d3eIiHeFR3dpt3eXWHd1WHclc3cAAHc0FHd3d3d3d3iSl4eih4akh3eWV3eWdneXdXeYV3dqV3dnd3dnd3dnd3d2h3ctDXcODnd3d3d3d3iHeJmIiKeZmIeamHeqmHd3hnd3iHeZmXeZiXd2d3dWZXc0UncCMHeFaHd3d3d3d3d4dnd4dodnhndql3eaqXeZqneImXd4h3d3Z3d2d3dmZXdWVXdld3eCOHd3d3d3d3iHeYRFVmY1VXiIVoju7oiaq4hpl4iXmYh3hYiIZ4h4eYhWdIgAIIgzJIiIiIiIiIh2Z2eFhneHh3d6R3eFaHeUd3eYZneoZnd4dneIV3eIZ3eiw3dUmHcLPnd3d3d3d3eYd3h3eIdmV3e7u3eqiHd3dndmd3eJmHeZiHd3eHdmVXc1UXciM3d5h3d3d3d3d3eHZmhnd3dnZnd4dndohneJmHeImXeJmHeIh3d3h3d3dndHg3dYc3dVVXd3d3d3d3aGd3dnZ3ZmaHgjIYi5mYjNzYhZiIiHqYiIWIiGeIh5l4hGcogFUohkJYiIiIiIiIg5d3d2Z4eHhod5ZndoZ3eCiXeJV3eoZXeWhnd1iHd3dneR03csOncZTnd3d3d3d3RmVmiHeIdmZ3d2V3epqneGdndWZnd3iHd3Z3d2V3d2Z3fqnncZsXc2U3d3d3d3d3eGZWd3dndnZnd3ZndmdneJmHeJmHd4iHeIiHeIeHepqneax3cKoHcBEHd3d3d3d3Z1VVZWVlVWd2dVVXdVRXerqXdYh3d2eHdlR3d3dneZhnft3nc+43dplXd3d3d3d3hZd3dXd3d3Znd3h3d4d3d1eHeGh3emhHeXhnd1pndmh3fA4XdQ6XcHjnd3d3d3d3VmVWVmZniHd4dUNXeImXeoiXdVVHdlZ3dmZ3eHZ3d1Z3fpnnde1HcWYXd3d3d3d3dmZmeGZmdmZndoZndWZXdohnd4mHd3eHeIiHeoeneonHeKqHcN0HcEQHd3d3d3d3VlZleWVWVGZld2eHckIneYd3dnd3dpd3d1eHdmZndmZXfrrneO53dM03d3d3d3d3hZd3dYd3d3Z3d2h3d4dnd3h3eFdneHd3eGhneHh3eEtXeUpneA5ncCvnd3d3d3d3dmZnRVRFd3Z3dkVndVRXepqneHZndlZndmZ3dmVneGd3dWZXfqrndqlnd3d3d3d3dmdneGZmd2ZnhnZohmVohXdIhXZoh3h4hmZ4h2Z4hWdohmZojJjIg+5IiIiIiIiId3dmiVd3d3ZmdmeHdWVXdDNHe5eXdIdneHeHd2d3d2d3cjEnfprnebyXd3d3d3d3aJd2Zpd3Znd3eFhneHd3d5Znd1h3eHaHeWdnd3h3eVpndNGne4VHeh4nd3d3d3d3hnd3ZlVVZmVmdlZndFRHd4eHeoiHd1ZXdldndmZneGaHdWVnfpnnepmXd3d3d3d3Zmd3ZmZmeGV3h2Zoh2VohWZIhWVYhXdohmZ4hWZohURYh0WYjHbIjO7IiIiIiIiId5h3mGd3iWZndnh3dXVnciMnelSHdphXeJiXd1Z3dnZ3cBIXfmXnfprXd3d3d3d3aYZoZ6dnZoh3d2h3eHh3d7Znd3h3d1eHeHaHeHdXdneXcODndtGHflkHd3d3d3d3lnh3hlVVd1VmdmZ3dCNXdERXeaqneWdndldXdlZnd2d3dWZnfpjnenaXd3d3d3d3dnd3VlZ2eGV3iDR4h1RohUNYhURYhlVYhmd4hXZ4hVVoh1WIjGbIju7oiIiIiIiIl5iHVldnm3d4d4h3dXZ3dEZHdiNHeqZ3d4h3d5mHdTRXcSEnflTnfWjXd3d3d3d3WYd4eKdndZd3dJZ3dpdneJdneIhndyxnd2d3doZ3d4ZncODndsKHfkgHd3d3d3d3"],["サイファー／空中近接","special-air",0.305,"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"],["ドルドレイ／巨大化","special-giant",0.305,"ZmmHh5h5d2VXd3ZXeGV3eVV3dmVXd3V3eGaXd1aHdmRndqhXeKmneO2Hd3d3d3d3dnh3hmqHdXdnd2ZndkZ3dmZXdUZndEFndSFXeVSHemSXeqiHfLvneM6nd3d3d3d3eJZ3aWZVaWeWenvHdleXeJhnd3iXcVRHdppXdHAHdVdXcoVHe5znfCind3d3d3d3bEhnnAd3jQpnegtncx5ncz5Xdw5ndh6XeWyXfg4XekSHe2OHduBnd7VXd3d3d3d3dmeHhnh5Z2ZYd3VHeWV3eVV3dnVXeHaXdDNndlVXenaneu2nepmneJd3d3d3d3d3llV3pVdnhGdnd2dneDaHdnVndkRXdVFndERXfHdXfomHeqi3fJjHd7p3d3d3d3d3eJVneHdVami2emvXdEeXeZZndlmHcEMXdHY3eGMXd4Rnde6XeXaXeli3d3d3d3d3a1d3fAaXfQ1XeQxndA5ndC43dw5HdG6Xdqe3cbWXc6O3eKDHfkcHdpOXd3d3d3d3dmmXhmd4d4ZXd3VXeHV3eYZ3enbXcVhncCAHdWQXe7t3fHrXe6qXeWi3d3d3d3d3l1eHhEmXhVd3eIiHeUeHeHVXdoZ3cIYncXcHepl3fryneamndmpXeFR3d3d3d3d3eJV2eXhme5m2emrHdEeHdDZncFgHc4AHeJV3fYhXeLqnfr7ncSQnd4FHd3d3d3d3eVd3ekWXewtXeQxndQ5ncU43cM43dOOHdOCHeOB3dqB3erKncKmnfisHd3d3d3d3dnqHh3eIeIZYeWaHeXandndndGeHc3U3dWZHeIdnenmHeWeXeXeHd2d3d3d3d3d3l3l3dUiXd1ZneHeHeXd3dohXcplndIU3eHh3eoiXeYiXd2dneHeHeGZ3d3d3d3d3eJZ3ekZ2d3qmdVmHc2Ync3VXdXU3eGR3eoiXeauneomnd3iHdVRHd4d3d3d3d3d3ald3e0aHeElXdWtndHt3d5dneLSHdbOHc8CndLGXeISHd3h3emlHenc3d3d3d3d3eamHi4iZhniYd2d3dndXd3ZXd3dneoeHepqHczY3d4dnd1eXdURHdXdXd3d3d3d3iZl3eriHeYWXd3d3dphHeHl3fHlneomndmR3cYhHdUZnd1RneGSXdnhnd3d3d3d3dXiIhlVmdoc3doV3eYhneomXeIiXfFbXdYmXeJuXd0NXclAHd5uXdlqHd3d3d3d3Zpd3Ytd3ZtRnd+B3e6F3eYCndXRndoDndXV3d4mnc153fjkHdmTXdKeHd3d3d3d3eudnaVmWg1iYdXU3d3hneYmXe3l3eJqneZqndHhndFVXdVVXdVZXdmVXd3d3d3d3a9hnerd2d3indGVXdYWXe3fHfnt3d3qndHeXcGU3c2ZndUVXdmRXd2aXd3d3d3d3ciqIhZVYiKEIdZSnfIuXe353fGLXebyXcTV3dpp3eURXdXVHd3ZndYt3d3d3d3d3YdeHUOhnaNDneOCHdtCHdpSHc4XHey0Hdh4neHmXdXt3dUtndke3cpbHd3d3d3d3dWRWZ4ZliXeHeHq3dHlndYh3d2h3eXdneZqHeaqndnmHc0MndXZXdVZ3d3d3d3d3V1V3Z2VnaphndnhndJZndneHd5aXfImne7yXd5qncUNXdIl3c0cnd1Nnd3d3d3d3eFd3d2iIlHh4coEHeZeHd2WHe4mHenqXeZmncyV3dquHejZ3d4qXdoJHd3d3d3d3hXd3Zod3gMeHcuPXeMDHerC3eMJ3dohndi0ndytHemiHc5iXcHu3eSt3d3d3d3d3lTRWVHVle5eGeInXdYiXdIiHdIZHdmdXeaqHe4nXdVZ3d3VndFZneFVnd3d3d3d3RUZ3Z0RnW5h3eJiXd6qHdXh3coeHenp3fpineVenc5dndkZXdnVHdlVnd3d3d3d3mnd3Zom5kkqYdXYHeZQ3c2F3eJeHen53elZXe4rndVZXd1RXeHRHdauXd3d3d3d3lld3iFhmgOhndr5HepRXfZCXfoCXelJ3fWVnd1Z3eHs3c3tnezpHdJW3d3d3d3d3iFRndmRUVWiUdZqHd4p3dXiHeJqHeoeHepmneZinc2hndGVXdWZXdlWHd3d3d3d3RnZ3WLVXdoaId4iHeJl3d4iHend3fJuXepu3dVV3cHZHdGdndFYndlRXd3d3d3d3Vmlng6mrZ4MoeWZHeKaHdniHe3iHfJzXelWHcjVnd5qHeDV3eHdndaVHd3d3d3d3lJdmgehYZ+OHeMJne6NneoCHeVOHekdHe0Z3dkmHe3lHc3tndGp3dUmnd3d3d3d3"],["ドルドレイ／メガスピンドリル","special-spin2",0.305,"dkRGeGiKisqId2RHdlZXdmhXdmRnd4hXeZineVZ3dkUnc3mXdWaXdph3d3d3d3d3hnaJZ3Z5modYeIZHeIVHd3dHd3RXd2MndjJXeDHXeUaHdKind4iXe453d3d3d3d3apiphjZ3g0d3eJp3e6iHeamXeHiHdnhXeHg3coCHeSm3dTCXcRmneecHd3d3d3d3ioNItWZXlXhWd6dHd4Nnd3R3eHY3eGZXepdXfgVnd2WncyqncOHnde0Xd3d3d3d3iGhnZ1Z5dmd4d4hndFVXdFVXdWVXdWZneJqnfGVnd1RXdaiHdYe3d6uHd3d3d3d3iId4mGV6hmVZdGVXc0RHdFdHdFJHc0InczOXenXXfImnd4q3emvXer23d3d3d3d3l1Znh6lneadWeGiXd4h3eaiXeIqHeZdXd3ZncHVneySXcgWndnbHeOQXd3d3d3d3h2eGRndmZ3Zmd4NHeIR3eGRneXZHeZRHeUkXeLDXdqZXdWmHeGznfj5Hd3d3d3d3h2d3hlV6dVZXd4h3dVZXdEVHdVVndZu3erU3d3ZXentHeohHd4uHeVhnd3d3d3d3eHZ4p2RphVRJdFVXcjNHdEVHczJHdGR3d+VXfOhHe5eneqXHeKi3fI6Hd3d3d3d3llZXh5lXiqhmeHd3dXmXeZeXeYeHeDpncziHeXA3cUGnc6inetWHeVpHd3d3d3d3iGiWOJZ4aIZ2d3RXeHV3eYR3emZneVZHdZcXcOXHcJSXcKt3d0fXeGXnd3d3d3d3h2d4dlV5dVVWd3d3dWZHdVhnd4tneaeHeHVndou3eqpHelqXeFZndWeHd3d3d3d3Z2Vol1NXdEM4dERHczI3dVRHdGpXec53fL5Xea4ne8d3eZZneYl3d3iHd3d3d3d3hlZWh5hGe6l3eJZndGqneIaHeFB3eVindnYndycHdc7ndqA3d2y3c2fXd3d3d3d3iWiWOJZ5WId4doRXeHV3eYV3fGOHdjmneFeHeQanfgknepF3c3DncHLnd3d3d3d3ZneIdpZodlU2d3dnd3hnebiHeJiHeYd3eHl3d6p3eoi3elVneGVXeFWnd3d3d3d3VlRnhmNGdXM3dlQ3epVXe6WHfMmXfcmHfJyHfYhXeWRXe1ZHdoaHdlOnd3d3d3d3hkY0hnhWarmZdpZXdZund0VXdXNHdYaXd0VHfL7Hd1YXeqdnc0m3c0bnd3d3d3d3eFiWOGeIZ4h4dHdnc7Znd5lXdcG3deDHd9DHflkHfVYXfmF3eFk3cKhHd3d3d3d3V7mqhXhWd0pWeVqHe3mXepl3eopXeYdnd4hndYZXdabXdoQnd3RHd2WHd3d3d3d3ZpdmVadGVZtGapt2bux2arp2bsdmbbSGbMOGZ3JGZoQmaGYWZ3RWZnJ2ZmZmZmZmhGYiV3t2eoeodVe3elgHdVZXdMqHdHVXd4THe2zHeMQHd0yHeGWnd1nnd3d3d3d3RnanZqaWhZdpdopXdL0XfnhHcaWHd+BXdeFXecsHe6SHepI3e2kHeYg3d3d3d3d3hXaIeKiEapm3eal3e5mnenind2mndUd3dEl3dGdXc1endHZnd4c3dWV3d3d3d3d3h4t2Roq1XLzWfJu3er23eJqHd5x3dVl3dGlncYc3cHkndJgXc2UXc4JXd3d3d3d3OJiXWYOXdHZ3dTV3eEVHdGl3dntnd5Z3eoineIi3d4gHeMs3fZZXeTbXd3d3d3d3YraJtXhmmHLXdoLneUenc5p3dptXeHpHeFlXdKlHdpi3eLRne2cHfFNHd3d3d3d3Z4h1apiUa8e3dnaneKend3WneFOndjKHdTOneGSXdWaHeHeXd5mneJdHd3d3d3d3d2t1WJy1a5vlepznd33ndknndSjXcifXche3cSeXcUmXdDhXdlcXc1M3d3d3d3d3aKi6d1OocARWeHVHdlF3dUZXemaXeaiHeKuHdYqHd5m3eq53ecYHeVg3d3d3d3d3hnk4uEh3eDqGbC2maBu2YkzGZC6mZQ6mZgzGZE2GZHpmaHt2a4QmbFBmZmZmZmZmeYhVeIlUdFaIdGR3d4aXeJiHeJeHd3dXdWdndXeXd3Znd2aHeVl3eHdXd3d3d3d3mYeGeHyGdVindGWndVeneHand3mndmiHdjhXc1qXc0iXdUbHd1V3dURHd3d3d3d3aKm7ZkapdVdmeIh3eJR3eHdndTd3dlaXdpaXeoh3eZfHeoiHd2YXdlYHd3d3d3d3Z2hZqEh2dntWZ11GZ2l2ZHeWaEp2ZzyWZjzmZ3jmZHymZz2WZC5mYTiWZmZmZmZm"],["ドルドレイ／ドリル特攻","special-drill2",0.305,"ZmdmiHh3mIiadGRHdWZHeIhnd1RHd0VXeHeHdjFXfVLXdbyHdM2HdZp3d3d3d3d3Z3VFZ3pWd6lWeMpneLlXertHeZhXd2ZXd1VneFR3dlRncqw3cJo3cplnd3d3d3d3dlVndCJFYiNVdYeHdVdneXaXeomHdoh3c9snfrd3fiDnfO7ndiNXdVlXd3d3d3d3eIdnRoaIVkqHd6d3dYqXeUq3d4i3dqaXeolHfoUHdlSneA6XeQ6neg6Xd3d3d3d3dVZWdndmmJiadWVXdWVHdWZXd4VndlNXdkRneYWHfobneYrXfHjncnhXd3d3d3d3dWVFdmdVZ6lWectXeLlXeKpXeKhnd4ZXdVVXeGWHd2Znc6tHdGdndcpnd3d3d3d3VlVodEJVdCNWhoeIhWZoh3aYipyIirqoh4pYieoojgDoiDWYgCQIinyoiIiIiIiIl3hmSXdnR0qHeHhndlqXeRy3dofHdaand5iXfZVXd1SHdQ6nfA53fgsHd3d3d3d3d3hodmZpdmZ3d3VndVRXdlRXd3Znd1eHd3iXeHmnfFmne2mHeWhnd2qHd3d3d3d3d2dWZ5hnZ5Z3eKdneJhneJdneJhnd4h3d3h3eWc3dYkXdnYXeHpXeFlXd3d3d3d3ZVVGZESHdlWXd2Z3dWRXdniXeZ2HespXeO6XembnfkrHdyAHcpRndiJXd3d3d3d3hWd3ZndoVHp2ZluGZku2ZknGaEumaWamZ5OWbkaGag42Yw52ZipWawvGZmZmZmZmh3eIdXd2aGeWepaXeHdneGZ3dldndnqnd5ZneIp3dY1neYNXelM3fFVXd3d3d3d3d2d2eJaGapeGenWHeHd3d3dnd4mHdYqXdpqXeIhHdadXd6FneYNHeWNHd3d3d3d3iGiZRodnZ0WYdVRXdWQ3dXWXd4tnedlHfKWHdEync45nepmnfpW3cDSHd3d3d3d3dHpWhHpWdnl4dHq3dGmndGm3dFq3d5Z3eXGneDXXe4V3e+EHcOFHcKlnd3d3d3d3dUR3hGZ4aJZXeamHeImXeImXeJyHeaqHd5V3eGaHdJg3dnR3d0N3eDWHd3d3d3d3ZWV3dWV3h2d3eGd3eFeHd1iHeHh3eIaXeaiXdnandqWHeIaHeWaHd1Wnd3d3d3d3hld2iIZ5arhWeZuXeXiHepZXdGJHdSV3eFeXdGa3cK03eel3fJi3c0dXd3d3d3d3Z4eIhImmd3WXd2aXd4ZXdYV3dXVndUhHdjo3czuXd8KneODXcODXcrDnd3d3d3d3h2aIVERmadhmeoyHd2iXdXiHdpmXd4dndnhndoiHdZhXd3ZndnVnd3aHd3d3d3d3eHaYdVR3eHZnd1h3dlandUWXdVaHd4d3d5d3d4ineHine2a3eneneFWXd3d3d3d3lmeoZGd2fOt4e4dHd4mXeqp3dUJndESHeCendUZncagndJhne6pXeIaXd3d3d3d3dmmHdImWeoh3e1Vnd4U3eYQ3eHQ3dUlXdWh3cmqHc4hneOGneuCHdsOHd3d3d3d3h5aIeqeYZldWd2eHeYmndnd3d1Z3d5Z3d4qHdop3c3dXdVZndXdneJZnd3d3d3d3h4eJiIaJhkeIdUWHdlaHdVSndVWHdmaHd3d3d4h3eGmneUa3eHWXeWeHd3d3d3d3Zph2i8qYiYt4d3ZnermHeJx3dmWXdyR3dTJndkE3cbo3dEd3eIqHe7mXd3d3d3d3doeGemhoiZRnd3hXenRHeLM3eYU3ekhXdHh3cKeHdWeHdsJ3e8J3deRnd3d3d3d3ebiXnZyHhCd2dVeHeIeHeHaHd1Rndnd3eHqHd3dXcldHdGhXdalneaZ3d3d3d3d3mJmpiWmYhkaIdUWHdVV3dlR3dkR3dkZndld3domHeFmXdzeneXeXeoeXd3d3d3d3a9h3nr2IlWeIdniXeZlnc1Znd4i3d1R3djNndkQnc3QXcydneHnHfOlnd3d3d3d3XFdZjmJYtpRYd4dHeZNHd7Qne5cXepZ3d4d3dJlXeGhHenUnfpVXduI3d3d3d3d3aZpmd4h2ZlZldmeHeYineaiXeZu3eIeHd0dndodXdXM3d1ZXdFdndXiHd3d3d3d3eXuoaHiXdkaHdDWHdmd3d3d3d3iHeWeHeGd3dYdneXaHeVend2iHdXh3d3d3d3d3i6qImYuXeJp3d3d3dla3dTRHdlI3dGeXdmWHdmtXdbQXdnZ3eGq3eYd3d3d3d3d3eIKot3WGqIR3d4N3eYV3dqhHdYdXdHhndmlndLZ3deJndOBXebNHeaVnd3d3d3d3"],["ドルドレイ／スライディングドリル特攻","self-slideD",0.332,"RFZlmYh3qrqadHZXdWhneGh3dzNHdlZ3ene3dxOXeUO3dJpncqtHc7tXd3d3d3d3V2U1eGhVd5lmd8xndqpnenlXeVdndzZXeCWHexLHdzOXdalXcqpHc6t3d3d3d3d3VVRmZCEjU0Izd3d3d3l3d4ind4V3dDZXdMsXfFNXfnvnfu7XeojHd3w3d3d3d3d3W5hoSYaJV3iIeodnd3lneVl3dreHdqh3eponfjcHeUS3eAqXdg5XeA43d3d3d3d3RDRUZ2dVmbmKdXZXdFZXdUVXd1VndUJHeFSHeHaXfKjneKq3fsrndXdXd3d3d3d3ZVM0d0ZEdqlWd9tXdol3d2lXeGZXeEZXdyZ3fETndlSHdNxHdphneOqXd3d3d3d3RVR3ZWM1ZDM0eHZ3d3l3dXeneKd3enqncncneus3fgbnfsvncAAHd96Hd3d3d3d3iIlnO4d4WVmIeodXeWl3eFqHdraXdqeHd6eHfqMXdnG3dQ6Hdw5nfnUHd3d3d3d3VFZWdndYmJiJdmZndFVndCNXdlVndlRndUNHd3h3d5ZnfJaXfbfHfbrnd3d3d3d3dXVFd4hVd5dmd7l3dpl3d2hneWZ3eFdneDd3dURnd2JndaV3dsindrx3d3d3d3d3RVRmVFRTZjNGdmVndnd3dYineJlneounelh3docneKtnfqiXc6eXdCjnd3d3d3d3mVl4a3hnaWiIejp3eUqHdluXd4mneGx3d5l3dYindIdnc3cHegcHey4nd3d3d3d3Z1Zol6l4dXZVd2d3dldndjNneGRXeWVnepZXeqc3eblneZeXd4eXdofXd3d3d3d3Z2Zml6dld5Z1d5h3eHiHd2aHenZneYdXd4ZXdKU3dNZXdKh3d4xnd2t3d3d3d3d3Q0NCNDRSenaIeWZnc4dnd5i3eHhnfHqXfr6XdVp3dciHdJOHd0fHd2R3d3d3d3d3V2eYhnhmdlp2dyqXdWandme3emiHeXiXdFe3ckandVg3elg3fYlne17Hd3d3d3d3iZmIdWdUWGV1eWaHeWd3eYV3eIdne3lXeHh3d7g3d5xXeXaHdXh3d1Rnd3d3d3d3dod1iIaFeXeVe0Wne1andoWHdHhnd4hndahndpk3depXeXlneHhndzVnd3d3d3d3VWh1i6mJiIaZdnh3dGVXfamXd5qneop3d6nndBZ3dYNHcVQXeEV3eJVnd3d3d3d3VllWhYlkhmeGcXencoeXdVl3eTl3dliHe0hXdnmndz6ne3XXdpfHdXjXd3d3d3d33reHdphlZ0Z2eGmXeZZ3eZiHd7uXeYhndZlXdXdXd3d3eVZXdkZHeDM3d3d3d3d3qpmZh5Z3d1aIeDWneXWXeJmndZmXc3WHdZlndapXeHl3ekaHeFRneEJXd3d3d3d33tp5q754l4mpdWSHdVZ3e2pHesiHcYZndja3eUN3cGQXchUne7VXd2hXd3d3d3d3ZmpntlSYloRHcYZ3c3hndll3dUhnfReXdpR3cXx3eymndOPHdODXc4S3d3d3d3d3maiIiYeKZVZ2eal3d4iHd4mHdqmXdZiXc3mXdnd3dVZXdkVHdUQ3d1dnd3d3d3d3iZmaZ5eLdld5dDVXdVZXdmWHdneXdqeXdqindZd3eFpne0eHeTR3eTN3d3d3d3d3qpmIu6mqmsuZecuHd4mHdkdndgFnc4VXd1A3dHdndIh3cyRndmunfGQnd3d3d3d3lnaVlVmFlXSWh3J4ipBoibMYh0k4hldYhnK4hTa4ipYoiOM4iuOIg8OoiIiIiIiIdnh4ZkSZZVV2d4ZneZmHdsuXd5iHdZqXd5p3d3i3dUVHdndndidXeGhnd3d3d3d3dnqqZladdkVqdkNHdkRHdGaHdoeHeKiHeaZ3d3xXeWuXeSaXe0WHemR3d3d3d3d3mIqahnird6uodopnfcaXdSMXdTiHdnFHdVFXd7rncVgXcgZXfaqHdoJHd3d3d3d3d5NXdndnd6WHeLV3epVXeZFXd4VHc6RXdDeXd6OXduY3euNHc+CnceC3d3d3d3d3d2moaFeYZmdleHiXeriXecyXd3qXd5undohneHqncklncTVndEMndXVHd3d3d3d3d3vZaFi5d1aYdlWHdoaHdpd3doh3eHqXeJh3eJp3eGiHdjGHd0SXdVR3d3d3d3d3lYqYdpzbZ5uId0Z3eURndJMndXdnd3V3eFeXdWbHcWUHd3c3faundkWHd3d3d3d3lHKXhJV4eKhXeZlHd3lndaOHdoKHdaNHeHgnc6pXdriHdODHddBndKNXd3d3d3d3"],["ドルドレイ／空中ドリル特攻","self-airD",0.376,"iImYiZmpebuYdpp3dHdHdVVneIZneKhXeVZXdZY3eHR3e1andUaHdlaHd3d3d3d3mYipmomoebyYaM6WabyWart2autGadsmanc2ZncWYXYGYxQWZQFGZAFmZmZmZmZmd5d3iKl4ibyYeXW3djaXcAFHcYd3eDiHdrqHft1nfLJHd3JHdCMnc2Vnd3d3d3d3iEd0eFd1iGZlZ4VmZkp2ZEymY9bWY7jmZdnWbX12aG4Gbg4GbgwGbggmZmZmZmZmiZmpiYmadoh3dIdXdGZXdEVnd4VXeKdHeEVXdIYndqZ3eUOHdmaXfbznd3d3d3d3iXipmXipeIiYeMuHeKuHequHeto3esoXeoknd1Ync1UXeQNHdhNHdFdXd3d3d3d3d4eHiKqJeKmIeGeXdTZ3cQBnclV3d0l3dcxnfbtneOYXeoJXdQJnfQHnd3d3d3d3h0iFhmaEhnaFZZV2ZGiGZlqWZMfGY7nWZdjWbKuGa24GbgsGbgoGbhdGZmZmZmZmurqYqZmIiZiHdmZndVZXdEVndmVXd5ZHdzVXc2ZXdVNXd1rHeVuXeX53d3d3d3d3iJh4maiJiZiYeZeXeIeHd3ZneIY3eZcneWc3dnhXdGdHd1lXd0gndnxHd3d3d3d3Z4d3iIiIeIiXebyndVdncxOXdTSndXp3du1XfbwnenA3djSXdTqneEO3d3d3d3d3Zlh4d0hnZ1dnd2dnd3Zndoh3dGyndW23drm3e8aHfnkHfQ4HfQ4HfA4Hd3d3d3d3hneIqZmZmpmYd3Z3dmZndWdnd2VXeHZneFdndHZXdUN3d3tndJt3eneXd3d3d3d3Zoh2ZYdmhnZ3d4Z3eIaHeHZ3d4VHeHVHd1lXdXp3c0lndmtndamXd8a3d3d3d3d3ZlRVQ0REdlZmfMy3dnl3dTWHdSS3dopnd+pXfXcHdVBndzyndJ6HeKzXd3d3d3d3d2h4eFhoaGhod2hndnhnd3lXdVx3dm2Xd7aHebVHeXQ3ejHHepNHeOQHd3d3d3d3ZmZnh3iIiJiId4eHd2VneJVXeYl3dll3dUh3dMZne0SXdXp3dJhneWVnd3d3d3d3dnZWZXZmdXZndnZndmVnd3VndmZndUeHdUeXdJaHeFaneYind7nHeKqXd3d3d3d3iHd3RFRUZVRGeImHeXiXeciHe6yXeLcneZR3eANHcGC3eEync8tXetmXd3d3d3d3d5Z4aId4eHh4eId3doeHeId3eUd3eXRneYBXeCkXclkncmPnceLXdODXd3d3d3d3VVVWVFZVZnd3eIiXd3aHepd3eYmXd1iXdpeXeXiXeXiXdqhnd4VndnVHd3d3d3d3ZmZWZWZWZVZXdlVndVRnd2Znd0aXdVe3dXXHeIanfIe3d7ineaeXeJh3d3d3d3d3eHd3Z2V2ZTRWdFVHeaiXe9uHe6xneaU3dyOXc0OXdDnHd4x3eNaXd4hHd3d3d3d3dpd4ZpaIeHh4d2h3eIaHd6SXemVnenMneEUndDkndWTHcNXXc+LXcNPHd3d3d3d3VlVmRFVVZEVmeIiXeYiXeYiHd3iXdmaXdqiXe1m3d4p3doVXeXVndIVHd3d3d3d3ZmZmZmZmdVZmdjR3dUV3dVVndTe3dUXHdoa3eXenfJineLeXeZmHeXaHd3d3d3d3eGh4iGZ4d3d3cjMXeaeHfNt3eqhHeHZ3dwSXcXTHeE6Xdpdne5WHdXkXd3d3d3d3hpd3hpd4dpeId2h3eIdnd4V3eWVHelQneCc3claHdXPncOW3crXHcZfHd3d3d3d3ZlZWRlRFZTNWeFZ3epqXeZqXdmiXdmand6mXe2m3dpxndoRHenVndHRHd3d3d3d3ZmZmZ2Zmd1VmdjRndlZXdVZ3dTbHdVXXdoeneXaneqeXeLeXeYl3eGd3d3d3d3d3h3iIiWh3eHd3c1RHd5ZHfNyHeYY3dnXHdxJ3cHW3el6XdqZ3fHVndXgnd3d3d3d3eJZ4d5dod4Z4eGeHeXV3eXVHeVcXeVYndxk3c2LHdYLncOa3crbHdEjXd3d3d3d3ZlZnVlRVZjRWeFZne5mneYqndmd3dmeXdtiXfVfHdpxndYRHenZnc2VXd3d3d3d3Z2Z2Z2dnaVZneDVneGZndVeXdTandUandpaHeWW3ependqeXd5l3eWd3d3d3d3d3dnd4iHiIh3d3d2ZXdpUnfNxneIRnd3OneAWHcHXXeG6HdqVXfYaHdHkHd3d3d3d3aId4Z4d4dpeHd3iHeXV3eIRHeHM3eFNHdwlXcYLHdKLncOTHcpbXcobnd3d3d3d3"],["ドルドレイ／CD特攻","special-cd",0.305,"Vnh2mXh3mJmKdXZXdplneqqHd2VndlVXdkVncwE3eUOXdrtXdcxnd6l3d3d3d3d3ZnZGdmlWdolWd7tnd7l3eqpneXhndmdXdjNnehGXdUNnc6k3c7pndpqXd3d3d3d3dlNXhAAkY1VEdph3d3uHeXeXeHRnc1ZHdOw3fWTHfmfne+7HeWW3dnxnd3d3d3d3eodnV2aYZliYeZVnd3dneVh3d5Z3eXhHfWoHfkcHc7HnczfncQ7Hch6nd3d3d3d3dmZld2ZmiJh5dXZXdYdndodneId3dVI3dBE3dFNHfZfXe7q3fqnndXZHd3d3d3d3ZWRFdldWZalXd7pnd5l3eJpneJh3d4dXdDM3ejK3dlRnc8w3d4aHedm3d3d3d3d3VlRncyEldFVFd5iHd4qXeHeXeYZ3eJqHc4hXeex3fhTne3a3cBEHeL7Hd3d3d3d3mHhmWmd4WDmIeYZXeXdneTp3d5WXd3hXemlHfqQnctDXcA7Xcg7XfacHd3d3d3d3dmdmd3ZYh4d4d4dndnZndmZ3d4iHdmVnd1Nnene3fIjHemaXdlZ3dmh3d3d3d3d3dXdWdXlWdpdnd5lnd5h3d5h3eId3d4d3eGR3eGWHcWYndWdneZmXe3qnd3d3d3d3VVRWdDJVd2Zmd2d3d4iHd3iHeYiHeZmHdu5XfjTnc0QncEcHeJp3enaXd3d3d3d3mGd4eHZ4dliHeEh3eFh3d1l3eFiHeTtXeHhXdFjHcA7ndkp3e8Mnd3S3d3d3d3d3iId3VWZ1Z3d1eaiXeId3eHd3eIhneXeHe3WnfYnXeXeXdUVXd1V3dlVnd3d3d3d3iImWd7iGaIiGd4d3eGd3eIaHeKl3d5eHeYd3cpk3c1Y3d2eHeFd3ekZXd3d3d3d3d1Z1ZmZ5eIeJd0VXd5h3dom3eHh3e5eXfu7ndwSXcDUHemeHfmS3d5RHd3d3d3d3lVlGlGl0dIiWdlmXdneHd4WXd2iXeDqndVjHcg7HfBxHfOAndqGncgfnd3d3d3d3dmZ3ZEVleHeHeJiXeJiHd4Z3d2VnfHjHfLmnfqjnc1UndVd3dFRXeIVnd3d3d3d3dVZmdmV2eXiHemWneWeXeHd3d4h3enendO1Hc5o3dphneEWHe1ZXeHUnd3d3d3d3qHh3aHZ5aHd4dmd3dlRXdoaHd2iXft3nfrrncAEHdKk3eEOneneHeJVHd3d3d3d3dWhndVtmdmd4dmW3dXW3dIanc4incHnHcxy3fQ4XfrMHd9JneVhnejlnd3d3d3d3h2WLhTR5dEZWd2iHeHh3d3d3eKmHd8x3d3h3dIhHdoh3dlZ3eJc3d3qnd3d3d3d3l1aKplN5lVVodTWHdkaHd2eHd3h3eJp3d3h3eKl3e4infGWXeHdHdGZHd3d3d3d3iHeah2eGhWZIeIaHdnZneIZ3dJpndzOHdTZHeu1neUPHdWcXd67HdmM3d3d3d3d3OGeJZXimZXeldHmXd3hnd3h3eGh3d7RndbeHesJHeTtXekaXfGgne3g3d3d3d3d3eKqoeHeYdURndkRnd0V3dlZndneHd6t3dpt3dXhHdYhHdmZndmZnfJmnd3d3d3d3eZmniYaah1WJdURXdVRndER3dlV3eHeXeHiXepiXfJm3e2andnZ3dWVXd3d3d3d3is2om7zLiYmZd2ZneGV3d2ZHdWZXciE3cxI3d7uHeZiHdnZ3eZqHcjRHd3d3d3d3eZVmqoY3p6ZWdnd3d4aHdpZndnZndpWHdKOHc+CneXhXeIdnepVneLRXd3d3d3d3iIh4a92oWUaGd2d3d2d3dnd3dlZndmaHdquHdJhHc4k3d3V3dVZ3dlVnd3d3d3d3iWiJWYeXaVaXd2Znd4dndnZ3dVVndERXe4i3d4dne5ineVWndmaHdWV3d3d3d3d3Vrp1a+7Ie5nId2d3d1RndmY3dmeHcnYncgAndVdnddxXeoe3eIeXeGi3d3d3d3d3ZYaXaqNZfnYoeHdneGl3d4ZHeFdHeZZXd5OHcOHHdsQ3esU3eMNndsVnd3d3d3d3Z2dmeJl3eaqFeXiXeFeXd2d3dleHdWeHdJpndZtXc2hHdnd3dXhXdmZ3d3d3d3d3eZiIWHd2aGeGeFaHd1aHdlWHdkaHdVeHd2mHdpuHeIqXdWZndWeHd2aHd3d3d3d3iHiIabx2Z5h2eYmHeId3d1dHd2V3dXZHdQGHdHh3eMyXclVHd3V3eFWnd3d3d3d3dIenhIiHh7VXd5ZHd5dXd6RXeXZHeHN3d5OHcOO3d2tHeKg3deCHdNSXd3d3d3d3"],["ドルドレイ／スライディングCD特攻","self-slCD",2,"VWdVqoiHqaqadXVHdphneqt3dlVXeHeHepq3eDWXdiN3dWY3cVZHc5pnd3d3d3d3ZnYmdmhWd5lWdstXdblXeplHeHlnd2Z3d0R3fDK3eWWXeIZXdFaHdX6Hd3d3d3d3dlRndTMzVERTd3Znd1iHeHZ3dnVnciRHdKoXelB3fr7nd8lnfrvnfp2Hd3d3d3d3XIdoWZN5WHdoe5ZHdnlXeTl3d5WHeIV3eYg3fhkHeWSXezS3cuCneTxXd3d3d3d3VDREZ1dViJd5dGQ3dGZHd3hndlVXdUNHeYeHd3V3fJfXesyne9zHeXeXd3d3d3d3ZEMlZDY1ZYhGdrpHdohnd4lHd3dXd2VneWWXfnbXd5Z3c+03dLo3erm3d3d3d3d3Z2V3ZXVFZTNUd2Vnd1d3d4aHdnZXd3l3cJYHfbqXfiXnfu7ncAAHc+43d3d3d3d3iYZnWaN5a0lYeng3eFpXd1l3d4WXd5V3d5ZnfqMHddC3cw6ndA7XdkXHd3d3d3d3ZEVUdmZWiJh5dnVHdXVXdGVXd4d3dmRXdlRXd3aHeHaXe3fHfofne4end3d3d3d3c1Q1dVdFZahGd6pXdphndolXd3Z3eIZ3eFZ3eVWXeGaHd3d3e2aneMt3d3d3d3d3VmRnVXZUZiNVd2Vnd1aHdXd3d4hneZmXdCQ3drhnfprneYmXdWdXeZund3d3d3d3mGhoXHZIW0lYe0kneEpXdkuHdnend2h3dnh3doaXdXeXcy6ncwvXeDtXd3d3d3d3h1domJlqdmZWdmZndmVndVVnd4hneIeHdkJHdWZXeneHfpnXe5mnd1Rnd3d3d3d3hUdXholXdodmdoh3d4mHdoeHeId3d5Z3eWWHc2c3dnZnenind6lndYWHd3d3d3d3Q1NFRGZSimenh1R4hFVYhpmIiKpoiHeYi3jIipqohtpYiXiYgCMog4doiIiIiIiIh2Z5andJekpHeRp3dUp3dGiXe1h3eEh3cmnHclnndVt3cOPXdXtHdLlHd3d3d3d3q6qKZYZUZmRld2Znd2ZndneHeKeHeZmXeWiXe5iXe5mXd2ZndVVXdERHd3d3d3d3Z4p2icl2Z4Z2eId3eXeXd5aXeKmHd6hnd5lndKo3dIo3dXdXdGRndWNnd3d3d3d3UzIyaHmni5ird1RXcoh3eXaHeYiHepi3fnvnd3mncJcHcCEndlRHeKind3d3d3d3d1d3l2dWh2h2djqXc4Wndna3eVeXdjq3cDvXch63dz4nd9VXeJgndbWHd3d3d3d3eFSIVVVWaGVld2V3eGZ3eHWHeonHequXer2XequXdmVnclZHdohnd4hnd3d3d3d3mXaYiHeIiXdoeFWXeFR3d2Z3eHeHeKt3dt5ndqtndld3dGVHd5dndVQ3d3d3d3d3qprLiqybiKh5dUJXc0VHeXeXfJjHeZqndIc3cTY3c2ZXckMHecuXdDJnd3d3d3d3VGpmk4mWiHZ3cZandIWndnmHcVqndVqne0sncYfHdy1nfi0HftEXeLOHd3d3d3d3eIioiHa5d2aYemineGeHd3h3d4mHd5hndoZndohndIg3dGdXdFU3d3eHd3d3d3d3eofZiWS5mFapdzSndlZ3dnZ3dnh3eGd3eId3eJlnd3d3eEWXeWaHeUR3d3d3d3d3moiomau6iKt5eGd3eHVndXdXdmVXdohnfKnndVdXcGUXdDVHerqndjJXd3d3d3d3Z3ajdZeGhahmdodneGhnd5Vnd3ZXd6OHebGHd5WnfFhXebM3duCXeoZnd3d3d3d3eKqYaHeZZ2h2fN7Xe3m3eHiHeHlndmiHdHd3dIdXcmYnc0Q3ckUndmZXd3d3d3d3e5q4aoa4ikWpekW3eGeXdleXdlZ3d1eXdlaHdGVneHZ3d0N3d0aHd1Znd3d3d3d3ib2IqTV6c6p4au7GbKeGZ1g2ZEZ2ZWMmZ2SGZnaGY2c2ZlZ2a7umZ3VmZmZmZmZmZbWWgzylcLW4c7S3e5Z3e5VHd4gneKY3epNndrKHeMNnecJHe6NXeGeHd3d3d3d3iKmYZomHZVh1dnuneauneGaXdURndEVnckUndGhXdZxnd3d3dndXeYmXd3d3d3d3ebu5V5iYd0indhNneEWHdzSndTWHdEV3dGdXc2hXeZqne1jHenmXeViHd3d3d3d3ia2IiJd8d7l4dpyXfOyneGeHdTaHd2VXeFSHdFZXcBAHdmZneauXeRCHd3d3d3d3lWlppjmXhaLHdqSnesF3ecI3eJYnd3hHd3dndLZndaWXeOCXerJndnZnd3d3d3d3"],["ドルドレイ／空中CD特攻","self-airCD",0.357,"eJqomprKd4iIY3hGZJhWZ6iGaKqGaKuWZ5hmY1MWZHY2aFaGZURWanaWZmZmZmZmmInJmnrJiKuYdpx3eJyHebt3ecp3eLuHeId3dEMndDI3cwAneABnexGnd3d3d3d3doZleKp4iauYdhB3dkR3c0Y3c6o3eVaHdkeHfu7nfIR3cKgHeImHfGbHd3d3d3d3ikiFiUh1l2d1dWiXczyXdTu3c9O3dMO3dpZ3fh4Xdw53eYRneeB3d4SHd3d3d3d3qru6mquqdlVnc0Q3dYdndpmHdod3dphndWZXcREXcWQnd5eHeIiXfsvnd3d3d3d3iKipiZmpiXeodoh3dohnd4lnd4lneatnd5lXdUU3dxJndxFHdkVXeZqXd3d3d3d3Zah2mImJeHiYZEVGZXZWZ0WGZWZGZXhmZohmau7GanWWY7kWbmfmbkXmZmZmZmZmeSiHeVZ2h0iGdXanc4aXdkindIandaWHeHhnfWhHew53eMCHdODHcFjnd3d3d3d3mJmHqZmJmHV4dUM3d3hnd4l3dnd3dnZ3dlVXdjNXelanfZnXd3d3d2Znd3d3d3d3ZYh3d4d3d4d3d5Z3d3Z3dmdndndneIh3d5pXeFaHeWaXcYgXdplne5mnd3d3d3d3MkMzZnZVe4i3dWdXdYlXeIeXeWaHdohndqt3fu7nfgHncCQHd5h3fXe3d3d3d3d3WFl4V1h6aDpodViHd4V3e1dneFhndViHd1l3e3dHdQ7ncHbnceC3dDu3d3d3d3d3ZmZnmYiHiIiYd2VXdmVXeYl3eZiHdnhne1W3d2d3fonndYc3c2U3dFVHd3d3d3d3ZXdWVXdWdmZndnZnd4Z3dnd3dnZ3doZneXiXdatndKlndXhHeXenfZi3d3d3d3d3VmVlQ1M0ZDFFeYuXdnc3dWWHequneWaHftvnfu7ncAAHcVUXfpnnerqnd3d3d3d3dYd3d2h4Z2eId1qHdmZneGhne0lXd2lncEnncUq3fg4XeOBHcZXXeg53d3d3d3d3VlVWZVZmmpmod3iHd4dXeIl3eqmHd4h3eIaHd3Z3d5h3dIhHdlVneYiHd3d3d3d3d2dWZWZWdmZndndXd4dnd3d3d4iHdodneHeHd4iHdplXeYiXd3eXdYdHd3d3d3d3iniIVWVmUBAUepmXd3lXdnSHeZqXeXenebqHdiQ3dcxnfFXXfIjHcGcHd3d3d3d3lKZ3h4d4doaHd3eHdndneUhne2hXeWhXeGd3drKXduBHdnhndh53exxHd3d3d3d3VlVWVUVFeXiHeonHeFaHdlVndUVXdkRndVZXe9zXd4hndndneYiHd3d3d3d3d3d3eHdnd2dWd2dneFeHdlZ3d2V3dlV3dUV3dVVneZmnd6p3esu3eKmHcncnd3d3d3d3iXmIiHeIc3ZGi9yoiYeoioh4iFSYh4h4hlVogAAIhcx4jojohFVIgEUIiIiIiIiIlZdnhpZ3d5Z3fYYne4ZHdOFneFdneFhneXZndViHcuCXeWk3fg4XeLNXd3d3d3d3ZlVWRURFVVVGfMvHeoe3dlRndVZneFZ3dVZnebyneGaHdndneHeHeImHd3d3d3d3d2Zmd2ZmdmZWd3ZneGWHd3Z3dmZ3d2WHdkR3d4iHeWaHeru3eaqncnk3d3d3d3d3iXmJiXiYhmVodJdXepq3eZqHd2SHeHiHeXd3cQAHcZonfIjXeKp3cEQHd3d3d3d3dpd3dpd3Z3d3drR3eoZHeaVHeXdXe1lXeXhXdHh3cODneJdXfQ4neZZHd3d3d3d3mHZnZnZmZmdWepmXeGeXd1R3dlV3d2d3eLqHepmndnh3dlVneIiHcUQXd3d3d3d3d3Z3d4V3d3d3eFZ3d2Z3d2V3d1V3d0R3dnd3eXaneImneYindnhndlZnd3d3d3d3qXiJeIiHe8u4dVRneoind3lnd2ZndXRXczMncDMHe3jHe3fHcEQHecuXd3d3d3d3Z5V3Z4Z2aZZneIdXeWlneHhXeGhndlhneXZXdZOXetJHeB53d4hXd+JHd3d3d3d3dlVnZVVWVJdWd2aHd1eXd1V3d2V3eWaHeKqHeaqnd4l3d2aHeZqncWUnd3d3d3d3d1V2ZmV3Z3Z2eWeXd1aHd1V3eFaHeFWXdmZ3eHaXeJmXeYindKlHdXd3d3d3d3d3h3iZmGeYipyYeXeHdmNnd4hndlZndYdXczJHcyQ3e6vHfXfXcDMHeZmnd3d3d3d3WYVndpd2dadneHhXdoWXdJancoaXd5SXeKNndMKXetE3eA53eWlneOBnd3d3d3d3"],["ドルドレイ／投げ","special-throw",0.305,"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"],["サイファー／空中2段攻撃","r-rw-lw",0.51,"R2Z4Vlepd4mnd4indmaHd0RXd2NndWRnd4VXeJlXeJpnd6h3dqd3d1h3d3d3d3d3V2Z6d3e6d3nId5mXeIl3eIRXeIVnd3Z3d1R3d0VneVVXd3R3e6RXe5tHd3d3d3d3SJiWiYdkZkY2dmaHdlQ3djJ3dr2HeJiHeJpXeup3dXuXcAaXcgR3fOZ3d3d3d3d3V5ZmeHZjeXgmdnhHeTmXdzl3doa3eGZXd6ZXeqBnfqA3fOAneuYnfuYHd3d3d3d3NmZmVmWId4aYd3WXdnZ3d1Vnd3RXeZdnfLdXe5dndnhXdXZndqd3eFiHd3d3d3d3V3dpdnZ5d4e4eJaXd3d3eHZXeYRXd3Z3d1V3d1VneWZ3eHR3faNXfKpHd3d3d3d3Vnl4aZd2d3WFd1hHdXZ3dmNneItnd5l3espndYd3doqHcwaXcgSXeuh3d3d3d3d3ZZd3SYaUaYaUdng3doaHeVV3eXV3eYRnerB3e7BnfMA3feAneug3eecXd3d3d3d3RmdmVmZndmaId3aHdXVneIZ3eGh3d2hndWZndohneat3eJh3d6d3eFh3d3d3d3d3ZndmZ3ZndmWIdneHdXV3eIdnd4d3d2hneFd3eHZ3eWd3emZ3epd3enlnd3d3d3d3dmh4Z4d4Z4aGeEdHdIVnerd3d3lXdXV3d1ZXeLhXdX23dUWHdQaHeciHd3d3d3d3Znh3R5d3aJWmeHd3dnd3eVdnemY3e2RXemZne3J3erA3fMFHeLVXd+Q3d3d3d3d3VVZWVmZWZlZ3dmZndmVneJaXd3aHd4d3eriHeqdneZZneXd3fIZ3dpdnd3d3d3d3Znd2Z3dmdmZod2iHdmR3eFiXd3Z3eYh3d4uHeFd3dnh3d4iXdDqndUend3d3d3d3d1dnZnd3Z3d3d1Zndod3eIdnciYndUZXe8mHeHd3cQSHfum3fuu3dBZ3d3d3d3d3d3iHdol5aJaIeHind2lnelhXd4Y3dNRXdqR3e5BXdsVHdsdXeFFXdkJ3d3d3d3d3dVZmZmZWZmdndnhndmZ3dnaHdnZXepd3eYl3dnmXdGeHeJd3fqlXd6Vnd3d3d3d3dnd2dndmd4dnd2d3d2V3d2eXdmZXdmZXd5RXdtZXddhnd9hndtlnc5dnd3d3d3d3h2ZndWh3Z3hod3Z3dndXc2NHeFdXedtXcQF3dEnXeYzHfLznfuF3cxh3d3d3d3d3l2eHhnh4Z4Z4eGiXd5YndqZndpZXd6JXdNBndl4ndY43eH5Xeg5ndw3Xd3d3d3d3hlZmZndldnZXd3dnd3Znd3d3eppneoqXdXm3c2hndnaHd4hXelpHeKVnd3d3d3d3dmd2dnd2d4dWd3hnd3d3dnpndldndnhndsdXdrdXdohXeHkndqlXc4eHd3d3d3d3l3RmdVh3d3dod3d3dkdHdXRHd3hXcSGHdV3neYvHfufHfsh3fdF3cgtXd3d3d3d3hmZ3dlhodXd3d2aXdng3dWhnd1ZHdKY3dI4ndJ5XdZ63fQ6neg7Xdgznd3d3d3d3t3iId3dmd3dXd3hXdnhnd3iHeKuXd4iXeJeHdmVXdkVXczlncUnHdZiXd3d3d3d3h2d2d3hmd3dWd4dnd3dndnmHdniXdneHd5lnd3tndmlndGpXcxyHc1aXd3d3d3d3uJZ4dkZ3dmh3dph3dkdndmh3ciGXeFrXferHfsinfbRXeMMXdckHdAVnd3d3d3d3l3Znhmh4hWh3doaHdoZndohndYl3cuuXeD53dV6XdA7Hcw3HdjHXdgXnd3d3d3d33LmYmIiIiHdld2hXeoqHeKp3d3iXdDVndDZHdUZ3dlaXeGenckZndXtnd3d3d3d3qYeHiHhmeGdWdnZXdppnd4eHdmqneGaXd0qnd0rneFfXdTWHcwh3dkWHd3d3d3d3mph3iGWJhneHdpp3elm3eXy3fePnfumneFRXdAEnc0AHd5gHcY5neFJXd3d3d3d3aWhol3d4hml4daZ3dqSXdLeXdXynegzndwbncEPncgXncATndLDXdVSHd3d3d3d3mrmp68qYmZl3aYeGa5qWZnpmZFeGZleGZQWGaES2aWOWaDSGYyGGakOGZmZmZmZmmqiHmYd3iHdWeFVneXiHd2R3d4mHd4h3d2aHd2aHdoaXd2fHeGGneXCHd3d3d3d3RleHeZh3mqqYeMbXfuvne563enSndRQXcBAHcAMHd0QHcBZXcDy3eemnd3d3d3d3aGh4iWZ5l2doeGeHekfneLS3eFjHeQ6neBmHdSxXdEhHcLVXcOVHdOond3d3d3d3"],["サイファー／空中2段攻撃","r-lw-rw",0.443,"d2aqdVm3dnqVdWendUeXdjVXd2V3dnWHeWVXeJVXeFZXdVRXftZneuZHd3d3d3d3h4iad3rHdlmVdXpndVZXdmZXeHN3eIaHdsd3dNlHc7g3c5k3dHhncmZ3d3d3d3d3eGWEdUh0U1YVdWfHdjMHdiN3eImHdniXdDdXeuaXeGZ3eum3fu7XcwmHd3d3d3d3aGaGhlljZ4omeKdXe3eXeGhnc5encOd3cOxncm1nc7qnd2fHfgzHeQnnd3d3d3d3d2aJdWe5dnjGdniXd2eHeEZ3eGZ3dmeneYZ3doWHdkR3czdndpeXeumHd3d3d3d3aHeIdmioZ2i2dleHdldXd2VneGRndqeHdph3dLt3dZpndXlHcyx3c0eXd3d3d3d3VoZVd1WkYzhkdXZndzZHd0FneIqXd3rHfJeHfNbHfoend+iHfOtXcAU3d3d3d3d3Z4dZd3Wyd3h0drkXfHlXellXdYl3c8eXc5undC23dA3ndA3neQfHeQfnd3d3d3d3ZndoZmaZZneodniXd2aHeWaHeGendFWHdUZXd0OHdVSHeHd3dap3ed13d3d3d3d3Z3d4d2d5ZVeodXiHdmd3eGaHd2aXdmaXd2iXdXm3d3qnd3p3cgyHdyaXd3d3d3d3ZXhVZ3VYZFe1dohHeFeXenS3fKvXfLuXeVR3dQBXdUUXfOpXee53cwAXd3d3d3d3ZohoZ4Z3d4ekeLdHe5d3emp3dl2Hdz3Hdw63cDzncA7ncEnXdZDHdzCHd3d3d3d3dndnVmZ4ZmaJeYeHeHiXdXeHdWeXd3Z3dGdXeHt3dWaHeLqXdml3dkiHd3d3d3d3Z3ZnZmZmZVZ5dXeHdmmXdmmXdXaXdkaHdnV3d3V3eXSXeYSne3aXfJmHd3d3d3d3dVh2ZYdXZnaneqlne6nHeYiXeXi3didncldHcrpXedlndAQ3cgFHfOmnd3d3d3d3ZmiGZpdnZ5aGeXaXeISnd4Wnd0qHdzundExndNaHeaVHeOQHd+Ync+YHd3d3d3d3dmdmVndnZ4aKeWeHdol3doeHeJeHeZZ3dYlndhRXd7VneZh3dmeHeFa3d3d3d3d3dndnZnZmdkZpdoiXdXiHdnmHdHiHdXeHeFl3ejVXeFVneHaHe4a3fneXd3d3d3d3hUeHZIhXaKape5mXeqmneZmHdiRXc5hXeetXczVXdgA3chhndDWHfOqXd3d3d3d3Z2eGZZhmaJaHeXbHdZSndaSXdXaHdJl3eqJnfMF3e5FHc8cXd8kHdOgXd3d3d3d3dmdldndXd4doepeHd3eHdsiHdIdndDZndESHdZhneK7HeJqndmh3dSd3d3d3d3d3Z2dmZmZWd5d4epaHd5andaqXdYh3dmZnd2d3eYRXdYeneFXHeZVXd2pXd3d3d3d3hkV5ZHl3ibZqe2eHeZiHd6lHdFRHdaSHdAd3eKtndu7XdwAndgBHeNvnd3d3d3d3d2d3Zol3ZbdpdmfHc3h3dWW3dmZ3eVRnfGZnflhXd+IHfqQHfFknecVXd3d3d3d3d2dlh2dWmWZXd2dXdoZnd5h3dmZHd6ZXetmXeqp3eJtneFV3dld3czV3d3d3d3d3d2dmdmZWiYdXe3Z3eXeneZZ3eHlXeXhXd1d3eUV3eGWHeGd3ebZ3d6dnd3d3d3d3h2Z5l2iZqohod3WHd6hndZdXciRHd0h3feuHdChndnWHeVmncwJ3d7h3d3d3d3d3d3d3ZnmJg4eJcIiXcFpndldne0VXeaZXfGRnfaAnepcnfoVXd4lndehnd3d3d3d3iYdmrYZWiXU2dmc3eJdHeGl3eYhHenxXd1endVeXdVdnd6mHd1iHdjd3d3d3d3d3l3ZmmYZXiJRHeIVHebZXeHVneFpXeHhXeHhneGaHeVhneGVneMZndblnd3d3d3d3i4h5nXV5nJmHdHZXc6d3c0pXeadHdnRnd5andjh3d8uHdAi3cCJ3eqZXd3d3d3d3p3dnqEd8pxeKdhdXdEdndXc3e6B3e2MnfGJHemY3fkVHfpRXdOhneepXd3d3d3d3eLmHmshUh4c0doUneYZHeIdneXl3eotneqmXeJqXe6dXeEQ3czJHdTM3d3d3d3d3h5mHqslWirhFeIZHeYVXeHdneaqHeYhneGZndkiXeVZXeHdXd4NHdoJHd3d3d3d3eeqZe6h3iFZ3dDZXczaHd6yHdrVXfFQ3dEKHfEmHcBF3d3d3dHuXeLZnd3d3d3d3h4WHrGN5fjVofSZneWc3eIhXeJc3fSRnd5B3dVOHeFinc2nXcImXd3qHd3d3d3d3"],["サイファー／空中2段攻撃","f-rw-lw",0.318,"ZWZlVVZWZVaHd2h3eYZXeHl3d4uXeb7Xdrznd5fHd1OHeUOHdQaXcDZXd3d3d3d3VVZ0VVZmZlZneGh3eYhneJdneJiHeMjHd4jXd1uHdwhXd0hneWlndSdnd3d3d3d3mFSJh2eIiHhXdzVndrt3eIyndqyXearnekBHdAAHd1RXftiHcB5XcOlHd3d3d3d3amdzaGeieGiFdnWHdIZnd5Zndqk3dusHd7wHclfXcgvndQvnc0XncOXHd3d3d3d3dmVlVVVlZWdmdppnd5qXeYqneq23d7rnd4e3dre3d3aXd0Z3dASHcCdnd3d3d3d3ZnZzVlZlZlZmd6p3eKmHeaqXebiHeaeneKW3d4a3d3mHd0dneCdXdBdnd3d3d3d3umaZiEWIeGh4d4iHd5lneJundW5ndqene3R3dgEXdyBHeYVXcj2HcOknd3d3d3d3andWaViEeFiVeFpnd4dnd7c3eKcXd+cHeOkHddoHdGiHcTm3cJXXcOand3d3d3d3d6l1h3eFdWlmdZmHdqmHdnmXd4y3eJ3Hd6fXdXaHdWeHdFaHchV3cBZnd3d3d3d3V4d0dpiUZoiGdqeHdqh3d3l3eHd3eIiHd4iXd2l3dniXdqeHdnd3cxZ3d3d3d3d3mq14yrmpiGSYd2eXd0Vndoh3d5mHdpt3dUZndjVneIVnepNXcglXcLVHd3d3d3d3aZV3aLRYeHlHeGlXd3mHdZh3dqc3dqhHeJhHeJknc+cXc+YXctVXcOand3d3d3d3doqHaMuWh5d2dVNndXZXdXZ3dWeHd2hXd5h3eIeHepeHeJZ3d3dnd2Z3d3d3d3d3Rnd1V6iVd5eGd1VndpV3dWZ3dmlneHhnd3pneJiHeaWXd5WHdoZ3eHVXd3d3d3d3RllWibmWmZd4dzVnd1VndVRHd4lHd3pXdUuHeezXeNt3czSXeWB3eki3d3d3d3d3iHiHebY5aKVZdliHdWiHdViXdHPHdWZndJNneIY3e6UHe7QXe4VXfkJ3d3d3d3d3qJyHd6mXeKZ3dphXdXZXdYVXdWVHdmQ3d4pXeGhXeolneIdndZVHe2end3d3d3d3iJqJWJeWZ4Z3dXV3dXh3dWd3dWdnd3hXd1hXdmZXeaR3eJSHdWR3e6h3d3d3d3d3FaBmVjZ1a9qWd9yHeIh3diNXd2FXdjZndU5XeeindtyHc2SHdjZ3fsTnd3d3d3d3dcZohltoeYV5d3Snd5SXd1WXd0S3djPnc5O3d3dnesI3faYHeIsXfkgHd3d3d3d3eJV5qGaJdmmIeIZndnZXdmdndWRXdlNHd1UXdEhHdHlXdZdnfOl3fsdXd3d3d3d3h3Vph1ZoZ2iHdnd3dnh3dnmHd3eHdolnd3RHdJZHdWlndnlndqmHdqiHd3d3d3d3VWZHFWVFZ2uHesqneJd3d0V3d0GHd1M3dF2Xd9yXdnqHdXeHfuCXfQZXd3d3d3d3hYZ3aHWIeXdoeaVHd4ZXeVd3eEmHeBfXc3bXd3aneIhndtVHeoo3fguHd3d3d3d3V2VoiHZ4iGeIeHiHd3l3eHhndmVnd1RXeVYXdmg3eHdXd5hnd9iHfbeHd3d3d3d3h2d6h2ZpdlZodmh3d4mHeIh3d3iXd1dneGZHd4ZXdoZndpZndod3e8hnd3d3d3d3hndmVGZXRGZWd2iHeZuXeXNndkWHeCJHc6iXd7dneZtXc113esXXfjXnd3d3d3d3hmhndXaHd4V4eYV3eXdXeGV3eDtXeQm3dSjHd2TXe1DnfJDHfGZnfgsHd3d3d3d3ZkR5aFVpeIZoimaYiDSIiFRoiFJYhkI4hyNYi0VYh3VoiYhoi9mIjumIiIiIiIiIiHd7mGhqiIdpeHZ3eDV3d1N3dlNndRRndzZnekWHeWRneYZnd6ZnfOind3d3d3d3p3mGlol2dTNndHZHd0N3d6h3eHSXd5hnedRHeleHdmWHdF5Xe8aXfilnd3d3d3d3dliKdVhrdGeGdIeHeVeHeGiHeIWndWbnfBi3ewiHewqHeianemVXfglHd3d3d3d3iWaIiHdnenVoeEWHeUWneXV3eoRHeFM3dlU3eHd3dXqXd3yXeWl3dHl3d3d3d3d3qYiJqYh5moh4eWd3eCR3d1R3dlZXdlRXdodndnaHdZmHd0qHeHmXc1aHd3d3d3d3ZnqWiIZ5c2ZndmNXdlSXd6lneph3d5eHe9indH23dhjXeoSHepkHcEkHd3d3d3d3dTmIhEiWgmimdnl3d1mHeHh3eXaneiW3fReneYWXdIyHcl5neBuncKXXd3d3d3d3"],["サイファー／空中2段攻撃","f-lw-rw",0.305,"mFJnZyFHdgAndTU3eJg3eIdneXZnendXeqhne6h3e6h3ebl3etl3fshHd3d3d3d3djNmZhRGZhZHdml3eLp3eYmHeIdneYU3ebVHepRneoh3eKdnd4eXfLqHd3d3d3d3mCN2ZyRXeKtnd5tndrqneWm3d3BHd1VncwSHdWWHeclHeQxXduYXftlXd3d3d3d3akhIaTW2eUe2d4R3doVXeYcneVZ3eVaneGend0nnew6neBnXdTxXfgoHd3d3d3d3d0FndiA4dgBIdjMXd1cnd4hneJdneYdXeapXeauHequHeqmHe+tnfshXd3d3d3d3ZiJnZhQ4dhdHdlhndnpndrlnd4d3eYVneaVXebd3ebl3d7iHdrd3erdnd3d3d3d3d0VZh3lXh2YXdoqXdu6XeJa3eHZHeVRnczWXdIiXd3w3eQiHeuA3fkd3d3d3d3d3aTiVaUXFeFaXdXSXdYaHd7Vnd3pXeyaneFaXeIeHeYWHeoZ3eVlXfgk3d3d3d3d3ZkFXdhBJdwIndzIXdlQ3d3lneZh3eYeHeZp3eauHeb13esp3e9lHfNZnd3d3d3d3ZSJHdQQndidHdldndoh3d6uHeKWXeYWHd5ZneahneNiHeKaXeJmHd8ZHd3d3d3d3Zoh3l2cWd0NHdayXeN2neaynd1GHeHc3dGh3dWqXdY5neyBXfuE3fAiHd3d3d3d3aUmVaUW2dlTIc1endnand3hnellXeypXeHaXeHh3d7g3e5oHfQtXfgZXd3d3d3d3VTBGZTVWZnpWd62Hd7i3d3eHdryXd6uXd3iHdnZ3dnh3eIZ3dEeXdniXd3d3d3d3ZiJXZiRGdmVXd3Znd7aXeIZneKiHeJeHeYendpt3eIh3d8iHdnqHdVh3d3d3d3d3d2lmiJ1HiKu3d2SHeZaXdyMXd513d4eHeIk3dkRXdmSXeciXdAjncEMnd3d3d3d3eTmViHSXd6ZIdohHeKhHeViHd4dXd9RHdtgHeaFHc9RHduQHeLRHcubXd3d3d3d3VWdnVox1Z6uGd5indoWXdmlnd4qHdpqXdniXd3WXdnd3eGV3dEV3dVeHd3d3d3d3ZmV2Z4l2aKiGeJaXeGR3eKdnd6mHdmd3eGaHd4iHd3aXeolXd2dXdUd3d3d3d3d3d3tVd2NXdzVXdmJ3eDc3eN6XeLmneJineqpnd5WndmWHd3dncwVXcViXd3d3d3d3emdlh6VXhYhXc6k3dFencbWHdbc3dohXeZdXeJKHd4kneJdneVmHcdaXd3d3d3d3Vp12V62VZ9zXeKuXeFiHdpeHdnh3dlZ3dlVndlhXdnWXdVaHdUWHczVXd3d3d3d3as6Xace1Z6WWeWZXdldndUSHeGdneWuHeWtXeTpndmd3dld3d3V3dkVnd3d3d3d3d4CXeb7WeOfmeAAXdUNnd3hHdyVXdXxXeceHeal3eFS3cqSHdTq3cnY3d3d3d3d3cdhXdIxXd+cHfSe3d2h3dYd3dXW3cphXcLV3coknd6C3dnW3eKKXcObHd3d3d3d3Zq6GZ93Gdu63d7nHeKy3eJiXd0VndUV3dVR3dEVXdjRXc0V3cySHcTV3d3d3d3d3abynaOnXeLmneKeXeWaHeFZ3eClnd1tndUtndVdXdkZndUZnd1RXdjV3d3d3d3d3eKiYaKXHeJmXeZqHdyFXdQAndWtndmaHeJZneIdXdnR3driHdSu3cqh3d3d3d3d3cdWYc6tHdnd2eaZXd6dXdUenc3ancpeXdTm3c3enc5aHc4anc7aXcOaXd3d3d3d3mL7ImN3JiNq4eJi3eFaXd1WHdURXdWZ3dmZ3dlRndDJXcyVndSWHcTV3d3d3d3d3lt64l+vpiMi4eIeXeUZ3d0Z3dTdXc2p3dFmHdEV3dCZXdSZXeEVndlaHd3d3d3d3eb2nZoC3ZTeIeXdndyJHdYNHd4l3dXZ3eIeXenZHdzNndImXd12XccmXd3d3d3d3hsJ5hLkZdnl3eZlneWmHeTiXd2aHd4dneFh3eEpXdjiHc0eXc7eXcOaHd3d3d3d3rKmYvLeKmmR4eFRnd1R3dzOHdlOHdWR3dUSHdlWXd0R3dldneVh3dGvXd3d3d3d3qahoqLtpl5h4dod3dmdndkR3dWSXdHK3c1LHdTK3dTV3diWHd2mHeIqnd3d3d3d3VXZodjSHVjU3dIeHeGZ3doiXdnind4eXeneHemlXeISXdtpXeRpncJbnd3d3d3d3mEdbWVlKaSmYeVl3ejl3emd3eleXeIaXe1d3e1lXejqHeUlndnOXcMhXd3d3d3d3"],["バルシリーズ／ERL回収","self-forced",0.397,"q2iKh3h4l3iHd3d3d4d3dnd3d3d3dlVndmd3dGV3eFVnd1Znd2Z3eXdXd3d3d3d37miN7Yh4uXiHd3iHdod3d5l3d4h3dndXd2hHdlV3d5d3cEcHdEUHdHUnd3d3d3d3t4eJmHeIZ3d3eIZ3d3hneXeHd3d3cmh3eSIHdXWXd4hnfIiHdFWXd5g3d3d3d3d3XWhpeXd3Z4h3dZZ3d4d3dnd3d3d3d4dnc7aHdJPHdjpndUp3c5d3crR3d3d3d3d3eXibV4iaSHiHeIh3eId3eHiHd3iHdUVXd2iHdHaXeFZnd2dXd3gnd4dHd3d3d3d36oe+6oe9qHe6eYiHd4d3eJh3d3dnc1dXdmc3dEV3d4Z3cDcXckUHc3UXd3d3d3d3h2Zm2XZ2tniZd4Z3dnZ3eoiHd3d3c3mHeCIHdmWndndnfqqndTOnebknd3d3d3d3XGhId4c4ZqdXd4dnd3h3doeHdnh3eGhndal3dZLHdkxXdVt3cpl3cLSnd3d3d3d3eHeZeXeZiYd4eYd3eZiXeIl3d3mXdkZ3dldXdGV3eFZ3dmZXdncnd3c3d3d3d3d3l3eph2ipiIWYeriHfJmHe4mXfJnHdXiHdolHeER3dYd3cEcHcmUHc2Und3d3d3d3WGdnV4dVd3eHdmiXdnaHdnZXeql3dGqXeSEXd3andYhnfYq3dUSnerknd3d3d3d3WHaWeIaWeGaHeXd3eIdnemhXd3d3eIVndLd3cqPHdzpndUp3c4mHcKWnd3d3d3d3d4h2aHd3p4h4eYhnd3iHeYmHd3l3dmdXeFh3d1aHeVaHeFeHd2Ynd3c3d3d3d3d3SGhlV1h2aJdnd5mHeXqne4rHeorHeGnHenh3e1THdYZ3cHYXc2UHc1Und3d3d3d3WGd3Z4doWYVndmlneGd3c3d3eYeHdGl3eSJnd3aHd5d3fWnHdmWXebknd3d3d3d3ZXaIhnaHh0aXeFWXeHSXeVaXd4Ond4SXcbWHdZS3e0mHdlnHdIl3cLWnd3d3d3d3Y0VVREVEZERGdUVndSRXdURXdlRHenVXeenHebu3fNt3edune4u3eYjHd3d3d3d3JVVENFU0VmZmhCNYhTVYhTJIhkRIiFNYi5i4iKeYiJ64jsnYiu64hIzIiIiIiIiIiHiHd4Z3V3d3ZTVWaXd2ZYdmZlh2burGZO7mawYmbgGGYOtGbWwGYAHmZmZmZmZmZWlndnhYiHdXd2l3eGh3dpdnd2hneylnfgsHfm0HcODneeDHfmB3fg4Hd3d3d3d3dWZVRFZVVVZmdVVndlZndVVXd2VXeYd3eLi3eIqXeMlnebqXeovHeIfXd3d3d3d3A3VUFXZERmZmdERXdSVXdURHdVVHdnRHeJi3dblneZ6Xfcjne+7Xd53nd3d3d3d3uHiHV4Z3Z2d3dVVneHd3d4dndld3fum3c+7nejgnfCJ3cOonfYs3cALnd3d3d3d3aFp2WFlXeGhXd3h3d3h3dphnd3lnezlnfg0HfG4HcuDnd+CnflFnfg4Hd3d3d3d3l4Zlpod3Z3h3d3d3eId3d4d3eId3eJiHdmZXeGdXdHd3dmZ3dnandXaHd3d3d3d3E4ZlNYdmdXlmd2d3dmd3dndndndneIdndmaHdnlXeWdnfobHfIfnfYi3d3d3d3d3RId3mGh3dmd3eIeHdnh3eHeHdnZ3d0RXdoeXdqqHdoh3dDRXeKh3d3iXd3d3d3d3lneGV2aXZ3aHd3d3dod3d3d3eHd3dZd3dGendmp3eWdXeFhHdml3eXZ3d3d3d3d3Z5d2yZd3eHiHd4eHd4d3d4eHd3eHd6qXdlVHeXdHdGeHdWV3dHSHdWdnd3d3d3d3NIhlVJd2ZGhmd3h3d6d3dGdndXdnepmXdWV3d4pndzJXfoa3ekXnfXand3d3d3d3V4Z3NVh3l3d3eZiHdXd3d1iHd4Z3dSIneFeHdrmHcruHeQFXdLiHe6l3d3d3d3d3o6SGhoaXZneXdWh3dlh3dnd3d3d3c5eHcNLndka3ezoneTwndGt3etOXd3d3d3d3V4l2aIh2eIiId4iHd4h3d4iHeJiHdqqXdlVHeXZHdGeHdVV3dHSHdWZ3d3d3d3d3ZXlkd3h2eId2d5h3dodnd5hndndneZmXdWR3d4tXdyFXfnaneSTnfGWXd3d3d3d3ZoZ2ZmaId4h3d4h3d3h3d3eHdmZ3dhInd1eHdcl3cryXegBXdLiHe6mHd3d3d3d3w5WGpod3lnhnd3ZndmdneGd3d4Z3c6aHcNLndjbHezoXeTsndHt3e9Knd3d3d3d3"],["バルシリーズ／ERL設置","left-arm",2,"ZnV4iHlnd5iIeHdndXh3dXh3dkZ3eGVneZl3dH2HeYandaeHdjSXc1K3d3d3d3d3ilZ3qhdnd1h3d4d3dId3c3l3c1Z3c2VndlmXeIWnd27HeYm3dTvXdgTnd3d3d3d3R4Nmd5l3aEV3dndXdnmXd1aHeVV3eIhXdtt3eBLHdpUndH6HeVSnc1bnd3d3d3d3O0l2eXZ3h3d3d4aHenV3eId3dYd3c3p3dbOXcql3cHt3eVk3eUt3dR2Xd3d3d3d3dod3eHh3dpmHeIh3c2dndXd3dkd3eWdnd5iXeH13d5aXdZeXdROHc2G3d3d3d3d3bGd3LFh3R2iHdnd3c2Z3c4h3c2d3dGV3dkeneZe3eH7Hd5rXdRq3dgXnd3d3d3d3N5V3RnZ2iEd3dWZnd4iHd2l3eFV3eog3daqndyOndrc3d0p3d2andGbnd3d3d3d3Z0mHeFdmiHaHeXd3e3d3d5Z3dYd3dFp3dOC3cptXcJpHelonejxndx2Hd3d3d3d3dod3h2iId4iHd3eHdXd3dWd3dkZ3eHaHemV3dnmnd1mHdaaHd2Z3dHmnd3d3d3d3e3d3vHmHameHeniHdWh3c2h3c3h3c1R3dFZncjZ3dUl3dHqndWm3cpvHd3d3d3d3Z5Z3V2R2STl3eGd3c4Z3d3l3eVV3eqeXdGpXdplXd1GHebmXdRuHd7RXd3d3d3d3ZmlndodndXd3d3hneHd3eIh3dYhndVp3dHtXc8VncKeHeUqHejtXdYh3d3d3d3d3hWZ3d2h3eId4dnh3d4h3dnh3dVd3dEaHdpd3dYSHeFh3eGl3dltneGw3d3d3d3d3iJaHqXd3aHZ4eXh3d3iHdoiHdGeHdIl3dalXcZd3e1JXdGg3eYZHd30nd3d3d3d3V5V2Z3Z3SFd3eWiHcpdneFZ3d4l3coeXeHR3eolneGmnd1VXdmtnfnpHd3d3d3d3YsZ3YtZ3Y5lndndneHd3eGh3dpV3d+J3d4xndWWnc7WHdNWnfjaHeGmHd3d3d3d3VIhmZJVVdiRWeWZnfoZne6ZnetRnelJ3dyNnfXJndmVXfqhXeelnfqg3d3d3d3d3Y7tnI5RXWIRXenRXfqZne5RnfsFnfGJneYQ3eWRHeKA3emMXe+IneuYHd3d3d3d3Rgt3lzlnmOd3esd3e2ZneOR3eQZ3cniXeWZnecp3eJiXd3Zncud3c0gnd3d3d3d3iJVoZ3mYhZiIc0iHc2d3fgd3eQp3ewp3fAxXfjWHfgV3cqWncJRnfsB3d3d3d3d3RDhlZWZVhmRWdoZ3fIZ3fmhneOxneO13dTZXe0BXdWVXeUhXfuhXfZc3d3d3d3d3gYVXo2RW5mVmhHRojYdojkNojoxojKpoiYM4jFIoiHA4jiIoi+IojuMIiIiIiIiI1nl4yHmIlad3Znd2bkd2aIhmY+52aACGaRJmZ+p2aYmWZcZWaYVmZGUGZmZmZmZmioRXaLOXW1eHeXiHcJaHcJd3eoOHe5CHfA1XfganfganfQWncJVXeuCHd3d3d3d3h3qHZ1h2d2Z3dmeHdmd3eGd3dmd3dnqHdXl3d2FXdnZXdklnda6HeY13d3d3d3d3hZiHRMmHlYiHdneHdWd3e2h3fHmHfJx3eqZXeVM3eHBHelU3dmNHeaMHd3d3d3d3do12hmiHppZ4dmh3dmd3dXd3doh3dqqXehBndeqHeBqnenVXdYAHeqlXd3d3d3d3l1V3eXVmSIV2eWdneHd3dYdneYd3drd3eVpXe1Wnfma3drSnc9GXcOC3d3d3d3d3jJiHh1eYeHl3d3d3dWd3dnd3eGaHdEeHeId3dph3eIp3dFZ3c0d3d2lXd3d3d3d3ZniHhbmXZ4l3eGh3dGZ3dnh3dXd3dWmXd3p3dX53dreXdZdndjhXdUpXd3d3d3d3y6iIRmaHdnZ3d3d3dHdndWh3dVV3eKiHespndScndSaHfHGndmt3enlnd3d3d3d3pneHqDlYl3Znd3dnemd3eJZ3eId3eIhnc9V3eKJXcORndJaHdbK3dT4Xd3d3d3d3noSHerWYZ4h3d3eHdHd3dXd3dzaHd1dndqmXdXxneJiHd2SHdxF3c1Knd3d3d3d3ZjaHVGV4VHh3dHp3dHh3c4h3c1Z3eIeHdnjXes7Hc16HcLjXdUvHchfnd3d3d3d3d1OIeMZ3dlp3dmeHd4Z3d0d3d1VnechHdHqndRNnd7hHciaXfXiHeGbXd3d3d3d3hYiYdyp3eEh3dqaHenh3eIh3dnh3d2aHduC3c64XcLgXdakneYtXdw5Hd3d3d3d3"],["バルシリーズ／ERL設置","left-leg",2,"ntmHWVaIZTeXeIh3eHh3d4h3eIh3eWpnddqXeo1nc4N3c4l3cQSXczCHd3d3d3d3U4hmI3Z3RmZ3aGZ2ZmRmZ3dmZ4ZmaZZ2aonGbuiWZ46GZ7imZYu2ZyPmZmZmZmZmYSdneXV2msh3dnVnd3mHd4mHd2V3eIcneLuXdQCHdNcXdT6ne7WHdYTnd3d3d3d3lJmHlj5YpndoeHdneHd3d4d3eIZ3eFd3duDHcotHdxs3eHoHeQxHfg5Hd3d3d3d3aXaIjeR4ZCeIeYh3eJeHeId3d3iHd4aHeVV3d0JXciVXdGY3drhXdpqHd3d3d3d3p3eYg4WIZZh3dpx3eIiXeKmHeZmXeImHd4h3dEZHcUNXckVHc1Q3c7p3d3d3d3d3h1R2UDRnitxnd2ZneZaXd1d3d4d3d3eHdkJXd6tnd4Z3eaiXd0o3d4and3d3d3d3pId3VIiWZ3h3dpWHd4d3d2iHd2h3dod3djt3dIS3c7Ond2aneVWHdXlXd3d3d3d3RVVmV6VVVlRmd3eHdnd3dnZ3dmZndnZ3d0RndVVXcopnd62XeovHesynd3d3d3d3lWeHM3d3dXV3hniIh4qIh4aIh3iIhneIhWdoghRIgERoiHXIjQPYjXiIiIiIiIiIiIZ4lHZ3hnl3ZmdmaHWGZ2ZmZnh2ZmZ2ZzNmZb1WaLvWa0KWaEVWZu5mZmZmZmZmaXZ3SZOGKXiHeHd3d4Z3eFh3dmh3d3d3dkp3dHandeUnfipHeh2HeaDnd3d3d3d3JFZEMjZEVlNFdDVndkRndURXdVVXdEVXdHtHeO7Hfu7nfmjnfnmne4hXd3d3d3d3g1ZHZWdnZ0R3hyOIh1dohTNohUVYhTRohFZIhsu4jnXojjLojjS4jAEoiIiIiIiImJmJqXeZdlaHd4hndmVnd5h3d1d3dnV3eO53e+znfgC3eEQ3cIY3eLpHd3d3d3d3HnZHPXd3WGl3eFpnd3d3dodndndneGh3d3dnfbUHfmgXcEjncJfncOPHd3d3d3d3dniIhUl3eJd3d2Z3eGeHd2d3d3Z3d2d3dnt3d4WXenQ3eklXfKwndgond3d3d3d3iGd36Wl3iVZ3eWaHeIh3d2h3d3h3dmZ3dnZneXjnfqBndKQ3cuRHcAoXd3d3d3d3eKhmmXiIVkN3d3hndWh3d5d3d2d3d3eHdt6XexB3crtXcHdHfaYnfDp3d3d3d3d3K1d3W2Zod2dnd1lXdnd3dnd3d4Z3d3dnd6c3fkpHe0fncreHfuQnd8EHd3d3d3d3hlaIlnl4iKh3eHdneHl3d3l3eHeHeYaHelWHcjJneGd3d2indmY3dVh3d3d3d3d3end32jZnuWlneKdXeJd3eHp3d2Z3eIh3e3dnekZneERHc2x3ckYnceiHd3d3d3d3aHZ2eZtnZ1R3d4d3dmmHd2R3d3d3domHd0R3dYhneYpHdtgHehTndzuXd3d3d3d3eFd3pnWHlnZ3dXaHd3Z3d3d3d3eHdod3eltnfkendZanfOB3e4BHeFO3d3d3d3d3hmd4hoiHmKl4d4hndXhneIh3eHh3eIaHeVV3dkZ3eWmXd5BXeFB3dneHd3d3d3d3XGeHOmh2h5p2dJdXdoZ3eIh3d3d3d3l3d2dndSdHcp53dFs3dKhHd+iHd3d3d3d3aGZ3aJpnlnV3doaHemiHd2d3d5h3d3iXdzNndrpXfHdHdUXHdUu3eAcHd3d3d3d3lmd3lXaGiIWGd4aXeGh3d4Z3d3d3dnd3eTt3dGe3doLneEPHcOWXcORnd3d3d3d3lol3d2iHiJmHd4h3dXdnd4d3d4h3d4eHeFV3d3JndjQ3dGU3dKmHe9l3d3d3d3d3XIiHTKmHaKqHd5h3dmZ3eIl3d5h3d4h3dmZnckVHdJYndGgXdZ1HemhHd3d3d3d3aIl3WHZ3hmh3d3aHeHdnd3l3d4d3eGeXdzNnd8pnc0qnfrVneOaXcwAXd3d3d3d3llh3h1dneIWHeYd3eHh3d4Z3eHh3d3d3djt3c4eXdJd3c4qHdldnewyHd3d3d3d3lnl3h2mYiph3dneHeId3d3d3d4d3eHlndsiHe4lndXZndJV3coR3dVCHd3d3d3d3ZaZmp6d2d3VnaFZmZ0ZmZmVmZmVmZ4ZmaKimbOl2ZnpGaMZmaKmWaaaWZmZmZmZmiIl2WJZlRlh3eWindIZHd3d3d2d3eIhXeJZ3dgNXdJV3d2qHeEqHd4THd3d3d3d3kLeHkbZXdHdnd3d3dXh3eFh3dod3eIV3d7GndXd3eB4neGwXdmtHfg43d3d3d3d3"],["バルシリーズ／ERL設置","jump-left-arm",2,"l4Znund3R2eXdmVndYhXdolneIeHd4V3d4NHfFRXdzh3ejZneNtndJqHd3d3d3d3d3ZoiHh5iFV3dpmHd6t3dnhHd2WHd3Vnd1dXeHdHekMneqcHeupHdplXd3d3d3d3BGeZeIumuSBHhd6Ih3iYi2WYh5mIiBJ4h8lYiaiYgjZ4jGVIjEmIgwCYiIiIiIiIZndomHeWd1hndoWnd3lXdneXeXhXeHWXdWmXdjuHeXdXcI5HdrDneA4nd3d3d3d3d3d3dnd3d5d3eKZ3eHeHd3eHd3V3d2R3d1NHdTRXelhnenmHfJmHdLxXd3d3d3d3d3d3d3d3d4h3eJZ3d3mHd1mXdoZ3dplnd3ZHeGdHfHcneGUneNcHeZp3d3d3d3d3iIiIiHZ3d4h3eYiHeGmHdoZ3eJaHeGqHdnR3d4WHfdp3cABXfuwndQDXd3d3d3d3d4aHd4Z4d4d3eHdnd4dnd3d3eId3d4d3dXmHd0qHfAp3dy5HcONneEaXd3d3d3d3d3eHZ3d3h3l3eJqHeneHeWeneId3eWd3dnZHdWZHd0hnd1aHeISHdoh3d3d3d3d3d3d3d3d3d9x3eYiHe1Wne3e3eJl3eqdneKZHdKZHeEZ3d2QXdnRXeIRXd3d3d3d3h4h3d3Z3d8yHeBGHd4mXdYhHd3Z3dIqHd0N3eUNHd2d3eCAnd6qXc+7Hd3d3d3d3d3d3d3d3eHd3elo3eHdne2pHeIaHdnl3d6WHd5aHcbiHdQ5neA13fS03d3d3d3d3d3eHZ3eHh2h3d2p3dodneId3eIh3eKV3doaHdoSHdpdnc6N3emRXdldnd3d3d3d3d3d3d3d3d2Z3d1Z3d1R3d4Znd4l3dlRndoeHdZSHdNSHduuHdoqHdzVnd3d3d3d3h3d3d4doZoqHd1Rnd3Znd3h3dmiHd0R3d5c3eGlHdGiHfsbXcCRndu1nd3d3d3d3d3d3d3d3iHd3d4dneHeHdodndpaHdnh3dniHenSHdcDXekeXdw4HcMdHd3d3d3d3ZmZmZ3Z3ZURndTZXdWVXdGVHdkZndkRndVWndM5ndu5ne7qHeEbHeYm3d3d3d3d3d3Zmd3ZmdhF3hTRYhFM4hWQ4hjZohiN4hEWYg0h4hq54juzohn3ohazoiIiIiIiId3ZmZmZnZ0aHZahWZXRWaWeWZkiGZ0JWZa52Zu5mbjfWYePWYWCma+wGZmZmZmZmd2hXd3hndnZ2dJW3d4aXdZWXd2dndmd3eD4netUHfOAHdOUHe603eOHnd3d3d3d3ZmZnZnZnZUNnhTRYhVVYhFRIhkZohlmIiq7oiu7ojJXohWmogkVohRBYiIiIiIiId3d2d3ZndjN3dVZXdXVHdYVHd0V3dzaHeWjXfHnneEjndSfndUe3domXd3d3d3d3d3dmZ2aHiTSHdKtndoRnemmXd0dHeOuHfZ3neIS3cQB3eK5ndpFXd2oHd3d3d3d3d3hnZ3hndnd3dIand4aHdaSXd1hneHZ3fZE3dqdHdTundeDHeqSndYaXd3d3d3d3d3d3Znd3d5d3eJeHeWeXeHeXdml3eH23eX2XeFeHdnCHc5eHdFeHfEBnd3d3d3d3d3eHd3d3d6t3eIp3eImHd3and1V3d5yneYy3eVeXdUKXdBXndiOHeUZXd3d3d3d3iHd3d3d3Z5l3eFaHeGWHdWZXd3tXeduXdzCHdUFndIeHfI43d2J3e4WXd3d3d3d3d3d3d3d3d3d3eUpnd3d3d3Z3dnaHeIdnd4Sndki3dynHebDHenOncCeXd3d3d3d3eIiId4mIiZqHeZiXeZmXeaq3eJmHdop3d2dXdzJnd1JndFdXcyV3dViHd3d3d3d3d3eHd3d3d813eZiHeZqneGend4l3eKxndoVHd3VHdWUndCZndSiHdkVXd3d3d3d3iHd3h4dnZtp3eRKHeWmXdHZHd4R3dpt3dhZ3dWB3drtHfGmXd2Vndr2Xd3d3d3d3d3eHd3d3eHd3eko3d1h3eC1HdmiHd3d3dpaHdcOHdYiXezeHeTlXd0aHd3d3d3d3d3d3d3d3iIeHd4Z3dohnd3dnd5eHdZZXdnNXd1Z3c2hHe2YneNw3esxnd3d3d3d3h4iId3eHd0R3d3V3dmdnd4tnd7uHd3V3d4dXeJtXda6HdHZHelBXdnN3d3d3d3d3h3d3d2Z3ZUV3d5lndnhXeIiXd4WHdgJHdYdndweHe+kncOSXdi6XeuB3d3d3d3d3d3Z3d2d3d4d3dbSHd2h3dnWXd4d3dnd3dliXeCmHdx5XfkDHdtOHfuA3d3d3d3d3"],["バルシリーズ／ERL設置","jump-right-arm",2,"h4ZnqWZ3WGeGd3ZndYhXdplXeHeHd3aHd3RnemRndpV3eTZ3d8yHdrl3d3d3d3d3d3ZoeHh5d0R3dpl3dptndndHd2SHdnVneDlndldnd4FXeaYneJ53dZx3d3d3d3d3FGeZiYumpyBYdt6HdniHemWXd5l3dyOXd6dXeLxncgaXe2RXelaHdwBnd3d3d3d3Z3dnl3eGd2hndpSXdmhnd3aXeHhneHaXc3qXdkmXfVZXcM4Xd9HXdw5nd3d3d3d3d3d3dnd3d5d3d5V3eHeHd3d3dnV3d2Z3d0VXdENXeaV3eHmXe4qXddlXd3d3d3d3d3d4d3d3d3h3d4Z3d2h3eGmHdpd3dphneGhndkdXeaVXd2NHdZw3d3uHd3d3d3d3iIh3d3d3d4h3eIeHd2l3d4d3eIV3d1qXdmR3eKpnfImXcABnfulHeQCXd3d3d3d3d3Z3d3Z3d4d3d4Znd3Z3eGd3d4Z3d4d3dIqHdliXfgpndV4ncOdXd1a3d3d3d3d3d3eHZ3d3d3l3eIqHeHeHeWend5eHd3endle3dFZ3dmVneGV3d1ZneIZ3d3d3d3d3d3d3d3d3d8x3eXiHeVWneHe3dpl3dqfXdojHdVhXc1encmeXdEZ3dDd3d3d3d3d3h3d3d3Z3Z7yHeCKHeZiHdIhXd3aXd4oXdTNHdmine4CHcDaneYeHes1nd3d3d3d3d3d3d3Z3eGd3emlHd3dneGkXdpZ3dnd3dbVHdbNnd4Dnfgm3eQ6HfA1Hd3d3d3d3eHiHd4iHd2h3d1l3dpdnd4h3eIh3eJZ3dmZndjh3dWx3dVtndnWXdWh3d3d3d3d3d3d3d3d3d2Z3dlZ3dmVndoZnd3p3dmVndVd3dFdndU5neL6Xd5dnd0R3d3d3d3d3iHd3dndnZol3d2Vnd3Z3d3d3d2h3d0SHdYZ3cIhnfbdnfWmXdUlHdspHd3d3d3d3d3d3Z4dod2d3dpV3d4Z3dod3dpWHdneHehqHdYtXcOVXfga3fgp3dqN3d3d3d3d3ZWZnZnZnZTNnhCVYhUVYhFU4hjZYhkZoh4dYhr1oiO6YituYi2Zoi4hYiIiIiIiId3Zmd3ZmdxF3hSRYhGQ4hWQohiRohiJoh0RYhsWYiamojtzIjuiIjbhYiIiIiIiIdmZmZnZneCN2ZLtWZYRGamiWZ0hmZlGGaO5maOymbOWmbklWZCdWYLt2ZmZmZmZmd3lnd4l3doeHc4e3d4aXdrWXeFhnd1iHfQl3fkc3eOAnfgCneyKHeIBnd3d3d3d3ZmZmZnZmdVRnhURohlVohVVIh0Zoh1doiu64ju7ojhS4i4RIhEQ4hgJoiIiIiIiId3d2d3d2dzR3dlZndWVXdnVXeEV3ekZnd7WHfufnfkWne1SHeXRnepRnd3d3d3d3eHdmZmd4eFWHdZp3dnRneGiHdFh3eOl3fu7HfgCXcBQHdOmXeFp3crV3d3d3d3d3d3dnd3d3d4d3dYend4eHd5WXd2hneIZ3fdA3flhXcHjncOGHd5RneId3d3d3d3d3d3eHd3h3d5h3eKiHeXineYind4h3eal3d4d3d1V3dQdneGdXd1RXeQTXd3d3d3d3d3eHd3d3d8x3eaqHeaqXeGaneGR3eqx3eLhneYdXdhVXczSHdjOHdmKHd3d3d3d3iId3d3Z3d7l3eFaHeGaHdFVHd6l3edyXdwB3dFhHdEd3eeendTeHena3d3d3d3d3d3d3d3d3d3d3eTpXdnd3d3d3d2d3eWZ3eFd3cMenc5l3dOGHc5d3dH3nd3d3d3d3eIiHd3h3iKqHeamXeoiXeZm3d5eHd2p3d1iHdiNndnVnc3RXeFNXeINnd3d3d3d3d3d3d3d3d+53eamHe4m3eHe3d4h3dqx3d5dndkdXcoVXc1RndGN3dWN3d3d3d3d3h3d3h4Znd9x3eRCHeWqXc3Y3d4Rndr1XdQCXeHdndXtneIaHcmeXfehXd3d3d3d3d3eHd2d3eHd3eys3d1h3eSxXdmiHdog3dNOXd6KXfAxndpeHeFxXcrhnd3d3d3d3d3d3d3d3iIeHd3Z3dodnd3dXd4iHdZZXdkRHdoVndLY3coanc72ndd2Hd3d3d3d3h4iIh3iIdzN3dnV3dWdXd5tXd7uHdnV3d2dndnhndMx3dThndAandIp3d3d3d3d3d3d3d2d3ZTV3d6lndXhXeZmneHZ3dQJndXVXeJNndI2neI4XdeKne053d3d3d3d3d3d3d2d3d3d3dLSXd2h3doWXd4aHdnh3c2uHd0mHeg1XeeRXd7VXeOA3d3d3d3d3"],["バルシリーズ／ERL回収","leg-return",2,"iXaVepWHmrmId5d3eHd3d4eHeHmXd2l3c0aHeldHdHdndTSHc0RXdGZXd3d3d3d3JFiWRZaGZ5l3eIp3eIZ3eJp3eImXeam3dXaHeYpnd1Vnc5W3dVVXdFZ3d3d3d3d3m4eWnMdpVUhmeHaHdod3d3mHdnV3dphHdQNnd4ZXdLmHfSN3coeHeMlnd3d3d3d3F5tJlhpohmZndoZ3d3d3eHd3d3lXenSHdOCndIlne3VXellXeUtHe8RHd3d3d3d3qGamVoWYZleIeJl3doh3eJiHeXeHd4h3dUdnd2ZndmaHdod3dFV3dmZXd3d3d3d3NUemBYeHZXaHdIx3dpp3eYeHeIl3eIqHd2lneHZndnandpeXdXZndmV3d3d3d3d3ZzR1ecdHd5pmdmZ3e3aHd2Z3dohndWl3dTM3enSXc5d3eFhXdnbHeblnd3d3d3d3F6qWVbWkaHWHdqWXeWhnd1p3eGd3dnhnc8SXcnanekiXdHhncLpncZmXd3d3d3d3vcqHeFiIZUaHeHh3eIh3d4h3d5d3dnaHd0dHdWZ3eFWHdoZXdXd3dlZHd3d3d3d3lZqGp3iYiWWIeoiHeIp3eIl3eJl3dohndlp3eFRXdmSHdXZXdWWndmRnd3d3d3d3UUl3iWV2a5d3d5h3dmh3d5d3d2d3dUaHeFYneHSndJhnd2mXdlOHeplXd3d3d3d3lWmVlopXhVlndmhndnd3d1l3eHZ3dYd3calnc4PXeSqndmpnc4qXcKXnd3d3d3d3eJiInamJVEd3d1d3eXeHd2h3d4d3dnaHeTcndGZ3eEZ3dpVXdqlneFhHd3d3d3d3xoiH5ld4l2Z4eXeHeXh3d3l3eHd3dWZndVlnd1Q3d0R3d1Z3eYi3d3Nnd3d3d3d3lol5UgZkjLWIeIl3dXlnd4Z3d2d3dFaXeVUHeHa3dXZnd5uHdzOXeao3d3d3d3d31EeGhmtYpWlnd1lndXh3dnh3d3d3dIl3cZtnc5LndiundVp3cIqncNTHd3d3d3d3MhNVJXU0UjM1dDVXdTRXdTVXdDRHeHNne+u3dtvXfM2XfruXfu2nfNvXd3d3d3d3oUNGMQJGY0VWgzJYh0NohCJohSFYhSNYjceIhajIi86IjomIjO6ojN54iIiIiIiId3Z6oymamKaHZndmZ2Z2Z1VmZ3h2a7iGaO7mZ0s2bgBmYOmGbY0GYAK2ZmZmZmZmqmRXeVaHaHl3d2eHd2d3d7R3dmh3eGlnfg4HfjoHceF3e+DHfpCHfg4Hd3d3d3d3VEVWU2ZEZ3ZVdmZ3dWVndmZndVdXeIRne+andKm3eqtHfIp3frmXe8nXd3d3d3d3pVVHJUZWVXlmc1NndWRndVRndlZXdkVXfMVnc6jHd+5nfVdHe+pXe85Xd3d3d3d3Z1Vpd3mJo3d3ZmZmaXd2Z1Z2Z4d2bHeGZ+7mZm02bgFmYOmWba0WYQKmZmZmZmZmXmRnTWWWWnaHeXaHeIaHeJR3dneHd3hnfg4Hfi0HceN3erDHfnBnfg0Hd3d3d3d3dohohnh3iaiHd4eHd3eHd4d3d3h3dneHd2ZndWaHd2V3dXd3d1d3d2aHd3d3d3d3fXd4fKt3aJqHd3eHd3Z3d4d3d5l3dndndlZndmVndXeHd1hHdUZnd2Znd3d3d3d3Z3doV3eGhVh3d2Z3eIZ3d3l3eId3dlZ3d3VHd3eXd3d3dolneWWXdndnd3d3d3d3eGaFWmd3aIaHeHd3d3d3d5V3dnd3dnh3dXiHdnandlmXdWh3d1mXdIaXd3d3d3d3Z5lqlliImbmId5eHeYeHd4d3d5h3d2l3dUZ3eWZXdWSHdGeHdDZndVVnd3d3d3d3Xoho7pp4nId3e4iHd2Z3eId3d4h3d4eHdFVnd1ZXdkOHdXhndRRndTOHd3d3d3d3iKl2WHWWOCd3eGZ3dIdnd5l3d3d3dmdndxNHdoWHdNuHeyVXdXWXeaiHd3d3d3d3pWd3lndYdYZndXhXd4d3d2iHd4Z3eGaHcuHHc5a3eUh3dVtHdFtnccSXd3d3d3d3d3dptWh4mpiHd3h3d4h3eJiHeHd3eGp3dEaXfWY3dGdndUaXdDRndGZnd3d3d3d3Wtdoh6h2l4V3d4hnd4l3eHh3d2d3eqiXdHWneYx3dzFHdId3djRXdUand3d3d3d3aJd1dph1ZFV3d4iHeGd3d4V3d2iHd6dHdwOHdIZXc+6XfgBHcYiHesiXd3d3d3d3g5Zrg9N4d4Z2eHZ3eHd3d1l3d3Z3eWSXcODncpiXe1kHd003dltXd8SXd3d3d3d3"],["バルシリーズ／ERL回収","air-return",2,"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"],["サイファー／空中2段攻撃","l-rw-lw",0.305,"iHdneoZoeHZneYV3doRHdGNnd2R3d2Zndop3dYmHd4rnd2hndotHcWfXd3d3d3d3h4VmmYdneYaHd3dndnR3dkVXd2Z3eGiHd3iHdZ1XdoxndWxXdmondZZ3d3d3d3d3eWiHNneFY1V2eFNXdYQ3dzGHeK23d2rHdq7XeZpXd2EHc2RHdE6HfGTnd3d3d3d3V4ZYiGdXe2k3eIlnd2dXdkhXdkaneVt3eXmnduqHeqdHesFXemwHeG4Hd3d3d3d3ZnZmeHV3iHVoeHWHd4V3dVVXdmV3dml3dniHdYind3rHd2mHdnxncFjHd3d3d3d3d2ZniHZ2iWV3eHR3d2eHdlZ3d3WHd3Z3dpuHdYxndox3d2t3d2xHdIVnd3d3d3d3hXhneVeFVoRmc1eneHVHdkNneKq3d37Xdpl3eJhndWMXdGI3dk6XfXLnd3d3d3d3WWWGdYZYhYZXZ3hmZYpWZkpmZ0iGaVyGaWmmaLhmbaZGbKCWZ2pWaJ4GZmZmZmZmZnZmhoZ2h3Z3eGR3dnNndYmndXdndmVHdWhndquHd5mndoiHdpxncVfHd3d3d3d3Z2d2d3Z1iKh3eXSXeHSXdXVndXeHd3qHdomHdotnd5pndppXdno3dIVnd3d3d3d3ZXZop2l3aYV2dESHeIRndpu3d2Rndmd3dn3Hd5tHdlM3dkMXdo53fZHnd3d3d3d3Z3aUaHV3dYdHeEh3eTaneFqHeHpXeT1XeWmXeMtnfMY3d9BXdngneb0nd3d3d3d3ZnZmh4d2d3d3eGV3d2fHd3dXd4ZXd4rnd3znd5qndkVHdVVndnOHdlcnd3d3d3d3d3eGd3d2h6h2eIeHeHaHeHaHdmiXeHdnepVHeHVnd1Z3dmR3d3Snd2qXd3d3d3d3VnZ4pnloemdWdGOHd4jnd4UXdFU3dS7neFEHd5AXdY3XeLq3dsaXfoc3d3d3d3d3lWZ2WWaGdXZneEdHeUlney1neDpndqi3ce1XdzSneCmHdluHd6aneLDnd3d3d3d3Zmdnd4d2d1eHd3iHeGZ3eGdneGnnd2nndnlndklHdkVHdkd3dlSnd2xnd3d3d3d3Z3eGd3d3d2Znd3lndnhneHmHd1iHd3R3d4Z3d3and2WndkandTTHeDynd3d3d3d3RnaHh3domGlWdoiXdXRXdUZXeJ7nd2EHd3AndUCndmy3eH7Hd6XXeb4Hd3d3d3d3lWdYd2Z3ZmWGZXR2aHpGaWSWaGqWZ6d2aHU2agTGaAXmZ1nWZKvmZ2nmZmZmZmZmZ3dnZndnd1iHdnpnd3ZXdnu3dWqndodndndXdkNHdkRXdmV3eIS3es23d3d3d3d3Z4eHdnd3dkVnd3pnd4hXdnlXdnZXdml3dneHdlWXdkKXdlSXdna3fXrHd3d3d3d3VneHaHV4l1lXd7l3dWNHdm7nd3EXd0AHd4NXdF7XdmrHeqmXe9K3dm4Hd3d3d3d3hXhZh2iHZ2W3c5SHdoSndqO3eNlnd0KXeQWXeyW3d0mneU5XemvHd1kHd3d3d3d3aGd4VVdnZ3hndnhndWd3eIVndptHdnY3d2Rnd4ZXd7hnerdne5d3e8lHd3d3d3d3Z3d5Znd3ZmdndnlneYdXd5Znd2dHdodnd1h3eGR3dZSHd4mHdtiXeKhnd3d3d3d3d3h2R3WIh3hoeatnd2iXdLWHdAAHdmVHeGh3dGm3eu7Xfuy3fhBnckoHd3d3d3d3d3lmh3lniGindpZ3c6OXdcHHeaGXd6Cnd4GHeKNndtRnfZQ3fJAncidnd3d3d3d3mHioVmmIZql3d3mHdnl3eneHeodnepZXe3NHemFneGQ3dsd3dXd3fnEXd3d3d3d3eHl5Zmh5Zap3d3iHeHqXeJp3eKlndad3dVRnd2J3dmVneKRneJR3d4VHd3d3d3d3uHdmVpmYaJW5e3k3d1uHdFUnc3h3e9qnfJ3XfrqHfqZ3egJHdUAHcGA3d3d3d3d3eIenZ4l4iXt4immIiXSIiqKYiNCoiONYh9NYhMcYglhIgCo4gBCohhDoiIiIiIiImZmImGmpZYh3dXl3eo6HfJpneHNHeIRHeHFXemZ3eqhHfHh3eVRHelAXd3d3d3d3iIhnd3mZZViJdXZndml3eYaneneXeVWXeVZ3fGV3foZXfIV3e2Rnd0NHd3d3d3d3uneGqYdWdarJeYhnfY6XfsyXfbmHeNN3cyNXdBFHcwBXcFd3cnUXcGFHd3d3d3d3iomoh5emiKeniJmYh5hogZ0IgjkIgTgogxc4gwxIgGmIgErIh3ZYiNDoiIiIiIiI"],["サイファー／空中2段攻撃","l-lw-rw",0.305,"modnipdXeKh3epdXeJZXdoR3eZZXeIZnd5dXdmZnd2VXeFSHeHGnentnd3d3d3d3mIZmmadneJdmd5hHd3V3d3hnd4lXd4lneIZndpNndYGHdURneWKnekq3d3d3d3d3SoaHIYdlY1hme0FHdIVndUJ3eIZHeVd3d6QneTzHdpund97HeLDHeo4Hd3d3d3d3Z2dGi0dkbIdFeaJXfDVHfBd3d3Lne2HXeTSXdxDndxfnd1mXfOPHfnDnd3d3d3d3iHdne3VXeWZmeZdXeIVHdXVXeXZneYdneJhnd3dneWVHenRnfINnfcpnd3d3d3d3l3V3mXZnijRmdopHdnQ3eGhXeIlXeYZneKRndpN3doF3d2R3ecOHeqq3d3d3d3d3eVd2J2R0U2hEdYVndWM3d0G3d4dHemNXd7tXdl6nd97Xfu7HfmCndh4Hd3d3d3d3d4dZlmhoiVZod8RndqVnejand4Lne1HneyS3eTHneIS3e6Y3fbAndQQnd3d3d3d3d3Z3eZdmeZd3eZZ3eZZ3d4d3d5h3eJd3eYdnelJneGRHdpZXd5ZnfoMnd3d3d3d3d2d3iGVmirl2eZd3eZWnd3dndpdnd6lnd4JXdmOHdVV3dnWHeLOXeJd3d3d3d3d3hWdmeWdlV6ZVc1eHeWR3c0JneM5Xer6ne63HfIunftiHflZXdiAXcFUHd3d3d3d3anamlnh4pls4jFZYjEhYjDeoipO4irGIirVIiIhIg4c4gyoIhRF4hgDIiIiIiIiIZmVmdoZkd3ZneHZXeId3d5tndmVneVRneWOHd3dndGqndJl3eKpnd4fHd3d3d3d3Z2d2d1VleJhWeYV3eIR3dWNndWRndlZ3d1eHd3yXdnuHd6l3eapnepZ3d3d3d3d3hWVImHhVWaVmc0iHeHendZ13eZxne8uXe4bHenSXeDEndhE3cE5XdZfnd3d3d3d3eHelh3eIl1lIikdYjFlIiphoirVoh6VIhrVYgrg4gmwYgDpIgCtogsk4iIiIiIiIZmVldnZld2Vpd1d3eHiHelZXdVZ3dlRXdmI3d4d3eZunfKqneG13dFqnd3d3d3d3Z2eFZlVld2dHd3SHdnWHdnZnd2eHeFN3eFaHeWlnfZyHe2l3eGxnd3d3d3d3d3d3ZWRYp3dIaoZZdH63earXfrhHeJq3eKd3diGHdTUXdqaXcABHcG6Hd5Xnd3d3d3d3l3iGaGaXlWWJeleHeMh3ddR3dGoXc1wncaSHcmpneDoHdGk3cnqHeM4Xd3d3d3d3ZmVmdmV6ZkWZdWiXd2Zndmd3d2V3d3VndGiHd5mXeLqneHhXdYpXdFind3d3d3d3ZmaGZlV2diOHdmWndnpnd4dneFeXeUaHeGmHenp3eHt3eHt3eEx3d3d3d3d3d3d3VWRnl2ZueZp7d77XeYeHe8t3eVOHdUMnckqnc6V3cwM3clNnc55neYbnd3d3d3d3lmh3aGemdXHndKbXcre3cbR3dEsHcisnclhXdMlHdao3ecSXe5mHfMwXd3d3d3d3ZlV3VVe5ZkaWdVaXdFh3dmeHeGhndWq3dWrHd4q3d3Znd3hndWpndFaHd3d3d3d3VmZ3VVeYZTaod1end3lneImHeWeXeGZ3d4mHd2eHenl3eodnd1pndWdXd3d3d3d3VmaXeHXdmHupeqhXdXhHe2c3dFFHc223dHZXc6RXdmindURnd56HfHHXd3d3d3d3hWhmdlqhZmfjcXvXcYfXcYiHcjo3cmhndYp3eKVnfbZnfLaXeYtXd51Xd3d3d3d3d1qYVEqVhnmGdlaXdVmHeHeHdmjHdmhXdlhXdnhHdnmHdXmXdGuXcnZ3d3d3d3d3Zml4VXypZaqoeFeXeUh3eXindoVndZdndWl3dWhndnhnd3l3dGlndHc3d3d3d3d3mGuXVoq4uIW4e3EHdWondmtnclTXdGNXeGl3daeXd3Q3d1VXeo6neoDHd3d3d3d3ZWpldYwmZn4ldT5HdFZ3codndZlXdp5Hel1He5w3erWHepTHdmpXdH53d3d3d3d3mNybpoqJhbpWdWp3dWmneXmndZp3dZynd3q3dlandkNXczV3dVCHdGMXd3d3d3d3eLp7d+x7hZppdWpndm2XdmendoiHdIyXdHtndnh3dGRHc3Z3dFNXc1JXd3d3d3d3ueyY2IpCpgSWenR3eGmXcYjXd0V3dEOHd1UneYIXdVhneMene3VHeYYnd3d3d3d3aLGMJ+BeJ+BJZnc2ZnZmaW0Gblt2aZm2aIu2bCx2Z2HmZ2XmZUmmZVDmZmZmZmZm"],["サイファー／SLC","flight-slc",0.428,"d2ZmdlZlZVVmd3iHc0NHd4Zne7unecune8qneoh3eBBXdhFnfojnemand3d3d3d3d2dWZ1VXZ2dmd4hndod3eZl3ebp3eaqHeamXeKmHdDJndBNXfCLHfJnXd3d3d3d3iJiIZmiHd3ZncgE3cgEncAAnd1IHd4uneZVXfKyneM2nc8xXfofne2bHd3d3d3d3d3d3ZpeHaId3daaHdZl3elqnd2endmhXeGh3eVVXfhsHfsMnerRHfmcHd3d3d3d3d2ZmdmZlZUVWeGeHcyI3dFRXfLuXe823eauneqiHdgFXdzFnfojnemand3d3d3d3d2dmeFZnd2Zmd2Znd2Z3eHd3eJh3eamXeJqHeZmXczNHdiJnfDPXfJnHd3d3d3d3iYh4ZniHd2Z3cgE3cQAnciBHdTMHd4iHdXd3e9qHfO7Hc5pXfnbnfHfHd3d3d3d3h2d3d4eGaIhndYl3dXp3dmnHd1fHdUlndnl3dnV3fjkHesInenhHfncHd3d3d3d3d3dmd3ZmZUVWeHeHdCE3czJXe8uXe7yneruneqqndxFXdiFXfojneWand3d3d3d3h2dmaGdmdmZmdmVneGZ3eHd3eId3epiXeZmHeImHdTNXdjNXfTPnfZnXd3d3d3d3iamIZmd3eGaHcgA3cQAHczJXczQXdmRXd4qneKdnfe63dZtnfmbne3bHd3d3d3d3eHd2eXZ2eGd3d2p3dGp3dWjHdmfHdleHdllndpWXfmgHe9EHeWg3flkHd3d3d3d3Z3dmZ3ZWZVVWeHd3dUNHdmV3eamHeomHeZuneIindyFndkRnfYjneGaHd3d3d3d3hnZnd3dmdmZmdmZnd3Z3eHd3eHd3eJiHeIiHd4iHdTNXeGV3fTPXeZmnd3d3d3d3ial4dWeHh1V4chE3dDInd2V3dFZHdlRXeIq3dYdXfO6XdGdHfnfneWand3d3d3d3hohmeWZ2aHh3d3p3dmmHdneXdnendmeHdllnd5iHfkoHd8JXdKWXeIVHd3d3d3d3VVVnd3Z3mrqpdmZXeJl3eImXdUVndVRXdVVndVVnd3eHec2XdXdXdVVnd3d3d3d3dnZ4d4d3dmZndmZ3d3d3dnd3d2aHdmZndmZndlZnd4lne7vHdnZnc3c3d3d3d3d3Z3d3d3d2VENWeIh3eqqXeqqXeaq3eIiHd3d3dnd3dWZXdgBXdlVndHZHd3d3d3d3dod2eHdnd4iHd3h3eGZ3d3ZXd3dHeIaHd4Z3d4dneGl3cWfXcVnXcFnnd3d3d3d3ZmaZh3eJiamZeJh3eJqnd3h3dERndERHdURHdndnd+6HeKqXcEQHdJpHd3d3d3d3dmZ3dWZ3dWdnd4h3dnh3dWd3dmZ3dlZndmVndmZnfd7XdKlXcd0Xc0Q3d3d3d3d3REVlVWZWaYdmfu7HerzHeauHearHeHd3d2ZndTRncwBHftzXcGYHdplXd3d3d3d3aWl3doh4d3d3eFVneGV3d4ZHd4dHeJZ3eIZ3d0pncODneQ5neFh3crPXd3d3d3d3iHiZh4iqiImId5h3eru3eIl3dERndENXdURHdWZXeO6Xd6qHcEQHdZlHd3d3d3d3Z3iIdYh3d4mHd3mHd3iHdmeHdmZ3dVVndlVndmZnfN23d7t3cbsHdEQ3d3d3d3d3VVVmeJh3Z5l3be62a83WaqyGaZrGZ3d2Z2ZmZUV2YgA2bZjGYHYGZZlGZmZmZmZmdWl2ZXh3d3h3eXV3eYR3d4ZHd4c3eJZ3eIZ3eGlncNLndx2HeCxnc3fHd3d3d3d3iJmIeIiHd4h3dnZne7y3eZqHdERndERXdURHdERXd82Hd8x3cHcHdYlXd3d3d3d3eImYiJiYiZmYd4iHd3d3dmZ3dlZ3dVVndlVndlVneJqHeKqHcbsHc1Y3d3d3d3d3hlZ1q4Z3h6yHasymbd7Wa72maZrGZ3d2ZmZmZlZ2YgA2alSWYJkGY2Y2ZmZmZmZmaXWJdldphXV3eIRneXV3eIU3d4c3eJZ3eIZ3eHhncabXcWnneId3dIend3d3d3d3iZmHiImIeHd3dVZneryneqqndERHdERXdVRXdXZndpl3drt3c4gndndnd3d3d3d3aImoiZioipioeZeXd4eHdmZndmZndVVndlVnd3d3doh3eZmXdJk3c1Ynd3d3d3d3d2eHmYd3iIiIaLyma962bMzGaZm2Z3d2ZmVWZTRmZTNmZSFGYpkmY2cmZmZmZmZmh4V3lmZ3hmaHdmaHeYVneJVXd4dXeIaHd4aHdYeXdlmXcljnd6SXdHind3d3d3d3"],["ライデン／レーザー","rapid",0.311,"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"],["ライデン／レーザー","slant-fast",0.317,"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"],["ライデン／レーザー","wide",0.305,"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"],["ライデン／レーザー","slant",0.305,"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"]]};
 if(!spec||!refs.size)return null;
 const actors=new Set([...refs.keys()].map(machineKey)),g=poseFeatures();
 // Keep same-actor competing poses for the veto even if disabled.
 const pool=spec.items.filter(item=>actors.has(machineKey(item[0]))).map(([move,kind,minimum,code])=>
  ({move,kind,minimum,ref:g.decode(code,spec.mask)}));
 if(!pool.some(p=>refs.has(p.move)&&p.minimum<1))return null;
 const grapple='ドルドレイ／投げ';
 const joint=refs.has(grapple)&&typeof verifyShape==='function';
 // The two Affarmds share the kick motion. The self name is mandatory
 // and selects the candidate before scoring. A common timing profile
 // may corroborate it, but never supplies a name or an alternative move.
 const kicks=['アファームドBT／ライダーキック','アファームドC／ライダーキック'];
 const rider=actors.size===1&&typeof verifyShape==='function'&&kicks.find(m=>refs.has(m));
 const twin=rider&&spec.items.find(([m])=>m!==rider&&kicks.includes(m));
 const timing=twin&&g.decode(twin[3],spec.mask);
 const airDrill='ドルドレイ／空中ドリル特攻';
 const drill=refs.has(airDrill)?drillGeometry():null;
 function groundRush(rows,k){
  const approach=rows.slice(k-8,k+4).map(r=>drill.frame(cache.read(r.raw).gray));
  return drill.grounded(approach,8);
 }
 const memo=new WeakMap(),phases=new WeakMap();
 function frame(row){
  if(!memo.has(row.raw)){
   const input=cache.read(row.raw);
   const views=[g.frame(input),g.frame(input,.77)];
   if(joint)views.push(g.frame(input,.77,2));
   memo.set(row.raw,views);
  }
  return memo.get(row.raw);
 }
 function inspect(rows,k,frames){
  const key=rows[k].raw,previous=phases.get(key);
  // A reused frame object can acquire different neighbours after seek or
  // resampling. A match is reused only when the complete window agrees.
  if(previous&&previous.context.every((x,j)=>x.deref()===rows[k-8+j].raw))return previous.result;
  let result=null;
  for(const [index,views] of frames.entries()){
   const q=g.describe(views,k,spec.mask);
   if(q.sum<2.3)continue;
   let top=-1,other=0,fit=null,best=null;
   for(const p of pool){
    const s=g.score(q,p.ref);
    if(s.a>top){
     if(best&&best.move!==p.move)other=Math.max(other,top);
     fit=s;top=s.a;best=p;
    }else if(p.move!==best?.move)other=Math.max(other,s.a);
   }
   if(!best||!refs.has(best.move)||index>1&&best.move!==grapple)continue;
   let score=poseAccept(fit.a,fit.pre,fit.post,q.sum,top-other);
   // The camera looks down as the opponent is lifted. In a wide view
   // the grip can be one vertical bin lower. Demand agreement of the
   // body pose, the lift, and two distinct motion sequences at that time.
   if(joint&&best.move===grapple&&index>0&&(index===2||score<best.minimum)){
    if(fit.a<.19||fit.pre<.11||fit.post<.155||top-other<.115||
       !verifyShape(grapple,rows[k].t,.39,.36,1.01,.078))continue;
    score=Math.max(score,best.minimum);
   }
   if(timing&&best.move===rider&&score<best.minimum&&top-other>=.15&&
      fit.a>=.18&&fit.pre>=.17&&fit.post>=.15){
    const swing=g.score(q,timing);
    if(swing.a>=.19&&swing.pre>=.16&&swing.post>=.15&&
       verifyShape(rider,rows[k].t,.30,.25,1.01,.08))score=best.minimum;
   }
   if(score<best.minimum)continue;
   if(best.move===airDrill&&groundRush(rows,k))continue;
   if(best.kind==='wide'&&!poseSpread(rows,k,cache))continue;
   if(best.move==='バルシリーズ／ERL設置'&&!poseRelease(rows,k))continue;
   if(best.move==='エンジェラン／氷結ショット'&&!iceHull(rows,rows[k].t))continue;
   if(result&&result.move!==best.move){result=null;break}
   if(!result||score>result.quality)result={move:best.move,quality:score};
  }
  phases.set(key,{context:rows.slice(k-8,k+9).map(r=>new WeakRef(r.raw)),result});
  return result;
 }
 function scanPose(rows){
  if(rows.length<14)return null;
  const list=rows.slice(-40),end=list.at(-1).t;
  const frames=joint?[[],[],[]]:[[],[]];
  for(const r of list){
   const f=frame(r);
   for(let j=0;j<f.length;j++)frames[j].push(f[j]);
  }
  let winner=null;
  for(let i=list.length-7;i>=6;i--){
   if(end-list[i].t>1.015)break;
   let item;
   if(g.window(list,i))item=inspect(list,i,frames);
   else{
    const ids=alignPose(list,i);
    if(!ids)continue;
    item=inspect(ids.map(j=>list[j]),8,frames.map(view=>ids.map(j=>view[j])));
   }
   if(!item)continue;
   if(winner&&winner.move!==item.move)return null;
   if(!winner||winner.quality<item.quality)winner={...item,at:list[i].t};
  }
  if(winner)return {move:winner.move,at:winner.at,side:'self',score:Math.min(.94,.69+winner.quality*.29)};
  return null;
 }
 // Check a proposed jet/swing event against the measured body motion.
 // Require the build-up AND the kick to align on the same time grid,
 // including an advantage over the other poses for this character.
 scanPose.supportsKick=(rows,move,t)=>{
  const target=pool.find(x=>x.move===move);
  if(!target)return false;
  for(let i=rows.length-8;i>=7;i--){
   if(rows[i].t<t-.22)break;
   if(rows[i].t>t+.22)continue;
   const ids=alignPose(rows,i);
   if(!ids)continue;
   const frames=ids.map(j=>frame(rows[j]));
   for(const scale of [0,1]){
    const q=g.describe(frames.map(f=>f[scale]),8,spec.mask);
    if(q.sum<2.3)continue;
    const v=g.score(q,target.ref);
    if(v.a<.18||v.pre<.11||v.post<.13)continue;
    if(pool.every(p=>p.move===move||g.score(q,p.ref).a<=v.a-.11))return true;
   }
  }
  return false;
 };
 return scanPose;
}
// House is announced at the paired leg launch. The later ring stack may
// be off camera, and the player can already be dashing in another direction.
function houseMotion(){
 const g=poseFeatures(),dims=g.dims;
 function frame(gray,scale){
  const v=new Float32Array(dims);
  // Eight columns. The low strip holds the horizontal arms and folded
  // body. The upper strip measures the paired rising launch. No HUD cells.
  for(let y=34;y<=61;y++){
   if(y>=46&&y<=51)continue;
   const row=y<46?((y-34)>>1):6+((y-52)>>1);
   for(let x=36;x<=75;x++){
    if(y<45&&(x<43||x>68))continue;
    const col=Math.floor(4+(x-55.5)/(5*scale));
    if(col<0||col>=8)continue;
    const i=112*y+x,k=row*8+col;
    const dy=gray[i+112]-gray[i-112],dx=gray[i+1]-gray[i-1];
    v[k]+=Math.abs(dy);v[k+96]+=Math.abs(dx);v[k+192]+=dy;v[k+288]+=dx;
   }
  }
  for(let k=0;k<dims;k+=96){
   let sum=0;
   for(let j=0;j<96;j++)sum+=v[k+j]*v[k+j];
   const s=1/Math.max(800,Math.sqrt(sum));
   for(let j=0;j<96;j++)v[k+j]*=s;
  }
  return v;
 }
 function describe(a){
  const v=new Float32Array(g.size);
  for(let n=0;n<a.length;n++)v.set(a[n],n*dims);
  return g.center(v);
 }
 function time(rows,i){
  if(i<3||i+3>=rows.length)return;
  const ids=[],t=rows[i].t;
  let j=Math.max(0,i-6),count=0;
  for(let k=-4;k<=4;k++){
   const at=t+k*.05;
   while(j+1<rows.length&&Math.abs(rows[j+1].t-at)<Math.abs(rows[j].t-at)-1e-6)j++;
   // A cut immediately before the crouch can remove just the oldest frame.
   // The shorter test never reads that position.
   if(Math.abs(rows[j].t-at)>.043&&!(k===-4&&i===3))return;
   if(j!==ids.at(-1))count++;
   ids.push(j);
  }
  if(count<8||ids[4]!==i)return;
  return ids;
 }
 // A dash can cut off the long posture. In that case require a much
 // closer match to the brief, paired change just above the ground.
 function launch(gray,scale,dy=0){
  const v=new Float32Array(384);
  for(let y=52;y<=59;y++)for(let x=44;x<=67;x++){
    const i=112*(y+dy)+x,u=gray[i+1]-gray[i-1],d=gray[i+112]-gray[i-112];
    const col=Math.floor(4+(x-55.5)/(3*scale));if(col<0||col>=8)continue;
    const k=(y-52)*8+col;
    v[k]+=Math.abs(u);v[k+96]+=Math.abs(d);v[k+192]+=u;v[k+288]+=d;
  }
  const z=1/Math.max(550,Math.sqrt(v.reduce((s,x)=>s+x*x,0)));
  return v.map(x=>x*z)
 }
 const conf=[[1,0],[.77,0],[.77,-1],[.77,1]];

 function takeoff(a){return describe([1,1,2,2,3,4,5,5,6].map(i=>a[i]))}
 // Measure thin ridges independently on each plane, then discard the
 // channel index. A permutation of channels gives an identical response.
 // Each row has already passed through the playfield mask.
 function ridgeField(raw){
  const v=new Float32Array(36*28);
  let k=0;
  for(let y=36;y<=63;y++)for(let x=38;x<=73;x++){
   let best=0;
   const i=4*(y*112+x);
   for(let j=i;j<i+3;j++){
    const p=raw[j];
    const d=Math.max(p-(raw[j-8]+raw[j+8])*.5,y<=61?p-(raw[j-896]+raw[j+896])*.5:0);
    best=Math.max(best,p*d/255);
   }
   v[k++]=best;
  }
  return v;
 }
 function norm(v,min=1){
  let sum=0;
  for(let i=0;i<v.length;i++)sum+=v[i]*v[i];
  const z=1/Math.max(Math.sqrt(sum),min);
  for(let i=0;i<v.length;i++)v[i]*=z;
  return v;
 }
 // Only the transient part of a narrow arc matters. Pool the two
 // emission samples and compare to *both* sides in time.
 function slideArc(a){
  const [p,b,c,d,e,f]=a.slice(3,9);
  const u=new Float32Array(c.length),v=new Float32Array(c.length);
  for(let j=0;j<u.length;j++){
   const z=Math.max(0,Math.max(c[j],d[j])-.5*Math.max(p[j]+b[j],e[j]+f[j])-12);
   u[j]=z*Math.sqrt(z);
  }
  let total=0;
  for(let i=0;i<u.length;i++){
   v[i]=u[i]+.5*((i%36?u[i-1]:0)+(i%36<35?u[i+1]:0)+(u[i+36]||0)+(u[i-36]||0));
   total+=v[i];
  }
  total/=v.length;
  for(let i=0;i<v.length;i++)v[i]=(v[i]-total)*(i<12*36?.75:1);
  return norm(v,380);
 }
 function arcScore(a,b,dx=0){
  let score=0;
  for(let y=0;y<1008;y+=36)for(let x=Math.max(0,-dx);x<Math.min(36,36-dx);x++)
   score+=a[y+x+dx]*b[y+x];
  return score;
 }
 function decodeArc(text){
  const bytes=atob(text),v=new Float32Array(1008);
  if(bytes.length!==504)throw Error('Invalid arc profile');
  for(let j=0;j<v.length;j+=2){
   const n=bytes.charCodeAt(j/2);
   v[j]=(n>>4)-4;v[j+1]=(n&15)-4;
  }
  return norm(v);
 }
 // A moving leg changes a cluster of neighbours, even on an opposite
 // paint scheme. Keep its location and progression, never its colour.
 function slideStep(a,b){
  const v=new Float32Array(384);
  for(let y=34;y<62;y++){
   if(y>=47&&y<=50)continue;
   const start=((y-(y<47?34:38))>>1)*32;
   for(let x=40;x<72;x++){
    let peak=0;
    const k=4*(112*y+x);
    for(let i=k;i<k+3;i++){
     const d=Math.abs(a[i]-b[i])+Math.abs(a[i-4]-b[i-4])+Math.abs(a[i+4]-b[i+4]);
     if(d>peak)peak=d;
    }
    v[start+x-40]+=peak;
   }
  }
  return norm(v,250);
 }
 function slidePath(raw,step=slideStep){
  const frames=[];
  for(let j=1;j<9;j++)frames.push(step(raw[j],raw[j-1]));
  return describe([frames[0],...frames]);
 }
 return {frame,launch,conf,takeoff,describe,time,score:g.score,decode:g.decode,
  slideStep,slidePath,ridgeField,slideArc,arcScore,decodeArc};
}
function houseMatcher(refs,cache,encoded){
 const move='バルシリーズ／ハウス';
 if(!refs.has(move)||!encoded)return null;
 const g=houseMotion(),mean=g.decode(encoded.slice(0,2304)),short=g.decode(encoded.slice(2304,4608)),memo=new WeakMap(),history=new WeakMap();
 // Per-direction averages of temporal gradients preserve the tilted
 // torso even if one side of the ring is cropped. Never emit a direction.
 const slides=[];
 for(let k=4608;k<encoded.length;k+=2976)
  slides.push({movement:g.decode(encoded.slice(k,k+2304)),arc:g.decodeArc(encoded.slice(k+2304,k+2976))});
 function read(row){
  if(!memo.has(row.raw)){
   const {gray}=cache.read(row.raw);
   const parts=[g.frame(gray,1),g.frame(gray,.77),...g.conf.map(([s,dy])=>g.launch(gray,s,dy))];
   parts.gray=gray;parts.raw=row.raw;
   if(slides.length)parts.ridge=g.ridgeField(row.raw);
   memo.set(row.raw,parts);
  }
  return memo.get(row.raw);
 }
 // Look for the same movement on both sides, at increasing distance
 // from the spine. Only a simultaneous change in both arms can support
 // the arch. An isolated ring on another player is insufficient.
 function folded(g){
  const y0=52;
  let a=0,b=0;
  for(let y=0;y<=6;y++){
   const d=6-Math.floor(y*.56);
   const left=(y0+y)*112+55-d,right=left+2*d+1;
   const v=(i,o)=>.5*(g[i]+g[i+o])-.25*(g[i-2*o]+g[i-3*o]+g[i+3*o]+g[i+4*o]);
   a+=v(left,1);b+=v(right,-1);
  }
  return Math.min(a,b)/7;
 }
 function loop(g,before,after){
  let arc=0,wing=0;
  for(const side of [-1,1]){
   let q=0,m=0;
   for(let x=3;x<=11;x++){
    let y=52+Math.round((x-4)*.357),i=(x+.5)*side+55.5+112*y;
    let p=Math.max(g[i],g[i-112],g[i+112]);
    q+=Math.min(p-before[i],p-g[i+224]);
    let k=51*112+(x+4.5)*side+55.5;
    m+=Math.max(after[k],after[k+112],after[k+224])-before[k+112];
   }
   if(side===-1){arc=q;wing=m}else{arc=Math.min(arc,q);wing=Math.min(wing,m)}
  }
  return [arc/9,wing/9];
 }
 function mirror(a,b,x0,x1,y0,y1){
  let best=0;
  for(let y=y0;y<=y1;y++)for(let d=x0;d<=x1;d++){
   const left=y*112+55-d,right=y*112+56+d;
   let q=0;
   for(let dx=0;dx<2;dx++){
    const p=left+dx,j=right-dx;
    const v=(i,s)=>Math.max(a[i]-b[i],a[i+s]-b[i+s]);
    q+=Math.max(0,Math.min(v(p,-1),v(j,1)));
   }
   if(q>best)best=q;
  }
  return best*.5;
 }
 function cross(g,p,n,last,y0=59){
  let x=mirror(g,p,7,11,30,44),y=mirror(n,p,14,20,15,23),z=mirror(last,n,19,26,12,23);
  let l=1e3;
  for(const sign of [-1,1]){
   let m=0;
   for(let y=y0;y<=61;y++){
     let s=0;
     for(let x=10;x<=15;x++){const h=y*112+55.5+(x+.5)*sign; s+=g[h]-(g[h-224]+g[h+224])*.5}
     m=Math.max(m,s/6);
   }
   l=Math.min(l,m)
  }
  return [x,y,z,l];
 }
 // Reject the short-lived italic hit banner from the launch band.
 // The widths differ for 4:3 and widescreen. Only stroke edges are used.
 function printed(g){
  for(const [y0,start,scale] of [[53,42,1],[51,46,.75],[52,46,.75],[53,46,.75]]){
   let sum=0,strong=0;
   for(const x of [1,7,12,19,27,31]){
    let v=0;
    for(let j=0;j<4;j++){
     const k=112*(y0+j)+Math.round(start+(x-j*.69)*scale);
     const z=Math.max(g[k],g[k-1],g[k+1]);
     const offset=Math.round(3*scale);
     v+=z-.5*(g[k-offset]+g[k+offset]);
    }
    sum+=v;strong+=Number(v>=175);
   }
   if(strong>=4&&sum>1330)return true;
  }
  return false;
 }
 // At steep angles the two emissive loops cross on the screen. Detect
 // their sloping inner edges and expanding outer edges on both sides.
 function verge(a,b,x,y){
  const i=112*y+x;
  return Math.min(a[i]-b[i],a[i]-.5*(a[i+224]+a[i-224]));
 }
 function archCue(g,p,n){
  let best=0;
  for(let tier=0;tier<=2;tier++){
   let a=Infinity,b=Infinity;
   for(const sign of [-1,1]){
    let f=0,s=0;
    for(let d=1;d<=10;d++){
     const x=55.5+(d+.5)*sign,y=51+tier+Math.round(.33*d);
     f+=Math.max(verge(g,p,x,y),verge(g,p,x,y+1));
     const r=x+2*sign;
     s+=Math.max(verge(n,p,r,y-1),verge(n,p,r,y),verge(n,p,r,y+1));
    }
    a=Math.min(a,f/10);b=Math.min(b,s/10);
   }
   best=Math.max(best,Math.min(a,b));
  }
  return best;
 }
 function pairedTip(g,p,n){
  let best=0;
  for(let h=57;h<=60;h++){
   for(const d of [3,4]){
    let side=Infinity;
    for(const sign of [-1,1]){
     let v=0,w=0;
     for(let step=0;step<=4;step++){
      const y=h+step-2,x=55.5+sign*(d+.5-Math.abs(step-1)*.75);
      const k=112*y+Math.round(x),t=112*y+Math.round(x+sign*2);
      v+=Math.max(g[k]-p[k],g[k+sign]-p[k+sign]);
      w+=Math.max(n[t]-p[t],n[t+sign]-p[t+sign]);
     }
     side=Math.min(side,v/5,w/5);
    }
    best=Math.max(best,side);
   }
  }
  return best;
 }
 function burst(a,b){
  let max=0;
  for(let dx=-9;dx<=9;dx+=3){
  let sum=0;
  for(let y=52;y<=58;y++)for(let x=52+dx;x<60+dx;x++){
   const k=y*112+x;sum+=Math.max(0,a[k]-b[k]);
  }
  max=Math.max(max,sum/56)
  }
  return max
 }

 function wideLaunch(a,i){
  const p=a[i-1],c=a[i],n=a[i+1],l=a[i+2];
  if(printed(c)||printed(n)||printed(p))return false;
  const [arc,wide]=loop(c,p,n);
  const strong=folded(c)>78&&folded(p)>70;
  const arched=arc>=18&&wide>=47;
  const crossed=arc>13&&wide>25;
  if(!strong&&!arched&&!crossed)return false;
  const [x,y,z,t]=cross(c,p,n,l,55);
  if(strong&&x>80&&y>70)return true;
  const onward=Math.max(y,z);
  if(arched&&x>=30&&onward>=70&&t>58&&
     Math.max(burst(l,p),burst(a[i+3],p))>36&&archCue(c,p,n)>=30)return true;
  return crossed&&t>83&&x>40&&onward>15&&onward<x&&burst(l,p)>85&&pairedTip(c,p,n)>85;
 }
 function blades(g,p){
  // A very low, flat, expanding arc. Require arrival from below
  // together with a large gap above the crest.
  let length=0,sym=0,abrupt=0;
  for(let d=0;d<23;d++){
   const a=55-d,b=56+d;
   let best=0;
   for(let y=58;y<=63;y++){
    const l=112*y+a,r=112*y+b;
    const d1=g[l]-p[l],d2=g[r]-p[r];
    const now=Math.min(d1,d2,g[l]-g[l-336],g[r]-g[r-336]);
    if(now>best)best=now;
   }
   if(best>=35)length++;
   if(best>=60)abrupt++;
   sym+=best;
  }
  return [length,abrupt,sym/23]
 }

 function departures(g,p,from,to,top,bottom){
  let peak=0;
  for(let y=top;y<=bottom;y++)for(let d=from;d<=to;d++){
   let sum=0;
   for(let h=0;h<3;h++)for(let w=-1;w<=1;w++){
    const a=(y+h)*112+55-d-w,b=(y+h)*112+56+d+w;
    const l=g[a]-p[a],r=g[b]-p[b];
    sum+=l*r>0?Math.min(Math.abs(l),Math.abs(r)):0;
   }
   peak=Math.max(sum/9,peak);
  }
  return peak;
 }

 // For an upward view, measure the new movement rising on either side
 // and the change in the lower strip. The thin paired rim can be the
 // only visible part of the launch when the body falls out of view.
 function searchLift(a,i){
  const p=a[i-1],old=a[i-2],g=a[i],n=a[i+1],l=a[i+2],b=a[i+3];
  const horizon=(plane,previous)=>{let drift=0;for(let y=52;y<=61;y++)for(let x=35;x<=76;x++)drift+=Math.abs(plane[y*112+x]-previous[y*112+x]);return drift/420};
  const calm=horizon(p,old),prior=horizon(g,p),effect=horizon(n,g),rise=horizon(l,n);
  const [w,h,c]=blades(n,g),[w2,h2,c2]=blades(l,n);
  const departure=horizon(b,l);
  const sky=calm<=2&&prior<2&&effect<=4&&rise+departure>11;
  const up=calm<=17&&prior<23&&effect<13&&rise>=28&&(h2>=10&&c2>80||rise>85&&calm<2&&prior<3);
  const open=w>=12&&h>=10&&c>48&&effect>=18&&effect<48&&prior>=14&&prior<40&&rise<53;
  if(!sky&&!up&&!open)return;
  const m=departures(n,p,20,50,33,44),u=departures(l,p,30,51,18,38),later=departures(b,n,28,51,11,32);
  // At a steep angle the body stays out of sight while the legs
   // separate. A reflecting screen expands across the centre as well.
   const clearCentre=sky&&departures(l,p,6,12,34,43)<28;
   return clearCentre&&m>56&&u>=35&&later>33||up&&m>20&&u>=20||open&&m>83&&u>74&&later>128;
 }
 function splitLegs(a,i){
  const p=a[i-1],c=a[i],n=a[i+1],l=a[i+2];
  if(folded(c)<57||folded(p)>30||printed(c))return false;
  const [x,y,z,t]=cross(c,p,n,l);
  const [,w]=loop(c,p,n);
  const s=mirror(n,p,7,13,27,44);
  const u=mirror(l,p,12,22,12,26);
  const v=mirror(a[i+3],n,19,27,11,22);
  if(Math.min(x,s)>=30&&w>=40&&t>=17&&Math.max(y,z,u,v)>=17)return true;
  return false;
 }
 // The player may dash immediately after the first complete
 // ring. Track paired ridges around the centreline, then the two legs
 // moving away from it. A horizontal arm without the crossing is common.
 function shortRims(a,i){
  const p=a[i-1],g=a[i],n=a[i+1],l=a[i+2],b=a[i+3];
  function ridge(f,x,y,dx,dy){
    let lo=255;
    for(let s=-1;s<=1;s+=2){
      const k=y*112+55.5+(x+.5)*s,j=dy*112+dx*s;
      lo=Math.min(lo,f[k]-(f[k-j]+f[k+j])*.5);
    }
    return lo;
  }
  function outer(f){
    let v=0;
    for(let d=8;d<=15;d++){
      let peak=0;
      for(let y=57;y<=62;y++)peak=Math.max(peak,ridge(f,d,y,0,1),y<62?ridge(f,d,y,0,2):0);
      v+=peak;
    }
    return v/8;
  }
  const span=outer(n);
  if(span>70){
    // A pair of tilted loops closes into an X. Check for a simultaneous increase
    // in the contrast of both outer edges.
    let crossing=0;
    for(let h=53;h<=55;h++){
      let v=0;
      for(let j=0;j<6;j++){
        const d=Math.max(0,Math.round(4-.16*j*j));
        v+=Math.max(ridge(n,d,j+h,3,0),ridge(n,d-1,j+h,3,0));
      }
      crossing=Math.max(crossing,v/6);
    }
    let crest=0;
    for(let h=52;h<=56;h++){
      let s=0,v=0;
      for(let d=0;d<=13;d++){
        const y=h+Math.floor(d*.375);
        if(d>=3&&d<=8)s+=Math.max(ridge(g,d,y,0,2),ridge(g,d,y+1,0,2));
        v+=Math.max(ridge(n,d,y-1,0,2),ridge(n,d,y,0,2));
      }
      crest=Math.max(crest,Math.min(s/6,v/14));
    }
    if((crossing>100||crest>68)&&span>outer(p)+18&&!printed(n))return true;
  }
  // The circular effect can be obscured by an impact flash. Verify
  // the paired upward trajectories over three consecutive positions.
  function peak(q,prev,lo,hi,top,bottom){
    let best=0,d=0,h=0;
    for(let y=top;y<=bottom;y++)for(let x=lo;x<=hi;x++){
      const j=y*112+55-x,o=y*112+56+x;
      if(q[j]-prev[j]<25)continue;
      const bright=t=>Math.min(q[t]-prev[t],q[t]-(q[t-4]+q[t+4]+q[t-336]+q[t+336])*.25);
      for(const shift of [0,2,-2,1,-1]){
        if(q[o+shift]-prev[o+shift]<25)continue;
        let v=0;
        for(let dy=-112;dy<=112;dy+=112)for(let dx=-1;dx<=1;dx++)v+=Math.min(bright(j+dy-dx),bright(o+dy+dx+shift));
        if(v>best){best=v;d=x;h=y}
      }
    }
    return [best/9,d,h];
  }
  const [v,d,h]=peak(n,p,11,19,20,37);
  if(v<55)return false;
  const [u,e,y]=peak(l,n,15,25,11,25);
  if(u<20||e-d<4||h-y<6)return false;
  const [z,f,w]=peak(b,l,19,32,10,22);
  if(z<55||f-e<4||y-w<4||h-w<13)return false;
  if(u>60&&Math.min(v,z)>65||span>85&&u>22)return true;
  return false;
 }
 function doubleRise(a,i){
  const p=a[i-1],g=a[i],n=a[i+1],l=a[i+2],b=a[i+3];
  // When the body leaves the lower edge, use the two projectiles only
  // if both are visible diverging on matching, fast upward arcs.
  let still=0,visible=0;
  for(let y=52;y<60;y++)for(let x=38;x<=73;x++){const j=y*112+x;still+=Math.abs(g[j]-p[j])+Math.abs(n[j]-g[j]);visible+=Math.abs(l[j]-n[j])}
  if((still>288*4||visible<288*16))return false;
  function branch(q,prev,d,dy,lo,hi){
    const sides=[];
    for(const sign of [-1,1]){
      let m=0,px=0,py=0;
      for(let x=d;x<=dy;x++)for(let y=lo;y<=hi;y++){
        const j=112*y+55.5+(x+.5)*sign;
        if(q[j]-prev[j]<32)continue;
        let v=0;
        for(let h=-1;h<=1;h++)for(let w=-1;w<=1;w++){
          const k=j+h*112+w;
          v+=Math.min(q[k]-prev[k],q[k]-(q[k+4]+q[k-4]+q[k+448]+q[k-448])*.25);
        }
        if(v>m){m=v;px=x;py=y}
      }
      sides.push([m/9,px,py]);
    }
    return [Math.min(sides[0][0],sides[1][0]),...sides];
  }
  const r=branch(n,p,19,30,48,58),s=branch(l,g,29,41,25,39),u=branch(b,n,34,46,18,32);
  if(r[0]<38||s[0]<44||u[0]<70)return false;
  for(const k of [1,2]){
    if(s[k][1]-r[k][1]<4||s[k][2]>r[k][2]-16||u[k][1]<s[k][1]-1||u[k][2]>s[k][2]+2)return false;
  }
  return true;
 }
 // Against a bright background the same outlines have opposite polarity.
 // Measure both sides together. Reject the shorter, higher arm release.
 function darkLift(a,i){
  const p=a[i-1],n=a[i+1],l=a[i+2],b=a[i+3];
  function point(q,r,lo,hi,top,bot){
    let best=0,u=0,v=0;
    const contrast=j=>Math.min(r[j]-q[j],(q[j-4]+q[j+4]+q[j-448]+q[j+448])/4-q[j]);
    for(let y=top;y<=bot;y++)for(let d=lo;d<=hi;d++){
      const j=y*112+55-d,o=y*112+56+d;
      if(r[j]-q[j]<35||r[o]-q[o]<35)continue;
      let s=0;
      for(let h=-112;h<=112;h+=112)for(let w=-1;w<=1;w++)
        s+=Math.min(contrast(j+h+w),contrast(o+h-w));
      if(s>best){best=s;u=d;v=y}
    }
    return [best/9,u,v];
  }
  const [x,d,h]=point(n,p,19,28,31,56);
  if(x<48)return false;
  const [y,e,k]=point(l,p,25,41,18,40);
  if(y<78||e-d<5||h-k<5||k<27)return false;
  if(h>48&&k<=36&&y>125&&e>=36&&e-d>=10)return true;
  const [z,f,m]=point(b,n,31,50,10,33);
  return z>80&&f-e>=4&&m<=k-3&&m<=h-11;
 }
 const steps=new WeakMap();
 function step(a,b){
  const prev=steps.get(a);
  if(prev&&prev.from.deref()===b)return prev.v;
  const v=g.slideStep(a,b);
  steps.set(a,{from:new WeakRef(b),v});
  return v;
 }
 function slideLaunch(fv){
  if(!slides.length||fv[0]===fv[1])return false;
  const motion=g.slidePath(fv.map(r=>r.raw),step);
  if(motion.sum<.45)return false;
  let arc;
  for(const model of slides){
   const {a,pre,post}=g.score(motion,model.movement);
   if(a<.19||post<.12)continue;
   if(!arc)arc=g.slideArc(fv.map(r=>r.ridge));
   let z=g.arcScore(arc,model.arc);
   if(z<.74&&a>=.21){
    for(const d of [-1,1,-2,2,-3,3])z=Math.max(z,g.arcScore(arc,model.arc,d));
   }
   if(a>=.39&&pre>=.11&&post>=.31&&z>=.17||
      a>=.325&&post>=.39&&pre>=.13&&z>=.44||
      a>=.29&&post>=.23&&z>=.53||a>=.21&&post>=.17&&z>=.695)return true;
  }
  return false;
 }
 // An opening iris or a transition into a letterboxed clip may produce
 // two perfectly symmetric edges. A blank band below a motionless centre
 // offers no visible launch point. Do not use that change as an attack.
 function lacksOrigin(fv){
  for(const j of [4,3,5]){
   const a=fv[j].gray;
   let lo=255,hi=0;
   for(let y=52;y<=60;y++)for(let x=32;x<80;x++){
    const v=a[y*112+x];lo=Math.min(lo,v);hi=Math.max(hi,v);
    if(hi-lo>12)return false;
   }
  }
  const p=fv[3].gray,n=fv[5].gray;
  let change=0;
  for(let y=20;y<44;y++)for(let x=42;x<70;x++){
   const i=y*112+x;
   change+=Math.abs(p[i]-n[i]);
  }
  return change<24*28*3;
 }
 function evaluate(fv){
  const key=fv[4],test=history.get(key);
  if(test&&fv.every((p,j)=>test.context[j].deref()===p))return test.max;
  if(lacksOrigin(fv))return 0;
  let max=0,body=false,feet=false,paired=false;
  const p=fv[3].gray,c=fv[4].gray,n=fv[5].gray,l=fv[6].gray;
  for(let k=fv[0]===fv[1]?2:0;k<fv[0].length;k++){
   const local=k>=2;
   const view=fv.map(v=>v[k]),q=local?g.takeoff(view):g.describe(view);
   if(q.sum<(local?1.9:1.3))continue;
   const {a,pre,post}=g.score(q,local?short:mean);
   if(!local&&a>=.21&&pre>=.12&&post>=.11)body=true;
   if(local&&a>=.29&&pre>=.18&&post>=.32)feet=true;
   if(local&&a>=.275&&pre>=.21&&post>=.31)paired=true;
   if(local?(a<.36||pre<.245||post<.395):(a<.25||pre<.18||post<.275))continue;
   max=Math.max(a,max);
  }
  if(!max&&slideLaunch(fv))max=.32;
  if(!max&&feet&&(body||folded(c)>55||folded(n)>55))max=.285;
  // For a low camera the rim crosses the bottom of the picture.
  // Alternatively the avatar can blink while recovering from a hit.
  // In both cases demand movement along two diverging paths.
  if(!max){
   const wedge=folded(c),[arc,wide]=loop(c,p,n);
   // A rapid hit can paint a wide label one frame after the flash.
   // Only the weak low-angle cue needs the two-frame text veto.
   const low=arc>55&&wide>55&&!printed(n)&&!printed(l);
   const blink=wedge>55&&folded(fv[2].gray)<10;
   if(low||blink){
    const [start,rise,follow,arms]=cross(c,p,n,l);
    if(low&&arms>=68&&start>=13&&Math.max(rise,follow)>54||
       blink&&start>=70&&rise>=100&&(arms>=22||folded(p)>55))max=.28;
   }
   if(!max&&feet&&folded(n)>42){
    const [start,rise,later]=cross(n,c,l,fv[7].gray);
    if(start>40&&Math.max(rise,later)>95)max=.28;
   }
   if(!max&&paired){
    const [start,rise,,arms]=cross(l,n,fv[7].gray,fv[8].gray,55);
    if(start>=85&&rise>=100&&arms>=60)max=.28;
   }
  }
  if(!max){
   const a=fv.map(v=>v.gray);
   if(splitLegs(a,4)||wideLaunch(a,4)||shortRims(a,4)||
      (searchLift(a,4)||doubleRise(a,4)||darkLift(a,4))&&!printed(c)&&!printed(n)&&!printed(l))max=.27;
  }
  history.set(key,{context:fv.map(v=>new WeakRef(v)),max});
  return max;
 }
 return rows=>{
  const end=rows.at(-1).t;
  let best=null;
  for(let i=rows.length-4;i>=3;i--){
   const at=rows[i].t;
   // A recently opened session may first scan after a short delay.
   if(end-at>(end-rows[0].t<1.41?1.215:1.015))break;
   const ids=g.time(rows,i);
   if(!ids)continue;
   const fv=ids.map(j=>read(rows[j]));
   const quality=evaluate(fv);
   if(quality>0&&(!best||quality>best.quality))best={move,quality,at};
  }
  return best&&{move,side:'self',at:best.at,score:.69+.26*best.quality};
 };
}
// 機体の周囲に新しく出る輪郭と、剣・噴射の向きの推移。
function temMatcher(refs,cache){
 const sword='テムジン／メガスピンソード',surf='テムジン／サーフィンラム',glide='10／80SP／グライディングラム';
 const spin=refs.has(sword),board=refs.has(surf),ram=refs.has(glide);
 if(!spin&&!board&&!ram)return ()=>null;
 const memo=new WeakMap(),ridge=new Uint8Array(112*47);
 function read(r){
  let p=memo.get(r.raw);
  if(p)return p;
  const {gray:g,edge:e}=cache.read(r.raw);
  let peak=0;
  for(let y=18;y<=48;y+=2)for(let x=34;x<=78;x+=2)peak=Math.max(peak,g[y*112+x]);
  const high=.88*Math.max(128,peak);
  let low=0,highJet=0,foot=0,right=0,left=0,body=0,lit=0;
  let faintLeft=0,faintRight=0;
  for(let y=24;y<=48;y++){
   const k=y*112+56;
   let a=0,b=0;
   for(let x=-21;x<=21;x++){
    if(Math.abs(x)<=9&&y<=41&&e[k+x]>.22*peak)body++;
    if(ram&&g[k+x]>=.8*high){
     if(x>=9)faintRight++;
     if(x<=-9)faintLeft++;
    }
    if(g[k+x]<high)continue;
    if(y<=41&&Math.abs(x)<=9)lit++;
    if(x>=-13&&x<=-3)a++;
    if(x>=3&&x<=13)b++;
    if(y>=42&&Math.abs(x)<=9)foot++;
    if(x>=9)right++;
    if(x<=-9)left++;
   }
   const center=(g[k-1]+g[k]+g[k+1])/3;
   if(a>=2&&b>=2&&center<.7*peak){
    if(y>=40)low++;else highJet++;
   }
  }
  p={g,e,peak,body,lit,low,highJet,foot,right,left,faintLeft,faintRight};
  memo.set(r.raw,p);return p;
 }
 // 明るい線の両側で背景・胴との落差を測る。
 function ray(x0,x1,y0,y1,slopes){
  let best=0;
  for(const slope of slopes)for(let y=y0;y<=y1;y++){
   let length=0,run=0,max=0;
   for(let x=x0;x<=x1;x++){
    const v=y+Math.round((x-x0)*slope);
    if(v<18||v>46)continue;
    const k=v*112+x;
    if(ridge[k]){
     length++;run++;if(run>max)max=run;
    }else run=0;
   }
   best=Math.max(best,Math.round((length+max)*.5));
  }
  return best;
 }
 function measure(p){
  if(p.rays)return p;
  const g=p.g,high=p.peak*.81,contrast=p.peak*.15;
  // 下側の武器表示を避ける。剣先の候補は両側に落差がある線だけ。
  for(let y=18;y<=46&&(spin||ram);y++)for(let x=spin?15:56;x<=(spin?96:78);x++){
   const k=y*112+x;
   const m=Math.max(g[k-112],g[k],g[k+112]);
   const below=Math.min(g[k+112*Math.min(48-y,4)],g[k+112*Math.min(48-y,3)]);
   ridge[k]=+(m>=high&&m>Math.max(Math.min(g[k-448],g[k-336]),below)+contrast);
  }
  if(spin){
   p.leftRise=ray(15,38,20,32,[.12,.22,.32,.42]);
   p.rightFall=ray(62,79,27,39,[.48,.68,.88,1.1]);
   const across=[-.22,-.11,0,.11,.22];
   p.leftFlat=ray(15,39,28,44,across);
   p.rightFlat=ray(72,96,27,43,across);
  }
  if(ram)p.diag=ray(56,78,19,33,[.43,.58,.73,.88]);
  p.rays=true;
  return p;
 }
 // 剣を振る直前と比べて新しく現れた刃と、回転時の胴の変形を確認。
 function movement(p,b){
  if(p.prev===b.g)return p.motion;
  let left=0,right=0,body=0;
  for(let y=19;y<=35;y++)for(let x=17;x<=30;x++){
   const k=112*y+x;
   if(p.g[k]>.93*p.peak&&p.g[k]-b.g[k]>.105*p.peak)left++;
  }
  for(let y=32;y<=47;y++)for(let x=64;x<=77;x++){
   const k=112*y+x;
   if(p.g[k]>.93*p.peak&&p.g[k]-b.g[k]>.105*p.peak)right++;
  }
  for(let y=25;y<=46;y++)for(let x=44;x<68;x++){
   const k=112*y+x;
   if(p.e[k]>.235*p.peak&&Math.abs(p.g[k]-b.g[k])>.1*p.peak)body++;
  }
  p.prev=b.g;return p.motion={left,right,body};
 }
 function swordTurn(get,i,n){
  const p=get(i);
  if(p.body<83||Math.max(p.leftFlat,p.rightFlat)<18)return false;
  let left=0,right=0,active=0,tilted=0,held=Infinity,start=0,extension=0;
  for(let j=i-8;j<=i-1;j++){
   const a=get(j);
   const delta=movement(a,get(j-3));
   if(a.leftFlat>=10&&a.rightFlat<12)left++;
   if(j>=i-6&&j<=i-3&&a.leftRise>=9&&a.rightFlat<=10&&delta.left>=8)tilted++;
   if(a.rightFall>=7&&a.leftFlat<8&&a.rightFlat<=11&&delta.right>=10)right++;
   if(j<i-4)start=Math.max(start,delta.right);
   else extension=Math.max(extension,delta.right);
   if(a.body>=107&&a.lit<70&&delta.body>=50)active++;
   if(j>=i-4)held=Math.min(held,delta.body);
  }
  if(active<5)return false;
  // 右旋回は左上から、左旋回は右下から水平に振り切る。
  const fromLeft=left>=4&&tilted>=2&&p.leftFlat>=17&&p.rightFlat<14;
  const fromRight=right>=3&&extension>=28&&start<37&&p.rightFlat>=17&&p.leftFlat<14;
  if(!fromLeft&&!fromRight)return false;
  let l=0,r=0,both=0,turn=0,reversed=false;
  for(let j=i;j<Math.min(i+9,n);j++){
   const a=get(j);
   if(a.leftFlat>=16)l++;
   if(a.rightFlat>=16)r++;
   if(Math.max(a.leftFlat,a.rightFlat)>=19)both++;
   // A long dash plume stays on one side even as a floor edge crosses it.
   // The spinning sword sweeps past the centre and exposes the opposite tip.
   if((fromLeft?a.rightFlat-a.leftFlat:a.leftFlat-a.rightFlat)>=2)reversed=true;
   if(j<=i+5)turn=Math.max(turn,movement(a,get(j-3)).body);
  }
  return reversed&&l>0&&r>0&&both>=2&&l+r>=3&&turn>held*1.38&&turn>=146;
 }
 // 足元の板に沿う連続した縁。左右に分離した噴射だけでは成立しない。
 function plank(p){
  if(p.width!==undefined)return p.width;
  let width=0;
  const g=p.g;
  for(const slope of [-.4,-.2,0,.2,.4])for(let y=41;y<=48;y++){
   let run=0;
   for(let x=39;x<75;x++){
    const v=y+Math.round((x-56)*slope);
    if(v<37||v>48){run=0;continue}
    const k=v*112+x,m=Math.max(g[k],g[k-112],g[k+112]);
    if(m>.84*p.peak&&m>Math.min(g[k-448],g[k-560])+.17*p.peak){
     run++;width=Math.max(width,run);
    }else run=0;
   }
  }
  return p.width=width;
 }
 function boardRide(get,i,n){
  const p=get(i);
  if(p.right<30||p.left<6||p.body<70)return false;
  let jet=0,quiet=0,bright=false;
  for(let j=i-11;j<=i-5;j++){
   const a=get(j);
   if(a.foot>=42&&a.body>=120&&a.lit<65)jet++;
   if(a.foot>=54&&a.lit<29&&a.right<68)bright=true;
  }
  for(let j=i-5;j<i;j++){
   const a=get(j);
   if(a.foot<=15&&a.lit<45&&a.body>=87&&a.right<68&&a.low<3)quiet++;
  }
  if(!bright||jet<2||quiet<3)return false;
  let flash=false,steady=0,arc=0,start=0,size=0;
  for(let j=i;j<Math.min(i+7,n);j++){
   const a=get(j);
   if(j-i<=3&&a.lit>=35&&a.right>=30)flash=true;
   if(a.right>=48&&a.body>92)arc++;
   if(a.foot>=24&&a.lit<60&&a.body>=107)steady++;
   if(flash&&plank(a)>=11){size++;if(!start)start=j}
  }
  return arc>=1&&steady>=2&&size>=2?start:0;
 }
 // 上昇する2本の噴射から左右の光が入れ替わり、右下への斜線が続く。
 function runGlide(get,i,n){
  const p=get(i);
  if(p.diag<11||p.body<94||p.left>12)return false;
  const prev=get(i-1),before=get(i-2);
  const strong=p.right>=24&&Math.max(prev.left,before.left)-p.left>=16&&p.right-Math.min(prev.right,before.right)>=12;
  // 斜線の中央だけが強く光る場合。広がりの弱い部分でも左右の移り変わりを確認する。
  const thin=p.body>=145&&p.faintRight>=37&&p.faintLeft<12&&Math.max(prev.faintLeft,before.faintLeft)-p.faintLeft>=18&&p.faintRight-Math.min(prev.faintRight,before.faintRight)>=26;
  if(!strong&&!thin)return false;
  let jet=0,quiet=0,vertical=0;
  for(let j=i-10;j<i;j++){
   const a=get(j);
   if(a.low+a.highJet>=4&&a.body>99)jet++;
   if(a.low>=4&&a.right<38&&a.foot>=19)vertical++;
   if(a.diag<=8)quiet++;
  }
  if(!vertical||jet<2||quiet<7)return false;
  let ray=0,trail=0;
  for(let j=i;j<Math.min(i+7,n);j++){
   const a=get(j);
   if(a.diag>=13&&a.body>=105&&a.right>=34&&a.right-a.left>=21&&a.lit>=18&&a.lit<130)ray++;
   if(a.diag>=8&&a.body>=145&&a.faintRight>=35&&a.faintRight-a.faintLeft>=21&&a.lit>5&&a.lit<115)trail++;
  }
  return strong&&ray>=4||thin&&trail>=4;
 }
 return rows=>{
  const n=rows?.length;
  if(!n||n<14)return null;
  const end=rows[n-1].t;
  const get=i=>measure(read(rows[i]));
  let first=Math.max(11,n-21);
  for(let k=n-1;k>=first-10;k--){
   const dt=rows[k].t-rows[k-1].t;
   if(!(dt>.024&&dt<.082)){first=k+11;break}
  }
  for(let i=first;i<n-2;i++){
   const t=rows[i].t;
   if(end-t>1.015||Math.abs(t-rows[i-11].t-.55)>.072)continue;
   const start=board&&boardRide(get,i,n);
   const move=start?surf:ram&&runGlide(get,i,n)?glide:spin&&swordTurn(get,i,n)?sword:null;
   if(move)return {move,side:'self',score:.8,at:start?rows[start].t:t};
  }
  return null;
 };
}
// Affarmd self view at 20 Hz, 112 x 64. Use paired emission geometry,
// limb motion and the local onset of the planted grenade. No hit is required.
function kickMatcher(refs,cache){
 const moves=['アファームドC／ライダーキック','アファームドBT／ライダーキック',
  'アファームドST／ライダーパンチ','アファームドST／置きグレ'];
 const enabled=moves.map(m=>refs.has(m));
 const strike=enabled.findIndex((yes,i)=>yes&&i<3);
 // A C kick and a BT kick cannot safely be assigned from posture alone.
 if((strike<0&&!enabled[3])||Number(enabled[0])+Number(enabled[1])+Number(enabled[2]||enabled[3])!==1)return ()=>null;
 const memo=new WeakMap();
 function shape(row){
  const old=memo.get(row.raw);
  if(old)return old;
  const g=cache.read(row.raw).gray;
  let peak=0;
  for(let y=16;y<=46;y++)for(let x=29;x<83;x++)peak=Math.max(peak,g[112*y+x]);
  const hi=.85*peak;
  let air=0,low=0,dl=0,dr=0,ul=0,ur=0,edge=0,jl=0,jr=0,footLight=0,upperLight=0;
  for(let y=16;y<=46;y++)for(let dx=0;dx<=26;dx++){
   const i=y*112+55-dx,j=i+1+dx*2;
   const a=g[i]>hi,b=g[j]>hi;
   if(dx<=6&&y>=42)footLight+=g[i]+g[j];
   if(dx<=6&&y>=36&&y<=39)upperLight+=g[i]+g[j];
   if(y>=32&&dx<=8){
    edge+=Math.abs(g[i+112]-g[i-112])+Math.abs(g[j+112]-g[j-112]);
    if(a&&b)low++;
   }
   if(y>=37&&dx>=6&&dx<=16){
    if(a&&b)air++;
    if(a)jl++;
    if(b)jr++;
   }
   if(y<30&&dx>=4&&dx<=22){
    if(a)ul++;
    if(b)ur++;
   }
   if(y>=34&&dx>=11){
    if(a)dl++;
    if(b)dr++;
   }
  }
  const p={g,peak,air,low,dl,dr,upper:Math.min(ul,ur),left:dl-dr,right:dr-dl,foot:jl-jr,edge:edge/(peak||1)};
  p.floor=footLight/(70*(peak||1));
  p.plume=p.floor-upperLight/(56*(peak||1));
  memo.set(row.raw,p);
  return p;
 }
 function rider(q,i){
  const max=(a,b,k)=>{
   let v=-Infinity;
   for(let j=i+a;j<=i+b;j++)v=Math.max(v,q[j][k]);
   return v;
  };
  const mean=(a,b,k)=>{
   let v=0;
   for(let j=i+a;j<=i+b;j++)v+=q[j][k];
   return v/(b-a+1);
  };
  // Paired launch jets, a right-to-left swing, then a dark, outlined
  // torso. A jump alone or the central flash of hyper mode is insufficient.
  const jets=max(-17,-6,'air');
  if(jets<16||max(-17,-6,'low')<10||max(-10,-2,'right')<16||
     mean(1,4,'edge')<32||mean(1,4,'low')>6||mean(-1,1,'low')>14||
     mean(5,8,'edge')<29)return false;
  // Punch trails illuminate both flanks. The kick leaves a narrow central
  // plume. When both launch jets dominate, the flank swing can look faint.
  if(strike===2)return max(-1,1,'foot')>=29&&max(-1,2,'left')>=15&&
     max(4,9,'dr')>=75&&max(4,9,'dl')>=60&&mean(5,8,'dr')>=46&&mean(5,8,'low')<20;
  // In a kick the two separated jets clear the feet during the swing.
  // A new, central plume then appears below the torso. A bright arena,
  // melee contact or two ground-dash streaks can otherwise mimic a kick.
  if(mean(-1,2,'low')>5||mean(-17,-6,'air')<3||max(-3,4,'floor')>.88||
     max(6,11,'floor')<.64||max(6,11,'plume')<.07)return false;
  return max(-2,1,'left')>=(jets>=78?6:14)&&mean(-6,-3,'low')<18&&
     max(-5,0,'upper')>=6&&max(4,9,'low')>=10&&mean(5,8,'dr')<55&&
     mean(5,8,'dl')<58&&mean(9,11,'dl')<66&&mean(9,11,'dr')<80;
 }
 // Compare all frames with the same stance before the crouch. Leave the
 // bottom centre and the lateral gauges outside the two floor patches.
 function change(frame,base){
  const g=frame.g,b=base.g,hi=frame.peak*.77,scale=Math.max(1,frame.peak)/255;
  let hot=0,nx=0,ny=0,plus=0,other=0,upper=0,body=0;
  for(let y=43;y<=54;y++){
   for(let x=16;x<=45;x++){
    const j=y*112+x,d=g[j]-b[j];
    if(g[j]>hi&&d>41*scale){hot++;nx+=x;ny+=y}
    if(d>30*scale)plus++;
   }
   for(let x=66;x<=82;x++){
    const j=y*112+x;
    if(g[j]>hi&&g[j]-b[j]>41*scale)other++;
   }
  }
  for(let y=16;y<=29;y++)for(let x=34;x<=77;x++){
   const j=y*112+x;
   upper+=Math.abs(g[j]-b[j]);
  }
  for(let y=30;y<=45;y++)for(let x=45;x<=66;x++){
   const j=y*112+x;
   body+=Math.abs(g[j]-b[j]);
  }
  return {hot,other,x:nx/(hot||1),y:ny/(hot||1),plus,upper:upper/(616*scale),body:body/(352*scale)};
 }
 function grenade(q,i){
  const base=q[i-9],at=n=>change(q[i+n],base);
  const f=at(0);
  if(f.hot<33||f.other>=14||f.x<21||f.x>44||f.y<45||f.y>52||
     f.upper>=13||f.body<18||f.body>75||at(-5).body>19||at(-2).hot>10)return false;
  // Reject an expanding exhaust flare as a dash starts.
  const next=at(1);
  if(next.hot>f.hot*1.5+15||next.hot<f.hot*.26||next.body>f.body+24||next.body>78)return false;
  // Under an oblique view the orb can slide behind the central mask,
  // but its edge and the new body posture must persist on multiple frames.
  let seen=0;
  for(const n of [2,4,6]){
   const p=at(n);
   if(p.upper<15&&p.body>=18&&p.body<78&&p.hot>=2&&p.other<14&&p.plus>=12)seen++;
  }
  return seen>=2;
 }
 return rows=>{
  if(rows.length<16)return null;
  const end=rows.at(-1).t,first=Math.max(0,rows.length-41),q=rows.slice(first).map(shape);
  let found=null;
  function continuous(i,before,after){
   const t=rows[first+i].t;
   for(let j=i-before;j<=i+after;j++)if(Math.abs(rows[first+j].t-t-(j-i)*.05)>.038)return false;
   return true;
  }
  for(let i=q.length-7;i>=9;i--){
   const t=rows[first+i].t;
   if(end-t>1.015)break;
   let kind=-1;
   if(strike>=0&&i>=17&&i+11<q.length&&continuous(i,17,11)&&rider(q,i))kind=strike;
   if(enabled[3]&&continuous(i,9,6)){
    if(grenade(q,i)){
     if(kind>=0)return null;
     kind=3;
    }
   }
   if(kind<0)continue;
   const move=moves[kind];
   if(found&&found.move!==move)return null;
   found={move,side:'self',score:.8,at:t};
  }
  return found;
 };
}
// 112×64、20Hzの自機視点。前後の明暗差、動きの順序、接続前後の機体の縦勾配を用いる。
function balGeometry(){
 function specialGeometry(){
  const moves=['鬼リング','ラピッド','リフレ','ブラックホール'].map(n=>'バルシリーズ／'+n);
  const groups=[[-7,-5,-3],[-2,-1],[0,1],[2,3],[4,5,6],[7,8,9]];
  const dimensions=288;
  function norm(v){
   for(let k=0;k<dimensions;k+=96){
    let mu=0,s=0;
    for(let j=k;j<k+96;j++)mu+=v[j];
    mu/=96;
    for(let j=k;j<k+96;j++){v[j]-=mu;s+=v[j]*v[j]}
    s=Math.sqrt(s)||1;
    for(let j=k;j<k+96;j++)v[j]/=s;
   }
   return v;
  }
  // 外枠、ゲージおよびERLの表示が並ぶ場所は、勾配の隣接画素でも使わない。
  function field(x,y){
   return x>=8&&x<=103&&y>=16&&y<=47&&
     !(y>=40&&(x<43||x>68))&&!(y>=26&&y<=33&&((x>=22&&x<=40)||(x>=71&&x<=89)));
  }
  function frame(g,old){
   const v=new Float32Array(dimensions);
   let body=0,left=0,right=0,orb=0,glow=0,lateral=0,fill=0,across=0,width=0;
   let peak=0;
   for(let y=17;y<48;y++)for(let x=43;x<=68;x++)peak=Math.max(peak,g[112*y+x]);
   const bright=.84*peak,cut=.74*peak;
   for(let y=16;y<48;y++){
    let n=0,last=-1,lo=120,hi=0;
    for(let x=8;x<104;x++){
     if(!field(x,y))continue;
     const k=112*y+x,index=((y-16)>>2)*12+((x-8)>>3);
     const d=g[k]-old[k],abs=Math.abs(d);
     const ridge=Math.max(0,
       field(x-2,y)&&field(x+2,y)?2*g[k]-g[k-2]-g[k+2]:0,
       field(x,y-2)&&field(x,y+2)?2*g[k]-g[k-224]-g[k+224]:0);
     if(x>=51&&x<=68&&y>=21&&y<=38&&g[k]>=bright)fill++;
     if(y>=22&&y<40&&g[k]>cut&&d>20&&ridge>=43){
      if(x<=42)left++;else if(x>=69)right++;
      if(x<=64){
       if(last<0||x-last>=3)n++;
       last=x;lo=Math.min(lo,x);hi=Math.max(hi,x);
      }
     }
     v[index]+=Math.min(120,Math.max(0,abs-18));
     v[index+96]+=Math.max(0,ridge-28)*Math.min(1,abs/42);
     if(abs>28){
      if(y>=32&&x>=43&&x<=68)body++;
      if(y>=16&&y<=26&&x>=38&&x<74)orb++;
      if(y<30&&(x<19||x>=93))lateral++;
      if(d>0&&g[k]>=bright&&x>=43&&x<=68&&y<=40)glow++;
     }
     if(y>=31&&y<=46&&x>=44&&x<=67){
      const u=(y-31)*6+((x-44)>>2);
      v[u+192]+=g[k+112]-g[k-112];
     }
    }
    if(n>=5)across++;
    width=Math.max(width,hi-lo);
   }
   return {g,v:norm(v),body,left,right,orb,glow,fill,across,width,lateral};
  }
  function dot(a,b){
   let v=0;
   for(let j=0;j<dimensions;j++)v+=a[j]*b[j]*(j<96 ? .45 : j<192 ? .35 : .20);
   return v;
  }
  function rank(at,bank){
   return bank.map((masks,m)=>{
    const s=groups.map((ds,k)=>{
     let val=0;
     for(const d of ds)val+=dot(at(d).v,masks[k]);
     return val/ds.length;
    });
    const before=(s[0]+s[1])/2,after=(s[2]+s[3]+s[4]+s[5])/4;
    return {m,s,score:before*.25+after*.75,before,after};
   }).sort((a,b)=>b.score-a.score);
  }
  function decode(s){
   const bin=atob(s);let i=0;
   if(bin.length!==moves.length*groups.length*dimensions/2)throw Error('Invalid BAL descriptor');
   return moves.map(()=>groups.map(()=>{
    const v=new Float32Array(dimensions);
    for(let j=0;j<v.length;j+=2){
     const b=bin.charCodeAt(i++);
     v[j]=(b>>4)-7;v[j+1]=(b&15)-7;
    }
    return norm(v);
   }));
  }
  function testShape(p,i){
   const a=p.slice(i,i+10),b=p.slice(i-5,i);
   let left=0,right=0,glow=0,fill=0,orb=0,body=0,lateral=0,width=0,across=0,mL=0,mF=0,oldL=0,oldF=0,oldR=0;
   for(const q of a){
    left+=q.left;right+=q.right;glow+=q.glow;fill+=q.fill;orb+=q.orb;body+=q.body;lateral+=q.lateral;
    width=Math.max(width,q.width);across=Math.max(across,q.across);mL=Math.max(mL,q.left);mF=Math.max(mF,q.fill);
   }
   for(const q of b){oldL+=q.left;oldR+=q.right;oldF+=q.fill}
   // 近い輪が連続すると機体の上まで縁が重なり、反対側にも出る。
   if(left>165&&right>60&&left+right>335&&left+right>3*(oldL+oldR)&&across>=5&&width>=48&&
      body>1160&&body<2090&&glow>500&&orb>1010&&mF<155)return 'overlap';
   // 複数の輪が機体の左へ広く並び、右側にはほとんど残らない。
   if(left>310&&right<120&&mL>54&&across>=3&&width>=44&&body>900&&body<2450&&oldL<135&&orb>800)return 0;
   // 背景が明るくても片側だけに複数の輪が現れ、横に広がることを確認する。
   if(left>420&&right<35&&mL>70&&across>=3&&width>=48&&body>1050&&body<2100&&oldL<65&&oldR<35&&orb>490)return 'rings';
   // 近距離で輪の外縁が機体の前に重なると左右への光量差が小さくなる。
   if(left>35&&right>42&&oldL+oldR<24&&mL<32&&width>=47&&across>=2&&glow>350&&mF<125&&body>1650&&orb>1100)return 'front';
   // ラピッドは機体前方で繰り返し発光し、リフレは両側に輪郭が残る。
   if(glow>750&&mF>=190&&fill>1120&&fill-2*oldF>620&&right>95&&body>1770&&orb>770&&oldF<390)return 1;
   // 面積が小さい場合は、発射直前まで両側が静止し、照射が中央へ集中することを求める。
   if(glow>640&&mF>=150&&fill>650&&fill>8*oldF&&right>80&&oldL+oldR<50&&across<=2&&body>2000&&orb>650&&oldF<85){
    // 側方に輪郭が先に現れてから中央が明るくなる。機体から直接放つ射撃を除く。
    for(let j=1;j+2<a.length;j++){
     if(a[j-1].right+a[j-1].left<9)continue;
     if(a[j].fill>=90&&a[j+1].fill>=115&&a[j+2].fill>=115&&a[j].fill>3*a[j-1].fill)return 'beam';
    }
   }
   if(right>78&&oldL+oldR<11&&glow>150&&fill>170&&fill>6*oldF&&mF>27&&orb>850&&body>1500&&across<=1)return 'thin';
   // 左右の六角形が見える順序と大きさは視点によって入れ替わる。
   if(Math.min(left,right)>=23&&Math.max(left,right)>=78&&glow<145&&orb<670&&body>1250&&body<2250&&across<=1&&lateral<455){
    if(left+right-1.3*(oldL+oldR)>120)return 2;
    if(left+right>122&&width>=38&&lateral<120)return 'pair';
   }
   // ブラックホールは機体の姿勢を保ったまま頭上に広がる。
   if(body>55&&body<440&&orb>370&&lateral>150&&left+right<45&&mF<48)return 3;
   return -1;
  }
  function candidate(p,i,bank){
   const shape=testShape(p,i);
   if(shape===-1)return;
   const m=shape==='rings'||shape==='front'||shape==='overlap'?0:shape==='beam'||shape==='thin'?1:shape==='pair'?2:shape;
   const scores=rank(d=>p[i+d],bank);
   const best=scores[0],margin=best.score-scores[1].score;
   if(best.m!==m)return;
   if(shape==='front'){
    // 両縁が離れ、その間が一度光を通す。方向反転した姿勢は使わない。
    if(best.score<.56||best.before<.65||margin<.031||i<12||best.score-rank(d=>p[i-d],bank)[0].score<.06)return;
    let arcs=0;
    for(let d=0;d<9;d++){
     const g=p[i+d].g,old=p[i+d-3].g;
     let rim=0;
     for(let y=18;y<34;y++){
      let l=0,r=0;
      for(let x=44;x<68;x++){
       const k=y*112+x;
       if(g[k]<old[k]+27||g[k]-Math.min(g[k-2],g[k+2])<33)continue;
       if(!l)l=x;r=x;
      }
      if(r-l>=9&&g[y*112+((r+l)>>1)]<Math.min(g[y*112+l],g[y*112+r])-23)rim++;
     }
     if(rim>=3)arcs++;
    }
    if(arcs<2)return;
   }else if(shape==='overlap'){
    if(i<12||best.score<.425||best.before<.405||margin<.06||
       best.score-rank(d=>p[i-d],bank)[0].score<.08)return;
   }else if(shape==='thin'){
    if(best.score<.60||best.before<.61||margin<.12||i<12||best.score-rank(d=>p[i-d],bank)[0].score<.11)return;
   }else if(shape==='rings'){
    if(best.score<.38||best.before<.36||margin<.16)return;
   }else if(shape==='beam'){
    if(best.score<.49||best.before<.51||margin<.12)return;
   }else if(m===0){
    if(best.score<.47||margin<.056||best.before<.44||(best.before<.50&&margin<.20))return;
   }else if(m===1){
    if(best.score<.48||best.before<.51||margin<.060)return;
    if(best.score<.56&&(i<12||best.score-rank(d=>p[i-d],bank)[0].score<.08))return;
   }else if(m===2){
    const near=p.slice(i-2,i).reduce((n,x)=>n+x.left+x.right,0);
    const wide=p.slice(i,i+6).reduce((n,x)=>n+x.left+x.right,0);
    if(i<12||best.score-rank(d=>p[i-d],bank)[0].score<.085)return;
    if(wide<103||wide<3.55*near||margin<.060)return;
    if(shape==='pair'&&(margin<.13||best.before<.44||best.score<.47))return;
    if(best.score<.44&&!(best.score>.34&&wide>365&&margin>.10))return;
   }else{
    if(best.score<.32||margin<.20)return;
    // 頭上での輪郭変化に続いて左右の縁が同時に広がるか調べる。
    let onset=0,early=0,late=0;
    for(let d=-7;d<0;d++)onset+=p[i+d].orb/7;
    for(let d=0;d<5;d++){early+=p[i+d].orb/5;late+=p[i+d+5].orb/5}
    if(late<onset*1.12+10||late<early+15)return;
    let low=0,high=0,count=0;
    const base=p[i-4].g;
    for(const d of [0,1,4,5,6,7,8,9]){
     const g=p[i+d].g;let a=0,b=0;
     for(let y=16;y<=22;y++)for(let x=39;x<=72;x++){
      if(Math.abs(g[y*112+x]-base[y*112+x])>22){
       if(x<=51)a++;if(x>=60)b++;
      }
     }
     const w=Math.min(a,b);
     if(d<2)low+=w*.5;
     else {high=Math.max(high,w);if(w>=19)count++}
    }
    // 頭上の縁が既に両側にあるとき、展開後の小さな揺れで点け直さない。
    if(low>20||high<29||high-low<16||count<2||low>9&&high<50)return;
   }
   return best;
  }
  return {moves,groups,dimensions,frame,rank,norm,decode,candidate};
 }
 const special=specialGeometry();
 const moves=['バルシリーズ／ERL設置','バルシリーズ／ERL回収',...special.moves];
 const dimensions=[320,240,240,192];
 const norm=a=>{
  let total=0,energy=0;
  for(const x of a)total+=x;
  total/=a.length;
  for(let i=0;i<a.length;i++){a[i]-=total;energy+=a[i]*a[i]}
  energy=Math.sqrt(energy)||1;
  for(let i=0;i<a.length;i++)a[i]/=energy;
  return a;
 };
 // 表示のある画面外周と機体脇のゲージを避ける。
 function visible(x,y){return y<30||(y<41&&x>=39&&x<=72)||(x>=43&&x<=68)}
 // 前後に残らない発光を2×2、発光前と発光後の動きを別々に4×4で集計する。
 function feature(g,force=false){
  const a=g(-3),b=g(0),c=g(3);
  let crest=0,pulse=0,outer=0,top=0,bright=0,dim=0,active=0;
  for(let y=16;y<48;y++)for(let x=36;x<76;x++){
   if(!visible(x,y))continue;
   const k=y*112+x,h=b[k]-Math.max(a[k],c[k]);
   if(h>32){
    if(y>=37&&y<=42&&x>=48&&x<=63)crest++;
    pulse++;
    if(y<33)top++;
    if(x<43||x>68)outer++;
   }
   if(x>=43&&x<=68&&y>=34){
    if(b[k]>a[k]+25)bright++;
    if(b[k]<a[k]-25)dim++;
    if(h>25)active++;
   }
  }
  if(!force&&(pulse<35||pulse>365||active<21||bright<44))return null;
  const vectors=dimensions.map(n=>new Float32Array(n));
  let approach=0,follow=0,incoming=0;
  const series=[g(-9),g(-6),a,b,c,g(5),g(8)];
  for(let y=16;y<48;y++)for(let x=36;x<76;x++){
   if(!visible(x,y))continue;
   const k=y*112+x,index=((y-16)>>1)*20+((x-36)>>1);
   vectors[0][index]+=Math.max(0,b[k]-Math.max(a[k],c[k])-15);
   const cell=((y-16)>>2)*10+((x-36)>>2);
   for(let j=0;j<6;j++){
    const d=Math.abs(series[j+1][k]-series[j][k]);
    vectors[j<3?1:2][80*(j%3)+cell]+=Math.min(84,Math.max(0,d-14));
    if(j<2&&d>31){
     approach++;
     if(y>=32&&x>=39&&x<73)incoming++;
    }
    if(j>3&&d>31)follow++;
   }
   if(x<40||x>71||y<30||y>45||!visible(x,y+1))continue;
   const m=(y-30)*6+Math.floor((x-40)*.1875);
   const d=c[k+112]-c[k-112];
   vectors[3][m]+=d;vectors[3][96+m]+=Math.abs(d);
  }
  return {v:vectors.map(norm),pulse,outer,top,bright,dim,active,approach,follow,incoming,crest};
 }
 function dot(a,b){let v=0;for(let i=0;i<a.length;i++)v+=a[i]*b[i];return v}
 function ranks(q,bank){
  return bank.map((proto,m)=>{
   const s=proto.map((a,j)=>dot(a,q.v[j]));
   return {m,s,score:.5*s[0]+.175*s[1]+.20*s[2]+.125*s[3]};
  }).sort((a,b)=>b.score-a.score);
 }
 function unpack(s,count=5){
  const bin=atob(s);
  if(bin.length!==count*dimensions.reduce((s,n)=>s+n,0)/2)throw Error('Invalid ERL descriptor');
  let k=0;
  return Array.from({length:count},()=>dimensions.map(n=>{
   const v=new Float32Array(n);
   for(let j=0;j<n;j+=2){
    const b=bin.charCodeAt(k++);
    v[j]=(b>>4)-7;v[j+1]=(b&15)-7;
   }
   return norm(v);
  }));
 }
 function decide(r,q){
  const {m,s,score}=r;
  // 帰還時は腕や脚が動いてから胴体が短く光り、接続後に姿勢が落ち着く。
  if(m===4)return q.pulse>=64&&q.active>=75&&q.bright>=111&&q.dim<45&&q.top<40&&q.outer<=17&&
    q.incoming>=8&&q.incoming<=115&&q.follow<152&&score>.51&&s[2]>.61;
  // 設置時の弧は地上の腕では肩の上に、脚や空中では機体下側に現れる。
  if(q.active<51||q.incoming<95||q.follow>690||q.approach>620||q.bright>228)return false;
    // A recall gesture can match both sides of the movement. It lacks
    // the outgoing rim in the centre frame. Compare it with both flanks.
    if(s[0]<.43&&s[0]<.70*Math.min(s[1],s[2]))return false;
  if(m<2)return q.top>=18&&q.outer>=6&&q.outer<46&&q.dim<110&&s[0]>.25&&s[1]>.54&&s[2]>.51&&score>=.44;
  return q.active>=68&&q.crest>=19&&q.outer<=8&&q.pulse>=62&&q.pulse<=192&&q.top<=43&&
    s[0]>.36&&s[1]>.40&&s[2]>.47&&score>=.465&&(s[0]>.49||(s[1]>.67&&s[2]>.61));
 }
 function directed(g,best,bank){
  // 前後を逆にすると同じ形に見える短い発光は、立ち上がりと
  // 消え方を区別する。設置の弧が外側へ広がる動きも確認する。
  const reverse=ranks(feature(d=>g(-d),true),bank)[0];
  if(best.score-reverse.score<-.032)return false;
  if(best.score-reverse.score>(best.m===4 ? .005 : .023))return true;
  const a=g(-4),b=g(4),p=g(-1),q=g(0),r=g(1);
  let before=0,peak=0,tail=0,outer=0,spread=0;
  for(let y=16;y<=47;y++)for(let x=36;x<=75;x++){
   if(!visible(x,y))continue;
   const k=y*112+x,base=Math.max(a[k],b[k])+25;
   before+=Math.max(0,p[k]-base);
   peak+=Math.max(0,q[k]-base);
   tail+=Math.max(0,r[k]-base);
   if(y>=33&&(x<=46||x>=65)){
    if(q[k]>base+10)outer++;
    if(r[k]>base+10)spread++;
   }
  }
  return before<peak*.32&&tail>before+peak*.12&&
    (tail<peak*.91||(best.m<4&&tail<peak*1.15&&spread>=outer+7));
 }
 // 光が消えた後で手脚の輪郭まで変わるかを確認する。頭上や側方を横切る攻撃を除く。
 function joint(g,recovery){
  const a=g(-3),b=g(4),p=g(0);
  if(recovery){
   let changed=0;
   for(let y=29;y<=47;y++)for(let x=42;x<=69;x++){
    const i=112*y+x;
    if(Math.abs(a[i]-b[i])>26&&Math.abs(a[i-1]-a[i+1]-b[i-1]+b[i+1])>45)changed++;
   }
   return changed>=6;
  }
  let side=0;
  for(let y=24;y<=39;y++)for(let x=12;x<100;x++){
   if((x>=38&&x<=73)||(y>=26&&y<=33&&x>=22&&x<=89))continue;
   const k=112*y+x;
   if(Math.abs(a[k]-p[k])>31)side++;
  }
  return side<=130;
 }
 // 空中回収では、片側から近づいた腕の輪郭が消える前後に胴と腰が同時に発光する。
 function raisedReturn(g,q,r){
  if(q.active<108||q.top<20||q.top>44||q.outer<3||q.outer>15||q.crest<30||q.incoming<200||q.dim>65||r.score<.33||r.s[2]<.45||r.s[2]-r.s[1]<.08)return false;
  const p=g(0),a=g(-3),b=g(3),old=g(-6);
  let chest=0,waist=0;
  for(let y=35;y<=46;y++)for(let x=48;x<=63;x++){
   const i=112*y+x;
   if(p[i]>Math.max(a[i],b[i])+30){
    if(y<40)chest++;
    if(y>43)waist++;
   }
  }
  if(chest<22||waist<18)return false;
  for(let d=-3;d<0;d++){
   const now=g(d);let left=0,right=0;
   for(let y=30;y<=36;y++)for(let x=40;x<=71;x++){
    if(x>=46&&x<=65)continue;
    const i=112*y+x;
    if(Math.abs(old[i]-b[i])>54)continue;
    if((now[i]-b[i])*(now[i]-old[i])>1200){
     if(x<46)left++;else right++;
    }
   }
   if(Math.max(left,right)>=12&&Math.min(left,right)<6)return true;
  }
  return false;
 }
 // 離れたERLの連射では、回収前にも機体の同じ輪郭が繰り返し光る。
 // 肩と胴のうち短く光った箇所に限り、0.20～0.45秒離れた再発光を確認する。
 function repeatingPulse(g){
  const pre=g(-3),peak=g(0),post=g(3);
  const compare=[-9,-8,-7,-6,-5,-4,4,5,6,7,8].map(g);
  const count=new Uint16Array(compare.length);
  let size=0;
  for(let y=34;y<=47;y++)for(let x=43;x<=68;x++){
   const i=y*112+x,base=Math.max(pre[i],post[i]),pulse=peak[i]-base;
   if(pulse<=27)continue;
   size++;
   for(let j=0;j<compare.length;j++)if(compare[j][i]>=base+pulse*.575)count[j]++;
  }
  return size<20||count.some(n=>n*2>=size);
 }
 // 空中では、飛び出す側の腕と、機体の下に広がる弧を同時に見る。
 // 回収では腕が機体に戻ってから胴体と腰に一度だけ光が残る。
 function airJoint(g,q,bank){
  if(q.active<64||q.incoming<120||q.crest<15||q.follow<150||q.dim>94)return -1;
  const a=ranks(q,bank),b=a[0],s=b.s;
  if(b.m===2){
   if(q.active<85||q.crest<20||q.incoming<=185||q.follow<=280||q.top<=7||q.outer<4||q.dim>61||
      b.score<=.46||s[0]<=.455||s[1]<=.35||s[2]<=.32||b.score-a[1].score<=.055)return -1;
   if(b.score-ranks(feature(d=>g(-d),true),bank)[0].score<=.034)return -1;
   return 1;
  }
  if(q.top>16||q.outer>9||q.incoming>=470||q.follow>=495||b.score<=.555||
     s[1]<.62||s[2]<.64||s[1]+s[2]<1.39||b.score-a.find(x=>x.m===2).score<=.15)return -1;
  // The start of a stationary charge can resemble an arm separating
  // from the torso. An airborne launch needs a forward time direction.
  if(b.score-ranks(feature(d=>g(-d),true),bank)[0].score<.005)return -1;
  return 0;
 }
 function scanner(refs,cache,encoded,airEncoded=''){
  if(!moves.some(m=>refs.has(m)))return ()=>null;
  const [erl,attacks]=encoded.split('.');
  const bank=moves.slice(0,2).some(m=>refs.has(m))?unpack(erl):null;
  const aerial=bank&&airEncoded?unpack(airEncoded,3):null;
  const specialBank=special.moves.some(m=>refs.has(m))?special.decode(attacks):null;
  const memo=new WeakMap(),frames=new WeakMap(),effects=new WeakMap();
  // Reuse a pair only when the actual earlier picture agrees. Missing video
  // callbacks can give one picture two different neighbours.
  function secondary(rows,i){
   const key=rows[i].raw;
   if(effects.has(key))return effects.get(key);
   const p=[];
   for(let j=i-9;j<=i+9;j++){
    const raw=rows[j].raw;
    let q=frames.get(raw);
    const previous=rows[j-3].raw;
    if(!q||q.previous.deref()!==previous){
     q=special.frame(cache.read(raw).gray,cache.read(previous).gray);
     q.previous=new WeakRef(previous);
     frames.set(raw,q);
    }
    p[j]=q;
   }
   const best=special.candidate(p,i,specialBank);
   const move=best&&special.moves[best.m];
   const event=move&&refs.has(move)?{move,delay:0}:null;
   effects.set(key,event);
   return event;
  }
  function detect(rows,i){
   const key=rows[i].raw;
   if(memo.has(key))return memo.get(key);
   const g=d=>cache.read(rows[i+d].raw).gray,q=feature(g);
   let event=null;
   if(q){
    // 先に全形状を比較してから登録の有無を調べる。
    const sorted=ranks(q,bank),best=sorted[0],m=best.m,move=moves[+(m===4)];
    // 下側の弧は発射より先に現れるので、離れた直後のコマを返す。
    if(refs.has(moves[1])&&raisedReturn(g,q,sorted.find(r=>r.m===4)))event={move:moves[1],delay:0};
    else if(decide(best,q)&&refs.has(move)&&directed(g,best,bank)&&joint(g,m===4))event={move,delay:m===2||m===3?2:0};
   }
   if(event?.move===moves[1]&&repeatingPulse(g))event=null;
   if(!event&&q&&aerial){
    const kind=airJoint(g,q,aerial);
    if(kind>=0&&refs.has(moves[kind]))event={move:moves[kind],delay:0};
   }
   memo.set(key,event);
   return event;
  }
  function nearby(rows,i,left){
   const t=rows[i].t,view=[];
   let j=Math.max(0,i-left-2),unique=0,loose=0;
   for(let d=-left;d<=9;d++){
    const target=t+d*.05;
    while(j+1<rows.length&&Math.abs(rows[j+1].t-target)<Math.abs(rows[j].t-target)-.000001)j++;
    const error=Math.abs(rows[j].t-target);
    if(error>.05001||error>.035&&(d===-left||d===9||++loose>1))return;
    if(view.length&&rows[j].t-view.at(-1).t>.10001)return;
    if(view.at(-1)?.raw!==rows[j].raw)unique++;
    view.push(rows[j]);
   }
   if(view[left]===rows[i]&&unique>=view.length-3)return view;
  }
  return rows=>{
   if(!rows||rows.length<16)return null;
   const end=rows.at(-1).t;
   for(let i=rows.length-8;i>=7;i--){
    const t=rows[i].t;
    if(end-t>1.14)break;
    if(end-t<.414)continue;
    let continuous=i>=9&&i+9<rows.length;
    if(continuous)for(let d=-9;d<=9;d++)if(Math.abs(rows[i+d].t-t-d*.05)>.035){continuous=false;break}
    let used=rows,k=i;
    if(!continuous){
     used=specialBank&&nearby(rows,i,12)||nearby(rows,i,9);
     if(!used)continue;
     k=used.length-10;
    }
    let event=null;
    if(specialBank&&k>=12&&end-t<=1.015&&Math.abs(used[k-12].t-t+.60)<.035)event=secondary(used,k);
    if(!event&&bank)event=detect(used,k);
    if(!event)continue;
    const at=used[k+event.delay].t;
    if(at<=end&&end-at<=1.015)return {move:event.move,side:'self',score:.8,at};
   }
   return null;
  };
 }
 return {moves,feature,dimensions,norm,ranks,unpack,scanner,special};
}

// バルの動きと輪郭の平均値。
function balMatcher(refs,cache){
 const encoded='ZmZmZmZmZmZmZmZmZniIiZZmZmZmZnh2ZovLZmZmZnZmZmZn3nZmZmh2ZmZmZ+1mZmZodmZmZmznZmZmaYZmZmfedmZmZmmmZqun63ZmZmZp7dy3l8yGZmZmZnmIiKhmZmZmZmZnd3rJmHh2ZmZmZ3eGqbmGd2ZmZmaZh7q3ZmZmZmZn3Iu5d3ZmZmZmZqh4eYhnZmZmZmZ5ZmiYiGZmZlbKdmVVVWdmdlVVZmZlVVVVZlVVVWZmZlVVZmZmZVaGZlZVVmVlVlVZmIdlVVZnZnZVVWZmZVVVZmZVVVaImHlVV5vMq3VWm7yrZVaaqYlVaZqZdVVXmGjWVXdmaNZViGqeZVV969x1VVe87MhVVu7rl1VXzLqpVXmbuXVVaZho1lWHZmjmVYhqnnVVfe3dqVVXrO2rZWbr7pZVV+uut1V3iIZ1VWd3ZnZVVWZmZlVWZmZlVVV2dndVV5d3dmVWd3aqZVZ2ZnhVeYd2qnVnd2Z2VVVmZmZVVlZ3ZVVVZmZmVVZmZmZVVmZmmnVWZVVVVUNkZVMwBDRmU3N7h3Q3OFYRNVkhVWl0hWe7hUVrZYYkZmUyZQJ0VUWWNIV2NGNmZXiIiImbuYmIeKicuKiZmZirqaubiKqZqZi7mJebiIiph3iKlrmXp3i4hpmop4qIhmZmZmZmZ2ZmZmaIZmZ4ZmaHZmZm6WZndmZmZ2ZmZut2Z4dmZmZ2ZmZ+h2ZndmZmZmZmfrx2ZnZmZmZmZmt6mXZ2ZmZmZmZnqJq7p8pmZmZmZnuXydrHZmZmZmZsiddmZmZmZmZmZ5i5ZmZmZmZmZnd5rJd3ZmZmZmZ4l57qh3ZmZmZmaIl4273LqGZmZmZ5hpqJdmZmZmZnl2ZpaHZmZmZnZmZlVVZnZmZVVWZmZVVWVndlVVZmZmZVVmZmZmVWdmZmZVZlZlZVZmZmZVVlZ2Z2VVVmZmVVVVZnZlVWeZl5VVeqzLx1Vrq8u3VWm7u6ZXZmanVVxnhmdlXKd3ZmVYrqiWVVau2YVlVa3YlnZVjO7splVsrMymV2Z2l1VcZ4ZmZVyXd2ZlWL6ollVVq+yWVVWd7JhlVYzuzJZVbJ7YZlVmZoZVVWVmZlVVVWVmVVV5ZmVVVXyYmJVVaqvKuFVruqq3VWyp2ZZVacdmVVVmZmZlVVZmZlVVVWZlVVVWZmZ1VVZmZmdVe2ZldlVWZmZmVEdGVTMARERSN2V5d2NohlNUV2Z1VUiHZBZmZTJmRnWGVpcSR3cBRlZ4VDZ4UzZWWYmIiJm8mIiJiombinmqmombiZiYmpqpmaqZiZiXhpm4Zqm6Z5ncd5uqd5maeKuXZneGZmZmdmZod2Z3hmeGd3iHaHZmZ3ZmZmZmdndmZmZmdmZmZmdmZmZmZmZmZmdmZmZmZmZmZmZmZmZmZmZmZmdmdmZmZmZmZmZnZoZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZnd2d2ZmZmZmaLyqq8t2ZmZmZqypioqq2GZmZmu4q7iYho6GZmZqm6qpqndt1mZmaeyIru5oasZmeod2eLdXd2Z3dVVnZmVVVlZ3ZVVVZmZnVVZmZmZlVWZmZlVWZWZWVXqXZmiWZ3dmdnZVZmZlVVVWZmVVVXqZeVVWq968ZVarvKhlV6veuWV6h2d4l2dndnd2VWZmZlVWVndlVVVlZlZVVnqrplVXze3MZVjt7tyFeYZmeKdWd2ZnZVVWVWVVVVVmVWZVVVVZplVpmc23V8y7umVY3e6qdWiGVmeGV3ZmZnVVVmVlVVVVZlVmVVVVWaZVVmect1V6u8p1VZmM12Vpl2Zolld3ZnZ1VVZlZVVVVWZVVVVmZmZVVZq7qpZWqru7dVaqvNplVGRlUiAFMzQjdViWd2h2ZmZDd3dDeYhWRWZnM0OFdVSnVWVkFFQDRVIUlFGmZDWWeIiIipvImJmYqampqpqoqqqomHeZqYiZiIuKl4upiIq3eKumqJnYh4mXmZrHiIunZneHZmZmZnZmZmiIZmZoZ2ZmZmZmaHZnZmZ2hmZmZmZmZmZmZmZmZmZmZmZmZnZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZneIiHZmZmZmZmi8yrvLp2ZmZmaLqHiqqs12ZmZo7GiHm7ptxmZmaueJuZqqqrZmZmrWmO7sus6mZnuGZ5yVV3dmZlVVZmZlVVZWZmVVVWZmZ1VVZmZmZVVWZohlVVVmVmVqlmeapmiHZndlVWZmZVVVVmZlVVV6mXlVVZrezGVVatuYZVVs65pli6d4qZdZd2Z3ZVVnZmVVVlZ2ZVVVVmZVVVVqzKdlVrrOzHVXve7ehXmXZ5mHVmZmd2VVVmVlVWZVZlVVaoVVVVVp7JqWVVa8rct1V6ru3YVph1Z4hleGVnd1VVZVZVVmVWZVVWqFVVVVa9lmVVVYnKuXVVaMmnlVaadlaJZXh2Z2dlVWZWVVVVVmVVVVWHZWVWmM24hlV7vLqmVWvcuZZVRkZVMwBDMjM2VYl1doeDZnRVV3ZYWIdnRnZlczRIpEVVhmRABVIjJFVKsld3Y1Z3iIiImcuZiZmLmYuLmaqamaqKl3eJmImamZmKqqeJuahnqahq2ZqXqJd6uZp4mZh2ZmZmZmZ2ZmZmZmZmZmZndmZmZmZmZmeGZmd2ZmdmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZomWZmZmZmZmZmaMuYmazaZmZmZmh6l3ibl2ZmZmeaaHuntniGZmZmiGiZ62aZhmZmZsbOua7oemZmZmaX7KaN7rdmZmZmprlmad7mZmZmZ3eIZ2Zod5q3ZmiHipZmZop4hmZmd2hmZmZmamZmZmZmZmZmZmZmZmd3dmZmaGaGZmZmZnqGZmaIeYZmZneLhmZmZnqGZmZmaoZmZmZmZmZnaHZmZmh2hmZmZ2Z2ZmZmd2ZmZo2bvoZmusvtpmbu3r6GZs6M7WZmZnd2ZmZod4dnZmdmdmZmZnhmZmaeu85mZ8q73JZn7u7Nhmi+jO5mdmdmhmZmZ3d3ZmZnZnZmZmZ3ZmZmZmZmZmZmZmZmZmZmZmZmZmZmZoZnd4dmZnh3h2ZmZ2Z2ZmZmiGZmZmZmZ2ZmZmZmZmZ2ZmdmZ3ZmZmZUdGRTIAQ1REN1jKdzWUdlETZ3MFZZVIVHqINEm2RHOVWIInaGU3ZVljU0h0RSdmV4iIiIrLmZmHionMipioinuqmpm4i6iYqYuJmXrHl4mYaKqqaJeLd5qIaIuKdqiIY=.ZmZmZndmZnZnd5hmZ3ZomHdlVlV3d1VVV3d4loh1Z4et13llVVXO61VVVVWO61VVZmZmZmZmZmZoh3dmZmZ6qWZmZ2Z4iGZmZmZ6p2ZmZma+yGdmZma922ZmZmaN6WZml6uJl1dXmSZ0eEiGeHd5lbd5Rad4C4eGWFWHcUR3ZFYzd4pSmKy3iZnJiXaXiGdXZlVmeJdVZmZ5iJhlVmaamYdlVlWXdlVlVndolmdlVneN6HhlVVWM6FVVVVXu61VVZmZmeIZmZmZ5mIZmZmaLqHZmZmZ5h2ZmZmZqlmZmZmad53ZmZmae6WZmZmaN6mZmp8l4l0ZXiAd0aFmWZ5iIlpZ4ZHd4OYp3iol3dWaIVEZUV3iASYm0WbdrScM6d5VpVWZ6q4ZVV2aKqYh1VWacqHh1VVWYdlVVVXZ5hWdlVXZ92GdVVVWcyFVVVVXN61VVZmeJmGZmZneLqIZmZmeNqGZmZmaalmZmZmZ4hmZmZmZ+uGZmZmac12ZmZmac6WZmdJloZkZXdyVlaFeGaKeIiOmJZqiYWViXiUeGdTZWRWc0d6mBd4rodZmbibVHeJQXaHicunZVaIiuqYl2eHatmHdmZ1W6llVVVneKhVVVVXeJllVVVVWKllVVVVW8uFVVaHmcl2VmeaquqGZmiXatp1VWZ1W5llVWV2aZllVVVmZ8hlVVVVVrp1VVVVV751VVdYlodnZXZkRlRjR2aId4qcmZdoeZNliXVjWGVjdmR5lEd7mCiHrohpqpl8VGq5QYeZqtyWZVm7rNp2Z2qXeqmGZmiFWYhlVVeXeJllVVZ6iYdlVVVVV4dlVVVVWpdlVVeIqbplVVvMvMplVmyne6p1VWqVWZllVVimaZdlVVZ4aJhlVVVVV5l1VVVVV5l1VVlYd4dWRWZzVlZzd2Z5eId8iZRXiZJ0mneFeHd0ZnaIg1iKmRh4vnhamaicU3eYQYaIqqp2ZViqqql1ZVqXiJllVVqFWIdlVVqod5hlVVaJm6t1VVVVWbt1VVVVWbmFVVVniZp1VVrLurx1Vmq4ebp1VWulWZhlVWqmWKhlVVZmaZp1VVVVWKmFVVVVWJllVVeYR4iSVWdQdzESaFJHZ4Zql5SIhpOGd4Z2d3h4d4l6hmlpqTiKrGqZmpmJV4iIVXZmZmZmZmZmZ3dmZmZmaIiWZmZmaHeWZmZmZpl2ZmZmae6GZmZma+2mZmZmau62ZmZmZmZmZmZmZ3dmZmZmaZqGZmZmaJimZmZmZqt2ZmZmauyGZmZma97GZmZmaO6mZmhqtnl1Y1qQaFiUmoh5l6pqd6RIRoCHVmaGZ3VFaGNFdSZ5phiarHiZireXVoh2dXZmZmd3ZmZmaIh3ZmZmaamWZmZmaJimZmZmZ6uGZmZmaM6XZmZmae2WZmZmbdy2ZmZmZ2d3ZmZmaJlndmZmacumZmZmaJm2ZmZmZsuGZmZmad6nZmZmat6WZmZmaruWZml7uHmFZGqRWHeEiph3map3arVVN6OGZHaHdFRWh1N4hieJhwiZmldqZbZrU5ZpdpVVZ4qpVVVWeLuqdVVWaMuXdVVVWMuVVVVWZ8uodVVWd62qdVVVV6qVVVVVWqmFVVVVd5yaZlVXd8uLlVVWZ8qGhVVVV8mFVVVWZ9p2dVVWeLypdVVVWLuVVVVVWJt1VVl4l4l2Z4hkaIdzaIiEaYqEXKZzSaSWZJdnUlRFdEJppkialhmYqkhah3hrZIiJdsVWd4mpZVVXd5zMhVVWaJy5dVVVWKylVVVWZ63JdVVWZ4q8hVVVVnmFVVVVV4l1VVZmd4l4ZmZnaMiIhlVWarqGZWVVWKmFVVVWZ9t2ZVVWeM2HZVVVV72lVVVVV86FVVh3iZh4eIh3aIdzWIdhOIhzKIZ1V4Z3VIdnQVRWdTN6qDmaqBuYuUhqmHl7domZZcZniYipZVZYmJvclWZWeIvJdWVVWIrFVVVWZ5vIdVVVaKyphVVVV5mFVVVVWKuFVVZmiIl4ZmdoebhnhmdWabh1ZXZlWJd1VWZmWdllZlVWfM6GZVVVWb2lVVVVWM6FVVlmaJl3eJmIeIhliIhReIlxN4iFA3aGMGVnY1VoeUaImVmZpymaqDd7h5h7d7h5dqd3eHeYZlZniYnLhnd2aYm4ZXdkSHekRWZmeJq4ZVVXea2qdVRESKuURERESLyUREd1d3mYZmd3eah4iHh1WKh1ZndlWId1VoiGWLp1ZmVWasymZVVVW96lVVVVWeuFVVh2V5l3SJl3WKljV5hBRYdQRohzWIh2aHeHZmVpdSOLlRN6uFZqyYibqKmZiJp3d3ZWZmZ2ZohmZlZndpmGaHiGaId1V3dlVmZmerh2dmZmru2nh1VVWt2lVVVVWbqlVVdVVld1dohmZ2aGhpuFV5iGabd1WbqFVnZmaLmFVnVWeu6mZlVVWt2VVVVVWbqFVVZ8l3tUhsdTdoMlZ1lmhYmqtoeYqWlmZlp3V0d2dVE4dEaKiFuaqIhFZJdUaHaYrWZmZmdmdmZoZmZnhnZmZmZmd2ZmZmZmZmZ3aol3dmZofuzph2ZmbdymZmZmasvGZmVWZmd2dnZmZlV3hnh2ZoZmZ3d1V4h1V2Z2aKl2Z2Zmbe63d2VVXe2FVVVVW8q1VVaKh2p1lqp0dYdmU1l1dTiLyEeLqJp1Zop0SHdlSGJVeVVouop6l6VHU8R1VpaniUZmZmZmdmZndmZmhmZmZmZmZ2ZmZmZmZmaHZ5m3l2eYmL3tzGZmaL2WZmZmZ8uGZmZWZmZmZmZmZlVmdmd2ZnZmZ3Z1VodlV2aWZ7qGd2a3ic6ozmVVWN2lVVVVV7ylVVZ7hlp1hmqUdFmqh2p3eIhWpVdplFllNIl0J5ZnSYFZa4aGe5tlqKQnlLNolnaZqUVWZmZmZmVnZlVndmZmZmVmZ2ZlVmZ1VmeJd3rIyWi4mK6+zmVVV5ylVVVVVqqVVVVWZmZmZmZmZmVmdmZ1ZmZmaGdlVneFVnd4eJummXnGub2WjmVVVp2lVVVVV5nFVVaKhTqGhHuXlJiIlkdUVWdGZKiJeZmHPGhjKnZmdpNYuKZnuslYp7VIc3V3dkaoeUVWZmZmZmVnZmVmdmZmZmVmZmZlVmZ1VmZ3Z4vKt2eHiL6+vGVVWe2lVVVVWai1VVVWZmZmZmVmZmVmd2Z1ZnVmZ3dlVnd1Vnd2aJq5iHiWmc7OjmVVV8uFVVVVV6iFVVabhWuFZq12h3l4t1hjVnZneFZ6qGdmh2c0Z1UXVmFKdVN6qJh5iOZoZbaGdli4eVZmZmZmZmZmZmZmd2ZmZmZmZmZmZmZmZmd3Z5mZl2d3ic3uimZma9zGZmZma6rGZmVWZmZmZmVmZmVnd2Z1ZnVmZ2ZlVndlVnd2aLqHiGiGis7efmVVWbzFVVVVWarFVVaal3qHh5x2hXl3hlZVRWUoZ5hpuZqXhYWXVYBmZ2BUSUaIiHicxbhJhphnhVeolF65dsxnq+lmZu52Z6ZmZplmZndmZohmZ3ZmZnh2ZmZmZmhmZmZmZmZmZmZmZmZmZmyXdqt2iMl2Z+52eKZmZ8pmZodmZrp2Z4ZmZ6ymZmZmZop2ZmZmZmdmZmZmZmZmZmVGRBRzZzeVmoqYh4h4RIWIh5e7mZd7eZZ2VXmmiHpnV4p2R2iW21M3p2M4h3VYp36pd7p3mulmZsx2d6ZmZohmZndmZolmZ3ZmZp2WZmZmZnx2ZmZmZmdmZmZmZmZmZmyHZ6l2eNh2Z+52doZ2Z6pmZ4hmZpiGZ4ZmZ76WZmZmZpt2ZmZmZnl2ZmZmZmZmZmVGMyVkZjeDqlmXuoh5ZpaJRJeqiKd7maZ3Z4mmiHpmRnp1R1iVy1M4pnNJh4VYl36oZ5t2fOpmZu12d6ZmZohmZodmZolmZ3ZmZouGZmZmZnpmZmZmZmZmZmZmZmZmZm14Z5p2aOh3Z+6HdpdmZ9lmZ3hmZqqGZoZmZr2WZmZmZop2ZmZmZnhmZmZmZmZmZmVHMyVkZjeDqlmXuoiJZpaJQ5eqiKd7maZ3Z4mmiHpmVnp1R1iVy1NHp3NJh3VYl36pZ82GiuhmZ+52d4ZmZohmZodmZplmaIZmZnh2ZmZmZmlmZmZmZmZmZmZmZmZmZm2IZ6t3add2aO6Gd4dlV8l1Z4dVVsuFV5ZVV62VVmVVVop1VVVVVWd1VVVVVWZlVVVGIyVyVzeUu3mYqYh5RIaJVZeqmad7iZZ2VommiHpnV3p2R2iWy1NHp2NJh3VYl3uHfu7YeMdmZ812Z4ZmZohmZnZmZohmZ3ZmZnl2ZmZmZmhmZmZmZmZmZmZmZmZmZmuHaZmXaMp2ae6Xd3Z2Z8pmZodmZqiGZ3ZmZ722ZmZmZot2ZmZmZmdmZmZmZmZmZmVGVBRzdzeVmoqYdoh4RIWIh4e7mZd7eZZ2RXmlmHpnZ4t2N2iW3EM3t2M4h3VYp3yXjO7pachmaL2GZ4ZmZndmZnZmZohmZ3ZmZop2ZmZmZnlmZmZmZmdmZmZmZmZmZmuHiYmYaLh2a+6nZ4ZlV7pmZodVVrqFV4ZVV62VVmVVVYp1VVVVVXhlVVVVVWZlVVVGMyRzVjeEqmmYmYh5VZWIZZeqiKd7iaZ3ZommiHpmVnp1R1iV21M3p2NJh3VYp3';
 return balGeometry().scanner(refs,cache,encoded,/* airborne joints */'ZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmd2ZmZmZmZmZnZmZ2ZmZmZmZmZmZmZmZmZmZmZmdmZ2ZmZmZmZmZmdmdmZmZmZmZmZmZneHZmZmZmZ3marLt2ZmZnd4iZnO7smGZmZ3mXd7rdvOyGZmZmZmbamrq+pmZmZmZnvr2pirZmZmiHiYzbeXemZnd4h2d3d3mIhndmeIiHZlZoZ3dlVmaZZmVYmId4dVeIiXllVomYeWVVVlVWVVVXVXVVVWh3hlVWZ2aGVVV2mmVVaJmHeGVXmIh5ZVacy5llVVVVVVVVV1V1VVVod4ZVVmdmdlVWZqqGVWm8zuhlWJru7nVYq+66hVVVVVVVVVdmdVVlaHiGVWZnZ4dVZlabp1V3is7oZWiX3u6FV6ruyYVVVVVVVVVWVmVVVWZ3dlVmZmd2VWZnioZlZ4nJl2Zmd5qcdlepm6hlVVVVVVVVV2Z1VVVod4ZVVmh2hlVWZ5lmZWeJynZmZ8qqlmZWaauHZUN3ZVaXZGdWdmU2d0UyZUYxVFY0MmZlRVV1VjAlVFNIVmhpRkZVNFRCVHVTZXd2VYiZiHmriIi8iJmrmIisiJqsiJiaiZmomYqol72nyWiql3ust2iJqHiZloh4h7uol2ZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZnZmZmZmZmZmZ2ZmdmZmZmZmZmZmZmZmZmZmZmZmZmdmZmZmZmZnZmZmZmZmZmZmaJmJmHZmZmZmZmrsyqqaqGZmZ3nKnM25mHinZmeNu+q7qHaIiGZmaM67qqtmdmZmZmi6mbvbZmZmZmZph3eu15l4hmZmd3dnZ3dod4Z2VneHh2ZWZ2Z3ZVZmiWZlV4iHeGVXeJqIZVZ5mHllVmZVZlVVV1Z1VVVod4ZVVWdmdnVVVol5hVWomLhlV5qqmmVWi8uqZVVVVVVVVVdVdVVVZ3d2VVVnVnZ1VXmqeIZmvtzqhlju7ohlV6vumGVVVVVVVVVXZXVVVWh3hlVVeHZ2VlV6ymVmZ67sqIZp7u1odVir7qp1VVVVVVVVVlVlVVVnd3ZVVWd2ZmZWaap3dmZ6q5d2V5m5iGZWi8mKdVVVVVVVVVdWdVVVaHeGVVVoZoZlVVaadnVWd6yXdlVpqqp2VWm6lmVEhXVXqGR1aGd1NodFImVVIVRXMzJmVjVUV1YgRERThVVopVRGVEVUJmVlNVdld3eImIh4qoiJy3ipqpiJq4ibq3iIm4mZmqmJfJe8erloq4aru6eaiXZomYaYiJeXi7lmZmdmZnd2dmZmZmZmZ3d3ZmZmZnd2dmZmZmZmZnZmZmZoZ3eGZmZmZmZmZmZmZmZmZmZmaHdmZmd2ZmZmZmZmZmZmZmZmZmZmZnZmZmZmZmZmZmaXeWZmZmZmZmZmZmZndndmZnmJuYiIqrenZmaLru6YecrJimZmasismYmXlmdmZmZmfXmX3uZmZmZmZniZnM1mZmZmZmaOzti6Z2ZmVVVVVVVVV1VlVVVnZ3VFVWdmhVRFZ4lmVEeYh4dkRod3eWRFaLuZVHd3d2dmZ2mIhnZmeHiGVVVnd3dVVmead2VaqZibpUeZZotkRXiYmGSImZqIdnZ5eIZ3Z4lnl2ZWVndmZlZ3iHeFW+663cVHrqrsZEWN7ehUZ5mZmGd2eoiXiGeJVpdnVmZ4VWVGZnhndVveu+3GR76q22VGi+3nZGZ4d4d4d4mIl2hmeFWHdkVVd1VVRVVmVVRWVWZVZEV2VWZURnVVV1R5m6qammeNmKh3eKtVmIhWh5hVVVZ3eFZlV3Z3ZnVGh2Z3dEVmV1ZUNIZERoVkdRN3dhNmV2RVZGVEZFVDJndGNWdoUzR1VSNVVyJ1ZVaFRGhFNIclRXRFmZmIiKqZl6qIqcuJmamJqJqJuamamamZp6m7mauaeK2XmqyHiZqGeJqniZmniImH');
}
// Original tutorials have captions above the action and input diagrams to
// either side. Keep only the eight cells whose full bilinear support fits
// between those overlays, and measure entering/leaving contours independently.
function filmCrop(input){
 const central=new Uint8Array(input.length);
 for(let k=0;k<input.length;k+=48){
  for(let x=2;x<=5;x++){central[k+24+x]=input[k+24+x];central[k+32+x]=input[k+32+x]}
 }
 return central;
}
function filmProfile(raw){
 const v=new Float32Array(256),time=new Float32Array(16);
 let sum=0,k=0;
 for(let y=0;y<raw.length;y+=48){
  let offset=y;
  for(let row=24;row<=32;row+=8)for(let x=2;x<=5;x++){
   const a=raw[offset+row+x];v[k++]=a;time[Math.floor(offset/96)]+=a;sum+=a;
  }
 }
 if(sum<1200)return null;
 let before=0,after=0,norm=0;
 for(let cell=0;cell<16;cell++){
  let mean=0;
  for(let i=cell;i<256;i+=16)mean+=v[i];
  mean/=16;
  for(let i=cell;i<256;i+=16){
   const z=v[i]-mean-.65*(time[i>>4]/16-sum/256);
   v[i]=z;norm+=z*z;
   if(i<112)before+=z*z;else after+=z*z;
  }
 }
 if(Math.min(before,after)<15000)return null;
 return {v,before,after,norm,sum};
}
function filmSimilarity(a,b){
 if(!a||!b||a.sum/b.sum<.58||a.sum/b.sum>1.75)return null;
 let approach=0,action=0;
 for(let i=0;i<112;i++)approach+=a.v[i]*b.v[i];
 for(let i=112;i<256;i++)action+=a.v[i]*b.v[i];
 return {approach:approach/Math.sqrt(a.before*b.before),action:action/Math.sqrt(a.after*b.after),
         score:(approach+action)/Math.sqrt(a.norm*b.norm)};
}
function filmCompare(refs,raw,rank,at){
 if(!refs.length)return;
 const q=filmProfile(raw);if(!q)return;
 let best=0,move='',other=0;
 for(const r of refs){
  const s=filmSimilarity(q,r.ref);
  if(!s||s.approach<.62||s.action<.67||s.score<.70)continue;
  if(s.score>best){
   if(move!==r.move)other=best;
   move=r.move;best=s.score;
  }else if(move!==r.move)other=Math.max(other,s.score);
 }
 if(best<.825||best-other<.085)return;
 if(!rank.has(move)||rank.get(move).score<best)rank.set(move,{move,at,score:best,side:'self'});
}
// Look for the wind-up and lowering of the self body before the triangle
// appears. Temporal centring removes any persistent horizon and body markings.
function deltaBody(){
 const cells=6*16,dim=2*cells;
 const groups=[[-17,-16,-15],[-13,-12,-11],[-9,-8,-7],[-5,-4,-3],[-2,-1],[0,1],[2,3],[4,5]];
 const size=dim*groups.length;
 function frame(g,cx=56,mid=41,sx=1,sy=1){
  const v=new Float32Array(dim);
  for(let y=0;y<16;y++){
   const py=Math.round(mid+(y-7.5)*sy);
   for(let x=0;x<18;x++){
    const px=Math.round(cx+(x-8.5)*sx);
    const k=py*112+px,j=y*6+Math.floor(x/3);
    const dy=g[k+112]-g[k-112],dx=g[k+1]-g[k-1];
    v[j]+=Math.min(148,Math.abs(dy));v[j+cells]+=Math.min(148,Math.abs(dx));
   }
  }
  for(let s=0;s<dim;s+=cells){
   let sum=0,mean=0;for(let k=s;k<s+cells;k++)mean+=v[k];mean/=cells;
   for(let k=s;k<s+cells;k++){v[k]-=mean;sum+=v[k]*v[k]}
   const f=1/Math.max(300,Math.sqrt(sum));
   for(let k=s;k<s+cells;k++)v[k]*=f;
  }
  return v;
 }
 function center(v){
  let energy=0;
  for(let k=0;k<dim;k++){
   let m=0;
   for(let j=k;j<size;j+=dim)m+=v[j];
   const avg=m/groups.length;
   for(let j=k;j<size;j+=dim){
    const x=v[j]-avg;v[j]=x;energy+=x*x;
   }
  }
  const inv=1/Math.sqrt(energy||1);
  for(let i=0;i<size;i++)v[i]*=inv;
  return {v,energy};
 }
 function describe(get,i){
  const v=new Float32Array(size);
  for(let j=0;j<groups.length;j++){
   const band=groups[j],base=j*dim;
   for(const d of band){
    const f=get(i+d);
    if(!f)return null;
    for(let k=0;k<dim;k++)v[base+k]+=f[k]/band.length;
   }
  }
  return center(v);
 }
 function decode(b64){
  const s=atob(b64),v=new Float32Array(size);
  if(s.length*2!==size)throw Error('Invalid spread evidence');
  for(let i=0;i<size;i+=2){const x=s.charCodeAt(i>>1);v[i]=(x>>4)-7;v[i+1]=(x&15)-7}
  return center(v).v;
 }
 function dot(probe,target){
  let s=0;
  for(let j=0;j<size;j++)s+=probe[j]*target[j];
  return s;
 }
 return {dim,size,frame,describe,center,decode,dot};
}

function bodyBeforeSpread(cache,reference){
 const d=deltaBody(),target=d.decode(reference),memo=new WeakMap();
 function projected(row,config){
  let map=memo.get(row.raw);
  if(!map)memo.set(row.raw,map=new Map());
  const key=config.join(',');
  if(!map.has(key))map.set(key,d.frame(cache.read(row.raw).gray,...config));
  return map.get(key);
 }
 return (frames,k,p,q)=>{
  const checks=[[56,41,1,1],[56,40,1,.75],[56,42,1,.75]];
  // A smaller gameplay inset can have a different horizontal centre.
  // Estimate it from the observed apex and search the same relative pose.
  if(q.y<=17&&p.y<=18){
   const mid=3*Math.round((p.mu+q.mu)/6);
   for(const x of [mid-3,mid,mid+3])for(const y of [32,34])checks.push([x,y,.75,.75]);
  }
  let top=0,release=null,where;
  for(let i=k;i>=Math.max(17,k-14);i--){
   if(i+5>=frames.length)continue;
   const t=frames[i].t;
   if(Math.abs(frames[i+5].t-t-.25)>.056||Math.abs(frames[i-17].t-t+.85)>.065)continue;
   for(const config of checks){
    const a=d.describe(j=>projected(frames[j],config),i);
    if(!a||a.energy<1.7)continue;
    const v=d.dot(a.v,target);
    if(v>top){top=v;release=t;where=config}
   }
  }
  return {top,release,where};
 };
}
// Expanding triangular boundary. Unordered RGB differences are only
// used to measure contrast. The model never stores or tests a hue.
function deltaTracker(){
 function dist(a,i,b,j){
  const x=a[i]-b[j],y=a[i+1]-b[j+1],z=a[i+2]-b[j+2];
  return Math.sqrt((x*x+y*y+z*z)/3);
 }
 function line(raw,i,d){
  const a=dist(raw,i,raw,i-d),b=dist(raw,i,raw,i+d);
  return .5*(a+b-dist(raw,i-d,raw,i+d));
 }
 function frame(raw,prev){
  const h=new Uint8Array(W*32),v=new Uint8Array(W*32);
  for(let y=4;y<31;y++)for(let x=10;x<102;x++){
   const p=y*W+x,i=p*4;
   const motion=dist(raw,i,prev,i);
   if(motion<8)continue;
   const width=Math.max(line(raw,i,8),line(raw,i,4));
   const depth=Math.max(line(raw,i,8*W),line(raw,i,4*W));
   h[p]=Math.min(1.3*motion,width);v[p]=Math.min(1.3*motion,depth);
  }
  const list=[];
  // Look for a transverse bar, then follow both edges up from its ends.
  // Gaps are allowed where the target reticle cuts through the bar.
  for(let y=12;y<=27;y++){
   const row=y*W;
   let begin=0,last=0,n=0,clean=0;
   function edge(end,d){
    let best=0,slope=0,origin=0;
    const depth=Math.min(y-4,12);
    for(let m=3;m<=19;m+=2)for(let dx=-2;dx<=5;dx++){
     let s=0,run=0,bottom=0,top=0;
     const u=end+d*dx;
     for(let k=1;k<=depth;k++){
      const i=row-k*W+u-d*Math.round(k*m/16);
      const a=Math.max(h[i],.73*h[i-1],.73*h[i+1]);
      if(a<13)continue;
      if(k<=4)bottom++;if(k>=Math.min(6,y-9))top++;
      run++;s+=Math.min(1,a/30)*Math.max(.14,1-.012*(h[i-3]+h[i+3]));
     }
     if(!top||!bottom||run<(y<15?4:5))continue;
     if(s>best){best=s;slope=m/16;origin=u}
    }
    return {best,slope,origin};
   }
   function finish(){
    const span=last-begin+1;
    if(span<9||n<7||n<.50*span||clean<n*.39||span>73)return;
    const mu=(begin+last)/2;
    if(Math.abs(mu-56)>29)return;
    const a=edge(begin,-1),b=edge(last,1);
    const left=a.best,right=b.best;
    if(Math.min(left,right)<2.1||Math.abs(a.slope-b.slope)>.82)return;
    const w=b.origin-a.origin,bar=clean/span;
    if(w<10||w>70)return;
    const s=(.65*Math.min(left,right)+.175*(left+right))*Math.sqrt(Math.min(1,w/20)*bar);
    list.push({y,mu:(a.origin+b.origin)/2,w,s,bar,left,right,lo:a.origin,hi:b.origin,alpha:a.slope,beta:b.slope});
   }
   for(let x=11;x<=100;x++){
    const k=row+x,t=v[k];
    if(t<13)continue;
    if(!n||x-last>4){
     if(n)finish();
     begin=x;clean=n=0;
    }
    last=x;n++;
    if(h[k]<t*1.2&&v[k-W*3]+v[k+W*3]<t*1.7)clean++;
   }
   if(n)finish();
  }
  list.sort((a,b)=>b.s-a.s);
  return {h,v,list};
 }
 return {frame};
}
function deltaMatcher(refs,cache,observe=null,reference=null){
 const move='バルシリーズ／デルタエンド';
 if(!refs.has(move))return null;
 const dictionary=reference||/* spread posture */'aKlniImHdmdnd3d3eGaHamh2lqdmYsVFF5pmAekGEug0d6mnpjXHhaeGlaeXZadnVlWEVWZmVWVVVWVVVVVVWWdlS3qVfa1Wbs51hXcpZmg4iWxozl3XrlzlR1o1VVgVh2eHmXeYdndnh2Z3d1Z3inemiYinRVQ3Rm55OjaXOplHZad4lIeId3Z2h3aIR3Z3Z2Z1ZnZmZXZmZmZmZmZmVlVmu1fW3l7m7ny3uphrpVRahYdJtRd2lieGVjdFRjVFh3eHmHeId4dniIeHiamYq4mnmUWndxJIuTSbgzOIo3N6g2N3dENYp2eGh2eYd2eHZmdmZmZmZWVmZmZmeId2m6qXu4mXx5OY1JeZ5JeZyHimiFWmg3OmgWRWdGV1RFVVd3d3d3d3m4nHd5mXZYhHdHRHY0FnlBOHiZmYlJmHq0eoebp2aWdXZ2dnZ2d3Z2d3VmZViGaWnGq2qoqXl4Z4pnV3o1N2ZEBliTTj63fjvLvUZ9qFVNh2YqZFVHRUQ1M0ZmZmVWZWZmZnZmZmZmZ2ZWdnV3hneZqXhpd1mZh2i5uWfIuWVoZmaXh2SXhmiXh2d4h4d3d3dnd4d3d3Z3d3ZWZnRGVHRGZHQ2NXSGh2aWiHnFnXu3rnhmhoiVeXiHiWd3d3Zndnd3d3d3dnd3d3ZXdoaIlniquYhnRmqleHhjZ3dzVXapl3Z3d3R3dXp3d3mJmKiIiIiIiIiIiIiIiIdnd4VYdYVHdYRGQ5FmdXRnZnZXVYODQoSVVZqnbJmZjId3d3Zndnd3d3d3d3d3d3ZXdoZ4lnipuXhnRmqleHhjaHdyVXaZp3V3d3d3dnp3d4mJmKiIiIiIiIiIiIiImIdnh4ZYhYVHdYRGQ4FmZWRnZnZXRXNUIYWGRqmZe5qrnJd3d3Zndnd3d3d3d3d3d3ZXdoZ4lnipqXhnRmmVeHhjaHdmRXaZh3l2dqp2d3V2d3iIh5eIh4h4d4d3d4d3iHdnd3VYdYRHZHNGQ4BmZFNWVXVWRXNugYeOl4h+lMysit';
 if(!dictionary)return null;
 const check=bodyBeforeSpread(cache,dictionary);
 const detector=deltaTracker(),memo=new WeakMap();
 function profile(cur,old){
  const last=memo.get(cur.raw);
  if(last?.old.deref()===old.raw)return last.list;
  const list=detector.frame(cur.raw,old.raw).list.filter(x=>x.s>=2.75).slice(0,5);
  memo.set(cur.raw,{old:new WeakRef(old.raw),list});
  return list;
 }
 function body(frames,i,cx,base){
  const top=base<17?25:32,bottom=base<17?43:50;
  let strength=0,framesWithMotion=0,peak=0;
  for(let j=i;j>=Math.max(2,i-12);j--){
   const p=cache.read(frames[j].raw),prev=cache.read(frames[j-2].raw);
   let own=0,flanks=0;
   for(let y=top;y<bottom;y++)for(let x=-8;x<8;x++){
    const k=y*W+cx+x,other=k+(x<0?-13:13);
    if(p.edge[k]>47&&Math.abs(p.gray[k]-prev.gray[k])>21)own++;
    if(p.edge[other]>47&&Math.abs(p.gray[other]-prev.gray[other])>21)flanks++;
   }
   const v=own-.9*flanks;
   if(v>8&&own<185)framesWithMotion++;
   strength+=Math.max(0,v);
   peak=Math.max(peak,v);
  }
  return {strength,framesWithMotion,peak};
 }
 return frames=>{
  if(frames.length<16)return null;
  const end=frames.at(-1).t,start=Math.max(12,frames.length-32),table=[];
  for(let k=start;k<frames.length;k++){
   const dt=frames[k].t-frames[k-12].t;
   table[k]=dt>=.5&&dt<=.82?profile(frames[k],frames[k-12]):[];
  }
  const hits=[],poseCache=new Map();
  for(let j=frames.length-1;j>start+1;j--){
   if(end-frames[j].t>.67)break;
   for(const wide of table[j]){
    if(wide.s<4||wide.w<15||wide.bar<.55)continue;
    for(let i=j-1;i>=start;i--){
     const dt=frames[j].t-frames[i].t;
     if(dt>.32)break;
     if(dt<.085)continue;
     for(const first of table[i]){
      const dx=Math.abs(first.mu-wide.mu),dy=Math.abs(first.y-wide.y);
      if(dx>8||dy>4||first.w>wide.w*.83||wide.w-first.w<6||first.s<3.3)continue;
      const y=Math.min(first.y,wide.y);
      const left=first.lo+(first.y-y)*first.alpha-wide.lo-(wide.y-y)*wide.alpha;
      const right=wide.hi-(wide.y-y)*wide.beta-first.hi+(first.y-y)*first.beta;
      if(left+right<6||Math.min(left,right)<-4)continue;
      const other=[];
      for(let k=Math.max(start,i-1);k<=Math.min(j+2,frames.length-1);k++){
       if(k===i||k===j)continue;
       const p=table[k].find(q=>Math.abs(q.y-wide.y)<=3&&Math.abs(q.mu-wide.mu)<=8&&q.w>=first.w*.66&&q.w<wide.w*1.42);
       if(p)other.push(p);
      }
      if(!other.length)continue;
      const maximum=Math.max(wide.s,first.s,...other.map(p=>p.s)),sum=first.s+wide.s+Math.max(...other.map(p=>p.s));
      if(sum<12||maximum<4.9)continue;
      const heights=[first,wide,...other];
      if(!heights.some(p=>p.bar>=.72))continue;
      let occupied=0;
      for(let k=i-2;k>=start&&frames[i].t-frames[k].t<=.57;k--){
       if(table[k].some(p=>Math.abs(p.y-wide.y)<4&&Math.abs(p.mu-first.mu)<15&&p.s>=4.2&&p.w>=first.w*.85))occupied++;
      }
      if(occupied>=2)continue;
      const cx=wide.y<17?Math.round((wide.mu+first.mu)/2):56;
      const witness=body(frames,i,cx,wide.y);
      if(witness.strength<62||witness.framesWithMotion<2||witness.peak<18)continue;
      if(maximum<5.5||sum<13.1)continue;
      const key=i+'/'+(wide.y>17?0:Math.round((first.mu+wide.mu)/6));
      if(!poseCache.has(key))poseCache.set(key,check(frames,i,first,wide));
      const pose=poseCache.get(key);
      const at=frames[i].t-.125;
      const hit={at,dt,first,wide,maximum,sum,left,right,occupied,...witness,...pose};
      if(observe)observe(hit);
      if(pose.top<.195&&!(pose.top>=.18&&!occupied&&sum>=14.4&&
         witness.strength>=150&&witness.framesWithMotion>=3&&maximum>=5.6))continue;
      hits.push(hit);
     }
    }
   }
  }
  // At a smaller game scale the apex crosses the excluded upper band.
  // The visible base must then persist across the neighbouring frames,
  // following a shorter, incomplete crossbar and a full body wind-up.
  if(!hits.length)for(let i=Math.max(17,start);i+6<frames.length;i++){
   const at=frames[i].t-.125;
   if(end-at>1.01||frames[i+6].t-frames[i].t>.39)continue;
   for(const first of table[i]){
    if(first.y<13||first.y>17||first.s<2.85||first.w<11||first.w>29||first.bar>.82)continue;
    const aligned=p=>p.y>=13&&p.y<=16&&Math.abs(p.y-first.y)<=3&&
       p.s>=3.1&&p.bar>=.82&&Math.abs(p.mu-first.mu)<=5&&p.w>=14&&Math.abs(p.w-first.w)<=10;
    let earlier=false;
    for(let j=Math.max(start,i-7);j<i;j++)if(table[j].some(aligned))earlier=true;
    if(earlier)continue;
    const trail=[];
    for(let j=i+1;j<=i+6;j++){
     const q=table[j].find(aligned);
     if(q)trail.push(q);
    }
    if(trail.length<4||!trail.some(q=>q.w>first.w+1&&q.s>=3.6)||
       trail.filter(q=>q.bar>.92).length<2)continue;
    const wide=trail.reduce((a,b)=>a.w>b.w?a:b);
    const witness=body(frames,i,Math.round((first.mu+wide.mu)/2),Math.min(first.y,wide.y));
    if(witness.framesWithMotion<3||witness.strength<180||witness.peak<27)continue;
    const pose=check(frames,i,first,wide);
    if(pose.top<.195)continue;
    hits.push({at,first,wide,sum:trail.reduce((s,p)=>s+p.s,0),...witness,...pose});
   }
  }
  if(hits.length){
   const win=hits.sort((a,b)=>b.top-a.top||b.sum-a.sum)[0];
   return {move,side:'self',score:.815,at:win.at};
  }
  return null;
 };
}
// ライデンの腕・肩・胴の輪郭と光の広がりから、発射と装甲分離を区別する。
function raidenMatcher(refs,cache){
 const laser='ライデン／レーザー',purge='ライデン／脱衣';
 const fire=refs.has(laser),shed=refs.has(purge);
 if(!fire&&!shed)return ()=>null;
 const memo=new WeakMap();
 function read(r){
  if(memo.has(r.raw))return memo.get(r.raw);
  const {gray:g,edge:e}=cache.read(r.raw);
  let peak=0;
  for(let y=18;y<=47;y+=2)for(let x=20;x<=92;x+=2)peak=Math.max(peak,g[y*112+x]);
  const high=.85*peak;
  let left=0,right=0,front=0,torso=0,feet=0,body=0,wings=0;
  for(let y=18;y<=48;y++){
   const k=y*112;
   for(let x=28;x<=83;x++){
    if(y>=31&&y<=44&&x>=44&&x<=67&&e[k+x]>.3*peak)body++;
    if(g[k+x]<high)continue;
    if(y>=31&&y<=44&&x>=44&&x<=67)torso++;
    if(y>=43&&x>=38&&x<=73)feet++;
    if(y<=30&&x>=48&&x<=63)front++;
    if(y<=34){
     if(x<=49)left++;
     if(x>=62)right++;
    }
    if(y>=31&&(x<40||x>=72))wings++;
   }
  }
  // 肩の左右、肩の間、胴と足元を個別に測る。発光中にも残る胴の縁は body に記録。
  const p={g,peak,front:front/208,left:left/374,right:right/374,feet:feet/216,torso:torso/336,body:body/336,wings:wings/432};
  p.pair=Math.min(p.left,p.right);
  p.total=.5*(p.left+p.right);
  memo.set(r.raw,p);
  return p;
 }
 // 装甲が離れる際に胴の外に発生する左右同時の光条。
 function spokes(p){
  if(p.spokes!==undefined)return p.spokes;
  const {g,peak}=p,high=.86*peak;
  let best=0;
  for(let y=30;y<=43;y++){
   const k=y*112;
   let left=0,right=0;
   for(let x=16;x<=38;x++){
    for(let side=0;side<=1;side++){
     const i=k+(side?111-x:x),v=Math.max(g[i],g[i-112],g[i+112]);
     if(v>=high&&v>Math.min(g[i+336],g[i+448])+.1*peak&&v>Math.min(g[i-336],g[i-448])+.1*peak){
      if(side)right++;else left++;
     }
    }
   }
   best=Math.max(best,Math.min(left,right));
  }
  return p.spokes=best;
 }
 // 胴も脚も消える光球、左右に細く伸びる光条、分離後の姿勢を要求。
 function release(get,i,n){
  const p=get(i);
  if(p.torso<.89||p.feet<.86||p.front<.76)return false;
  let before=0,after=0,burst=0,orb=0;
  for(let j=i-4;j<i;j++){
   const a=get(j);
   if(a.torso<.18&&a.feet<.3&&a.body>.23)before++;
  }
  if(before<2)return false;
  for(let j=i;j<Math.min(n,i+9);j++){
   const a=get(j);
   if(spokes(a)>=7)burst++;
   if(a.torso>=.89&&a.feet>.86&&a.front>.76)orb++;
   if(j-i>=3&&a.torso<.15&&a.feet<.27&&a.body>.24)after++;
  }
  return burst>=2&&orb>=2&&after>=2;
 }
 function discharge(get,i,n){
  const p=get(i);
  if(p.body<.26||p.torso>.40||p.total<.39||p.front<.42||p.pair<.18)return false;
  let ready=0,rise=0,wide=0;
  for(let j=i-5;j<i;j++){
   const a=get(j);
   if(a.torso<.23&&a.body>=.22)ready++;
   if(p.total-a.total>.2&&p.front-a.front>.12)rise++;
   if(p.wings-a.wings>.28&&p.pair-a.pair>.14)wide++;
  }
  if(ready<2)return false;
  const b=get(i-1),a=get(i-2);
  // 肩の外へ広がらない発光は、肩の直上で急に立ち上がった場合に限る。
  // カメラ移動で背景の明るい面が徐々に降りてくるだけでは発射としない。
  if(p.wings<.20&&Math.max(p.front-b.front,p.total-b.total)<.24)return false;
  const clear=b.torso<.23&&a.torso<.3;
  if(!clear||Math.max(a.total,b.total)>p.total+.16)return false;
  let arc=0,tail=0,pair=0;
  for(let j=i+1;j<Math.min(n,i+9);j++){
   const a=get(j);
   if(j-i<=2&&a.total>=.32&&a.front>=.26)arc++;
   if(j-i>=2&&a.total<p.total-.12&&a.torso<.32&&a.body>=.23&&a.front<p.front-.08)tail++;
   if(j-i<=2&&a.wings>=.30&&a.pair>=.35)pair++;
  }
  // V字や高速のように直前の回転をほとんど伴わない両肩の発射。
  const sudden=p.wings>=.38&&p.pair>=.40&&p.torso<.2&&p.feet>=.1&&p.feet<.65&&p.body>=.39;
  // 両肩で光が持続し、中央の胴の輪郭が隠れなければ、収束を待たずに確定できる。
  const held=pair===2&&get(i+1).body>.43&&get(i+2).body>.43&&p.feet>.13&&
    p.pair>.67&&p.pair-b.pair>.42&&p.torso<.38&&p.body>.47;
  if(held||sudden&&pair>0&&wide>=2&&p.wings-b.wings>.20)return true;
  // しゃがみ位置の両肩から大きく発光した後、胴を残して光が収束。
  if(p.pair>.6&&p.front>.78&&p.wings>.20&&p.body>.39&&p.pair-b.pair>.35&&arc>=1&&tail>=2)return true;
  // ハーフは初発光の左右差が小さく、その後に片側だけが残り得る。
  const visible=p.torso<=.34&&(p.torso<.26||p.body>.48);
  // すでに片側が光っていて発射口が開かない場合は、前方の爆風を保留する。
  const close=Math.abs(p.left-p.right);
  const contract=visible&&p.wings>=.024&&p.feet>=.008&&(close<.34||close<.39&&p.pair-b.pair>.19)&&
    rise>=1&&tail>=2&&p.total-b.total>.1&&p.front-b.front>.065;
  const spread=p.pair>.4&&p.total-b.total>.11&&p.feet>.09&&p.wings-b.wings>.17&&
    p.front>.6&&p.torso<.20&&p.wings>=.26;
  return arc>=1&&(contract||spread);
 }
 // 横に流れて撃つ片側の太い直進光。両肩の予備回転だけでは採らない。
 function sidelong(get,i,n){
  const p=get(i);
  if(p.torso<.5||p.torso>.8||p.feet<.25||p.wings<.31||p.front>.42||p.body<.20)return false;
  const b=get(i-1);
  if(b.torso>.15||b.body<.39||b.wings>.28)return false;
  let arcs=0,line=0,body=0;
  for(let j=i-5;j<i;j++){
   const a=get(j);
   if(a.body>=.47&&a.torso<.18&&a.total>.11&&a.wings>.07)arcs++;
  }
  if(arcs<3)return false;
  for(let j=i;j<Math.min(i+6,n);j++){
   const a=get(j);
   if(Math.max(a.left,a.right)>.65&&Math.abs(a.left-a.right)>.38&&a.torso>.48)line++;
   if(a.body>.27&&a.torso<.45&&a.torso>.15&&a.wings>.11)body++;
  }
  return line>=1&&body>=2;
 }
 return (rows,at)=>{
  const n=rows?.length;
  if(!n||n<9)return null;
  const end=rows[n-1].t,get=i=>read(rows[i]);
  let first=Math.max(5,n-21);
  for(let j=n-1;j>=first-4;j--){
   const dt=rows[j].t-rows[j-1].t;
   if(!(dt>.024&&dt<.082)){first=j+5;break}
  }
  for(let i=first;i<n-2;i++){
   const t=rows[i].t;
   if(end-t>1.015||at!=null&&Math.abs(t-at)>.401)continue;
   const move=release(get,i,n)?purge:(discharge(get,i,n)||sidelong(get,i,n))?laser:null;
   if(move)return refs.has(move)?{move,side:'self',score:.8,at:t}:null;
  }
  return null;
 };
}
// 既存候補の発動時刻の前後0.4秒で視認できた技のフル名、または保留のnull。
function raidenKind(rows,at,cache){
 const key=raidenMatcher(new Set(['ライデン／レーザー','ライデン／脱衣']),cache)(rows,at);
 return key?.move||null;
}
// 112×64, central field. Compare spatial and temporal contrasts only.
// The broad vertical exhaust of an ascending missile is brightest in its
// narrow lower part and continues upward between two dark shoulders.
function launchCone(g){
 let peak=1;
 for(let y=16;y<=46;y+=2)for(let x=39;x<=72;x++)peak=Math.max(peak,g[y*112+x]);
 let top=0,base=0,streaks=0,body=0,flank=0,sym=0,side=0,stem=0,opening=0;
 const cut=peak*.795;
 for(let dy=0;dy<31;dy++){
  const y=dy+16;let width=0,line=0,left=0,right=0;
  for(let u=0;u<18;u++){
   const k=y*112+55-u,a=g[k],b=g[k+2*u+1],v=+(a>=cut)+ +(b>=cut);
   if(u<10){
    if(y<=27)top+=v;
    if(y>=33&&y<=43)base+=v;
    if(u<=6&&v===2)sym++;
    if(u<4&&v>0)stem++;
    if(a>=cut)left++;
    if(b>=cut)right++;
    if(v>0)width=u+1;
    line+=v;
   }else if(u>=13){
    flank+=v;
    if(y>=37&&Math.max(a,b)<peak*.64)body++;
   }
   if(u<13&&y>35&&u>=7)side+=v;
  }
  if(line>=12&&Math.min(left,right)>=4)streaks++;
  if(y<=26)opening+=width;
 }
 return {peak,top,base,streaks,body,flank,side,sym,stem,opening};
}
function coneMatcher(refs,cache){
 const move='グリスボック／S核';
 if(!refs.has(move))return null;
 const known=new WeakMap();
 function value(row){
  if(!known.has(row.raw))known.set(row.raw,launchCone(cache.read(row.raw).gray));
  return known.get(row.raw);
 }
 const active=f=>f.peak>=135&&f.body>=9&&f.stem>=69&&f.streaks>=14&&(
   f.top>=118&&f.base>=78&&f.sym>=96&&f.opening>=80&&f.flank<96||
   f.base>=174&&f.side>80&&f.body>=17&&f.sym>=105&&f.flank<205);
 return rows=>{
  const end=rows.at(-1).t;
  for(let i=rows.length-3;i>=3;i--){
   const t=rows[i].t;if(end-t>1.015)break;
   const q=value(rows[i]);
   // Viewed almost vertically, the launcher occludes the upper part of
   // the exhaust. Follow the same cone as it fills from bottom to top,
   // then breaks into two thin sides with an opening down the middle.
   if(q.base>=185&&q.top<66&&q.sym>=95&&q.stem>=65&&q.body>=20&&q.flank<80){
    let rise=false,fade=false,clear=false,lead=0,filled=0;
    for(let j=i-1;j>=0&&t-rows[j].t<.28;j--){
     const p=value(rows[j]);
     if(p.base<45&&p.sym<45&&p.top<88)lead++;
    }
    for(let j=i;j<rows.length&&rows[j].t-t<.385;j++){
     const p=value(rows[j]),dt=rows[j].t-t;
     if(dt<.205&&p.base>=171&&p.sym>=93&&p.body>=18&&p.flank<85)filled++;
     if(dt>.045&&dt<.205&&p.top>=85&&p.top>=q.top+45&&p.streaks>=22&&
        p.sym>=134&&p.base>=186&&p.opening>=92&&p.stem>=79)rise=true;
     if(rise&&p.sym<=25&&p.top<85&&p.base<85&&p.opening>=70)fade=true;
     if(fade&&dt>.175&&p.sym<=18&&p.base<27&&p.stem<=29)clear=true;
    }
    if(clear&&lead>=2&&filled>=3)return {move,at:t,side:'self',score:.86};
   }
   if(!active(q))continue;
   let count=0,span=0,post=false,pre=0,bold=false,old=false;
   for(let j=i-1;j>=0&&t-rows[j].t<.37;j--){
    const v=value(rows[j]);
    if(active(v))old=true;
    if(v.sym<57&&v.base<65&&v.top<127)pre++;
   }
   if(old||pre<2)continue;
   for(let j=i;j<rows.length&&rows[j].t-t<.46;j++){
    const dt=rows[j].t-t,v=value(rows[j]);
    if(active(v)){
     count++;span=dt;
     if(v.sym>=139&&v.streaks>=22&&v.opening>=90&&v.top>=110)bold=true;
    }
    if(dt>.125&&v.stem<48&&v.sym<30&&v.top<85&&v.base<75)post=true;
   }
   if(count>=3&&span>=.085&&span<=.31&&post&&bold)return {move,at:t,side:'self',score:.86};
  }
  return null;
 };
}
// Symmetry and changing area of the projectile immediately above the player.
// Changes below the hands, and either side gauge, are outside these regions.
function orbMetrics(g,p){
 let peak=0;
 for(let y=20;y<48;y++)for(let x=40;x<72;x++)peak=Math.max(peak,g[y*112+x]);
 const cut=peak*.69;
 let inside=0,outside=0,small=0,big=0,sides=0,wings=0,cap=0,neck=0,crown=0,
  smallPair=0,bigPair=0,shell=0,deep=0,above=0,lower=0,raised=0,upper=0,left=0,right=0,
  centre=0,trunk=0,tip=0,fresh=0,high=0,core=0,balance=0;
 for(let y=20;y<49;y++)for(let x=0;x<20;x++){
  const i=y*112+55-x,j=i+1+2*x;
  const a=g[i],b=g[j],v=+(a>=cut)+ +(b>=cut);
  const hot=+(a>=cut&&a>p[i]+39)+ +(b>=cut&&b>p[j]+39);
  if(x<7&&y>=29&&y<40){
   small+=v;fresh+=hot;
   if(v===2)smallPair++;
   if(x<=4&&y<=36)inside+=v;
   if(x<=4&&y>=34&&y<37)neck+=v;
   if(x<=3&&y>=31&&y<=35)centre+=a+b;
   if(a>=cut)left++;if(b>=cut)right++;
   if(y<34)upper+=v;
  }
  if(x<8&&y<=29){cap+=v;if(y<=26)tip+=v}
  if(x<9&&y>=25&&y<=31){raised+=v;above+=hot}
  if(x<11&&y>=31&&y<48){
   big+=v;high+=hot;
   if(v===2)bigPair++;
   if(y>=40)lower+=v;
   if(x>5&&y>=34&&y<=45){shell+=v;if(v===2)balance++}
   if(x<=3&&y>=37&&y<=42){core+=v;deep+=+(a<peak*.25)+ +(b<peak*.25)}
  }
  if(x<8&&y>=40)trunk+=Math.abs(a-p[i])+Math.abs(b-p[j]);
  if(x>=7&&x<13&&y>=29&&y<40)outside+=hot;
  if(x>=12&&y>=30&&y<45){sides+=hot;wings+=v}
  if(y<28&&x<=15)crown+=v;
 }
 return {peak,small,smallPair,fresh,inside,neck,upper,cap,tip,raised,above,outside,lower,big,bigPair,
    high,shell,balance,deep,core,centre:centre/(peak*40||1),flank:Math.min(left,right),wings,sides,crown,trunk:trunk/144};
}
function orbMatcher(refs,cache){
 const small='シュタインボック／メロン',big='シュタインボック／大メロン';
 if(!refs.has(small)&&!refs.has(big))return null;
 const memo=new WeakMap();
 function check(r,old){
  const p=memo.get(r.raw);
  if(p?.prev.deref()===old.raw)return p.q;
  const q=orbMetrics(cache.read(r.raw).gray,cache.read(old.raw).gray);
  memo.set(r.raw,{prev:new WeakRef(old.raw),q});
  return q;
 }
 const compact=f=>f.peak>120&&f.small>=27&&f.small<=89&&f.smallPair>=11&&
   f.flank>=14&&f.fresh>=12&&f.inside>=19&&f.outside<13&&f.lower<35&&f.crown<106;
 const large=f=>f.peak>120&&f.high>=78&&f.bigPair>=39&&f.big>=103&&f.crown<112&&f.sides<62;
 return rows=>{
  const end=rows.at(-1).t;
  let result;
  for(let i=5;i<rows.length-3;i++){
   const t=rows[i].t;if(end-t>1.015||t-rows[i-5].t>.328)continue;
   const q=check(rows[i],rows[i-5]);
   const a=compact(q),b=large(q);
   if(!a&&!b)continue;
   let n=0,pairs=0,fresh=0,raised=0,clear=0,gone=0,down=0,up=0,flank=0,peak=0;
   let core=0,wide=0,shell=0,outer=0,length=0,area=0,low=0,strong=0,full=0;
   let overhead=0,origin=0;
   // Suppress a second onset from the same rising projectile. A nearby
   // reflecting surface can briefly hide the core, then reveal it again.
   for(let j=Math.max(5,i-(a?17:6));j<i;j++){
    const p=check(rows[j],rows[j-5]);
    if(a&&compact(p)||b&&large(p))strong++;
    if(t-rows[j].t<.205&&p.crown>=144)overhead++;
   }
   if(strong>(a?2:1))continue;
   for(let j=i;j<rows.length&&rows[j].t-t<=.445;j++){
    const f=check(rows[j],rows[j-5]),dt=rows[j].t-t;
    if(rows[j].t-rows[j-5].t>.335)break;
    if(dt<.225&&compact(f)){
     n++;pairs=Math.max(pairs,f.smallPair);fresh=Math.max(fresh,f.fresh);
     peak=Math.max(peak,f.centre);flank=Math.max(flank,f.flank);
    }
    if(dt<.2&&f.outside<11&&f.lower<31)clear++;
    // The expanding projectile starts at the hands. A strike from overhead
    // can produce a similar hollow flash once its sparks cover the torso.
    if(dt<.19&&f.lower>=44&&f.sides<12&&f.high>=59)origin++;
    if(dt>=.10&&dt<=.39){
     if(f.raised>=21&&f.above>=15&&f.tip<47)raised++;
     if(f.smallPair<=8)gone++;
     if(f.centre<.48&&f.outside>=16&&f.lower<20)down++;
     if(f.fresh<21&&f.outside<16&&f.upper>=14)up++;
    }
    if(dt<.36&&large(f)){
     wide++;length=dt;
     if(f.shell>=35&&f.balance>=12)outer++;
     shell=Math.max(shell,f.shell);area=Math.max(area,f.big);
     if(f.balance>=14&&f.core<14&&f.deep>=10)core++;
     if(f.core>=33&&f.bigPair>=43)full++;
     if(f.lower>=68)low++;
    }
   }
   if(b&&overhead<2&&origin>=2&&wide>=4&&outer>=2&&length>=.14&&shell>=52&&area>=153&&low>=1&&core>=1&&full){
    if(refs.has(big))return {move:big,at:t,side:'self',score:.87};
    return null;
   }
   if(a&&!result&&refs.has(small)&&n>=3&&clear>=3&&pairs>=17&&flank>=21&&fresh>=29&&
      wide===0&&peak>.52&&q.trunk>9&&(raised>=2||down>=2&&gone>=2||raised&&up>=2)){
    result={move:small,at:t,side:'self',score:.81};
   }
  }
  return result;
 };
}
// The trail attached to the sword maintains its angle even when the
// camera turns. Contrast may reverse against a light floor.
function bladeTrace(a){
 const ridge=new Uint8Array(112*51*6);
 for(let x=52;x<=76;x++)for(let y=17;y<=46;y++){
  const p=y*112+x,i=4*p;
  for(let j=i;j<i+3;j++){
   const high=a[j],upper=(a[j-3*448]+a[j-5*448])*.5,lower=(a[j+3*448]+a[j+5*448])*.5;
   const diff=Math.min(high-upper,high-lower),anti=Math.min(upper-high,lower-high);
   if(diff>30)ridge[6*p+j-i]=Math.min(165,diff);
   if(anti>30)ridge[6*p+j-i+3]=Math.min(165,anti);
  }
 }
 let peak=0,y0=0,k0=0,sharp=0,span=0,valid=0,pre=0;
 for(const k of [.52,.72,.92,1.12,1.32,1.52,1.72,-.65,-1,-1.35]){
  for(let y=k<0?26:17;y<=(k<0?42:37);y++)for(let ch=0;ch<6;ch++){
   let sum=0,n=0,hard=0,left=0,right=0,center=0;
   for(let x=0;x<=17;x++){
    const row=y+Math.round(x*k);
    if(row<17||row>46)continue;
    const i=(row*112+55+x)*6+ch,v=Math.max(ridge[i],ridge[i-672]*.78,ridge[i+672]*.78);
    if(!v)continue;
    if(v>73)hard++;
    if(v>47){
     n++;
     if(x<=4)left++;
     else if(x>=11)right++;
     else center++;
    }
    sum+=v;
   }
   if(left<1||center<3||right<1)continue;
   const score=sum/18+hard*2+Math.min(left,right)*3;
   if(k<0)pre=Math.max(pre,score);
   else if(score>peak){peak=score;y0=y;k0=k;sharp=hard;span=right;valid=n}
  }
 }
 return {peak,y:y0,k:k0,sharp,span,valid,pre};
}
function plumeMatcher(refs,cache){
 const move='10／80SP／グライディングラム';
 if(!refs.has(move))return null;
 const memo=new WeakMap();
 function shape(row){
  if(!memo.has(row.raw))memo.set(row.raw,bladeTrace(row.raw));
  return memo.get(row.raw);
 }
 const down=q=>q.k>=.7&&q.k<=1.35&&q.y<=27&&q.valid>=8&&q.sharp>=5&&q.peak>=66;
 return rows=>{
  const end=rows.at(-1).t;
  for(let i=4;i<rows.length-4;i++){
   const t=rows[i].t;
   if(end-t>1.015||!down(shape(rows[i])))continue;
   let calm=0,earlier=0,dense=0,highest=0,near=0,low=0,head=0;
   let run=0,last=0,span=0,empty=0,flash=0;
   // If the opponent's blast hides the middle of the sword, require
   // two aligned ridges before it and three more after it has cleared.
   let entry=0,drop=0,restored=0,persistent=0;
   for(let j=i-1;j>=0&&t-rows[j].t<=.40;j--){
    const p=shape(rows[j]);
    if(p.peak<52){calm++;if(t-rows[j].t<.25)low++}
    if(down(p))earlier++;
   }
   if(earlier>2)continue;
   const before=calm>=2&&low>0;
   if(!before&&(shape(rows[i]).peak<88||shape(rows[i]).sharp<8))continue;
   for(let j=i;j<rows.length&&rows[j].t-t<=.42;j++){
    const p=shape(rows[j]);
    const dt=rows[j].t-t;
    if(p.y<=23&&p.k>=.7&&p.k<=1.35&&Math.abs(p.y-shape(rows[i]).y)<=3){
     if(dt<=.116&&p.sharp>=8&&p.valid>=10&&p.peak>=88)entry++;
     if(dt>.25&&p.sharp>=4&&(p.valid>=9||p.valid>=8&&p.sharp>=5&&p.peak>=p.pre+12)&&p.peak>=67){
      restored++;
      if(p.valid>=11&&p.peak>p.pre+21)persistent++;
     }
    }
    if(dt>=.12&&dt<.26&&p.peak<47)drop++;
    if(!down(p))continue;
    if(p.peak>=84)dense++;
    if(p.peak-p.pre>19)near++;
    highest=Math.max(highest,p.sharp);
    if(last&&Math.abs(p.y-last)<=3)run++;
    if(p.y<=23)head++;
    last=p.y;span=rows[j].t-t;empty++;
    if(p.peak>100)flash++;
   }
   if(before&&empty>=5&&dense>=2&&highest>=10&&run>=3&&head>=2&&span>=.19&&
      (near>=2&&flash||near>=4))return {move,side:'self',at:t,score:.8};
   if(entry>=2&&drop>=2&&restored>=3&&persistent>=2&&span>=.365&&head>=4)
    return {move,side:'self',at:t,score:.8};
  }
  return null;
 };
}
function projectionMatcher(refs,cache){
 return coneMatcher(refs,cache)||orbMatcher(refs,cache)||plumeMatcher(refs,cache);
}
// Local radial contrast of newly formed ERL rings, at the native detector size.
// No reading of the indicators. Search both circular and projected arcs.
function deploymentArc(){
 const W=112,N=112*64;
 const enabled=new Uint8Array(N);
 for(let y=16;y<64;y++)for(let x=28;x<=83;x++){
  // All four detach status panels and bottom bars including their glyphs.
  if(y>=25&&y<=34&&(x<41||x>70)||y>=45&&y<=53&&
     (x<=46||x>=51&&x<=61||x>=66)||y>=41&&y<45&&(x<42||x>69))continue;
  enabled[y*W+x]=1;
 }
 const bins=28,probes=[];
 for(const [r,h,tilt] of [[7,7,0],[9,9,0],[11,11,0],[13,13,0],[15,15,0],[17,17,0],[11,8,.28],[14,10,.24],[11,8,-.28],[14,10,-.24],[10,5,0],[13,6,0],[11,4,.2],[11,4,-.2]]){
  const p=new Int16Array(bins*3);
  for(let i=0;i<bins;i++){
   const a=i*Math.PI*2/bins,c=Math.cos(a),s=Math.sin(a);
   const dx=Math.round(c*r),dy=Math.round(s*h+tilt*c*r);
   const nx=c*h/r-tilt*s,ny=s;
   const v=Math.abs(nx)>.65*Math.abs(ny),u=Math.abs(ny)>.65*Math.abs(nx);
   const d=v?u?Math.sign(nx*ny)>0?2:3:0:1;
   const step=[1,112,113,111][d];
   const k=(dy*W+dx)*4+d;
   p[3*i]=k-4*step;p[3*i+1]=k;p[3*i+2]=k+4*step;
  }
  probes.push({r,h,tilt,p});
 }
 function rawFeatures(a,b){
  const edge=new Uint8Array(N*4),indices=[];
  for(let y=19;y<62;y++)for(let x=30;x<82;x++){
   const k=y*W+x;if(!enabled[k])continue;
   const i=k*4;
   if(Math.max(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2])<33)continue;
   let best=0;
   for(let d=0;d<4;d++){
    const j=d===0?2:d===1?224:d===2?226:222;
    const z=enabled[k-j],q=enabled[k+j];
    if(!z||!q)continue;
    const t=j*4;
    let v=0;
    for(let h=i;h<i+3;h++){
     v=Math.max(v,a[h]-Math.max(a[h-t],a[h+t],b[h]-3));
    }
    if(v<29)continue;
    edge[i+d]=v;best=Math.max(best,v);
   }
   if(best>=73)indices.push(i);
  }
  return {edge,indices};
 }
 const sums=new Int16Array(N),counts=new Uint8Array(N),centers=[];
 function scan({edge,indices}){
  if(indices.length<9)return [];
  const winners=[];
  for(const {r,h,tilt,p} of probes){
   // Sparse votes for the possible origin. Most frames have no candidates.
   centers.length=0;
   for(let j=0;j<indices.length;j++){
    const u=indices[j];
    for(let i=1;i<p.length;i+=3){
     const off=p[i],val=edge[u+(off&3)];
     if(val<65)continue;
     const k=(u>>2)-(off>>2);
     const y=k/W|0,x=k-y*W;
     if(x<39||x>74||y<25||y>63)continue;
     if(!counts[k])centers.push(k);
     sums[k]+=Math.min(160,val);counts[k]++;
    }
   }
   let best;
   for(let j=0;j<centers.length;j++){
    const k=centers[j],base=k*4,n=counts[k],votes=sums[k];
    counts[k]=0;sums[k]=0;
    if(n<4||votes<430)continue;
    let support=0,hit=0,high=0,score=0,direct=0,gaps=0,spread=0;
    let active=0;
    for(let i=0;i<bins;i++){
     const u=base+p[i*3+1];
     if(!enabled[u>>2])continue;
     support++;
     const v=Math.max(edge[u]||0,(edge[base+p[i*3]]||0)*.83,(edge[base+p[i*3+2]]||0)*.83);
     if(v<42){gaps++;continue}
     hit++;
     score+=Math.min(165,v);
     if(v>75)high++;
     if(edge[u]>=65)direct++;
     active|=1<<(i>>2);
    }
    for(let q=active;q;q>>=1)spread+=q&1;
    if(support<6||hit<6||high<4||spread<3)continue;
    const total=score/(10+.6*support)+2*high+direct+3*spread;
    if(!best||total>best.score)best={x:k%W,y:k/W|0,r,h,tilt,score:Math.round(total),support,hit,high,direct,spread};
   }
   if(best)winners.push(best);
  }
  return winners.sort((a,b)=>b.score-a.score);
 }
 return {rawFeatures,scan};
}
function arcDeploymentMatcher(refs){
 const move='バルシリーズ／ERL設置';
 if(!refs.has(move))return null;
 const geo=deploymentArc(),memo=new WeakMap();
 function point(r,base){
  const known=memo.get(r.raw);
  if(known?.from.deref()===base.raw)return known;
  const f=geo.rawFeatures(r.raw,base.raw);
  // A line of overlapping rings and foreground explosions produce a
  // dense field of new ridges that is unlike the two short launch arcs.
  const n=f.indices.length,p=n>146?[]:geo.scan(f);
  let arc=0,body=0,high=0;
  for(const k of f.indices){
   const y=(k>>2)/112|0,x=(k>>2)%112;
   if(x>=43&&x<=68&&y>=26&&y<=44){body++;if(y<=39)high++}
  }
  for(const h of p)if(h.h>=6&&h.y>=35)arc=Math.max(arc,h.score);
  const v={from:new WeakRef(base.raw),p,n,body,high,arc};
  memo.set(r.raw,v);
  return v;
 }
 function wave(a,b,lead){
  if(a.n>130||b.n>130||a.n+b.n<86)return false;
  // The arm can already have left the torso when the ring approaches
  // the bottom of the screen. Its upward movement must still be visible.
  if(a.body+b.body<6||a.high+b.high<4){
   if(lead.body<18||lead.high<7||a.body+b.body<4||a.body+b.body>=lead.body*.4)return false;
  }
  for(const f of b.p)for(const g of a.p){
   if(g.x<42||g.x>70||f.x<40||f.x>72)continue;
   const dx=Math.abs(g.x-f.x),dy=f.y-g.y;
   if(dx>6||dy>7||dy< -4)continue;
   if(g.h>=6&&g.h>=.65*g.r&&g.y>=38&&g.r<=11&&g.score>=110&&g.hit>=.55*g.support&&
       f.y>=40&&f.r>=g.r&&f.r-g.r<=8&&f.h>=11&&f.h-g.h>=3&&dy>=0&&
       f.hit>=.59*f.support&&f.score>=88&&f.score+g.score>=227)return true;
   // In close-up the lower half is out of frame. The tip keeps the
   // same centre as the detached forearm passes above it.
   if(g.y>=56&&f.y>=56&&dx<=3&&Math.abs(dy)<=4&&g.r>=9&&g.r<=13&&f.r>=g.r&&
       g.h>=8&&f.h>=8&&g.score>=96&&g.hit>.61*g.support){
    if(f.score>=93&&f.hit>.60*f.support)return true;
    // A lower arc intersecting the masked gauge can still leave almost
    // every visible segment on a single growing circle.
    if(g.r<f.r&&f.r===f.h&&g.r===g.h&&dx<=2&&Math.abs(dy)<=2&&g.score>=100&&
       f.score>=82&&f.hit>=8&&f.hit>.82*f.support&&f.high>=6&&f.direct>=4&&f.spread>=5)return true;
   }
  }
  return false;
 }
 return rows=>{
  const end=rows.at(-1).t,at=j=>point(rows[j],rows[j-2]);
  for(let i=5;i<rows.length-2;i++){
   const t=rows[i].t;
   if(end-t>1.01||end-t<.13||t-rows[i-1].t>.081||t-rows[i-3].t>.22)continue;
   const cur=at(i);
   if(cur.arc<82||!wave(at(i-1),cur,at(i-2)))continue;
   let prior=0,after=0,quiet=0;
   for(let j=i-2;j>=2&&t-rows[j].t<=.265;j--){
    const q=at(j);
    if(q.arc>92||q.n>125)prior++;
   }
   for(let j=i+1;j<rows.length&&rows[j].t-t<=.215;j++){
    const p=at(j);
    if(p.arc>91||p.n>136)after++;
    if(p.arc<82&&p.n<86)quiet++;
   }
   if(!prior&&!after&&quiet>=2)return {move,side:'self',at:rows[i-1].t,score:.815};
  }
  return null;
 };
}
// BAL: a short-lived broad node carries a thin beam between detached
// limbs. A reflector instead sends one tapered line across the view.
// Test either side independently. No gauge, text or marker information.
function beamSide(a,b,flip){
 let n=0,tip=0,far=0,middle=0,head=0,foot=0,highest=0,high=0,low=64;
 let tight=0,wide=0,dense=0,span=0,connection=0,column=0,right=0,weak=0;
 let inBand=0,peakY=0,line=0,last=0,older=0;
 let sx=0,sy=0,sx2=0,sy2=0,change=0,interior=0,body=0,brim=0,torso=0;
 const offset=flip?111:0,d=flip?-1:1;
 for(let y=16;y<64;y++){
  let row=0,lo=80,hi=0,near=0,core=0,maxCont=0;
  for(let x=1;x<55;x++){
   const k=y*112+offset+x*d;
   if(x>=42&&y<=44){
    body+=+(Math.abs(a[k]-b[k])>=36);torso+=+(a[k]>200&&a[k]>b[k]+55);
   }
   if(x>=23&&x<=41&&y>=25&&y<=34||x>=23&&y>=43&&y<=53)continue;
   if(x>=38||y>=37&&y<=39&&x<22||x>=22&&y>=37&&y<=43)continue;
   if(a[k]<=176||a[k]-b[k]<39)continue;
   change++;
   if(a[k]<205||a[k]-b[k]<53)continue;
   if(x<=6)brim++;
   if(x<=22)near++;else right++;
   if(x<=18)far++;else if(x<=28)middle++;else tip++;
   if(y<28)head++;if(y>=48)foot++;
   if(a[k]>=235)interior++;
   if(x===hi+1)core++;else core=1;
   maxCont=Math.max(maxCont,core);
   lo=Math.min(lo,x);hi=x;
   n++;row++;sx+=x;sy+=y;sx2+=x*x;sy2+=y*y;
  }
  if(row+last+older>inBand){inBand=row+last+older;peakY=y-1}
  older=last;last=row;
  if(hi>=30&&lo<8&&row>13)line++;
  if(row>3){
   high=Math.max(high,y);low=Math.min(low,y);
   highest=Math.max(highest,maxCont);
   span=Math.max(span,hi-lo+1);
   if(hi-lo>=22&&row>=17)wide++;
   if(hi-lo>=20&&maxCont>=14&&lo<8)connection++;
   if(row>=10&&hi-lo<30)dense++;
   if(row>=11&&lo<=6)column++;
   if(row<=8&&hi-lo<10)tight++;
   if(near>=12&&hi>=18)weak++;
  }
 }
 const x=sx/(n||1),y=sy/(n||1);
 return {n,x,y,far,middle,tip,head,foot,brim,high,low,h:high-low+1,highest,tight,wide,dense,span,
   connection,column,right,weak,body,torso,interior,change,dx:Math.sqrt(Math.abs(sx2/(n||1)-x*x)),dy:Math.sqrt(Math.abs(sy2/(n||1)-y*y)),inBand,peakY,line};
}
function beamLinkMatcher(refs,cache){
 const rapid='バルシリーズ／ラピッド',reflect='バルシリーズ／リフレ';
 if(!refs.has(rapid)&&!refs.has(reflect))return null;
 const memory=new WeakMap();
 function read(rows,i,flip){
  const r=rows[i],p=rows[i-5];
  let memo=memory.get(r.raw);
  if(memo?.prev.deref()!==p.raw)memory.set(r.raw,memo={prev:new WeakRef(p.raw)});
  return memo[flip]??=beamSide(cache.read(r.raw).gray,cache.read(p.raw).gray,flip);
 }
 return rows=>{
  const end=rows.at(-1).t;
  for(let i=8;i+3<rows.length;i++){
   const t=rows[i].t;
   if(end-t>1.01||t-rows[i-5].t>.34||rows[i+3].t-t>.19)continue;
   for(let side=0;side<2;side++){
    const q=read(rows,i,side);
    if(q.n<92||q.body<12||q.brim<5&&q.middle<55)continue;
    const p=read(rows,i-1,side);
    if(p.n>53||p.change>90)continue;
    const a=read(rows,i+1,side),b=read(rows,i+2,side),c=read(rows,i+3,side);
    const bridge=a.n>=155&&a.far>=100&&a.interior>=110&&a.middle>=48&&a.line>=2&&
          b.n>=280&&c.n>=270&&b.far>=195&&c.far>=195&&b.interior>210&&c.interior>210;
    if(refs.has(rapid)&&(a.n>=245||bridge)&&b.n>=235&&c.n>=208&&a.n<575&&b.n<575&&c.n<575){
     if(read(rows,i-2,side).n>54||read(rows,i-3,side).n>58)continue;
     if((!bridge&&Math.min(a.far,b.far,c.far)<130)||a.body+b.body+c.body<52)continue;
     if((!bridge&&Math.min(a.interior,b.interior,c.interior)<158)||b.dx>9||c.dx>9)continue;
     // The HUD guard can remove the fine tip. Accept the moving lower
     // column if it is continuous, broad and rising in all three views.
     const taper=b.tight>=2&&c.tight>=2;
     const column=a.foot>=350&&b.foot>=350&&c.foot>=300&&q.foot>=200&&
       a.connection>=8&&b.connection>=10&&c.connection>=10&&c.brim>=75&&
       a.y-c.y>=2&&a.far>=155&&b.far>=155&&c.far>=155;
     const rising=b.y>=46&&a.foot>275&&b.foot>245&&c.foot>175&&q.tip>47&&
       q.foot>=170&&q.n>185&&(taper||column)&&a.y>=b.y&&b.y>=c.y&&c.brim>=45;
     const link=b.y>=24&&b.y<=42&&a.y>b.y+3&&b.y>=c.y&&
       q.brim>=28&&b.head>=25&&c.head>=25&&(a.middle>=56||bridge)&&a.line>=2&&
       b.h>=20&&c.h>=17&&b.column>=8&&c.column>=8&&b.span>=30&&c.span>=30;
     if(rising||link)return {move:rapid,side:'self',at:t,score:.81};
    }
    const clipped=q.peakY>=34&&q.peakY<=36&&q.inBand>=q.n*.74&&q.dy<=2.9&&q.h<=5&&q.span>=26;
    if(refs.has(reflect)&&q.n<=234&&q.x<=17&&q.h<=11&&q.wide>=2&&q.dense>=(clipped?3:4)&&q.connection>=2&&
       q.interior>=80&&q.brim>(clipped?15:23)&&q.y>=26&&q.y<40&&q.dx>=6.5&&q.dy<=3.2){
     const narrow=x=>x.n>=42&&x.n<=109&&x.h>=2&&x.h<=7&&x.span>=26&&x.dx>=8.5&&
       x.inBand>=x.n*(clipped ? .89 : .80)&&x.tip>=8&&x.far>=(clipped?19:21)&&x.brim>=6&&Math.abs(x.peakY-q.y)<3&&x.interior>=32;
     if(narrow(a)&&narrow(b)&&narrow(c)&&q.n>=1.7*Math.max(a.n,b.n,c.n)&&
        Math.abs(a.peakY-c.peakY)<1.7&&Math.min(a.body,b.body,c.body)>=18)
      return {move:reflect,side:'self',at:t,score:.82};
    }
   }
  }
  return null;
 };
}
// Shallow launch ellipses near one shoulder. A jump can project only the
// lower rim below an arm. The upper, departing arm is measured separately.
function wristTrace(a,b,sign){
 const d=sign?-1:1,x0=sign?55:56;
 let head=0,low=0,shoulder=0,body=0,lead=0,tip=0,away=0;
 const stripe=new Uint8Array(27*6),rowMax=new Uint8Array(27);
 for(let y=16;y<46;y++){
  if(y>=25&&y<=34)continue;
  for(let x=1;x<=26;x++){
   if(y>41&&x>11)continue;
   const i=(y*112+x0+d*x)*4;
   const diff=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
   if(x<=9&&y>=35&&diff>=42)body++;
   if(diff<36)continue;
   if(y<=23){
    let v=0;
    for(let j=i;j<i+3;j++)v=Math.max(v,a[j]-Math.max(b[j],a[j-448],a[j+448]),
                   Math.min(a[j-448],a[j+448])-a[j]);
    if(v>=38){head++;if(x>12)tip++;else lead++}
    if(diff>=73&&x>=7)away++;
   }
   if(x<=12&&y>=35&&y<=42)shoulder++;
   if(x>=5&&y>=36&&y<=41){
    const up=y<=36?448:896,below=y>=40?448:896;
    let v=0;
    for(let j=i;j<i+3;j++)v=Math.max(v,a[j]-Math.max(b[j],a[j-up],a[j+below]));
    if(v>42){
     stripe[(y-36)*27+x]=v;
     rowMax[x]=Math.max(rowMax[x],v);
     if(v>=73)low++;
    }
   }
  }
 }
 let count=0,hard=0,outer=0,inner=0,first=28,last=0;
 for(let i=5;i<27;i++)if(rowMax[i]>54){
  count++;if(rowMax[i]>=98)hard++;
  if(i<=12)inner++;if(i>=18)outer++;
  first=Math.min(first,i);last=i;
 }
 let best=0,span=0,points=0,feather=0,y0=0,k0=0;
 if(count>=9&&outer>=3&&inner>=2&&hard>=4)for(let y=37;y<=41;y++){
  for(const k of [-.20,-.06,.08,.22,.34])for(const curve of [.008,.026,.052]){
   let sum=0,n=0,strong=0,lo=30,hi=0,start=0,end=0;
   for(let x=5;x<=26;x++){
    const u=x-17,py=y+Math.round(k*u-curve*u*u);
    if(py<36||py>41)continue;
    const j=(py-36)*27+x;
    const v=Math.max(stripe[j],(stripe[j-27]||0)*.73,(stripe[j+27]||0)*.73);
    if(v<57)continue;
    n++;sum+=Math.min(155,v);
    if(v>=98)strong++;
    if(x<=12)start++;if(x>=18)end++;
    lo=Math.min(lo,x);hi=x;
   }
   if(start<2||end<3||hi-lo<12)continue;
   const q=sum/18+n*2+strong+Math.min(start,end)*3;
   if(q>best){best=q;span=hi-lo;points=n;feather=strong;y0=y;k0=k}
  }
 }
 return {head,tip,lead,away,body,shoulder,low,count,hard,outer,inner,first,last,best,span,points,feather,y0,k0};
}
function wristMatcher(refs,cache){
 const move='バルシリーズ／ERL設置';
 if(!refs.has(move))return null;
 const memo=new WeakMap();
 function value(rows,i,sign){
  const r=rows[i],p=rows[i-2];let old=memo.get(r.raw);
  if(old?.from.deref()!==p.raw)memo.set(r.raw,old={from:new WeakRef(p.raw)});
  return old[sign]??=wristTrace(r.raw,p.raw,sign);
 }
 return rows=>{
  const end=rows.at(-1).t;
  for(let i=5;i+3<rows.length;i++){
   const t=rows[i].t;
   if(end-t>1.005||t-rows[i-3].t>.213||rows[i+3].t-t>.208)continue;
   for(let s=0;s<2;s++){
    const a=j=>value(rows,j,s),q=a(i);
    // A lower gauge may cover the outside of the launch streak. Verify
    // a *departing* ridge reaching the edge of the visible forearm,
    // the following empty wrist and a simultaneous high moving tip.
    if(q.inner>=6&&q.count>=8&&q.hard>=5&&q.low>=10&&q.low<=18&&q.last>=14&&
        q.shoulder>=48&&q.body>=42&&q.away>=5&&q.away<=32&&q.head<=12){
     const p=a(i-1),b=a(i+1),c=a(i+2),other=value(rows,i,1-s);
     // A dash turns both shoulders and sweeps the entire field. An arm
     // release starts unilaterally against a quieter opposite shoulder.
     const across=value(rows,i-1,1-s);
     if(across.shoulder*1.5<p.shoulder&&across.body*1.5<p.body&&
        p.hard<=2&&p.low<=5&&p.shoulder>=32&&p.body>=25&&p.away+q.away<=42&&b.inner<=2&&b.low<=4&&
        c.hard<=1&&c.low<=2&&other.low<=2&&other.hard<=1&&
        b.shoulder>=52&&c.shoulder>=52&&b.body+c.body>=118&&q.away+b.away>=17&&
        b.tip+q.tip+p.tip>=3&&b.tip>=2&&c.away>=10&&q.inner>other.inner+3)
      return {move,side:'self',at:t,score:.8};
    }
    if(q.best<160||q.points<15||q.feather<10||q.low<18||q.low>32||q.span<14||q.shoulder<15)continue;
    // A full laser polygon or a cluster of overlapping rings lights a
    // much broader area above the shoulder than the detached forearm.
    if(q.away>32||q.head>13||q.inner<4||q.outer<5||q.last<22)continue;
    const r=a(i-1),p=a(i-2),b=a(i+1),c=a(i+2),e=a(i+3);
    if(p.best>95||r.best>120||c.best>75||e.best>82||c.low>18||e.low>16)continue;
    if(r.body+q.body<48||p.head+r.head+q.head+b.head<6||Math.max(b.outer,r.outer)+q.outer<8)continue;
    if(q.head+r.head+b.head>65||q.away+r.away<6||r.tip+q.tip+b.tip<3)continue;
    if(Math.max(r.hard,b.hard)<5||q.hard<10)continue;
    if(value(rows,i,1-s).low>=q.low*.68)continue;
    return {move,side:'self',at:t,score:.82};
   }
  }
  return null;
 };
}
// A double beam starts as a broad, short backlight. Two compact
// emitters then survive at the ends of the diagonal arms while the
// centre clears. Compare the bilateral shape, not the light's hue.
function pairedFlare(g){
 let top=0,shoulder=0,sides=0,dark=0,hot=0,peaks=0,line=0,both=0;
 let peak=0;
 for(let y=16;y<=46;y+=2)for(let x=28;x<=83;x++)peak=Math.max(peak,g[y*112+x]);
 const cut=peak*.81;
 for(let y=16;y<=46;y++){
  let n=0;
  for(let x=0;x<33;x++){
   const i=y*112+55-x,j=i+1+2*x,a=g[i],b=g[j];
   if(y<=28&&x<18&&Math.min(a,b)>=cut)top++;
   if(y>=29&&x<9&&y<=40&&Math.min(a,b)>cut)shoulder++;
   if(y>=34&&x<8&&Math.max(a,b)<peak*.65)dark++;
   if(x<10||y<17||y>40)continue;
   const v=+(a>=cut)+ +(b>=cut);
   if(x>=14&&x<=31&&y<=35){
    hot+=v;
    if(v===2){both++;n++}
    if(Math.min(a,b)>=peak*.91)peaks++;
   }
   if(y<=31&&x>22&&v===2)sides++;
  }
  line=Math.max(line,n);
 }
 return {peak,top,shoulder,sides,dark,hot,peaks,line,both};
}
function pairMatcher(refs,cache){
 const move='シュタインボック／Wレーザー';
 if(!refs.has(move))return null;
 const memo=new WeakMap();
 function point(r){
  if(!memo.has(r.raw))memo.set(r.raw,pairedFlare(cache.read(r.raw).gray));
  return memo.get(r.raw);
 }
 return rows=>{
  const end=rows.at(-1).t;
  for(let i=3;i+4<rows.length;i++){
   const t=rows[i].t;
   if(end-t>1.015)continue;
   const a=point(rows[i]);
   if(a.peak<148||a.top<166||a.sides<42||a.hot<360||a.dark<18)continue;
   let before=0,second=false,plume=false,clear=0;
   for(let j=i-1;j>=0&&t-rows[j].t<=.31;j--){
    const p=point(rows[j]);
    if(p.top<82&&p.hot<202&&p.sides<18)before++;
   }
   if(before<2)continue;
   for(let j=i+1;j<rows.length&&rows[j].t-t<.545;j++){
    const p=point(rows[j]),dt=rows[j].t-t;
    if(dt<=.13&&p.top>=159&&p.sides>=31&&p.dark>=21)second=true;
    if(dt>=.065&&p.top<118&&p.both>=35&&p.peaks>=20&&p.dark>=26&&p.line>=6&&p.hot<330)plume=true;
    if(plume&&dt>.18&&p.both>=6&&p.both<=62&&p.hot<188&&p.top<53&&p.dark>=33&&p.peaks>=3)clear++;
   }
   if(second&&plume&&clear>=2)return {move,side:'self',score:.87,at:t};
  }
  return null;
 };
}
// A large spherical boundary centred on the joined bodies. Check the
// upper arc, the two sides and their persistent expansion. Keep all player
// information bands and the floor under the wings out of the samples.
function shellObserver(){
 const arcs=[];
 for(let y=35;y<=44;y+=1)for(let r=12;r<=25;r++){
  const a=[];
  for(let b=-18;b<=18;b++){
   const angle=Math.PI*b/36,c=Math.cos(angle),s=Math.sin(angle);
   function index(t){
    const x=Math.round(55.5+s*(r+t)),v=Math.round(y-c*(r+t));
    return v<15||v>46?-1:(v*112+x)*4;
   }
   if(index(-2)<0||index(2)<0)continue;
   a.push([b,index(-2),index(-1),index(0),index(1),index(2)]);
  }
  if(a.length>=23)arcs.push({y,r,a});
 }
 return (raw,old)=>{
  const edge=new Uint8Array(7168);
  let count=0,wing=0;
  for(let y=15;y<=46;y++)for(let x=27;x<=84;x++){
   const j=(y*112+x)*4;
   const d=Math.max(Math.abs(raw[j]-old[j]),Math.abs(raw[j+1]-old[j+1]),Math.abs(raw[j+2]-old[j+2]));
   if(d>=28){edge[j>>2]=d;count++;if(y>=31&&Math.abs(x-55.5)>=12)wing++}
  }
  if(count<38||wing<6||count>1570)return [];
  const best=[];
  for(const {y,r,a} of arcs){
   let power=0,hard=0,hits=0,left=0,top=0,right=0,solid=0,off=0;
   const bands=[0,0,0,0,0,0];
   for(const [b,lo,p,j,q,hi] of a){
    if(!(edge[j>>2]||edge[p>>2]||edge[q>>2]))continue;
    let z=0,dir=0;
    for(let k=0;k<3;k++){
     const min=Math.min(raw[lo+k],raw[hi+k]),max=Math.max(raw[lo+k],raw[hi+k]);
     const up=Math.max(raw[j+k],raw[p+k]-5,raw[q+k]-5)-max;
     const down=min-Math.min(raw[j+k],raw[p+k]+5,raw[q+k]+5);
     if(up>z){z=up;dir=k}
     if(down>z){z=down;dir=k+3}
    }
    if(z<20)continue;
    power+=Math.min(z,100);hits++;
    if(z>=42)hard++;
    if(b<-7)left++;else if(b>7)right++;else top++;
    const n=++bands[dir];
    if(n>solid)solid=n;
   }
   if(hits<13||Math.min(left,right)<3||top<2)continue;
   const score=Math.round(power/a.length+hard+Math.min(left,right)*3+solid*1.5+hits*.5);
   best.push({score,hits,hard,solid,left,top,right,y,r,count,wing});
  }
  return best.sort((a,b)=>b.score-a.score);
 };
}
function sphereMatcher(refs,cache){
 const move='エンジェラン／エンジェルクライ';
 if(!refs.has(move))return null;
 const trace=shellObserver(),memo=new WeakMap();
 function observe(rows,i){
  const now=rows[i].raw,old=rows[i-5].raw,seen=memo.get(now);
  if(seen?.old===old)return seen.list;
  const list=trace(now,old).filter(p=>p.r>=16&&p.hits>=26&&p.left>=7&&p.right>=7&&p.top>=9&&p.solid>=10);
  memo.set(now,{old,list});
  return list;
 }
 return rows=>{
  const end=rows.at(-1).t;
  for(let i=5;i+3<rows.length;i++){
   const t=rows[i].t;
   if(end-t>.90||t-rows[i-5].t>.345)continue;
   for(const p of observe(rows,i)){
    if(p.score<113||p.r>21||p.hits<29||p.y<36)continue;
    let growth=false;
    for(let j=i+1;j<rows.length&&rows[j].t-t<=.39;j++){
     const dt=rows[j].t-t;
     for(const q of observe(rows,j)){
      if(Math.abs(q.y-p.y)>4||q.r<p.r+2||q.score<126||q.hits<30||q.solid<13)continue;
      if(dt<=.124&&q.r-p.r<=7&&q.wing>=p.wing+25&&q.count>=p.count+50)growth=true;
      if(growth&&dt>=.18&&q.r>=22&&q.wing>p.wing+50)return {move,side:'self',at:t-.10,score:.85};
     }
    }
   }
  }
  return null;
 };
}
// Detect growing circular or tilted rims using only the direction and
// magnitude of the contour. A boundary can be lighter or darker than
// the sky. The sign and the channel do not identify a move.
function launchRims(){
 const mask=new Uint8Array(7168),templates=[],N=32;
 for(let y=15;y<64;y++)for(let x=23;x<=88;x++){
  if(y>=25&&y<=34&&(x<=40||x>=71)||y>=39&&y<=45&&(x<=41||x>=70))continue;
  if(y>=45&&y<=52&&(x<47||x>64)||y>=53&&y<59&&x>=43&&x<=68)continue;
  mask[y*112+x]=1;
 }
 function add(r,h=r,k=0){
  const a=new Int16Array(3*N);
  for(let b=0;b<N;b++){
   const t=b*2*Math.PI/N,c=Math.cos(t),s=Math.sin(t);
   const dx=Math.round(c*r),dy=Math.round(s*h+c*r*k);
   const nx=c*h/r-k*s,ny=s;
   const normal=Math.abs(nx)>1.8*Math.abs(ny)?1:Math.abs(ny)>1.8*Math.abs(nx)?112:nx*ny>0?113:111;
   const j=dy*112+dx;
   a[b*3]=j;a[b*3+1]=j-normal;a[b*3+2]=j+normal;
  }
  templates.push({r,h,k,a});
 }
 for(const r of [7,9,11])add(r);
 for(const k of [-.52,.52])for(const r of [7,10,13])add(r,Math.round(r*.71),k);
 function energy(old,now,next){
  const edge=new Uint8Array(7168),ch=new Uint8Array(7168);
  let count=0,power=0,origin=0,up=0,down=0,shift=0;
  for(let y=16;y<62;y++)for(let x=24;x<=87;x++){
   const p=y*112+x,i=4*p;
   if(!mask[p])continue;
   const hor=mask[p-2]&&mask[p+2],ver=mask[p-224]&&mask[p+224];
   let best=0,code=0;
   for(let j=i;j<i+3;j++){
    const v=now[j],f=v-old[j];
    if(Math.abs(f)<23)continue;
    const d=next?Math.min(Math.abs(f),Math.abs(v-next[j])+17):Math.abs(f);
    if(d<23)continue;
    let a=0,b=0;
    if(hor){
     a=v-Math.max(now[j-8],now[j+8]);
     b=Math.min(now[j-8],now[j+8])-v;
    }
    if(ver){
     a=Math.max(a,v-Math.max(now[j-896],now[j+896]));
     b=Math.max(b,Math.min(now[j-896],now[j+896])-v);
    }
    const e=Math.min(d,f>0?a:b);
    if(e>best){best=e;code=(j-i)+(f<0?3:0)}
   }
   if(best<25)continue;
   edge[p]=best;ch[p]=code;
   if(best>=50){
    count++;power+=best;
    if(y<31)up++;else down++;
    if(x>=43&&x<=68&&y>=31)origin++;
    if(x<40||x>71)shift++;
   }
  }
  return {edge,ch,count,power,origin,up,down,shift};
 }
 const buckets=new Uint8Array(6);
 function contour(raw,x,y,o){
  const j=y*112+x,a=o.a,z=raw.edge;
  let score=0,hits=0,hard=0,strong=0,bins=0,visible=0,solid=0;
  let upper=0,bottom=0,left=0,right=0,direct=0;
  buckets.fill(0);
  for(let k=0;k<N;k++){
   const p=j+a[k*3];
   if(!mask[p])continue;
   visible++;
   const l=j+a[k*3+1],r=j+a[k*3+2];
   let b=z[p],id=p;
   if(z[l]*.77>b){b=z[l]*.77;id=l}
   if(z[r]*.77>b){b=z[r]*.77;id=r}
   if(b<29)continue;
   if(z[p]>=44)direct++;
   hits++;
   if(b>=51)hard++;
   if(b>=80)strong++;
   if(k>=18&&k<=30)upper++;
   if(k>=2&&k<=14)bottom++;
   if(k>=10&&k<=22)left++;
   if(k>=26||k<=6)right++;
   bins|=1<<(k>>2);
   score+=Math.min(145,b);
   const seen=++buckets[raw.ch[id]];
   solid=Math.max(solid,seen);
  }
  let spread=0;
  for(let b=bins;b;b>>=1)spread+=b&1;
  const val=score/(7+visible*.71)+hard+strong+solid*1.5+spread*3+direct*.5;
  return {x,y,r:o.r,h:o.h,k:o.k,val:Math.round(val),visible,hits,hard,strong,solid,spread,upper,bottom,left,right,direct};
 }
 const votes=new Uint8Array(7168),totals=new Uint16Array(7168),live=[];
 function scan(raw){
  const z=raw.edge,find=[];
  if(raw.count<7||raw.count>175)return find;
  const edges=[];
  for(let i=16*112;i<62*112;i++)if(z[i]>=52)edges.push(i);
  for(const o of templates){
   live.length=0;
   const a=o.a;
   for(let i=0;i<edges.length;i++){
    const t=edges[i];
    for(let k=0;k<a.length;k+=3){
     const c=t-a[k],y=c/112|0,x=c-112*y;
     if(x<41||x>70||y<24||y>61)continue;
     if(!votes[c])live.push(c);
     votes[c]++;totals[c]+=Math.min(155,z[t]);
    }
   }
   let best=null;
   for(let i=0;i<live.length;i++){
    const c=live[i],n=votes[c],sum=totals[c];votes[c]=0;totals[c]=0;
    if(n<4||sum<310)continue;
    const p=contour(raw,c%112,c/112|0,o);
    if(p.hits<7||p.visible<9||p.spread<3||p.hard<4)continue;
    if(!best||p.val>best.val)best=p;
   }
   if(best)find.push(best);
  }
  find.sort((a,b)=>b.val-a.val);
  return find;
 }
 return {energy,contour,scan,templates};
}
function mobileRimMatcher(refs){
 const move='バルシリーズ／ERL設置';
 if(!refs.has(move))return null;
 const g=launchRims(),memo=new WeakMap();
 function at(rows,i){
  const prev=rows[i-2].raw,key=rows[i].raw,next=rows[i+2].raw;
  let q=memo.get(key);
  if(q?.prev.deref()===prev&&q.next.deref()===next)return q;
  q=g.energy(prev,key,next);q.prev=new WeakRef(prev);q.next=new WeakRef(next);
  memo.set(key,q);
  return q;
 }
 const arcs=q=>q.p??=g.scan(q);
 return rows=>{
  const end=rows.at(-1).t;
  for(let i=4;i+4<rows.length;i++){
   const t=rows[i].t;
   if(end-t>1.005||t-rows[i-3].t>.214||rows[i+4].t-t>.269)continue;
   const q=at(rows,i);
   if(q.origin<27||q.shift>16||q.count>=153)continue;
   const a=at(rows,i-1),b=at(rows,i+1),z=at(rows,i+2);
   // Lower-body release. A bright wake at the feet during a dash also
   // moves the upper field. The right and left launch rims do not.
   const foot=q.up<=6&&a.up<7&&b.up<15&&z.up<=18&&q.shift<=6&&
    q.shift+b.shift<10&&a.shift<7&&z.shift<9&&b.origin>=24&&q.count<=123;
   // An airborne arm produces a tilted arc ahead of the limb, which
   // moves up after separation. Repeated ring fire moves toward the foe.
   const raised=q.origin>=34&&a.origin>30&&a.up<22&&z.up>=13&&z.count<145;
   const arm=q.origin>30&&q.shift<12&&q.count<129&&z.up<18&&z.origin>=38&&
    a.origin>=36&&a.up<35&&b.up<42;
   if(!foot&&!raised&&!arm)continue;
   // A volley can produce a very crisp tilted rim when the regular
   // circular shots move across the player. Reject repeating full rings
   // and a stronger round contour moving away from the body.
   if(!foot&&(arcs(q).some(v=>!v.k&&v.solid>=18&&v.val>=175)&&
      (arcs(a).some(v=>!v.k&&v.val>=150)||arcs(b).some(v=>!v.k&&v.val>=150))))continue;
   for(const p of arcs(q)){
    if(p.k===0){
     if(foot&&p.x>=49&&p.x<=62&&p.y>=45&&p.y<=54&&p.val>=125&&p.solid>=11&&
        p.strong>=10&&p.hits>=p.visible*.67)return {move,side:'self',at:t+.10,score:.82};
    }else if(p.r===7&&p.x>=44&&p.x<=67){
     if(raised&&p.y>=32&&p.y<=46&&p.val>=187&&p.solid>=19&&p.hits>=p.visible*.80&&
        p.strong>=16)return {move,side:'self',at:t,score:.82};
     if(arm&&p.y<=32&&p.val>=130&&p.strong>=11&&arcs(b).some(r=>r.k===p.k&&r.r>p.r&&
       Math.abs(r.x-p.x)<4&&Math.abs(r.y-p.y)<4&&r.solid>=9&&r.hits>=17))
        return {move,side:'self',at:t,score:.82};
    }
   }
  }
  return null;
 };
}
// Motion made by the scythe tip. Look for an elongated leading edge
// followed by a fan that opens to the right of the raised hand.
function sickleTrace(g,base){
 const ridge=new Uint8Array(112*52*6),filled=new Int16Array(6),left=new Int16Array(6);
 const bands=new Int16Array(48);
 let centre=0,rim=0,shift=0;
 for(let y=15;y<49;y++)for(let x=12;x<101;x++){
  const p=y*112+x,k=4*p;
  let changed=0;
  for(let ch=0;ch<3;ch++){
   const i=k+ch,a=g[i],d=a-base[i];
   if(Math.abs(d)<=19)continue;
   changed=Math.max(changed,Math.abs(d));
   const s=ch+(d<0?3:0);
   if(x>=65&&x<100&&y<47&&Math.abs(d)>30)bands[s*8+((y-15)>>2)]++;
   if(y>=19&&y<43&&Math.abs(d)>28){
    if(x>=68&&x<=98)filled[s]++;
    if(x>=13&&x<=43)left[s]++;
   }
   if(Math.abs(d)<29||x<57||y<17||y>46)continue;
   const b=g[i-896],c=g[i+896];
   const v=d>0?a-Math.max(b,c):Math.min(b,c)-a;
   if(v<22)continue;
   ridge[p*6+s]=Math.min(170,v,Math.abs(d)+15);
   if(v>=48)rim++;
  }
  if(changed>45){
   if(x>=47&&x<=64&&y>=30&&y<=43)centre++;
   if(x<39&&y<=36)shift++;
  }
 }
 let value=0,slope=0,y0=0,hard=0,span=0,narrow=0,top=0,low=0;
 if(rim>=26&&shift<=115)for(const k of [-.12,0,.13,.25,.38,.52,.68,.85,1]){
  for(let y=17;y<=(k<0?45:34);y++)for(let ch=0;ch<6;ch++){
   let n=0,sum=0,strong=0,root=0,tip=0,mid=0,first=55,last=0;
   for(let x=0;x<38;x++){
    const u=y+Math.round(k*x);
    if(u<17||u>46)continue;
    const p=(u*112+60+x)*6+ch;
    const v=Math.max(ridge[p],.85*ridge[p-672],.85*ridge[p+672]);
    if(v<28)continue;
    if(v>=61)strong++;
    sum+=Math.min(140,v);n++;
    if(x<13)root++;else if(x>=22)tip++;else mid++;
    first=Math.min(first,x);last=x;
   }
   if(tip<2||mid<3||root<2)continue;
   const q=sum/29+n+strong+3*Math.min(tip,root);
   if(k>0)top=Math.max(top,q);else low=Math.max(low,q);
   if(q>value){value=Math.round(q);slope=k;y0=y;hard=strong;span=last-first;narrow=n}
  }
 }
 const wing=Math.max(...filled),far=Math.max(...left);
 let lead=0;
 for(let i=0;i<6;i++)lead=Math.max(lead,filled[i]-left[i]);
 return {value,slope,y0,hard,span,narrow,top:Math.round(top),low:Math.round(low),wing,far,lead,centre,rim,shift,bands};
}
function scytheMatcher(refs){
 const move='スペシネフ／鎌回し';
 if(!refs.has(move))return null;
 const memo=new WeakMap();
 function read(rows,i){
  const key=rows[i].raw,old=rows[i-3].raw,p=memo.get(key);
  if(p?.old===old)return p;
  const q=sickleTrace(key,old);q.old=old;memo.set(key,q);return q;
 }
 function opening(a,b){
  for(let k=0;k<48;k+=8){
   let low=0,top=0,cover=0,fill=0;
   for(let i=0;i<8;i++){
    if(i>=5)low+=a[k+i];if(i<3)top+=a[k+i];
    if(b[k+i]>=45)cover++;
    fill+=b[k+i];
   }
   if(low>=173&&top<=100&&a[k+7]>=68&&a[k+6]>=51&&cover>=7&&fill>=595)return true;
  }
  return false;
 }
 return rows=>{
  const end=rows.at(-1).t,at=i=>read(rows,i);
  for(let i=5;i+5<rows.length;i++){
   const t=rows[i].t;
   if(end-t>1.01||t-rows[i-3].t>.201||rows[i+5].t-t>.31)continue;
   const p=at(i);
   if(p.centre<58||p.shift>154)continue;
   const b=at(i+1),c=at(i+2);
   // A close view shows the same long leading edge before and after
   // the blade passes the camera. The middle of the arc obscures it.
   if(p.value>=145&&p.slope>=.13&&p.slope<=.68&&p.narrow>=24&&p.y0<=23&&p.hard>=15&&
      b.value<82&&c.value<65&&Math.max(b.wing,c.wing)>=350){
    for(let j=i+3;j<=i+5;j++){
     const q=at(j);
     if(q.value>=132&&q.narrow>=20&&q.hard>=13&&Math.abs(q.slope-p.slope)<.22&&
        Math.abs(q.y0-p.y0)<=4)return {move,at:t,side:'self',score:.81};
    }
   }
   // From farther away, the lower portion fills first, then the arc
   // sweeps across the full right half. Require a stationary far side.
   if(b.far>46||b.shift>24||b.lead<415||b.centre<68||p.rim<39||!opening(p.bands,b.bands))continue;
   const a=at(i-1);
   const stable=p.lead>=155&&p.far<=45&&p.shift<=23;
   // After landing, the view can still be settling when the hand
   // rises. Confirm that both later frames cover the near side alone.
   const landing=a.shift>=190&&p.lead>=65&&p.far<158&&p.centre>=85&&b.lead>=482&&
    b.far<=24&&c.far<=24&&c.shift<=20&&c.lead>=220&&at(i+3).lead>=175;
   if(!stable&&!landing)continue;
   if(a.lead>=163||a.centre<33||a.wing>360||c.lead<185)continue;
   if(Math.max(at(i+3).centre,at(i+4).centre)<62)continue;
   return {move,at:t,side:'self',score:.81};
  }
  return null;
 };
}
// Approach, short torso pulse, and connection of the separated part.
function joinPulse(g,a,b){
 let up=0,outer=0,head=0,top=0,abd=0,chest=0,leg=0,hard=0;
 let n=0,central=0,cold=0,fall=0,rise=0,extra=0;
 let left=0,right=0,enter=0,exit=0,stem=0;
 for(let y=16;y<=47;y++)for(let x=42;x<=69;x++){
  const i=112*y+x,v=g[i],lo=a[i],hi=b[i],pulse=v-Math.max(lo,hi);
  if(y<=31){
   if(lo>v+42&&hi>v+42)cold++;
   if(Math.abs(lo-v)>34)enter++;
   if(Math.abs(hi-v)>34)exit++;
   if(pulse>37)up++;
  }
  if(y>=32&&x>=48&&x<=63){
   if(lo>v+35)fall++;
   if(v>lo+35)rise++;
   if(lo>=v+35&&hi>=v+35)extra++;
  }
  if(pulse<29)continue;
  n++;
  if(x<47||x>=65)outer++;
  if(y<32||x<47||x>=65)continue;
  if(y>=35&&y<=46&&x>=52&&x<=59)central++;
  if(x>=51&&x<=60&&y>=41&&pulse>=58)stem++;
  if(x<56)left++;else right++;
  if(pulse>=60)hard++;
  if(y<36)head++;else if(y<40)chest++;else if(y<=43)abd++;else leg++;
 }
 return {n,central,hard,outer,head,chest,abd,leg,up,cold,enter,exit,fall,rise,extra,stem,left,right};
}
function returnMatcher(refs,cache){
 const move='バルシリーズ／ERL回収';
 if(!refs.has(move))return null;
 const known=new WeakMap(),grey=r=>cache.read(r.raw).gray;
 function point(rows,i){
  const a=rows[i-2],b=rows[i+2],k=rows[i].raw,seen=known.get(k);
  if(seen?.a.deref()===a.raw&&seen.b.deref()===b.raw)return seen;
  const p=joinPulse(grey(rows[i]),grey(a),grey(b));
  p.a=new WeakRef(a.raw);p.b=new WeakRef(b.raw);known.set(k,p);
  return p;
 }
 return rows=>{
  const end=rows.at(-1).t,at=i=>point(rows,i);
  for(let i=6;i+6<rows.length;i++){
   const t=rows[i].t;
   if(end-t>1.01||t-rows[i-4].t>.26||rows[i+4].t-t>.26)continue;
   const p=at(i);
   if(p.up>10||p.n>171||p.stem<6||p.hard<15||p.left<12||p.right<12||
      p.rise<65||p.rise>164||p.fall>41||p.outer>31||p.leg<8)continue;
   const a=at(i-1),b=at(i-2),c=at(i+1),d=at(i+2);
   // A dark compact edge moves down from above the body. The transient
   // light then covers the waist and both sides, and disappears there.
   if(a.cold<5||b.cold<5||a.up>13||b.up>13||d.central>12||at(i+3).central>12)continue;
   if(p.outer<=9&&p.abd>=15&&p.central>=26&&p.central>=p.n*.52&&p.hard>=17&&
      a.central<p.central*.55&&b.central<p.central*.45&&p.enter>=36){
    if(p.exit<12&&a.exit<=29&&p.cold<=4&&c.central<=12&&c.hard<=12||
       p.cold>=12&&p.central>=42&&c.central>=35&&c.up<=12&&c.hard>=26)
     return {move,at:t,side:'self',score:.83};
   }
   // At rest the four limbs are clear of the sky even when the
   // retrievable parts are tiny. Require the entire silhouette to flash.
   if(p.head>=20&&p.leg>=17&&p.hard>=20&&p.stem>=8&&p.central>=16&&p.up<=3&&
      p.exit<9&&p.extra<=4&&p.fall<=5&&a.central<6&&b.central<6&&c.central<=13&&
      a.cold+b.cold>=19&&a.cold+b.cold<=75&&p.cold<5)
      return {move,at:t,side:'self',score:.83};
  }
  return null;
 };
}
// Detect a detached limb by the expanding rim swept out from the shoulder
// or the shin. This measures a transient line, not the fill of a circle.
function separatingRim(){
 const W=112,N=7168,area=new Uint8Array(N);
 for(let y=14;y<63;y++)for(let x=25;x<=86;x++){
  if((y>=25&&y<=33||y>=37&&y<=43)&&(x<42||x>69))continue;
  if(y>=47&&y<=50&&(x<=46||x>=51&&x<=60||x>=65))continue;
  if(y>=52&&y<=59&&x>=43&&x<=68)continue;
  area[y*W+x]=1;
 }
 const opts=[];
 const bins=32;
 for(const [slope,height] of [[0,1],[.60,.57],[-.60,.57],[.91,.47],[-.91,.47],[.25,.35],[-.25,.35],[0,.5]]){
  for(const radius of (height===1?[7,10,14]:[7,10])){
   const steps=[0,2,4,6],points=[];
   for(let a=0;a<bins;a++){
    const u=Math.cos(a*Math.PI*2/bins),v=Math.sin(a*Math.PI*2/bins);
    const nx=u*height-v*slope,ny=v;
    const step=Math.abs(ny)>1.9*Math.abs(nx)?112:Math.abs(nx)>1.9*Math.abs(ny)?1:nx*ny<0?111:113;
    const shifts=steps.map(z=>Math.round(u*(radius+z))+W*Math.round((v*height+u*slope)*(radius+z)));
    points.push({shifts,step});
   }
   opts.push({slope,height,radius,points});
  }
 }
 const cells=new Uint8Array(N),sums=new Uint16Array(N),live=[];
 function lines(prev,now,next){
  const trace=new Uint8Array(N),strong=[];
  let middle=0,low=0,high=0,n=0;
  for(let y=16;y<61;y++)for(let x=28;x<=83;x++){
   const k=y*W+x;if(!area[k])continue;
   const i=4*k,h=area[k-2]&&area[k+2],v=area[k-224]&&area[k+224];
   let val=0,change=0;
   for(let j=i;j<i+3;j++){
    const z=now[j],a=z-prev[j],b=z-next[j];
    if(a*b<=0)continue;
    const p=Math.min(Math.abs(a),Math.abs(b));
    if(p>change)change=p;
    if(p<34||p<=val)continue;
    let d=0;
    if(h)d=a>0?z-Math.max(now[j-8],now[j+8]):Math.min(now[j-8],now[j+8])-z;
    if(v)d=Math.max(d,a>0?z-Math.max(now[j-896],now[j+896]):Math.min(now[j-896],now[j+896])-z);
    val=Math.max(val,Math.min(p,d));
   }
   if(change>=72&&x>=43&&x<69&&y>=32&&y<=48)middle++;
   if(val<32)continue;
   trace[k]=val;
   if(val>=57){n++;if(y<=26)high++;else if(y>=43)low++}
   if(val>=74)strong.push(k);
  }
  return {trace,strong,n,middle,high,low};
 }
 function fit(f,g){
  const proposals=[];
  if(f.strong.length<9||f.strong.length>176||g.strong.length<5||g.strong.length>176||
     f.middle+g.middle<14)return proposals;
  const a=f.trace,b=g.trace;
  for(const shape of opts){
   live.length=0;
   const {points,slope,radius,height}=shape;
   for(let i=0;i<f.strong.length;i++){
    const p=f.strong[i];
    for(let j=0;j<bins;j++){
     const k=p-points[j].shifts[0];
     if(k<20*112||k>=62*112)continue;
     const x=k%112;
     if(x<40||x>71)continue;
     if(!cells[k])live.push(k);
     cells[k]++;sums[k]+=Math.min(170,a[p]);
    }
   }
   let best=null;
   for(let n=0;n<live.length;n++){
    const k=live[n],exact=cells[k],total=sums[k];cells[k]=0;sums[k]=0;
    if(exact<5||total<520)continue;
    let val=0,solid=0,hard=0,visible=0,width=0,mask=0,streak=0,run=0;
    let same=0,grow=0,far=0,matched=0,direct=0,strong=0,spokes=0,arc=0;
    for(let i=0;i<bins;i++){
     const {shifts,step}=points[i],j=k+shifts[0];
     if(!area[j]){run=0;continue}
     const h=Math.max(a[j],.78*a[j-step],.78*a[j+step]);
     visible++;
     if(!(h>=40)){run=0;continue}
     width++;mask|=1<<(i>>2);
     if(h>=76)hard++;
     if(a[j]>=45)solid++;
     streak=Math.max(streak,++run);
     const j1=k+shifts[1],j2=k+shifts[2],j3=k+shifts[3];
     const s=Math.max(b[j],b[j-step]*.72,b[j+step]*.72)||0;
     const v=Math.max(b[j1]||0,b[j2]||0,b[j3]||0);
     const l=Math.max(v,(b[j1+step]||0)*.83,(b[j2+step]||0)*.83,(b[j3-step]||0)*.83,
                         (b[j1-step]||0)*.83,(b[j2-step]||0)*.83);
     if(s>54)same++;
     if(l>=43&&l>=s+18){
      grow++;
      if(v>=53)direct++;
      if(l>=77)strong++;
      if(l>64&&h>64)matched++;
      if((b[j2]||0)>48||(b[j3]||0)>48)far++;
      arc|=1<<(i>>2);
      val+=Math.min(145,l)*.6;
     }
     val+=Math.min(145,h);
    }
    for(let j=mask;j;j>>=1)spokes+=j&1;
    if(spokes<3||width<8||hard<5||grow<4||matched<2)continue;
    let sides=0;for(let j=arc;j;j>>=1)sides+=j&1;
    const score=Math.round(val/(14+visible*.4)+width*1.1+hard+solid+streak*1.35+matched*1.6+grow+2*sides-same*2);
    if(!best||best.score<score)best={x:k%112,y:k/112|0,slope,radius,height,score,visible,width,hard,solid,streak,same,grow,matched,direct,strong,far,spokes,sides,exact};
   }
   if(best)proposals.push(best);
  }
  return proposals.sort((a,b)=>b.score-a.score);
 }
 return {lines,fit};
}

// Trace the limb and the expanding front together. The two end masks are
// compared using only their own time neighbours. Keep this work in the
// worker, and skip the ellipse search if there is no localized pulse.
function separationMatcher(refs){
 const move='バルシリーズ／ERL設置';
 if(!refs.has(move))return null;
 const lens=separatingRim(),memo=new WeakMap();
 function point(rows,i){
  const k=rows[i].raw,lo=rows[i-2].raw,hi=rows[i+2].raw;
  let q=memo.get(k);
  if(q?.lo.deref()===lo&&q.hi.deref()===hi)return q;
  const f=lens.lines(lo,k,hi);
  q={lo:new WeakRef(lo),hi:new WeakRef(hi),f,s:f.strong.length,m:f.middle,h:f.high,l:f.low};
  memo.set(k,q);return q;
 }
 function evidence(p,a,d,b,z){
  const low=d.l+b.l>=42&&b.s>=d.s*.70;
  const tilted=d.s<=99&&b.s<110&&a.s<d.s*.42&&p.s<d.s*.52&&
   z.m<d.m*.65&&b.h>=10&&b.s>=d.s*.8&&b.s<d.s*1.8&&z.s<b.s*.70&&
   Math.min(a.m,d.m,b.m)>=10&&d.m>=32;
  const rising=d.m>=20&&d.m<90&&z.m<d.m&&a.m<d.m*.5&&
   b.m>d.m*1.3&&d.s<b.s&&z.s<b.s*.66;
  const high=d.s<=95&&d.m<=99&&d.h>=d.s*.45&&a.s>=31&&d.s>=a.s&&
   b.s<d.s*.22&&z.s<d.s*.23&&a.m>=25&&d.m>=23&&b.m<d.m*.72;
  if(!low&&!tilted&&!rising&&!high)return false;
  if(d.next?.deref()!==b){d.shapes=lens.fit(d.f,b.f).slice(0,6);d.next=new WeakRef(b)}
  for(const r of d.shapes){
   const side=Math.abs(r.x-55.5),slope=Math.abs(r.slope);
   // An exposed lower arc moves towards the feet. Require outward
   // support spanning more than a single short segment on the ground.
   if(low&&r.y>=42&&r.y<=55&&r.x>=46&&r.x<=66&&r.grow>=14&&r.far>=10&&
      r.matched>=10&&r.sides>=4&&r.strong>=10&&r.same<=4&&r.hard>=14&&r.visible<=27)return true;
   if(side>12)continue;
   if(tilted&&slope>=.6&&r.y<=39&&r.y>=24&&side>=3&&r.width>=19&&r.streak>=14&&
      r.strong>=5&&r.matched>=5&&r.grow>=9&&r.hard>=12)return true;
   // As the arm swings up, the launch plane appears edge-on. The rim
   // can be partly hidden by a blast or briefly visible above the hand.
   if(slope!==.25)continue;
   if(rising&&r.y<=36&&r.y>=22&&side>=5&&r.grow>=8&&r.matched>=5&&r.far>=4&&r.same<=3)return true;
   if(high&&r.y<=30&&r.y>=20&&r.streak>=12&&r.width>=17&&r.hard>=12)return true;
  }
  return false;
 }
 return rows=>{
  const end=rows.at(-1).t;
  for(let i=rows.length-5;i>=4;i--){
   const t=rows[i].t;
   if(end-t>1.005)break;
   if(t-rows[i-4].t>.24||rows[i+4].t-t>.24||t-rows[i-1].t>.077||rows[i+1].t-t>.077)continue;
   if(evidence(point(rows,i-2),point(rows,i-1),point(rows,i),point(rows,i+1),point(rows,i+2)))
    return {move,side:'self',at:t,score:.81};
  }
  return null;
 };
}
// Thin, short-lived lines are often only partially visible in the game.
// Seek coherent arcs at the sides of the character. Each channel is treated
// identically and is dropped before measuring the arc.
function launchPulse(p,a,q,b,z){
 const n=q[0];
 return n>=40&&n<=126&&b[0]>=22&&b[0]<=145&&q[1]>=16&&q[1]<=150&&b[1]>=13&&
  n>a[0]*1.12&&n>p[0]*1.12&&z[0]<n*.92;
}
function releaseRidges(){
 const size=7168,area=new Uint8Array(size),w=112;
 for(let y=10;y<63;y++)for(let x=23;x<=88;x++){
  if((y>=25&&y<=32||y>=37&&y<=43)&&(x<=40||x>=71))continue;
  if(y>=47&&y<=50&&(x<=46||x>=51&&x<=60||x>=65))continue;
  if(y>=49&&x>=82||y>=52&&y<=59&&x>=43&&x<=68)continue;
  area[w*y+x]=1;
 }
 const tables=[],n=36;
 for(const [tilt,ratio] of [[.32,.34],[-.32,.34],[.6,.55],[-.6,.55],[.06,.41],[-.06,.41],[0,1],[.9,.72],[-.9,.72],[.49,.91],[-.49,.91]]){
  for(const r of [7,10,13]){
   const list=[];
   for(let i=0;i<n;i++){
    const t=i*2*Math.PI/n,a=Math.cos(t),b=Math.sin(t);
    const dx=a,dy=tilt*a+ratio*b;
    const nx=ratio*a-tilt*b,ny=b;
    const h=Math.abs(nx)<.5*Math.abs(ny)?112:Math.abs(ny)<.5*Math.abs(nx)?1:nx*ny<0?111:113;
    const off=z=>Math.round(dx*z)+w*Math.round(dy*z);
    list.push([off(r),h,off(r+2),off(r+4),off(r+6),off(r-3)]);
   }
   tables.push({tilt,ratio,r,list});
  }
 }
 function measure(a,b,c){
  const ridge=new Uint8Array(size),points=[];
  let middle=0;
  for(let y=11;y<=61;y++)for(let x=26;x<=85;x++){
   const k=w*y+x;if(!area[k])continue;
   const p=4*k;
   let mag=0,weight=0;
   for(let h=p;h<p+3;h++){
    const v=b[h],pos=v-Math.max(a[h],c[h]),neg=Math.min(a[h],c[h])-v,pulse=Math.max(pos,neg);
    if(pulse<27)continue;
    const q=neg>pos?Math.max(Math.min(b[h-8],b[h+8]),Math.min(b[h-896],b[h+896]))-v:v-Math.min(Math.max(b[h-8],b[h+8]),Math.max(b[h-896],b[h+896]));
    const m=Math.min(pulse,q);
    if(mag<m)mag=m;
    if(weight<pulse)weight=pulse;
   }
   if(weight>=76){
    if(x>=43&&x<=68&&y>=28&&y<=46)middle++;

   }
   if(mag>=25)ridge[k]=mag;
  }
  const edge=new Uint8Array(size);
  for(let y=11;y<=61;y++)for(let x=29;x<=82;x++){
   const k=w*y+x,v=ridge[k];if(v<27)continue;
   const l=Math.max(ridge[k-1],ridge[k-113],ridge[k+111]);
   const r=Math.max(ridge[k+1],ridge[k-111],ridge[k+113]);
   const u=Math.max(ridge[k-112],ridge[k-113],ridge[k-111]);
   const d=Math.max(ridge[k+112],ridge[k+111],ridge[k+113]);
   const h=Math.max(Math.min(l,r),Math.min(u,d));
   if(h>=40||Math.max(l,r,u,d)>=74)edge[k]=v;
   if(v>=57&&h>=40)points.push(k);
  }
  return {edge,points,counts:[points.length,middle]};
 }
 const votes=new Uint8Array(size),live=[],sums=new Uint16Array(size);
 function scan(frame,other){
  const {edge,points,counts}=frame;
  const out=[];
  if(points.length<9||points.length>162||counts[1]<3||other.points.length<8||other.points.length>162)return out;
  const next=other.edge;
  for(const {tilt,ratio,r,list} of tables){
   live.length=0;
   for(let m=0;m<points.length;m++){
    const k=points[m];
    for(let i=0;i<n;i++){
     const c=k-list[i][0];
     if(c<w*17||c>=w*58||c%w<39||c%w>=73)continue;
     if(!votes[c])live.push(c);
     votes[c]++;sums[c]+=Math.min(150,edge[k]);
    }
   }
   let best;
   for(let m=0;m<live.length;m++){
    const k=live[m],direct=votes[k],force=sums[k];votes[k]=0;sums[k]=0;
    if(direct<6||force<510)continue;
    let vis=0,solid=0,hit=0,strong=0,energy=0,first=0,streak=0,longest=0;
    let bits=0,inside=0,outside=0,grow=0,wide=0,follow=0,reach=0,band=0,fall=0,aligned=0;
    let sum=0;
    for(let i=0;i<n;i++){
     const [j,l]=list[i],z=k+j;
     if(!area[z]){streak=0;continue}
     vis++;
     const a=edge[z]||0,b=edge[z-l]||0,c=edge[z+l]||0;
     const d=Math.max(a,.79*b,.79*c);
     if(d<33){streak=0;continue}
     const coords=list[i],j1=k+coords[2],j2=k+coords[3],j3=k+coords[4];
     const before=next[z]||0,behind=next[k+coords[5]]||0;
     const on=Math.max(before,behind);
     const far=Math.max(next[j2]||0,next[j3]||0),near=next[j1]||0;
     const after=Math.max(far,near);
     if(after>=47&&Math.max(far,near)>=on+24){
      grow++;band|=1<<(i>>2);if(far>=58)wide++;
      if(after>=68&&d>=67)follow++;
      if(a>=51&&after>=67)aligned++;
      sum+=Math.min(d,after,154);
     }else if(on>=60)fall++;
     hit++;if(d>=61)solid++;if(d>=95)strong++;
     bits|=1<<(i>>2);
     if(Math.max(edge[z-3*l]||0,edge[z+3*l]||0)>=d*.57)outside++;
     if(a>=56)inside++;
     if(d>=45){
      longest=Math.max(longest,++streak);
      if(streak===i+1)first=streak;
     }else streak=0;
     energy+=Math.min(153,d);
    }
    let span=0;
    for(let m=bits;m;m>>=1)span+=m&1;
    for(let m=band;m;m>>=1)reach+=m&1;
    if(span<3||solid<6||hit<10||grow<5||reach<3)continue;
    longest=Math.max(longest,Math.min(n,first+streak));
    const score=Math.round((energy*.28+sum*1.6-97*outside-149*fall)/(11+vis*.7)+follow*2+aligned*2+reach*2+grow+wide+longest*.66);
    if(!best||score>best.score)best={x:k%w,y:k/w|0,tilt,r,score,vis,hit,solid,strong,inside,outside,direct,longest,span,grow,wide,follow,reach,fall,aligned};
   }
   if(best)out.push(best);
  }
  return out.sort((a,b)=>b.score-a.score);
 }
 return {measure,scan,gate:launchPulse};
}

// Close combat often hides half of the ellipse. Motion at the shoulder
// must precede the ring. A quarter or more of the matched spokes must
// travel at least four samples outwards, unlike an ordinary ring volley.
function releaseMatcher(refs){
 const move='バルシリーズ／ERL設置';
 if(!refs.has(move))return null;
 const lens=releaseRidges(),memo=new WeakMap();
 function at(rows,i){
  const src=rows[i].raw,lo=rows[i-2].raw,hi=rows[i+2].raw;
  let p=memo.get(src);
  if(!p||p.lo.deref()!==lo||p.hi.deref()!==hi){
   p=lens.measure(lo,src,hi);
   p.lo=new WeakRef(lo);p.hi=new WeakRef(hi);
   memo.set(src,p);
  }
  return p;
 }
 function matches(p,a,q,b,z){
  if(!launchPulse(p.counts,a.counts,q.counts,b.counts,z.counts))return false;
  const lead=a.counts[1],center=q.counts[1],tail=b.counts[1];
  if(lead<20||center<40||tail<24)return false;
  if(q.next?.deref()!==b){
   q.arcs=lens.scan(q,b).slice(0,6);q.next=new WeakRef(b);
  }
  for(const h of q.arcs){
   if(h.fall>3||h.outside>2||h.grow<11||h.wide*4<h.grow||h.follow<9||
      h.reach<5||h.direct<8||h.y<21||h.y>42||Math.abs(h.tilt)<.30||h.score<150)continue;
   if(b.counts[0]<q.counts[0]*.82||
      h.hit>=25&&Math.abs(h.tilt)>.45&&Math.min(lead,center,tail)>=64)return true;
  }
  return false;
 }
 return rows=>{
  const end=rows.at(-1).t;
  for(let i=rows.length-5;i>=4;i--){
   const t=rows[i].t;
   if(end-t>1.005)break;
   if(t-rows[i-4].t>.24||rows[i+4].t-t>.24||t-rows[i-1].t>.077||rows[i+1].t-t>.077)continue;
   if(matches(at(rows,i-2),at(rows,i-1),at(rows,i),at(rows,i+1),at(rows,i+2)))
    return {move,side:'self',at:t,score:.815};
  }
  return null;
 };
}
function validPack(o){
 const bank=o?.version===2&&o.featureVersion===seqBankVersion;
 ok(o?.schema===schema&&(o.version===1||bank)&&o.target==='tech_button','技判定用のJSONを選んでください。');
 ok(o.featureVersion===features||bank,'輪郭方式（shape112-v2）の見本が必要です。旧見本は元映像から採り直してください。');
 ok(exact(o,['schema','version','target','featureVersion','id','name','revision','examples'])&&asciiID(o.id)&&textClean(o.name,54)&&Number.isSafeInteger(o.revision)&&o.revision>0&&o.revision<=9999999,'パック情報が不正です');
 ok(Array.isArray(o.examples)&&o.examples.length<=500,'見本は500件以内です');
 const ids=new Set(),seen=new Set();
 for(const e of o.examples){
  ok(exact(e,['id','view','source','times','actor','area','visibility','vec','move','side']),'見本の項目が不正です');
  ok(asciiID(e.id)&&!ids.has(e.id)&&validMove(e.move)&&['self','foe','unknown'].includes(e.side),'技・側・IDを確認してください');
  ok(['unknown','1P','2P'].includes(e.view)&&typeof e.source==='string'&&/^[0-9a-f]{32}$/.test(e.source)&&validTimes(e.times)&&validBox(e.actor)&&validBox(e.area)&&['auto','hidden','visible'].includes(e.visibility),'見本の区間か領域が不正です');
  const key=exampleKey(e);ok(!seen.has(key),'同じ区間が重複しています');seen.add(key);ids.add(e.id);
  if(bank){
   ok(e.side==='self'&&!skipped.has(e.move)&&(machineKey(e.move)!=='アジム'||e.move==='アジム／自爆'),'自機の見本を確認してください。');
   if(exact(e.vec,['sequence'])){seqValidate(e);continue}
  }
  ok(exact(e.vec,Object.keys(featureLengths)),'輪郭データの形式が不正です');
  for(const [k,n] of Object.entries(featureLengths)){
   const s=e.vec[k];let data;
   ok(typeof s==='string'&&s.length===Math.ceil(n/3)*4,'特徴データを読めません');
   try{data=atob(s)}catch{}
   ok(data?.length===n&&btoa(data)===s&&/[^\0]/.test(data),'特徴データが空か不正です');
  }
 }
 if(bank&&o.examples.length)ok(o.examples.some(e=>e.vec.sequence),'連続輪郭の見本がありません。');
 return o;
}
function parsePack(raw) {
 const size = new TextEncoder().encode(raw).length;
 ok(size>0&&size<=3000000,'JSONは3MB以下です');
 const p=validPack(JSON.parse(raw));
 ok(p.examples.length>0,'確定済み見本は0件です。自機または相手を確定してください。');
 ok(p.examples.every(e=>e.side==='self'||e.side==='foe'),'未確定の側が含まれています');
 return p;
}
// For a candidate only: no scoring, no extrapolated event or inferred hit.
// Use a single intensity channel solely for locating edges and registering views.
// No pixel levels, colour bins, stage keypoints or camera parameters enter the descriptor.
function plane(raw){
 ok(raw?.length===N*4,'映像のサイズが違います');
 const gray=new Uint8Array(N),edge=new Uint16Array(N);
 for(let i=0,p=0;i<N;i++,p+=4)gray[i]=Math.max(raw[p],raw[p+1],raw[p+2]);
 for(let i=W+1;i<N-W-1;i++)edge[i]=Math.abs(gray[i-1]-gray[i+1])+Math.abs(gray[i-W]-gray[i+W]);
 return {gray,edge};
}
const identity={a:1,b:0,u:0,v:0};
// Match isolated textured patches outside the actor, then fit a similarity
// transform (previous = [a,-b;b,a] * current + [u,v]) by two-point consensus.
function register(prev,cur,box){
 const points=[],P=prev.gray,C=cur.gray,anchors=[];
 let stable=0,quiet=0,total=0;
 for(let y=12;y<54;y+=7)for(let x=9;x<105;x+=8){
  if(within(x,y,box))continue;
  const center=y*W+x;
  let k=center,peak=0;
  for(let p=center-W;p<=center+W;p+=W)for(let j=p-1;j<=p+1;j++){
   const e=cur.edge[j];if(e>peak){peak=e;k=j}
  }
  total++;if(Math.abs(P[k]-C[k])<9)quiet++;
  if(peak>=26)anchors.push(k);
 }
 // Apply the same still-camera test before the 13 x 13 displacement search.
 if(quiet>=total*.88)return identity;
 for(const k of anchors){
  // Score zero displacement first, the preferred match on a tie. Five
  // contiguous pixels per row, stopping only when neither minimum can change.
  let best=0,second=Infinity,dx=0,dy=0;
  for(let r=k-2*W;r<=k+2*W;r+=W)
   for(let p=r-2;p<=r+2;p++)best+=Math.abs(C[p]-P[p]);
  shifts:
  for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
   const d=j*W+i;if(!d)continue;
   let cost=0;
   for(let r=k-2*W;r<=k+2*W;r+=W){
    const p=r+d;
    cost+=Math.abs(C[r-2]-P[p-2])+Math.abs(C[r-1]-P[p-1])+Math.abs(C[r]-P[p])+
          Math.abs(C[r+1]-P[p+1])+Math.abs(C[r+2]-P[p+2]);
    if(cost>second)break;
   }
   if(cost<best||(cost===best&&i*i+j*j<dx*dx+dy*dy)){second=best;best=cost;dx=i;dy=j}
   else if(cost<second)second=cost;
   if(!dx&&!dy&&!best&&second<=8)break shifts;
  }
  if(best<185&&!dx&&!dy)stable++;
  if(best<=500&&best<=.94*second&&best+8<second)
   points.push({x:k%W,y:Math.floor(k/W),dx,dy});
 }
 if(stable>=Math.max(5,points.length*.8))return identity;
 if(points.length<5)return quiet>total*.7?identity:null;
 let best=[],bestError=Infinity;
 for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
  const p=points[i],q=points[j],x=q.x-p.x,y=q.y-p.y,d=x*x+y*y;
  if(d<400)continue;
  const a=((q.dx-p.dx)*x+(q.dy-p.dy)*y)/d,b=((q.dy-p.dy)*x-(q.dx-p.dx)*y)/d;
  if(Math.abs(a)>.17||Math.abs(b)>.18)continue;
  const inliers=[];let error=0;
  for(const s of points){
   const i=s.x-p.x,j=s.y-p.y;
   const ex=a*i-b*j+p.dx-s.dx,ey=b*i+a*j+p.dy-s.dy,e=ex*ex+ey*ey;
   if(e<=1.65){inliers.push(s);error+=e}
  }
  if(inliers.length>best.length||(inliers.length===best.length&&error<bestError)){best=inliers;bestError=error}
 }
 const n=best.length;
 if(n<5||n<.5*points.length)return null;
 let x=0,y=0,u=0,v=0;
 for(const p of best){x+=p.x;y+=p.y;u+=p.dx;v+=p.dy}
 x/=n;y/=n;u/=n;v/=n;
 let a=0,b=0,d=0;
 for(const p of best){
  const i=p.x-x,j=p.y-y;
  a+=i*(p.dx-u)+j*(p.dy-v);b+=i*(p.dy-v)-j*(p.dx-u);d+=i*i+j*j;
 }
 if(d/n<220)return null;
 a/=d;b/=d;
 return {a:a+1,b,u:u-a*x+b*y,v:v-b*x-a*y};
}
const neighbors=[-W-1,-W,-W+1,-1,0,1,W-1,W,W+1];
// Track new contours, not the entire changed patch. A one-pixel reprojection
// tolerance absorbs aliasing. Strong new edges survive texture crossings.
function contours(prev,cur,m,area){
 const map=new Uint8Array(N),indices=[];
 for(let y=Math.max(9,area[1]);y<Math.min(58,area[3]);y++)
 for(let x=Math.max(4,area[0]);x<Math.min(108,area[2]);x++){
  const k=y*W+x,e=cur.edge[k];if(e<33)continue;
  const ax=Math.round(m.a*x-m.b*y+m.u),ay=Math.round(m.b*x+m.a*y+m.v);
  if(ax<2||ax>=W-2||ay<8||ay>=59)continue;
  const j=ay*W+ax;
  if(Math.abs(prev.gray[k]-cur.gray[k])<8&&Math.abs(prev.edge[k]-e)<17)continue;
  let peak=0,low=255,high=0;
  for(const d of neighbors){
   const v=prev.gray[j+d];if(v<low)low=v;if(v>high)high=v;
   if(prev.edge[j+d]>peak)peak=prev.edge[j+d];
  }
  const newEdge=e>=98&&Math.abs(prev.gray[k]-cur.gray[k])>=45;
  if(peak>=25&&!newEdge&&e<=peak+38&&cur.gray[k]<=high+24&&cur.gray[k]>=low-24)continue;
  if(Math.abs(prev.gray[j]-cur.gray[k])<15&&e<peak+27)continue;
  map[k]=1;indices.push(k);
 }
 if(indices.length>550)return null;
 const groups=[];
 for(const index of indices){
  if(!map[index])continue;
  map[index]=0;const pixels=[index];let x=0,y=0;
  for(let n=0;n<pixels.length;n++){
   const k=pixels[n];x+=k%W;y+=Math.floor(k/W);
   for(let i=k-2*W;i<=k+2*W;i+=W)for(let j=i-2;j<=i+2;j++)
    if(map[j]){map[j]=0;pixels.push(j)}
  }
  const size=pixels.length;
  if(size>=4&&size<310)groups.push({pixels,x:x/size,y:y/size,size});
 }
 return groups;
}
// Weighted splat onto a coarse occupancy map. Coordinates come only from
// the retained binary outlines, never from background intensity.
function bin(out,base,w,h,x,y){
 x=clamp(x,0,w-1.01);y=clamp(y,0,h-1.01);
 const i=Math.floor(x),j=Math.floor(y),k=base+j*w+i;
 x-=i;y-=j;
 out[k]+=(1-x)*(1-y);out[k+1]+=x*(1-y);
 out[k+w]+=(1-x)*y;out[k+w+1]+=x*y;
}
function spreadDetector(actor,area) {
  // The two upper rays must be clear of the horizontal HUD bands.
  const x0=Math.max(4,Math.round(area[0]*W)),x1=Math.min(108,Math.round((area[0]+area[2])*W));
  const y0=Math.max(9,Math.round(area[1]*H)),y1=Math.min(37,Math.round((area[1]+area[3])*H));
  const cx=(actor[0]+actor[2]*.5)*W;
  // Channel-symmetric edge length. The detector never groups pixels by their colour.
  function diff(a,p,b,q) {
    const u=a[p]-b[q],v=a[p+1]-b[q+1],w=a[p+2]-b[q+2];
    return Math.sqrt((u*u+v*v+w*w)/3);
  }
  // Excess path length via the centre pixel rejects smooth slopes and
  // single step edges. Probe one and two pixels on each side of a ridge.
  function ridge(a,k,d){
    const p=k*4;
    return (diff(a,p,a,p-d)+diff(a,p,a,p+d)-diff(a,p-d,a,p+d))*.5;
  }
  function scan(a) {
    const peaks=[], field=new Uint8Array(N);
    for(let y=y0;y<y1;y++){
      for(let x=x0;x<x1;x++){
        const k=y*W+x;
        field[k]=Math.max(ridge(a,k,8),ridge(a,k,4));
      }
      for(let x=x0;x<x1;x++){
        const k=y*W+x,h=field[k];
        if(h>=16&&h>field[k-1]&&h>=field[k+1])peaks.push(x,y);
      }
    }
    // Adapt the Hough voting, paired slopes and common span from traceInfo.
    // For each slope vote for the x intercept at y=22, then check continuity
    // and nearby clutter along the actual contributing pixel positions.
    function rays(sign) {
      const lines=[],acc=new Uint16Array(192);
      for(let i=6;i<=15;i++){
        const slope=i*sign/16;
        acc.fill(0);
        for(let j=0;j<peaks.length;j+=2){
          const b=Math.round(peaks[j]-slope*(peaks[j+1]-22))+40;
          acc[b]++;
        }
        for(let j=2;j<190;j++){
          if(acc[j]<5||acc[j]<acc[j+1]||acc[j]<=acc[j-1])continue;
          const b=j-40;
          let run=[],prev=-1;
          function finish(){
            if(run.length<7)return;
            const top=Math.floor(run[0]/W),bot=Math.floor(run.at(-1)/W);
            if(run.length<.68*(bot-top+1))return;
            let flank=0,signal=0,err=0;
            for(const k of run){
              flank+=Math.max(field[k-4],field[k-3])+Math.max(field[k+4],field[k+3]);
              signal+=Math.min(60,field[k]);
              err+=Math.abs(k%W-b-slope*(Math.floor(k/W)-22));
            }
            const clean=1-flank/(2*signal);
            if(clean<.26||err>.7*run.length)return;
            const score=run.length*clean*(1-err/run.length*.45);
            lines.push({slope,b,top,bot,run,score});
          }
          for(let y=y0;y<y1;y++){
            const x=Math.round(b+slope*(y-22));
            if(x<x0||x>=x1)continue;
            let k=y*W+x;
            if(field[k-1]>field[k])k--;
            else if(field[k+1]>field[k])k++;
            if(field[k]<16)continue;
            if(y-prev>2&&prev>=0){finish();run=[]}
            run.push(k);prev=y;
          }
          finish();
        }
      }
      lines.sort((a,b)=>b.score-a.score);
      const out=[];
      for(const r of lines){
        if(!out.some(z=>Math.abs(z.b-r.b)<3&&Math.abs(z.slope-r.slope)<.18))out.push(r);
        if(out.length>=10)break;
      }
      return out;
    }
    const left=rays(-1),right=rays(1),pairs=[];
    for(const l of left)for(const r of right){
      const top=Math.max(l.top,r.top),bot=Math.min(l.bot,r.bot),span=bot-top+1;
      const open=r.slope-l.slope,apex=22-(r.b-l.b)/open;
      const width=(bot-apex)*open,center=(r.b+l.b+(r.slope+l.slope)*(bot-22))*.5;
      if(span<6||open<.68||Math.abs(l.slope+r.slope)>.46||apex>top+2||apex<top-2.8*span-5||
          width<11||Math.abs(center-cx)>26)continue;
      const score=Math.min(l.score,r.score)*Math.min(1,span/10);
      pairs.push({l,r,width,center,score,top,bot});
    }
    return pairs.sort((a,b)=>b.score-a.score);
  }
  // Verify moving edges concentrated on the near actor before the effect.
  const half=Math.min(12,Math.round(actor[2]*W*.25)),mx=Math.round(cx);
  const top=Math.max(32,Math.round((actor[1]+.25*actor[3])*H));
  const bot=Math.min(55,Math.round((actor[1]+actor[3])*H));
  function movingBody(a,b){
    if(half<3||bot-top<4||mx-half<2||mx+half>W-2)return [];
    function moving(x,y){
      if(x<2||x>=W-2)return false;
      const p=(y*W+x)*4;
      return diff(a,p,b,p)>13 && Math.max(diff(a,p-4,a,p+4),diff(a,p-W*4,a,p+W*4))>23;
    }
    const local=[];
    let flanks=0;
    for(let y=top;y<bot;y++)for(let x=mx-half;x<mx+half;x++){
      if(moving(x,y))local.push(y*W+x);
      flanks+=moving(x+(x<mx?-1:1)*(half+3),y);
    }
    return local.length>=7 && local.length>1.25*flanks+4 ? local : [];
  }
  // A circle's upper half also has two diverging tangents. Check for a
  // straight transverse ridge between the two sides, away from their ends.
  function hasCrossbar(raw,p){
    for(let y=p.bot-4;y<=p.bot+3;y++){
      const lo=Math.round(p.l.b+p.l.slope*(y-22))+2;
      const hi=Math.round(p.r.b+p.r.slope*(y-22))-2;
      if(hi-lo<8||lo<x0||hi>=x1||y<y0||y>=y1)continue;
      let count=0,run=0,longest=0;
      for(let x=lo;x<=hi;x++){
        if(ridge(raw,y*W+x,8*W)>=18){
          count++;run++;longest=Math.max(longest,run);
        }else run=0;
      }
      if(count+longest>=.9*(hi-lo+1))return true;
    }
    return false;
  }
  return {scan,movingBody,hasCrossbar,top};
}
// One scanner belongs to one match, viewpoint and reference pack. Never key
// image data by timestamp. A seek or another source can reuse the same time.
function frameCache(){
 const planes=new WeakMap(),pairs=new WeakMap(),detectors=new Map();
 function read(raw){
  if(!planes.has(raw))planes.set(raw,plane(raw));
  return planes.get(raw);
 }
 function pair(ref,cur,own){
  let previous=pairs.get(cur);
  if(!previous)pairs.set(cur,previous=new WeakMap());
  let boxes=previous.get(ref);
  if(!boxes)previous.set(ref,boxes=new Map());
  const key=own.join(',');
  let match=boxes.get(key);
  if(!match)boxes.set(key,match={m:register(ref,cur,own),areas:new Map()});
  return match;
 }
 function parts(ref,cur,own,crop){
  const match=pair(ref,cur,own);
  if(!match.m)return null;
  const area=crop.join(',');
  if(!match.areas.has(area))match.areas.set(area,contours(ref,cur,match.m,crop));
  return match.areas.get(area);
 }
 function detector(actor,area){
  const key=actor.join(',')+'/'+area.join(',');
  if(!detectors.has(key)){
   const d=spreadDetector(actor,area),rays=new WeakMap();
   detectors.set(key,{...d,scan(raw){
    if(!rays.has(raw))rays.set(raw,d.scan(raw));
    return rays.get(raw);
   }});
  }
  return detectors.get(key);
 }
 return {read,parts,detector,registration:(a,b,box)=>pair(a,b,box).m};
}
function detectSpread(rawFrames,actor,area,cache) {
  // Every eligible pair must reach row 19 from above.
  if(Math.round(area[1]*H)>19)return null;
  const {scan,movingBody,top}=cache?cache.detector(actor,area):spreadDetector(actor,area);
  const bodyPoints=Array.from({length:5},(_,i)=>movingBody(rawFrames[i+1],rawFrames[i]));
  if(bodyPoints.filter(a=>a.length).length<2)return null;
  const seq=rawFrames.map((a,i)=>i>=6?scan(a):null);
  let best=null,reference;
  for(let j=8;j<14;j++)for(const p of seq[j]){
    if(p.width<26||p.score<7||p.top>19||p.bot>top+1)continue;
    const track=[[j,p]];let prev=p;
    for(let i=j-1;i>=6;i--){
      const q=seq[i].find(q=>q.score>=4.2&&q.top<=20&&Math.abs(q.center-prev.center)<9&&
        q.width<=prev.width+4&&q.width>=prev.width*.36&&
        Math.abs(q.l.slope-prev.l.slope)<.39&&Math.abs(q.r.slope-prev.r.slope)<.39);
      if(!q){if(track.at(-1)[0]-i>=2)break;continue}
      track.push([i,q]);prev=q;
    }
    if(track.length<3||prev.width>p.width*.78||p.width-prev.width<8)continue;
    // Compare equal heights. Both rays must travel outward, even when a
    // line's visible end is clipped by another object.
    const y=Math.min(prev.bot,p.bot);
    const at=r=>r.b+r.slope*(y-22);
    if(y<Math.max(p.top,prev.top)||at(prev.l)-at(p.l)<2||at(p.r)-at(prev.r)<2)continue;
    const strong=track.filter(([i,r])=>r.score>=6.7).length;
    if(strong<2)continue;
    const strength=Math.min(1,.04*p.score+.06*track.length+.35*(1-prev.width/p.width));
    if(!best||best.strength<strength){
      const points=Array.from({length:8},()=>[]);
      for(const [i,r] of track){
        const both=r.l.run.concat(r.r.run).filter(k=>k>=(r.top-1)*W&&k<(r.bot+2)*W);
        points[i-6]=Array.from(new Set(both));
      }
      // Only the near actor has positive motion evidence in this detector.
      best={points,bodyPoints,cue:'self',strength};
      reference=track.map(([,r])=>r);
    }
  }
  if(!best)return null;
  // Absence of the wide shape before the event distinguishes onset from
  // an already deployed effect or stage architecture.
  // An interrupted, partially visible pair can score lower than a wide pair.
  // Check for that geometry at the same positions in the pre-event frames.
  function existing(q){
    if(q.width>=20&&q.score>=6.5)return true;
    if(q.score<4.2)return false;
    return reference.some(p=>{
      const top=Math.max(q.top,p.top),bot=Math.min(q.bot,p.bot);
      if(bot-top<5)return false;
      function near(a,b){
        const dx=a.b-b.b,ds=a.slope-b.slope;
        return Math.abs(dx+ds*(top-22))<2.5&&Math.abs(dx+ds*(bot-22))<2.5;
      }
      return near(q.l,p.l)&&near(q.r,p.r);
    });
  }
  let previous=0;
  for(let i=0;i<6;i++){
    const pairs=scan(rawFrames[i]);
    if(pairs.some(existing)&&++previous>=2)return null;
  }
  return best;
}

// Long paired rays may span the whole screen and disappear under ordinary
// connected-component pruning. Preserve the observed ridges and their growth.
function spreadFeature(s,frames,own,preview){
 const body=zeros(224),effect=zeros(480),trace=zeros(80);
 const width=own[2]-own[0],height=own[3]-own[1],cx=(own[0]+own[2])/2;
 const paint=(k,c)=>{if(preview)preview.set(c,k*4)};
 const motion=s.bodyPoints.filter(a=>a.length);
 for(const [j,points] of motion.entries()){
  const off=56*Math.round(3*j/(motion.length-1));
  for(const k of points){
   const x=k%W,y=Math.floor(k/W);
   bin(body,off,8,7,3.5+(x-cx)*12/width,(y-own[1])*6/height);
   paint(k,[90,212,245,255]);
  }
 }
 const rows=s.points.map((points,i)=>({points,i})).filter(r=>r.points.length);
 let locked=0,paired=0;
 for(let j=0;j<rows.length;j++){
  const {points,i}=rows[j],prev=rows[j-1];
  if(prev){
   const m=register(frames[6+prev.i],frames[6+i],own);
   if(m){
    const set=new Set(prev.points);
    let aligned=0;
    for(const k of points){
     const x=k%W,y=Math.floor(k/W);
     const index=Math.round(m.a*x-m.b*y+m.u)+W*Math.round(m.b*x+m.a*y+m.v);
     if(neighbors.some(d=>set.has(index+d)))aligned++;
    }
    paired++;
    if(aligned>.8*points.length)locked++;
   }
  }
  const xs=points.map(k=>k%W),ys=points.map(k=>Math.floor(k/W));
  const lo=Math.min(...xs),hi=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
  const mid=(lo+hi)/2,w=hi-lo+1,h=bottom-top+1;
  let upper=0;
  const phase=Math.round(5*j/(rows.length-1));
  for(const k of points){
   const x=k%W,y=Math.floor(k/W);
   if(y<=top+2)upper=Math.max(upper,Math.abs(x-mid));
   bin(effect,phase*80,10,8,4.5+8*(x-mid)/w,7*(y-top)/h);
   paint(k,[255,217,91,255]);
  }
  // 254 records a paired spreading contour, 255 a moving component.
  const row=[254,128+(mid-cx)*3,top*4,w*3,h*5,points.length,upper*5,
   bottom*4,(w-2*upper)*52/h,Math.round(i*32)];
  row.forEach((a,n)=>trace[i*10+n]=Math.round(clamp(a,0,255)));
 }
 if(paired>=2&&locked===paired){preview?.fill(0);return null}
 return {motion:true,occluded:false,blocked:'',cue:s.cue,preview,
  why:'機体の動作に続いて左右の輪郭が広がりました。',
  support:{bodyHits:motion.length,effectHits:rows.length},
  vec:{body:bytes(body),effect:bytes(effect),trace:btoa(String.fromCharCode(...trace))}};
}
function spreadScore(f,g){
 // Compare onset, expansion and normalized outlines at equivalent phases.
 const phases=a=>Array.from({length:8},(_,i)=>a.trace.slice(10*i,10*i+10)).filter(v=>v[0]===254);
 const a=phases(f),b=phases(g);
 const combined=(vec,n)=>{const out=zeros(n);for(let i=0;i<vec.length;i++)out[i%n]+=vec[i];return unit(out)};
 const body=cosine(combined(f.body,56),combined(g.body,56));
 const effect=cosine(combined(f.effect,80),combined(g.effect,80));
 let loss=0;
 for(let k=0;k<3;k++){
  const x=a[Math.round(k*(a.length-1)/2)],y=b[Math.round(k*(b.length-1)/2)];
  for(const [j,d] of [[1,84],[2,72],[3,152],[4,105],[5,64],[6,135],[7,88],[8,120],[9,208]])
   loss+=Math.min(1,Math.abs(x[j]-y[j])/d);
 }
 const path=clamp(1-loss/27);
 return {spread:true,sim:.2*body+.5*effect+.3*path,s:{body,effect,path},overlap:Math.min(a.length,b.length)};
}
function compute(rawFrames,actor=baseBox,area=full,visibility='auto',withPreview=true,cache=null){
 ok(rawFrames.length===14,'発動前後の14コマが必要です');
 const frames=rawFrames.map(cache?cache.read:plane),own=rect(actor),crop=rect(area);
 const preview=withPreview?new Uint8ClampedArray(N*4):null;
 const body=zeros(224),effect=zeros(480),trace=zeros(80);
 const q={preview,blocked:'',vec:null,motion:false,occluded:visibility==='hidden',cue:'unknown',why:''};
 if(!q.occluded){
  const rays=detectSpread(rawFrames,actor,area,cache);
  if(rays){
   const result=spreadFeature(rays,frames,own,preview);
   if(result)return result;
  }
 }
 const stop=reason=>{q.blocked=reason;return q};
 const cx=(own[0]+own[2])/2,cy=(own[1]+own[3])/2;
 let bad=0,bodyHits=0,bodySize=0;
 const track=[],bodyTrack=[];
 for(let i=1;i<14;i++){
  // Compare wind-up over two samples so the last small motion survives quantization.
  // The scanner only needs accepted observations. Preview still reports full diagnostics.
  if(cache&&(bad>3||i===6&&(bodyHits<2||bodySize<36)||i===9&&!track.length))
    return stop('照合に必要な輪郭が不足しています。');
  const ref=frames[i<=6?Math.max(0,i-2):i-1],cur=frames[i];
  let parts;
  if(cache)parts=cache.parts(ref,cur,own,crop);
  else{
   const m=register(ref,cur,own);
   parts=m&&contours(ref,cur,m,crop);
  }
  if(!parts){bad++;continue}
  if(i<6){
   // The actor can be inside its marked box, or a more distant actor above it.
   const local=parts.filter(p=>p.size>=5&&Math.abs(p.x-cx)<Math.max(12,(own[2]-own[0])*.65)&&p.y>=12);
   if(!local.length)continue;
   const lead=local.sort((p,r)=>r.size-p.size)[0];
   const pts=local.filter(p=>Math.hypot(p.x-lead.x,p.y-lead.y)<13).flatMap(p=>p.pixels);
   if(pts.length<7||pts.length>220)continue;
   bodyHits++;bodySize+=pts.length;
   bodyTrack.push(lead);
   for(const k of pts){
    const x=k%W,y=Math.floor(k/W);
    bin(body,Math.min(3,i-1)*56,8,7,3.5+(x-cx)/5,3+(y-cy)/5);
    if(preview)preview.set([90,212,245,255],k*4);
   }
   continue;
  }
  if(!parts.length)continue;
  // A new object may split or spread. Keep coherent branches, including
  // structures outside the actor box once they have emerged.
  const last=track.at(-1),prior=track.at(-2);
  const px=last?last.x+(prior?(last.x-prior.x)*.6:0):cx;
  const py=last?last.y+(prior?(last.y-prior.y)*.6:0):cy-7;
  const cost=p=>Math.hypot(p.x-px,p.y-py)-Math.min(12,p.size*.49);
  const sorted=parts.slice().sort((a,b)=>cost(a)-cost(b));
  const lead=sorted[0];
  if(!lead||lead.size<5||Math.abs(lead.x-cx)>(last?48:22))continue;
  const chosen=sorted.filter(p=>p===lead||(p.size>=Math.max(4,lead.size*.33)&&
    Math.abs(p.y-lead.y)<8&&Math.abs((p.x+lead.x)/2-cx)<9));
  const pts=chosen.flatMap(p=>p.pixels),n=pts.length;
  if(n<6)continue;
  let x=0,y=0,left=W,right=0,top=H,bottom=0;
  for(const k of pts){
   const a=k%W,b=Math.floor(k/W);x+=a;y+=b;
   left=Math.min(left,a);right=Math.max(right,a);top=Math.min(top,b);bottom=Math.max(bottom,b);
  }
  x/=n;y/=n;
  if(last&&Math.hypot(last.x-x,last.y-y)>21*(i-last.i))continue;
  const w=right-left+1,h=bottom-top+1;
  if(w>82||h>44)continue;
  let xx=0,yy=0,xy=0;
  for(const k of pts){
   const a=k%W,b=Math.floor(k/W);
   xx+=(a-x)**2;yy+=(b-y)**2;xy+=(a-x)*(b-y);
   bin(effect,Math.floor((i-6)*6/8)*80,10,8,4.5+(a-cx)/7,(b-7)/7);
   if(preview)preview.set([255,217,91,255],k*4);
  }
  // Per phase: presence, origin/centroid, extent, area, dispersion, orientation and fill.
  const row=[255,x*2,y*4,w*3,h*5,n,Math.sqrt(xx/n)*6,Math.sqrt(yy/n)*8,
   127+120*xy/(Math.sqrt(xx*yy)||1),255*n/(w*h)];
  row.forEach((a,j)=>trace[(i-6)*10+j]=Math.round(clamp(a,0,255)));
  track.push({x,y,i,w,h,n});
 }
 q.motion=bodyHits>=2&&bodySize>=36;
 q.support={bad,bodyHits,bodySize,effectHits:track.length};
 if(bad>3)return stop('背景の動きが安定しません。場面転換を避けてください。');
 if(!q.motion||q.occluded)return stop('発動前の機体の動作が不足しています。開始位置を調整してください。');
 if(track.length<4||track[0].i>8||track.at(-1).i<10)return stop('エフェクトの出現から移動までを確認できません。出現と終了の位置を調整してください。');
 const first=track[0],last=track.at(-1),dx=last.x-first.x,dy=last.y-first.y;
 const spread=Math.max(...track.map(p=>p.w+p.h))-first.w-first.h;
 const distance=Math.hypot(dx,dy),path=track.slice(1).reduce((s,p,i)=>s+Math.hypot(p.x-track[i].x,p.y-track[i].y),0);
 if(distance<5&&spread<7||path>2.5*distance+13&&spread<10)return stop('軌跡や広がりの根拠が不足しています。');
 const origin=bodyTrack.some(p=>Math.hypot(first.x-p.x,first.y-p.y)<18);
 if(!origin)return stop('機体の動きと発生位置が離れています。');
 q.cue=first.y>=H*.46&&dy<-4?'self':first.y<H*.46&&dy>4?'foe':'unknown';
 q.why=q.cue==='unknown'?'発生位置と進行方向だけでは発動側を決められません。':'発生位置と進行方向を確認しました。';
 q.vec={body:bytes(body),effect:bytes(effect),trace:btoa(String.fromCharCode(...trace))};
 return q;
}
const unpack=vec=>({body:floats(vec.body),effect:floats(vec.effect),trace:Uint8Array.from(atob(vec.trace),c=>c.charCodeAt(0))});
const spreads=t=>t.some((x,i)=>i%10===0&&x===254);
function similarity(f,g){
 if(spreads(f.trace)!==spreads(g.trace))return null;
 if(spreads(f.trace))return spreadScore(f,g);
 const body=cosine(f.body,g.body),effect=cosine(f.effect,g.effect);
 let overlap=0,union=0,loss=0;
 for(let i=0;i<80;i+=10){
  const a=f.trace,b=g.trace;
  if(!a[i]&&!b[i])continue;
  union++;if(!a[i]||!b[i])continue;
  overlap++;
  for(const [j,d] of [[1,20],[2,36],[3,22],[4,36],[5,45],[6,20],[7,22],[8,150],[9,200]])
   loss+=Math.min(1,Math.abs(a[i+j]-b[i+j])/d);
 }
 const path=overlap?clamp(1-loss/(9*overlap)-.3*(1-overlap/union)):0;
 return {sim:.31*body+.41*effect+.28*path,s:{body,effect,path},overlap};
}
function infer(q,examples,vectors){
 const unknown=(reason,top=[])=>({move:'unknown',side:'unknown',reason,top,roleReason:q.why});
 if(q.blocked||!q.vec)return unknown(q.blocked||'輪郭が不足しています');
 if(q.cue==='unknown')return unknown(q.why);
 let f=vectors?.get(q);
 if(!f){f=unpack(q.vec);vectors?.set(q,f)}
 const ranks=[];
 for(const e of examples){
  const match=similarity(f,vectors?vectors.get(e):unpack(e.vec));
  if(!match)continue;
  ranks.push({...match,id:e.id,move:e.move,side:e.side});
 }
 ranks.sort((a,b)=>b.sim-a.sim);
 const distinct=new Map();
 for(const r of ranks)if(!distinct.has(r.move+'/'+r.side))distinct.set(r.move+'/'+r.side,r);
 const top=[...distinct.values()].slice(0,3),[first,second]=top;
 if(!first||first.sim<.77||first.s.body<.52||first.s.effect<.64||first.s.path<.58||first.overlap<(first.spread?3:4))
  return unknown('機体とエフェクトの一致が不足しています。',top);
 if(first.side!==q.cue)return unknown('発動側が見本と一致しません。',top);
 if(second&&first.sim-second.sim<.055)return unknown('類似する候補があるため保留します。',top);
 return {move:first.move,side:q.cue,top,reason:'機体の動作とエフェクトの輪郭・軌跡が近い候補です。',roleReason:q.why};
}
function closest(rows, times) {
 const picks=[];
 let j=0;
 for(const t of times){
  while(j+1<rows.length&&Math.abs(rows[j+1].t-t)<Math.abs(rows[j].t-t))j++;
  if(Math.abs(rows[j].t-t)>.105)return null;
  picks.push(rows[j]);
 }
 if(picks[5].t>=times[6]){const before=rows.findLast(r=>r.t<times[6]);if(!before)return null;picks[5]=before}
 // Refuse a low-rate window; never fabricate missing frames.
 if(new Set(picks.map(r=>r.t)).size<11)return null;
 return picks;
}
// A paired outline often opens in a few frames. Find its onset on the input
// clock instead of subtracting the reference author's post-roll from "now".
function searchSpread(rows,refs,offer,cache,vectors){
 if(rows.length<12)return;
 const end=rows.at(-1).t, start=rows.findIndex(r=>r.t>=end-2);
 const seq=rows.slice(start);
 // Live input has already been cropped to the game. A reference can be
 // embedded in a different layout, so use the live actor box for this pass.
 const own=rect(baseBox),{scan,movingBody,hasCrossbar}=cache.detector(baseBox,full);
 const pairs=seq.map(({raw})=>scan(raw).filter(p=>p.top<=16&&p.bot<=31&&p.score>=4.2).slice(0,8));
 const xAt=(ray,y)=>ray.b+ray.slope*(y-22);
 const candidate=[];
 for(let j=2;j<seq.length;j++){
  if(seq[j].t<end-.65)continue;
  for(const wide of pairs[j]){
   if(wide.width<26||wide.score<6.7)continue;
   const track=[{i:j,p:wide}];
   let prev=wide;
   for(let i=j-1;i>=0&&seq[j].t-seq[i].t<=.42;i--){
    if(seq[track.at(-1).i].t-seq[i].t>.106)break;
    const possible=pairs[i].filter(q=>Math.abs(q.center-prev.center)<10&&
      q.width<=prev.width+4&&q.width>=prev.width*.33&&
      Math.abs(q.l.slope-prev.l.slope)<.39&&Math.abs(q.r.slope-prev.r.slope)<.39);
    // Prefer a smooth centre track over an unrelated stronger line.
    const p=possible.sort((a,b)=>Math.abs(a.center-prev.center)-Math.abs(b.center-prev.center)||b.score-a.score)[0];
    if(!p)continue;
    track.push({i,p});prev=p;
   }
   // The lines originate near the launchers. Two edges that were
   // already more than half a screen apart do not define an onset.
   if(track.length<3||prev.width>W/2)continue;
   // A rapid volley can switch to two unrelated edges in the next picture.
   // Require the crossbar at a large jump in both width and centre.
   if(track.some(({i,p},k)=>{
    const next=track[k+1]?.p;
    return next&&Math.abs(p.center-next.center)>6&&p.width-next.width>16&&!hasCrossbar(seq[i].raw,p);
   }))continue;
   const [strong,second]=track.map(t=>t.p.score).sort((a,b)=>b-a);
   if(strong+second<13.4)continue;
   const first=track.at(-1).i,at=seq[first].t;
   if(at<end-1.05||at-seq[0].t<.32||prev.width>wide.width*.77||wide.width-prev.width<8)continue;
   const y=Math.min(prev.bot,wide.bot);
   // Width change at a common height cancels camera translation. A one-sided
   // displacement needs a longer track and stronger opening.
   const left=xAt(prev.l,y)-xAt(wide.l,y),right=xAt(wide.r,y)-xAt(prev.r,y);
   if(y<Math.max(prev.top,wide.top)||left+right<7||Math.min(left,right)<-4)continue;
   if(Math.min(left,right)<2&&(track.length<4||left+right<11))continue;
   // Check consecutive input frames, including those skipped by the 14-frame
   // descriptor. Persistent pairs must disappear before another onset.
   let occupied=0,missing=false;
   for(let i=first-1;i>=0&&at-seq[i].t<=.52;i--){
    if(seq[i+1].t-seq[i].t>.105){missing=true;break}
    if(pairs[i].some(p=>p.top<=14&&p.score>=6&&p.width>=20))occupied++;
   }
   if(missing||occupied>=2)continue;
   let bars=0;
   for(const {i,p} of track)if(hasCrossbar(seq[i].raw,p)&&++bars>=2)break;
   if(bars<2)continue;
   const strength=(wide.width-prev.width)/wide.width+.04*wide.score+.05*track.length;
   candidate.push({strength,track,at,first});
  }
 }
 if(!candidate.length)return;
 const motions=seq.map((frame,i)=>i?movingBody(frame.raw,seq[Math.max(i-2,0)].raw):[]);
 const checked=new Set();
 for(const {first,at,track} of candidate.sort((a,b)=>b.strength-a.strength)){
  if(checked.has(first))continue;
  checked.add(first);
  if(checked.size>4)break;
  const bodyPoints=[];
  for(let i=first;i>0&&at-seq[i].t<=.75&&bodyPoints.length<5;i--){
   if(seq[i].t-seq[i-1].t>.105)break;
   if(motions[i].length&&motions[i].length<=220)bodyPoints.unshift(motions[i]);
  }
  if(bodyPoints.length<2)continue;
  const points=Array.from({length:8},()=>[]),frames=[];
  track.reverse();
  for(let k=0;k<Math.min(8,track.length);k++){
   const {i,p}=track[Math.round(k*(track.length-1)/Math.min(7,track.length-1))];
   points[k]=Array.from(new Set(p.l.run.concat(p.r.run).filter(n=>n>=(p.top-1)*W&&n<(p.bot+2)*W)));
   frames[6+k]=cache.read(seq[i].raw);
  }
  const q=spreadFeature({points,bodyPoints,cue:'self'},frames,own,null);
  if(q)offer(infer(q,refs,vectors),at);
 }
}
// Names are in camera order. No observations may supply a missing identity.
// Only the near player on a confirmed local view can produce a suggestion.
// Keep mixed packs readable, without rewriting or relabelling their contents.
const skipped=new Set(['スペシネフ／デスモード','バルシリーズ／鬼マイン','バルシリーズ／鬼バルカン']);
function forMatch(examples,names){
 const me=names[0];
 if(!me)return [];
 return examples.filter(e=>e.side==='self'&&machineKey(e.move)===me&&!skipped.has(e.move)&&!manualOnly.has(e.move)&&
   (me!=='アジム'||e.move==='アジム／自爆')).map(e=>
    me==='バルシリーズ'&&/^ハウス（(?:攻撃|防御)）$/.test(moveLabel(e.move))?{...e,move:'バルシリーズ／ハウス'}:
    me==='ライデン'&&e.move.endsWith('レーザー')&&e.move!=='ライデン／レーザー'?
    {...e,move:'ライデン／レーザー'}:e);
}
// A fixed near camera can lose the entire registered background during a
// laser flash. Track the winding edges on BOTH shoulders before the launch.
// Either beam may disappear after ignition. No colour or HUD features.
function shoulderSequence(cache){
 const memo=new WeakMap();
 function measure(raw){
  if(memo.has(raw))return memo.get(raw);
  const {gray,edge}=cache.read(raw);
  let peak=0;
  for(let y=15;y<43;y+=2)for(let x=26;x<86;x+=2)peak=Math.max(peak,gray[y*W+x]);
  const bright=peak*.85,sharp=peak*.45;
  function fraction(x,y,w,h,ridge=false){
   let n=0;
   for(let j=y;j<y+h;j++)for(let i=j*W+x;i<j*W+x+w;i++)
     if(ridge?edge[i]>sharp&&(ridge==='edge'||gray[i]>peak*.72):gray[i]>=bright)n++;
   return n/(w*h);
  }
  const both=(x,y,w,h,ridge)=>Math.min(fraction(x,y,w,h,ridge),fraction(W-x-w,y,w,h,ridge));
  const f={ridge:both(26,18,27,22,true),arc:both(27,19,23,21),wing:both(30,27,11,14),
   upper:both(40,15,13,13),body:fraction(46,29,20,11),front:fraction(42,17,28,13),
   base:fraction(48,35,16,8),texture:both(32,20,22,16,'edge'),peak};
  memo.set(raw,f);return f;
 }
 return rows=>{
  const end=rows.at(-1).t;
  for(let i=rows.length-2;i>=5&&rows[i].t>=end-.65;i--){
   const f=measure(rows[i].raw);
   if(f.peak<110||f.upper<.68||f.front<.68||f.arc<.30||f.wing<.10||f.base>.37||
      f.front-f.base<.43||f.front-f.body<.25)continue;
   const t=rows[i].t;
   let hits=0,first=t,last=-Infinity,wing=0,ridge=0,minArc=1,minWing=1,minFront=1;
   for(let j=i-1;j>=0&&t-rows[j].t<.46;j--){
    const p=measure(rows[j].raw);
    minArc=Math.min(minArc,p.arc);minFront=Math.min(minFront,p.front);
    if(t-rows[j].t>.26)minWing=Math.min(minWing,p.wing);
    // Resizing a browser video can soften the second set of spokes. A
    // weaker continuation still needs dense edges on both shoulders.
    const detailed=p.ridge>=.046||p.ridge>=.032&&p.texture>=.20;
    if(t-rows[j].t>.31||p.peak<110||!detailed||p.wing<.095||p.arc>.37||p.body>.25)continue;
    hits++;first=rows[j].t;last=Math.max(last,first);
    ridge=Math.max(ridge,p.ridge);wing=Math.max(wing,p.wing);
   }
   // A skipped callback can lose one spoke during rotation. Accept a
   // pair of open shoulders closing to a narrow waist and reopening
   // together only when the resulting flash persists on the player.
   const wound=hits>=2&&last-first>=.037&&t-first>=.09&&t-last<=.225&&ridge>=.058&&
      wing-minWing>=.105&&f.arc-minArc>=.235&&f.front-minFront>=.25;
   if(!wound){
    if(f.arc<.52||f.upper<.79||f.wing<.20||f.front<.78||f.body<.19||f.body>.61)continue;
    const follow=measure(rows[i+1].raw);
    if(follow.arc<.45||follow.upper<.68||follow.front<.72||follow.wing<.18)continue;
    let compact=0,opened=0,span=0;
    for(let j=i-1;j>=0&&t-rows[j].t<=.36;j--){
     const q=measure(rows[j].raw);
     if(t-rows[j].t<=.205&&q.texture>.18&&q.arc<.175&&q.wing<.16&&q.body<.24&&q.front<.48){
      compact++;span=Math.max(span,t-rows[j].t);
     }else if(compact>=2&&q.wing>=.14&&q.arc<.36&&q.ridge>.035&&q.front<.55){
      opened=Math.max(opened,q.wing);ridge=Math.max(ridge,q.ridge);
     }
    }
    if(compact<2||!opened||span<.09)continue;
    wing=Math.max(wing,opened);
   }
   // Demand a trailing beam or a distinct post-flash contour. Single cuts,
   // persistent lights and a cancelled wind-up have no such sequence.
   const after=measure(rows[i+1].raw);
   if(rows[i+1].t-t>.105||after.front<.26||after.base>.49||after.front-after.base<.12)continue;
   // An explosion behind the player can light both sides of the sky.
   // Require the flash to extend down to the launcher base on either
   // of the two pictures. The winding edges alone are insufficient.
   if(Math.max(f.base,after.base)<.035)continue;
   const shape=[ridge,wing,f.arc,f.upper,f.front,f.base,after.front];
   // Relative proportions of the paired arcs, ignition and afterglow.
   const score=cosine(unit(shape),unit([.13,.27,.51,.76,.82,.27,.69]));
   if(score>=.90)return {move:'ライデン／レーザー',side:'self',score,at:t};
  }
 };
}
function createScanner(examples,names){
 const visibleNames=names.slice(),eligible=forMatch(examples,visibleNames);
 const groups=new Map(),fan=[],vectors=new WeakMap(),cache=frameCache(),regions=new Map();
 const laser=eligible.some(e=>e.move==='ライデン／レーザー')?shoulderSequence(cache):null;
 const motionRefs=eligible.filter(e=>e.vec.sequence);
 const field=motionRefs.length?actionField(visibleNames[0]):null;
 const sequence=motionRefs.length?seqMatcher(motionRefs,cache,field):null;
 for(const e of eligible){
   if(e.vec.sequence)continue;
   const v=unpack(e.vec);vectors.set(e,v);
   if(spreads(v.trace)){fan.push(e);continue}
   const pre=round(e.times[1]-e.times[0]),post=round(e.times[2]-e.times[1]);
   const key=JSON.stringify([pre,post,e.actor,e.area]);
   if(!groups.has(key)){
    const region=JSON.stringify([e.actor,e.area]);
    if(!regions.has(region))regions.set(region,regions.size);
    groups.set(key,{pre,post,actor:e.actor,area:e.area,region:regions.get(region),examples:[]});
   }
   groups.get(key).examples.push(e);
 }
 const total=groups.size+Number(fan.length>0)+Number(!!sequence);
 const extended=housePhases(eligible);
 return function scan(rows){
  const extra=extended&&rows.some(r=>r.houseShift)?rows:null;
  if(extra)rows=extra.filter(r=>!r.houseShift);
  if(!rows.length||!total)return {candidates:[],searched:0,total};
  const rank=new Map();
  if(laser){
   const beam=laser(field?field(rows):rows);
   if(beam)rank.set('self/'+beam.move,beam);
  }
  function offer(r,at){
   if(r.side!=='self'||r.move==='unknown'||visibleNames[0]!==machineKey(r.move))return;
   const key=r.side+'/'+r.move,score=r.top[0].sim,old=rank.get(key);
   if(!old||score>old.score)rank.set(key,{move:r.move,side:r.side,score,at});
  }
  let searched=0;
  if(fan.length){searchSpread(field?field(rows):rows,fan,offer,cache,vectors);searched++}
  const first=rows[0].t,last=rows.at(-1).t;
  // Different durations can quantize to the exact same 14 input frames.
  // Only share the observation for the same geometry and ordered frame
  // identities. Each group still scores its own examples at its own event time.
  const frames=groups.size>regions.size?new Map(rows.map((r,i)=>[r,i])):null;
  const observations=new Map();
  for(const g of groups.values()){
   for(const lag of [0,.1,.2,.3,.4,.5]){
    const end=last-lag,event=end-g.post,start=event-g.pre;
    if(start<first-.04)continue;
    const picks=closest(rows,timesFor(start,event,end));
    if(!picks)continue;
    const id=frames?g.region+'/'+picks.map(r=>frames.get(r)).join(','):null;
    let q=observations.get(id);
    if(!q){
     q=compute(picks.map(r=>r.raw),g.actor,g.area,'auto',false,cache);
     if(frames)observations.set(id,q);
    }
    if(!q.blocked)offer(infer(q,g.examples,vectors),event);
   }
   searched++;
  }
  if(sequence){
   const event=sequence(rows,rank.size?null:extra);searched++;
   // The two methods have different score scales. Never resolve a disagreement by comparing them.
   if(event&&rank.size&&!rank.has('self/'+event.move))return {candidates:[],searched,total,ambiguous:true};
   if(event&&!rank.size)rank.set('self/'+event.move,event);
  }
  const candidates=[...rank.values()].sort((a,b)=>b.score-a.score);
  if(candidates.length>1&&candidates[0].score-candidates[1].score<.047)
    return {candidates:[],searched,total,ambiguous:true};
  return {candidates:candidates.slice(0,1),searched,total};
 };
}
function search(rows,examples,names){
 return createScanner(examples,names)(rows);
}

globalThis.VootSampleCore={standard,seqBankVersion,seqCapture,seqPreview,autoSeconds,housePhases,additional,features,parsePack,validPack,compute,timesFor,search,createScanner,forMatch,infer,machineKey,moveLabel,featureLengths};
})();
