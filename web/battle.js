'use strict';
// VOOT 5.66. Both axes follow the supplied table. The row owns the life bar.
// A null cell denotes two different forms of the same VR, never a zero health value.
const Durability=(()=>{
 const names=['ライデン','アファームドC','アファームドBT','テムジン','グリスボック','ドルドレイ','アファームドST','シュタインボック','10／80SP','バルバロス','バルバドス','フェイイェンKn','スペシネフ','エンジェラン','サイファー','アジム'];
 const values=[
 // RAI  APC  APB  TEM  GRY  DOR  APS  STE  TEN  BRS  BDS  FEI  SPE  ANG  CYP  AJM
   [1200,1300,1300,1300,1300,1550,1350,1300,1200,1300,1300,1110,1150,1200,1200, 900],
   [1320,1250,1000,1000,1150,1100,1000,1185,1200,1250,1250,1250,1200,1300,1300,1000],
   [1320,1200,1000,1100,1300,1100,1350,1100,1200, 900, 979,1200,1100,1350,1200,1000],
   [1000,1200,1100,1000,1250, 980,1250,1250,1100,1100,1100,1100,1170,1050,1320,1000],
   [1000,1000,1000,1100,1100,1100,1050,1030,1100,1200,1250,1250,1350,1200,1200,1000],
   [1200,1000,1150,1000,1200,1000, 990,1350,1100,1100,1150,1000,1280,1200,1250, 900],
   [1000,1100,1080,1050,1200,1080,1000,1200,1100,1080,1080,1080,1300,1100,1200,1000],
   [1000,1003,1000,1000,1100,1000,1000,1100,1000,1200,1250,1100,1000,1250,1300,1000],
   [ 900, 900, 990, 900,1200, 880,1130,1100,1000,1100,1100,1200,1060,1050,1200, 900],
   [ 980, 900,1100, 980, 900, 950, 920, 900, 900, 800,null, 960,1125,1100, 977,1000],
   [ 900, 900,1100, 900, 900, 950, 920, 900, 900,null, 900, 960,1130,1100, 977,1000],
   [ 800, 800, 850, 780, 800, 800, 780, 780, 780, 950, 950,1010, 990, 900,1000,1047],
   [ 800, 700, 700, 800, 700, 650, 850, 950, 700, 750, 750, 950,1000, 800,1000,1000],
   [ 720, 700, 660, 700, 720, 800, 750, 700, 650, 750, 750,1000,1000,1000,1000,1150],
   [ 650, 680, 590, 590, 650, 650, 590, 700, 590, 690, 690, 710, 900,1000,1000, 900],
   [ 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 425, 425, 500, 250]
 ];
 function max(owner,opponent){
   return values[names.indexOf(owner)]?.[names.indexOf(opponent)]??null;
 }
 function pair(a,b){return [max(a,b),max(b,a)]}
 // Reading a proportional HUD bar already accounts for the opponent-dependent capacity.
 // Use its inverse for comparisons in raw game units and never scale that fraction twice.
 function impact(points,capacity){return capacity>0?points*100/capacity:null}
 function damage(drop,capacity){return capacity>0?Math.round(drop*capacity/100):null}
 return {names,max,pair,impact,damage};
})();

