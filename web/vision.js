'use strict';
// A circle must occupy most of its silhouette, have rounded corners and persist in motion.
// No inference from a matching hue alone, a HUD icon, or a single flash.
const Vision=(()=>{
 const w=480,h=270,size=w*h;
 const tags=new Uint8Array(size), queue=new Int32Array(size);
 const target={'スペシネフ':'orb','シュタインボック':'melon','バルシリーズ':'field','バルバドス':'field','バルバロス':'field'};
 function find(data,kind,visible){
   const limit=Math.min(233,visible)*w;
   const green=kind==='melon',field=kind==='field';
   tags.fill(0);
   for(let p=45*w;p<limit;p++){
     const r=data[p*4],g=data[p*4+1],b=data[p*4+2];
     if(field?b>43&&b<170&&g<85&&r<100&&b-g>15&&b-r>7:green?g>=110&&g-r>36&&g-b>25:b>=118&&r>80&&b-g>45&&r-g>31&&b>r*.84)
       tags[p]=1;
   }
   const found=[];
   for(let p=45*w;p<limit;p++) {
     if(tags[p]!==1)continue;
     let minX=w,maxX=0,minY=h,maxY=0,used=1,light=0;
     tags[p]=2;queue[0]=p;
     for(let read=0;read<used;read++){
       const at=queue[read],x=at%w,y=at/w|0;
       minX=Math.min(minX,x);maxX=Math.max(maxX,x);
       minY=Math.min(minY,y);maxY=Math.max(maxY,y);
       if(data[at*4+(green?1:2)]>=180)light++;
       for(let n of [at-w,at+w,at-1,at+1]){
         if(tags[n]===1&&Math.abs(n%w-x)<=1){tags[n]=2;queue[used++]=n}
       }
     }
     const dx=maxX-minX+1,dy=maxY-minY+1;
     if(field){
       if(minY<145&&dx>=7&&dx<=80&&dy>=7&&dy<=32&&dx/dy>=.56&&dx/dy<3.4&&used>dx*dy*.24){
         // Adjacent silhouettes can merge. Count a wide cluster as one and
         // require separate compact neighbours before awarding a group.
         const wide=dx/dy>1.65;
         found.push({x:(minX+maxX)/2,y:(minY+maxY)/2,r:wide?dy/2:(dx+dy)/4,wide});
       }
       continue;
     }
     if(Math.min(dx,dy)<(green?15:9)||Math.max(dx,dy)>165||dx/dy<.76||dx/dy>1.3||
        used<dx*dy*.26||light<used*.2)continue;
     const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
     if(!green){
       // The purple projectile has a dark or saturated core. Blue flashes
       // with a white centre and the pink lamp on a bit are different.
       const c=(Math.round(cy)*w+Math.round(cx))*4;
       if(data[c+1]>85||data[c]-data[c+1]<25||data[c+2]-data[c+1]<30)continue;
       let purple=0;
       for(let k=0;k<used;k++){
         const off=queue[k]*4;
         if(data[off]-data[off+1]>70&&Math.abs(data[off]-data[off+2])<90)purple++;
       }
       if(purple<used*.54)continue;
     }
     let corners=0,rim=0,arcs=0;
     for(let k=0;k<used;k++){
       const a=(queue[k]%w-cx)*2/dx,b=((queue[k]/w|0)-cy)*2/dy;
       const d=a*a+b*b;
       if(d>1.09)corners++;
       if(d>.54&&d<1.08){rim++;arcs|=1<<(Math.floor(Math.atan2(b,a)*4/Math.PI)+8)%8}
     }
     if(corners<used*.035&&rim>dx*dy*.145&&arcs===255)
       found.push({x:cx,y:cy,r:(dx+dy)/4});
   }
   return found;
 }
 // The player's detached limbs can look like small shots. Count only a row of
 // similarly sized, separated objects. Do not infer a mine count from HUD ammo.
 function group(objects){
   let best=0;
   for(const a of objects){
     const row=objects.filter(b=>Math.abs(b.y-a.y)<1.85*a.r&&b.r/a.r>.68&&b.r/a.r<1.5);
     row.sort((a,b)=>a.x-b.x);
     let length=0,last=-Infinity,compact=0;
     for(const b of row){
       if(b.x-last<1.5*a.r)continue;
       if(b.x-last>8*a.r){length=0;compact=0}
       length++;if(!b.wide)compact++;
       last=b.x;if(compact>=2)best=Math.max(best,length);
     }
   }
   return best;
 }
 function matches(a,b){
   const d=Math.hypot(a.x-b.x,a.y-b.y);
   return d<=Math.max(68,3*a.r)&&a.r/b.r>.36&&a.r/b.r<2.8&&
     (d>=1.5||Math.abs(a.r-b.r)>=.75);
 }
 // Measure in the normalised 480px view. A distant large orb can start
 // small. Require a stable track for the small call and skip ambiguous sizes.
 function purpleShots(now,last,t){
   const shots={};
   for(const a of now){
     const cost=b=>Math.hypot(b.x-a.x,b.y-a.y)+2*Math.abs(a.r-b.r);
     const b=last.filter(b=>matches(a,b)).sort((u,v)=>cost(u)-cost(v))[0];
     if(!b||b.time>=t){a.time=a.since=t;continue}
     a.time=t;a.since=b.since;
     a.steps=(b.steps||0)+1;
     a.low=Math.min(a.r,b.low??b.r);
     a.high=Math.max(a.r,b.high??b.r);
     if(b.large||a.r>=12&&b.r>=9){
       a.large=true;shots.orb=1;
     }else if(a.steps>=2&&t-a.since>=.2&&a.high<=9&&a.high/a.low<=1.25){
       shots.smallOrb=1;
     }
   }
   return shots;
 }
 class Reader{
   constructor(){this.clear()}
   clear(){this.prev={};this.facts=[{},{}];this.at=null}
   enabled(names){return target[names[0]]!==target[names[1]]&&names.some(n=>target[n])}
   read(data,names,t,visible=270) {
     if(!this.enabled(names)||data.length!==size*4){this.clear();return}
     if(this.at!==null&&(t<this.at||t-this.at>.85))this.clear();
     const prior=this.prev;
     this.prev={};this.facts=[{},{}];
     names.forEach((name,i)=>{
       const kind=target[name];
       if(!kind)return;
       const now=find(data,kind,visible),last=prior[kind]||[];
       if(kind==='field'){
         const count=group(now);
         if(count>=4&&group(last)>=3)this.facts[i]={fieldCount:count,estimated:true};
       }else if(kind==='orb'){
         const shots=purpleShots(now,last,t);
         if(shots.orb||shots.smallOrb)this.facts[i]={shots,estimated:true};
       }else if(now.some(a=>last.some(b=>matches(a,b))))this.facts[i]={shots:{[kind]:1},estimated:true};
       this.prev[kind]=now;
     });
     this.at=t;
   }
   atTime(t){return this.at!=null&&t>=this.at&&t-this.at<.65?this.facts:[{},{}]}
 }
 // The distance digits have the same 9-row grid as the clock,
 // at a different width. These are average glyphs from the local matches.
 const numerals=[
   '005764448758447537658548448649449659448658337768204776',
   '037962015973004873014973114873103873004983115985125886',
   '025653257688368677234698224785336632468632589743469865',
   '026774247678246568223578115897113587245578468788356775',
   '358511458522458655359868348999323467321148311147210036',
   '357754457410468520559874445677422367435467568767556665',
   '026763147665146434258532259886258668257658246667335665',
   '258997236799101259102369113599112258211248211258211257',
   '026764347667358568459768238997347667558557347766326764',
   '113552358677367447369767016887102466223346356556224543'
 ].map(s=>{
   const mean=Array.from(s,Number).reduce((a,b)=>a+b)/54;
   const d=Array.from(s,c=>Number(c)-mean),norm=Math.hypot(...d);
   return d.map(u=>u/norm);
 });
 // Reuse the same scratch arrays for digit and color matching.
 const distanceChannels=Array.from({length:4},()=>new Float32Array(33*14));
 const distanceSample=new Float32Array(54);
 // A partial reading is never returned as an exact distance.
 function readDistance(data,hint){
   if(hint){hint.color='';hint.hundreds=null}
   if(!data||data.length<w*125*4)return null;
   const width=33;
   const channels=distanceChannels;
   for(let y=0;y<14;y++)for(let x=0;x<width;x++){
     const i=y*width+x,k=((111+y)*w+272+x)*4;
     const r=data[k],g=data[k+1],b=data[k+2];
     channels[0][i]=Math.max(0,Math.min(r-b,(g-b)*1.25));
     channels[1][i]=Math.max(0,r-Math.max(g,b));
     channels[2][i]=r;
     // On blue floors the translucent gold strokes pick up part of the blue.
     channels[3][i]=Math.max(0,Math.min(r-b*.68,(g-b*.68)*1.25));
   }
   const sample=distanceSample;
   function digit(p,start,tint=false){
     let sum=0,sq=0;
     for(let y=0,k=0;y<9;y++)for(let x=0;x<6;x++){
       const v=p[start+y*width+x];
       sample[k++]=v;sum+=v;sq+=v*v;
     }
     const norm=Math.sqrt(Math.max(0,sq-sum*sum/54));
     if(!tint&&(norm<27||sum<350))return null;
     const scale=tint?Math.max(norm,50):norm;
     let best=-1,digit=-1;
     for(let n=0;n<10;n++){
       let v=0;
       for(let i=0;i<54;i++)v+=sample[i]*numerals[n][i];
       if(v/scale>best){best=v/scale;digit=n}
     }
     return {n:digit,score:best};
   }
   // A two-digit reading ends earlier. Its decimal is often too dark to
   // locate. For three digits also check the gap above the decimal point.
   let best=0,distance=null,first=null;
   for(const [c,p] of channels.entries()){
     const short=c===1;
     for(let dy=1;dy<=3;dy++)for(let dx=-1;dx<=1;dx++){
       const off=dy*width+dx;
       const dot=off+(short?14:20);
       const point=p[dot+7*width]+p[dot+8*width]+p[dot+9*width];
       const above=p[dot+width]+p[dot+3*width]+p[dot+5*width];
       if(!short&&point-above<19)continue;
       const a=digit(p,off+1);
       if(!a||a.score<.55||!short&&a.n===0)continue;
       if(!short&&(!first||a.score>first.score))first=a;
       const b=digit(p,off+6);
       if(!b||b.score<.21||!short&&a.n===1&&b.score<.42)continue;
       const u=digit(p,off+(short?17:12));
       if(!u||u.score<.21)continue;
       const f=short?null:digit(p,off+23);
       if(!short&&(!f||f.score<.21))continue;
       const fit=(a.score+b.score+u.score+(f?.score??0))/(short?3:4);
       if(fit<=best)continue;
       best=fit;
       distance=short?a.n*10+b.n+u.n/10:a.n*100+b.n*10+u.n+f.n/10;
     }
   }
   if(best>=.58)return distance;
   if(hint)distanceHint(data,first,digit,hint);
   return null;
 }
 // The color in the HUD is translucent. Match the shapes in color differences
 // so a blue floor, a red flash or a white sky alone cannot set the range.
 function distanceHint(data,first,digit,hint){
   const [red,blue,white,gold]=distanceChannels;
   let neutral=0,goldStroke=0;
   for(let y=0;y<14;y++)for(let x=0;x<33;x++){
     const i=y*33+x,k=((111+y)*w+272+x)*4;
     const r=data[k],g=data[k+1],b=data[k+2];
     red[i]=r-(g+b)/2;
     blue[i]=b-(r+g)/2;
     white[i]=Math.min(r,g,b);
     gold[i]=(r+g)/2-b;
     if(x>=1&&x<=6&&y>=2&&y<=10&&Math.min(r,g)-b>25)goldStroke++;
     if(white[i]>50&&Math.max(r,g,b)-white[i]<35)neutral++;
   }
   // A short read has two digits before the dot, a long one has three.
   // The first digit begins at (1,2) within the same sample as the full read.
   const at=(p,x)=>digit(p,67+x,true);
   const short=p=>(at(p,0).score+at(p,5).score+at(p,16).score)/3;
   const long=(p,a)=>(a.score+at(p,5).score+at(p,11).score+at(p,22).score)/4;
   const a=at(gold,0),yellow=long(gold,a);
   // Accept an isolated hundreds digit only with a clear yellow stroke.
   const isolated=goldStroke>=10&&a.score>=.72;
   const goldDigit=(isolated||yellow>=.48&&a.score>=.58)&&a.n>=1&&a.n<=3;
   const close=short(red),touch=short(blue);
   const pale=at(white,0),far=long(white,pale);
   const dot=67+8;
   const single=blue[dot+7*33]+blue[dot+8*33]+blue[dot+9*33]-
     blue[dot+33]-blue[dot+3*33]-blue[dot+5*33]>54&&
     (at(blue,0).score+at(blue,11).score)/2>=.56;
   if(goldDigit){
     hint.color='yellow';
     hint.hundreds=a.n;
   }else if(single||touch>=.54&&touch>yellow+.08&&touch>close&&touch>far){
     hint.color='blue';
   }else if(close>=.47&&close>yellow+.04&&close>far){
     hint.color='red';
   }else if(far>=.51&&far>yellow+.08&&neutral>=20&&(pale.n>=4||pale.score<.55)){
     hint.color='white';
   }else if(first?.score>=.58&&first.n>=1&&first.n<=3&&yellow>=.38){
     hint.color='yellow';
     hint.hundreds=first.n;
   }
 }
 // UNDERSEA_PLANT only. Follow the slanted deck/water boundary near the
 // foreground VR. A blue backdrop, the HUD and the luminous paving inside
 // the stage cannot by themselves establish proximity to the perimeter.
 function deckEdge(data){
   if(data?.length!==size*4)return 0;
   for(const dir of [-1,1]){
     const points=[];
     for(let y=120;y<=264;y+=6){
       const index=d=>(y*w+240+dir*d)*4;
       let d=228,water=0,gap=0;
       for(;d>=-60;d-=4){
         const p=index(d),r=data[p],g=data[p+1],b=data[p+2];
         if(data[p+3]&&r<29&&g>=72&&g<148&&b>=92&&b<164&&b-g>=1&&b-g<49){
           water++;gap=0;
         }else if(++gap>=3)break;
       }
       // A continuous exterior must meet a visible, textured section of deck.
       const rim=d+12;
       if(water<30||Math.abs(rim)>92||d< -60)continue;
       let floor=0,min=255,max=0;
       for(let k=8;k<=68;k+=4){
         const p=index(rim-k),r=data[p],g=data[p+1],b=data[p+2];
         if(data[p+3]&&r>=9&&g>=24&&g<111&&r<=g+8&&g-r<60&&b<=g+14&&b>=g-35){
           floor++;min=Math.min(min,g);max=Math.max(max,g);
         }
       }
       if(floor>=7&&max-min>=8)points.push({y,x:rim});
     }
     // Require a straight run towards the player's feet even when the
     // camera tilts. Leave occluded rows out of the fit.
     for(const a of points)for(const b of points){
       if(b.y<180||b.y-a.y<36||Math.abs(b.x-a.x)>1.5*(b.y-a.y))continue;
       const slope=(b.x-a.x)/(b.y-a.y);
       const span=points.filter(p=>p.y>=a.y&&p.y<=b.y);
       const aligned=span.filter(p=>Math.abs(p.x-a.x-slope*(p.y-a.y))<=8);
       if(aligned.length>=6&&aligned.length>=.75*span.length&&aligned.at(-2).y>=180)return dir;
     }
   }
   return corner(data)?2:0;
 }
 // With the camera facing back into the arena there may be no open water
 // in view. At a corner both rows of small turquoise lights converge under
 // the player. One rail, a horizontal HUD label or a glow isn't enough.
 function rail(data,dir){
   const peaks=[];
   for(let x=2;x<192;x++){
     let level=84,row=0;
     for(let y=154;y<269;y++){
       const p=4*(w*y+(dir<0?x:w-1-x));
       const r=data[p],g=data[p+1],b=data[p+2];
       if(data[p+3]&&g>=120&&b>=101&&b-r>42&&b-g<18&&g-r>level){
         row=y;level=g-r;
       }
     }
     if(!row)continue;
     const prev=peaks.at(-1);
     if(prev&&x-prev.x<7){
       if(level>prev.level)peaks[peaks.length-1]={x,y:row,level};
     }else peaks.push({x,y:row,level});
   }
   for(const a of peaks)for(const b of peaks){
     if(b.x-a.x<48||b.y<220)continue;
     const slope=(b.y-a.y)/(b.x-a.x);
     if(slope<.28||slope>1.2)continue;
     const intercept=a.y-slope*a.x;
     const row=peaks.filter(p=>p.x>=a.x&&p.x<=b.x&&Math.abs(p.y-slope*p.x-intercept)<=4);
     if(row.length>=4&&row.slice(1).every((p,i)=>p.x-row[i].x>=10&&p.x-row[i].x<=34))
       return {slope,intercept};
   }
   return null;
 }
 function corner(data){
   const right=rail(data,1),left=right&&rail(data,-1);
   if(!left)return false;
   const x=(right.intercept+right.slope*(w-1)-left.intercept)/(left.slope+right.slope);
   const y=left.intercept+x*left.slope;
   return Math.abs(x-w/2)<86&&y>232&&y<360;
 }
 class Perimeter{
   constructor(){this.clear()}
   clear(){this.side=0;this.last=-Infinity;this.lastCall=-Infinity}
   read(data,t){
     if(t<this.last)this.clear();
     if(t===this.last)return false;
     const side=deckEdge(data);
     if(!side||side!==this.side||t-this.last>.75)this.start=t;
     this.last=t;this.side=side;
     if(!side||t-this.start<.2||this.lastCall>=this.start||t-this.lastCall<10)return false;
     this.lastCall=t;
     return true;
   }
 }
 // On a normal 16:9 feed the four corners of the melee reticle and
 // the red HIT!! glyphs stay fixed, even while both machines move.
 function melee(data){
   if(data.length<size*4)return {close:false,hit:false};
   function green(x,y){
     const p=(y*w+x)*4,r=data[p],g=data[p+1],b=data[p+2];
     return g>108&&g-r>22&&g-b>14;
   }
   let corners=0;
   for(const x of [145,334])for(const y of [43,221]){
     let horizontal=0,vertical=0;
     for(let k=3;k<=40;k+=2){
       const u=x+(x<240?k:-k),v=y+(y<100?k:-k);
       for(let j=-2;j<=2;j++)if(green(u,y+j)&&(!green(u,y-5)||!green(u,y+5))){horizontal++;break}
       for(let j=-2;j<=2;j++)if(green(x+j,v)&&(!green(x-5,v)||!green(x+5,v))){vertical++;break}
     }
     if(horizontal>=8&&vertical>=9)corners++;
   }
   // The bright gauge between the two lower corners survives even
   // when compression has washed out some of the thin green strokes.
   let gauge=0;
   for(let x=222;x<=257;x++){
     const p=(198*w+x)*4;
     if(data[p]>195&&data[p+1]>172&&data[p+2]<125)gauge++;
   }
   return {close:corners>=3||corners>=1&&gauge>30,hit:hitText(data)};
 }
 function hitText(data){
   if(data.length<size*4)return false;
   // The gaps in the H, the T and the two exclamation marks reject
   // red armour and explosions. Allow a small horizontal capture offset.
   for(let dx=-3;dx<=3;dx++){
     let strokes=0,gaps=0;
     for(let y=216;y<=232;y+=2){
       const shift=dx+Math.round((224-y)*.44);
       function red(x){
         const p=(y*w+x+shift)*4,r=data[p],g=data[p+1],b=data[p+2];
         return r>78&&r-g>50&&r-b>34&&g<89;
       }
       for(const x of [194,213,231,257,279,290])if(red(x))strokes++;
       for(const x of [245,268,180,301])if(red(x))gaps++;
       if(y>=222&&y<=226&&red(204))strokes++;
     }
     if(strokes>=45&&gaps<=10)return true;
   }
   return false;
 }
 // Delta End needs a thin green crossbar joined to two sloping edges.
 // Its silhouette by itself says nothing about a successful trap.
 function delta(data){
   if(data.length<180*w*4)return false;
   const top=38,bottom=180;
   for(let p=top*w;p<bottom*w;p++){
     const r=data[p*4],g=data[p*4+1],b=data[p*4+2];
     tags[p]=g>=160&&g-r>30&&g-b>60;
   }
   function edge(x,y,side,direction){
     for(const slope of [.28,.4,.55,.68,.82,1,1.22,1.5,1.8])for(const offset of [-6,-3,0,3,6]){
       let yes=0;
       for(let j=4;j<=38;j+=2){
         const py=y+direction*j,px=Math.round(x+offset+direction*j*side*slope);
         if(px<3||px>=w-3||py<top||py>=bottom)break;
         const p=py*w+px;
         if((tags[p]||tags[p-1]||tags[p+1]||tags[p-2]||tags[p+2])&&!(tags[p-3]&&tags[p+3]))yes++;
         if(yes>=14)return true;
       }
     }
     return false;
   }
   for(let y=top+4;y<bottom-4;y++){
     let start=-1,last=-1;
     for(let x=0;x<=w;x++){
       const p=y*w+x;
       if(x<w&&tags[p]&&!(tags[p-4*w]&&tags[p+4*w])){
         if(start<0)start=x;
         last=x;
       }else if(start>=0&&(x-last>3||x===w)){
         if(last-start>=33&&last-start<310){
           for(const dir of [-1,1])if(edge(start,y,-1,dir)&&edge(last,y,1,dir))return true;
         }
         start=-1;
       }
     }
   }
   return false;
 }
 // Relative changes in the foreground / target area, not the colour
 // of the stage. A low gauge alone must never identify a transformation.
 function powerSample(data,i){
   if(data.length<size*4)return null;
   const x0=i?198:174,y0=i?70:145,y1=i?143:258;
   let count=0,pink=0,gold=0,white=0,blue=0,grey=0,lights=0;
   for(let y=y0;y<y1;y++)for(let x=x0;x<w-x0;x++){
     const p=(y*w+x)*4;
     if(!data[p+3])continue;
     const r=data[p],g=data[p+1],b=data[p+2];
     count++;
     if(r>102&&r-g>45&&b-g>21)pink++;
     if(r>=155&&g>92&&r-b>65&&g-b>36&&g>.52*r)gold++;
     if(r>195&&g>195&&b>175)white++;
     if(b>175&&b-r>60&&b-g>15)blue++;
     if(r>=30&&r<90&&Math.abs(r-b)<17&&Math.abs(r-g)<12)grey++;
     if(r>195&&g>165&&b<126)lights++;
   }
   if(count<(w-2*x0)*(y1-y0)*.4)return null;
   return {pink:pink/count,gold:gold/count,white:white/count,blue:blue/count,grey:grey/count,lights:lights/count};
 }
 // Sparse colour samples at 480x270, measured on the local TANITA CUP 2022
 // recording at 1:15, 2:21.6 and 3:13. Require both strokes and spaces.
 const messages=[
   ["lose",122,114,4,4,60,"000110101101111110011101110000111000001111110011111100011111001110011111100111111101110001110000011100110110001111100000001111111011000110110011100001110000111001111111111111111100000011000111001111110111100011100000111001101110011111000000000111001011111001111111000111111111111111001111110001111110"],
   ["win",128,114,4,4,54,"000110011101111110111001110000110000011111111111111000001100011011000110110001100001110000011001100110001100001111111111001111110011100001101110111011101110011100000111000110001101100011000011101100110011001100011000000111000111111001111110000011111111101111111100111000"],
   ["replay",186,63,2,2,48,"001111111001111111111111011000000111111011100111001100011111000001100011111000001100011011001110011111110111100011111110111000011111111011111100011001110110000011000000111110011000110001110000"]
 ];
 // READY_ON.png at the same HUD scale. Check the gaps as well as the
 // lime strokes so a green arena, reticle or briefing cannot start a round.
 const readyText=[['ready',140,103,5,4,42,'001111111000111110001111001111111011100111001100011011100000110011101100111011000110001100111111000001110011111100111111001110011111110111111001111111111100111011111100011000110110000001100011011001110001110000111001110111111111100111111111100001100000']];
 const roundReady=data=>readMessage(data,readyText)==='ready';
 const resultText=data=>readMessage(data,messages);
 function readMessage(data,templates){
   if(data.length<135*w*4)return '';
   for(const [kind,x,y,dx,dy,cols,mask] of templates){
     for(const offset of [0,1,-1,2,-2,w,-w,w+1,w-1,1-w,-1-w]){
       let misses=0;
       const limit=mask.length*(kind==='replay' ? .20:.18);
       for(let j=0;j<mask.length&&misses<=limit;j++){
         const p=4*((y+Math.floor(j/cols)*dy)*w+x+j%cols*dx+offset);
         const r=data[p],g=data[p+1],b=data[p+2];
         const ink=kind==='lose'?r>110&&r-g>70&&r-b>52:
           kind==='win'?b>=110&&b-r>72&&b-g>65:g>153&&g-b>55&&r>56&&g-r>25;
         if(ink!==(mask[j]==='1'))misses++;
       }
       if(misses<=limit)return kind;
     }
   }
   return '';
 }
 // The red DEATH MATCH legend occupies the timer area. Its 35 × 9
 // reference is the median of nine supplied stage HUDs at 480 × 270.
 // Center each column to suppress the background and vertical scenery.
 const deathMask=Array.from('689999448888884168996699999965333565422236673333105612671256412456665465111277856662298699972694126899987568888656556655920236525741254333451255551112333334001231332323123331156822854047776787799769869986533345558887553732386258423641137766777666527716789989993594137400155778887655222046631214824741269768985433345',v=>Number(v)-5);
 const maskPower=deathMask.reduce((sum,v)=>sum+v*v,0);
 function deathMatch(data){
   if(data.length<w*38*4)return false;
   const column=new Float32Array(9);
   const red=p=>data[p]-data[p+1];
   for(const offset of [0,1,-1,w,-w,w+1,w-1,1-w,-1-w,2,-2]){
     let dot=0,power=0;
     for(let x=0;x<35;x++){
       let sum=0;
       for(let y=0;y<9;y++){
         const p=4*((18+2*y)*w+82+2*x+offset);
         column[y]=(red(p)+red(p+4)+red(p+4*w)+red(p+4*w+4))/4;
         sum+=column[y];
       }
       for(let y=0;y<9;y++){
         const v=column[y]-sum/9;
         dot+=v*deathMask[35*y+x];
         power+=v*v;
       }
     }
     if(power>deathMask.length*36&&dot>.54*Math.sqrt(maskPower*power))return true;
   }
   return false;
 }
 // Win lights blink with the HUD. A dark frame is not
 // evidence that a previously lit box has been taken away.
 function lights(data){
   function lit(x,y,foe){
     for(let dx=-1;dx<=1;dx++){
       let rows=0;
       for(let j=y-3;j<=y+3;j++){
         const p=4*(j*w+x+dx);
         const r=data[p],g=data[p+1],b=data[p+2];
         const side=foe?1:0;
         const contrast=data[p+side]-Math.max(data[p-12+side],data[p+12+side]);
         if(contrast>53&&(foe?g>=138&&g-r>66&&g-b>46:r>=119&&r-g>44&&g-b>14))rows++;
       }
       if(rows>=5)return true;
     }
     return false;
   }
   return [22,33].map((y,i)=>{
     let n=0;
     while(n<5&&lit(382+6*n,y,i))n++;
     return n;
   });
 }
 return {Reader,Perimeter,readDistance,melee,delta,powerSample,resultText,roundReady,lights,deathMatch};
})();