// Internal facts use the viewpoint of their owner. Unknown is distinct from false.
// The unit is the default meter point (one percentage point of life). These are tuning defaults.
const Battle=(()=>{
 const points=3,small=1,many=4,nearHalf=5,recentDodge=.8;
 const bal=name=>['バルシリーズ','バルバドス','バルバロス'].includes(name);
 const move={
   'スペシネフ':{大玉:'orb',RTLW:'orb',CRTLW:'orb',しゃがみRTLW:'orb',
     小玉:'smallOrb',スライドLW:'smallOrb',しゃがみLW:'smallOrb',立ちLW:'smallOrb',鬼火:'flames',旋回LW:'flames'},
   'シュタインボック':{'🍈':'melon',メロン:'melon',CRTCW:'melon'},
   'エンジェラン':{大氷柱:'ice',双竜:'dragons',双龍:'dragons'},
   'テムジン':{カッター:'cutter',バスター:'バスター',空前ボム:'空前ボム',スライドRW:'スライドRW'},
   'バルシリーズ':{'ハウス(攻撃)':'houseAttack','ハウス(防御)':'houseDefense',リング:'ring',デルタエンド:'delta',デルタ:'delta',ピラミッド:'delta',マイン:'mine',LW:'mine',LW系:'mine',ウニ:'urchin',CLW:'urchin',CLW系:'urchin'}
 };
 function projectile(name,label){
   const key=label.normalize('NFKC').toUpperCase();
   if(key==='前ビ'||key==='前スラ'||key==='斜めスラ')return key;
   if(key==='近接'||key==='近接攻撃')return 'melee';
   if(key==='ダッシュ近接'||key==='近接コンボ')return key;
   return move[bal(name)?'バルシリーズ':name]?.[key]||Comeback.identify(name,key);
 }
 function applyInput(sides,labels,counts) {
   const tagged=[new Map(),new Map()];
   for(const raw of labels.split(/[、,，]/)){
     const m=raw.trim().match(/^(自機|自分|自|相手|敵機|敵)?[\s：:の]*([^×\s]+?)(?:[×xX](\d+))?$/u);
     if(!m)continue;
     const owner=m[1]?Number(/^(相手|敵)/.test(m[1])):null;
     const choices=[0,1].filter(i=>(owner==null||i===owner)&&projectile(sides[i].name,m[2]));
     if(choices.length!==1)continue;
     const i=choices[0],kind=projectile(sides[i].name,m[2]);
     if(m[3]!==undefined)tagged[i].set(kind,Number(m[3]));
     else if(!tagged[i].has(kind))tagged[i].set(kind,null);
   }
   sides.forEach((s,i)=>{
     const count=counts[i];
     if(count===0){s.shots={};s.fieldCount=0;return}
     if(tagged[i].has('orb')||tagged[i].has('smallOrb')){
       // An explicit correction replaces either size suggested by the picture.
       delete s.shots.orb;delete s.shots.smallOrb;
     }
     if(tagged[i].size>0){
       s.fieldCount=null;s.estimated=false;
       // Only the selected technique was explicitly named by the operator.
       s.manualKeys=new Set(tagged[i].keys());
     }
     for(const [kind,n] of tagged[i]){
       s.shots[kind]=n??(tagged[i].size===1?count:null)??(kind==='flames'?2:1);
     }
     if(bal(s.name)&&tagged[i].has('mine')&&tagged[i].has('urchin')&&count!=null&&[...tagged[i].values()].every(n=>n==null))
       s.fieldCount=count;
   });
 }
 function read(state) {
   const {now,distance,labels='',counts=[]}=state;
   const sides=[state.me,state.foe].map(s=>({...s,shots:{...s.shots}}));
   applyInput(sides,labels,counts);
   const events=[];
   sides.forEach((s,i)=>{
     const opponent=sides[1-i],n=s.name;
     // A recent button press is a temporary fact. It is not a repeated shot
     // and cannot on its own confirm a hit or a trap.
     const active=s.checkedMoves||[];
     const a={...s.shots};
     if(n==='スペシネフ'&&(active.includes('小玉')||active.includes('大玉'))){
       if(!active.includes('大玉')){delete a.orb;delete s.shots.orb}
       if(!active.includes('小玉')){delete a.smallOrb;delete s.shots.smallOrb}
     }
     for(const label of active){
       const key=projectile(n,label);
       if(key)a[key]=key==='flames'?2:1;
     }
     const emit=(label,weight=points)=>events.push([(i?'相手':'自機')+'・'+label,(i?-1:1)*weight]);
     if(n==='スペシネフ'){
       if(a.orb>0)emit('大玉が残っている');
       if(a.flames>=2)emit('複数の鬼火が残っている');
     }
     if(n==='シュタインボック'&&active.includes('大メロン'))emit('大メロンが残っている');
     else if(n==='シュタインボック'&&a.melon>0)emit('🍈が残っている');
     if(n==='エンジェラン'){
       if(a.ice>0)emit('大氷柱が残っている');
       if(a.dragons>0)emit('双竜が残っている');
       if(s.wings===true)emit('エクロージョンモード');
     }
     if(bal(n)){
       const total=s.fieldCount??((a.mine||0)+(a.urchin||0));
       if(a.houseAttack>0)emit('ハウス（攻撃）',small);
       else if(a.houseDefense>0)emit('ハウス（防御）',small);
       if(total>=many||active.includes('マイン')||active.includes('ウニ'))emit((a.mine&&a.urchin?'マインとウニ':a.urchin?'ウニ':a.mine?'マイン':'マイン・ウニ')+'を多数展開',small);
       if(n!=='バルバロス'&&s.deltaTrapped===true)emit('デルタエンドで閉じ込めた');
     }
     if(n==='ライデン'){
       if(Number.isFinite(distance)&&distance>=0&&distance<=200&&s.cwFired===false)emit('距離200以内でCWを温存');
       if(s.armorOff===true)emit('脱衣中');
     }
     if(s.behind===true)emit('背後を取った');
     if(Number.isFinite(s.dodgedDashAt)&&now>=s.dodgedDashAt&&now-s.dodgedDashAt<=recentDodge){
       if(s.targetVisible===true)emit('ダッシュ攻撃を避けて相手を視認');
       if(s.inMelee===true)emit('ダッシュ攻撃を避けて近接間合い');
     }
     if(s.inRange===true&&opponent.stunned===true)emit('射程内の相手がしびれている');
     if(s.invincible===true&&s.near===true)emit('無敵状態で接近');
     if(/^アファームド(ST|BT|C)$/.test(n)&&(s.hyper===true||active.includes('ハイパー化')))emit('ハイパー化中');
     if(n==='フェイイェンKn'&&s.hyper===true&&Number.isFinite(s.hp)&&Math.abs(s.hp-50)<=nearHalf)
       emit('ハイパー化中');
     if(n==='ドルドレイ'&&s.giant===true)emit('巨大化成功');
   });
   return {sides,factors:events,attacks:sides.map(attacks)};
 }
 const descriptions={
   orb:['大玉','大きな紫の球が残り、回り込む進路を狭めます。'],
   smallOrb:['小玉','小玉を避けた先に、次の攻めを合わせられるか。'],
   flames:['鬼火','複数の鬼火が残るので、次の一歩にも注意が必要です。'],
   melon:['メロン','大きな緑の球です。球をかわす方向が次の狙い目です。'],
   ice:['大氷柱','氷柱が残る間は、その周りを通る動きが制限されます。'],
   dragons:['双竜','二つの竜の通り道を同時に見る必要があります。'],
   houseAttack:['攻めのハウス','ここからどうダメージを取るか。'],
   houseDefense:['守りのハウス','ここは落ち着いてしのぎたいところです。'],
   mine:['マイン','マインを置いた場所を避けさせ、移動先を絞ります。'],
   urchin:['ウニ','ウニが残った場所に踏み込むと危険です。'],
   field:['マインかウニ','複数の弾が残り、安全に動ける場所が狭まります。'],
   cutter:['カッター','横に広がる青い刃です。横移動の先まで届きます。'],
   ring:['リング','輪を連ねる射撃です。ビットからも狙えます。'],
   melee:['近接','近接を選びました。相手の向きと間合いに注目です。'],
   delta:['デルタエンド','ビットを結んだ光で相手を囲い、逃げ道を制限します。']
 };
 function weapon(s,name){
   if(typeof name!=='string'||!name.trim())return null;
   const key=projectile(s.name,name)||name;
   const [label,note]=Object.hasOwn(descriptions,key)?descriptions[key]:[key.trim().slice(0,24),Comeback.explain(s.name,key)];
   const type=Comeback.category(s.name,label);
   const big=key==='delta'||type==='power'||['melon','net','wings','heart','firepower'].includes(type);
   return {key,label,note,big,melee:label.includes('近接'),estimated:!!s.estimated};
 }
 function attacks(s){
   const names=Object.keys(s.shots).filter(k=>s.shots[k]>0);
   if(bal(s.name)&&s.fieldCount>=many&&!names.some(n=>n==='mine'||n==='urchin'))names.push('field');
   if(bal(s.name)&&s.name!=='バルバロス'&&s.deltaTrapped)names.push('delta');
   if(s.meleeAttack===true)names.push('melee');
   if(s.used)names.push(s.used);
   const choices=new Map();
   for(const n of names){
     const v=weapon(s,n);
     if(v)choices.set(v.key,s.manualKeys?.has(v.key)?{...v,manual:true}:v);
   }
   return [...choices.values()];
 }
 return {measure:state=>read(state).factors,read,weapon};
})();

const seriesName=n=>['バルバロス','バルバドス'].includes(n)?'バルシリーズ':n;
// Owner's opening, melee, short, medium and long range points, in that order.
const PositionPoints=(()=>{
 const rows={
   'ライデン':[15,0,10,10,0],
   'シュタインボック':[5,5,5,0,0],
   'グリスボック':[5,0,10,0,5],
   'テムジン':[5,5,10,5,0],
   '10／80SP':[5,5,0,0,0],
   'バルシリーズ':[0,5,0,10,10],
   'エンジェラン':[0,0,0,5,5],
   'スペシネフ':[5,5,5,5,5],
   'アファームドST':[0,5,0,0,0],
   'アファームドBT':[5,5,10,0,0],
   'アファームドC':[0,5,10,0,0],
   'サイファー':[0,5,10,0,0],
   'フェイイェンKn':[5,15,5,0,0],
   'ドルドレイ':[0,0,5,5,-5],
   'アジム':[-5,0,0,5,5]
 };
 const labels=['開幕','近接間合い','近距離','中距離','遠距離'];
 const band=d=>!Number.isFinite(d)||d<0?null:d<=100?1:d<=150?2:d<300?3:4;
 function difference(a,b,index,diff){
   const me=rows[seriesName(a)],foe=rows[seriesName(b)];
   if(!me||!foe||!labels[index])return 0;
   if(index===0)return me[0]-foe[0];
   if(!Number.isFinite(diff)||diff===0)return 0;
   const value=(row,lead)=>index===4&&lead>=30?10:row[index];
   return value(me,diff)-value(foe,-diff);
 }
 const prefersFar=name=>rows[seriesName(name)]?.[4]>0;
 return {band,labels,difference,prefersFar};
})();

// Matchup scores use the two opposing cells of Table A for every stage.
const Opening=(()=>{
 const round=x=>Math.sign(x)*Math.round(Math.abs(x)*100)/100||0;
 // oratan-diagram-566.md, 表A（上級者用）. Rows and columns use the same
 // order. Read both entries as printed, even when they do not sum to ten.
 const names=["スペシネフ","ライデン","グリスボック","サイファー","フェイイェンKn","テムジン","アファームドBT","ドルドレイ","バルシリーズ","エンジェラン","シュタインボック","アファームドC","アファームドST","アジム","10／80SP"];
 const table=[
   [null,6,4.5,5,6,6,5.5,5,5,4.5,7,7,7,7,8], // スペシネフ
   [4,null,5,6,4,6.5,5.5,5.5,6.5,5.5,6.5,6.5,8,5,7], // ライデン
   [5.5,5,null,5,6,5,4.5,6,7,6,5,6,4.5,7,8], // グリスボック
   [5,4,5,null,5.5,4.5,5.5,6,5,6,6,6,7,7,6.5], // サイファー
   [3.5,6,4,4.5,null,5.5,5.5,6,7,4,6,6,7,6,6], // フェイイェンKn
   [4,3.5,5,5.5,4.5,null,5.5,5.5,6,5,6,5.5,6,7,7], // テムジン
   [4.5,4.5,5.5,4.5,4.5,4.5,null,5,4,6,6,6,7,7,5.5], // アファームドBT
   [5,4.5,4,4,4,4.5,5,null,4,6,6.5,6,5.5,4,8], // ドルドレイ
   [5,3.5,3,5,3,4,6,6,null,7,3.5,5,5,7,7], // バルシリーズ
   [5.5,4.5,4,4,6,5,4,4,3,null,3.5,5.5,6,8,7], // エンジェラン
   [3,3.5,5,4,4,4,4,3.5,6.5,6.5,null,5,5.5,5,7], // シュタインボック
   [3,3.5,4,4,4,4.5,4,4,5,4.5,5,null,5,7,6], // アファームドC
   [3,2,5.5,3,3,4,3,4.5,5,4,4.5,5,null,5.5,6], // アファームドST
   [3,5,3,3,3,3,3,6,3,2,5,3,4.5,null,4], // アジム
   [2,3,2,3.5,4,3,4.5,2,3,3,3,4,4,6,null], // 10／80SP
 ];
 function forMatch(a,b,stage,rows={}){
   const i=names.indexOf(seriesName(a)),j=names.indexOf(seriesName(b));
   const known=i>=0&&j>=0;
   const left=known?table[i][j]??5:null,right=known?table[j][i]??5:null;
   const match=known?round((left-right)*10):0;
   const row=rows[stage];
   const map=a&&b&&row?round((row[a]??0)-(row[b]??0)):0;
   return {match,left,right,map,known,start:PositionPoints.difference(a,b,0)};
 }
 return {forMatch,round};
})();

// The paths below come from the player's list. The coefficients describe
// accessibility for commentary. They are neither damage values nor win rates.
const Comeback=(()=>{
 const routes={
   'ライデン':[['レーザー','power'],['ネットからのダッシュ近接','net'],['大バズ','power']],
   'シュタインボック':[['メロンからの前ビ多段ヒット','melon'],['近接コンボ','melee']],
   'グリスボック':[['S核','power'],['近接','melee'],['斜め前スラRW','direct']],
   'テムジン':[['サーフィンラム','power'],['近接','melee']],
   '10／80SP':[['グライディングラム','power'],['近接','melee']],
   'バルシリーズ':[['近接コンボ','melee'],['ラピッドレーザー','power'],['リフレクトレーザー','power']],
   'エンジェラン':[['近接コンボ','melee'],['エクロージョンからの近接','wings']],
   'スペシネフ':[['特攻','power'],['大鎌','direct']],
   'アファームドST':[['近接コンボ','melee']],
   'アファームドBT':[['近接コンボ','melee']],
   'アファームドC':[['近接コンボ','melee']],
   'サイファー':[['バックスラCW','direct'],['近接','melee'],['SLC','power']],
   'フェイイェンKn':[['近接','melee'],['お絵描きハートからのコンボ','heart']],
   'ドルドレイ':[['ちらし','direct'],['ドリル特攻','power'],['CD特攻','power'],['バーナー','direct']],
   'アジム':[['ABOホールド','power'],['火力を上げてRWを多段ヒット','firepower']]
 };
 const machine=seriesName;
 const identify=(name,key)=>routes[machine(name)]?.find(([label])=>label.normalize('NFKC').toUpperCase()===key)?.[0];
 const category=(name,label)=>routes[machine(name)]?.find(x=>x[0]===label)?.[1];
 const moves=name=>(routes[machine(name)]||[]).map(([label])=>label).filter(label=>label!=='近接');
 function explain(name,label){
   const kind=category(name,label);
   return ({
     melee:'ここは接近戦。間合いを外されずに攻め切れるか。',
     power:'ここで大技を選びました。かわされた後の位置にも注目です。',
     direct:'相手の動き出しを捉えたい一手です。',
     melon:'メロンが当たったところに、前ビを続けて重ねる狙いです。',
     net:'ネットで相手の動きを止めてから、近接で追います。',
     wings:'羽が生えたエンジェ。接近戦で攻め切れるか。',
     heart:'ハートから次の攻撃につなげる狙いです。',
     firepower:'火力を上げたところで、続けて当てられるか。'
   })[kind]||'';
 }
 function options(s,opponent,gap){
   const name=machine(s.name),list=routes[name]||[];
   const hit=opponent.estimated?'':opponent.hitBy;
   const close=s.inMelee===true?1:s.inMelee===false?0:s.near===true ? .68:.38;
   const setup={
     melon:s.melonHit===true||hit==='メロン'||hit==='🍈',
     net:s.netHit===true||hit==='ネット',
     heart:s.heartHit===true||hit==='お絵描きハート',
     firepower:s.firepowerUp===true
   };
   const choices=[];
   for(const [label,kind] of list){
     if(s.unavailable?.includes(label))continue;
     // A missing read does not mean that a move is ready, or that it is unavailable.
     let access;
     if(kind==='melee')access=close;
     else if(kind==='wings')access=s.wings?close:0;
     else if(setup[kind])access=1;
     else if(kind==='direct')access=s.inRange===false ? .2:.72;
     else if(kind==='power'&&s.readyMoves?.includes(label))access=.95;
     else if(s.bigReady===false||label==='レーザー'&&s.cwFired===true)access=0;
     else if(kind==='power')access=s.bigReady===true||label==='レーザー'&&s.cwFired===false ? .95:.62;
     else access=.22;
     if(!access)continue;
     if(s.inRange===false&&kind!=='melee'&&kind!=='wings'&&kind!=='direct')access*=.45;
     // Optional per-match measurements in raw game units, never invented from a move name.
     const amount=s.moveDamage?.[label],target=Durability.max(opponent.name,s.name);
     const drop=Number.isFinite(amount)?Durability.impact(amount,target):null;
     if(Number.isFinite(drop))access*=Math.max(0,Math.min(1,drop/gap));
     if(access>0)choices.push({label,access,kind,drop});
   }
   choices.sort((a,b)=>b.access-a.access);
   const many=name==='ライデン'||name==='グリスボック';
   const available=choices.reduce((sum,v)=>sum+v.access,0);
   const ease=Math.min(1,available*(many?1.25:1)/2);
   return {known:list.length>0,ease,choice:choices[0],choices};
 }
 function lastMiss(side,seconds){
   return side.confirmedMiss===true||(!side.estimated&&!side.pendingHit&&
     (side.lastChanceMissed===true||side.missed&&Number.isFinite(side.lockedFor)&&side.lockedFor>=seconds&&seconds>0));
 }
 // Data for a future list. The supplied 50%+ routes are candidates.
 // Only measured damage against this opponent can confirm a change of lead.
 function prepare(diff,sides,seconds=null){
   if(!Number.isFinite(diff)||diff===0||seconds!=null&&seconds<=0)return null;
   const behind=diff<0?0:1,gap=Math.abs(diff);
   const s=sides[behind],opponent=sides[1-behind];
   if(lastMiss(s,seconds))return null;
   const {choices}=options(s,opponent,gap);
   const candidates=choices.filter(c=>c.drop===null||c.drop>gap).map(c=>({
     label:c.label,drop:c.drop,canOvertake:c.drop===null?null:true,
     source:c.drop===null?'50%以上の逆転技リスト':'対戦別の実測値'
   }));
   return {behind,gap,candidates};
 }
 function evaluate(raw,diff,seconds,sides,peaks=[0,0]){
   if(!Number.isFinite(diff))return {score:raw};
   if(diff===0)return {score:seconds===0?0:raw};
   const behind=diff<0?0:1,sign=Math.sign(diff),gap=Math.abs(diff);
   const side=sides[behind],other=sides[1-behind];
   const {known,ease,choice}=options(side,other,gap);
   const who=behind?'相手':'自機';
   const missed=lastMiss(side,seconds);
   if(missed||seconds===0)return {score:sign*100,behind,final:true,missed:!!missed,
     reason:missed?who+'の最後の攻めが届かず':'時間切れ'};
   if(!Number.isFinite(seconds)||seconds<0||!known||gap<2||seconds>=80)return {score:raw};
   // Ease into the last 30 counts, then accelerate. Recompute from the current
   // situation each frame so pausing / changing playback speed never costs points.
   const early=.045*Math.min(1,(80-seconds)/50);
   const late=Math.max(0,1-seconds/30);
   const pressure=early+.955*late*(.58+.42*late);
   const reach=Math.max(ease,choice&&peaks[behind]>=gap ? .8:0);
   const difficulty=(1-reach)*.65+.35*gap/(gap+12);
   const scale=.34+.55*difficulty;
   const weight=pressure*scale+late**6*(1-scale)*.88;
   const start=Math.max(-100,Math.min(100,raw));
   const score=sign*Math.min(99.99,sign*start+(100-sign*start)*weight);
   const reason=!choice?who+'は逆転の手が限られる':
     choice.kind==='melee'&&side.inMelee!==true?who+'は接近が必要':who+'は残り時間が少ない';
   return {score,behind,choice:choice?.label,reason:seconds<30?reason:''};
 }
 return {evaluate,options,identify,explain,prepare,category,moves};
})();

// Both the preview and the OBS browser source receive the same ordered feed.
// Keep existing rows alive between updates, including changes to their points.
const GainLines=(()=>{
 const pending=new WeakMap();
 function draw(holder,text,epoch){
   const prev=pending.get(holder);
   if(prev?.epoch===epoch&&prev?.text===text)return;
   if(prev?.epoch!==epoch)holder.replaceChildren();
   const state={text,epoch,next:prev&&prev.epoch===epoch?prev.next:0};
   pending.set(holder,state);
   const lines=text?text.split('\n').slice(-3):[];
   const items=lines.map(line=>({line,key:line.replace(/ ＋[\d.]+$/,'')}));

   const children=[...holder.children];
   const old=new Map(children.map(node=>[node.dataset.key,node]));
   const leaving=children.filter(node=>!items.some(row=>row.key===node.dataset.key));
   // On overflow let the oldest line fade before the fourth takes its place.
   // Use an animation per line, so a new score never restarts other fades.
   for(const node of children){
     if(leaving.includes(node)){
       if(!node.fade){
         const from=getComputedStyle(node).opacity;
         node.fade=node.animate([{opacity:from},{opacity:0}],{duration:420,easing:'ease-out',fill:'forwards'});
       }
     }else if(node.fade){
       node.fade.cancel();node.fade=null;
     }
   }
   function sync(){
     if(pending.get(holder)!==state)return;
     const before=new Map(children.map(node=>[node,node.offsetTop]));
     for(const node of leaving)node.remove();
     for(const [index,{line,key}] of items.entries()){
       let node=old.get(key);
       if(!node){
         node=document.createElement('div');
         node.dataset.key=key;
       }
       if(node.textContent!==line)node.textContent=line;
       if(holder.children[index]!==node)holder.insertBefore(node,holder.children[index]||null);
     }
     // The first row sits at the bottom. Stagger simultaneous arrivals so
     // each new line is legible as it crosses the midpoint of the picture.
     const surface=holder.closest('#screen')?.getBoundingClientRect();
     const middle=surface?surface.top+surface.height/2:innerHeight/2;
     for(const node of holder.children){
       if(before.has(node)){
         const dy=before.get(node)-node.offsetTop;
         if(dy)node.animate([{transform:'translateY('+dy+'px)'},{transform:'translateY(0)'}],
           {duration:380,easing:'ease-out',composite:'add'});
         continue;
       }
       const rect=node.getBoundingClientRect();
       const dy=Math.min(0,middle-rect.top-rect.height/2);
       const now=performance.now(),delay=Math.max(0,state.next-now);
       state.next=now+delay+360;
       node.animate([{opacity:0},{opacity:1}],{duration:380,delay,fill:'backwards'});
       node.animate([{transform:'translateY('+dy+'px)'},{transform:'translateY(0)'}],
         {duration:2000,delay,easing:'cubic-bezier(.26,.35,.48,1)',fill:'backwards'});
     }
   }
   if(leaving.length)Promise.allSettled(leaving.map(node=>node.fade.finished)).then(sync);
   else sync();
 }
 return {draw};
})();
