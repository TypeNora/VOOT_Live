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
// These CSVs form one revision. Validate all three before changing a live match.
const ScoreData=(()=>{
 const defaults={
   '距離200以内でCWを温存':3,'背後を取った':3,
   'ダッシュ攻撃を避けて相手を視認':3,'ダッシュ攻撃を避けて近接間合い':3,
   '射程内の相手がしびれている':3,'無敵状態で接近':3,'デルタエンドで閉じ込めた':3,'ハイパー化中':3,
   'デスモード（相手15％以下）':5,'デスモード（相手15％超〜20％）':3,'デスモード（相手20％超〜25％）':1,
   '変形（通常）':3,'変形（対アファームドBT）':5
 };
 const longLead='30％以上リード時の遠距離';
 let current=null;
 const points=key=>(current?.situations??defaults)[key];
 function install(tables){
   const names=Opening.names;
   function parse(file,keys,cols,kind){
     const input=tables.find(t=>t.file===file);
     function error(line,reason){throw Error(file+' '+line+'行目　'+reason)}
     const headers=input?.header.map(s=>s.trim());
     if(!headers||headers.length!==cols.length+1||headers[0]!== (kind==='situation'?'項目':'機体')||
        !cols.every(k=>headers.includes(k)))error(1,'見出しの名前と列数を確認してください。');
     const result=Object.create(null);
     for(const {line,values} of input.rows){
       const key=values[0]?.trim();
       if(!keys.includes(key))error(line,'項目名または機体名を確認してください。');
       if(Object.hasOwn(result,key))error(line,key+' が重複しています。');
       if(values.length!==headers.length)error(line,'列数を確認してください。');
       const scores=cols.map(col=>{
         const raw=values[headers.indexOf(col)].trim();
         if(kind==='diagram'){
           if(key===col&&['','-','ー','—'].includes(raw))return 5;
           if(!/^\d{1,2}(?:\.\d)?$/.test(raw)||Number(raw)>10||key===col&&Number(raw)!==5)
             error(line,col+' 列は0〜10（小数第1位まで）、同機体は5か空欄です。');
         }else if(!/^-?\d{1,3}(?:\.\d{1,2})?$/.test(raw)||kind==='situation'&&Number(raw)<0)
           error(line,col+' 列の点数を確認してください。空欄は0を入力してください。');
         return Number(raw);
       });
       result[key]=kind==='situation'?scores[0]:scores;
     }
     const missing=keys.find(k=>!Object.hasOwn(result,k));
     if(missing)throw Error(file+' に「'+missing+'」の行がありません。');
     return result;
   }
   const diagram=parse('機体相性.csv',names,names,'diagram');
   const positions=parse('機体評価.csv',names,[...PositionPoints.labels,longLead],'position');
   const situations=parse('状況評価.csv',Object.keys(defaults),['点数'],'situation');
   current={diagram,positions,situations};
 }
 return {install,points,longLead,get current(){return current},get defaults(){return defaults}};
})();
const Battle=(()=>{
 const many=4,nearHalf=5,recentDodge=.8;
 // The button colour, the reference table and the score use one list.
 const defaults={
   'ライデン':{ネット:1,バックスラグラボム:3,脱衣:10},
   'シュタインボック':{メロン:5,大メロン:5},
   'グリスボック':{ミニ核:1,S核:5},
   'バルシリーズ':{デルタエンド:5,ブラックホール:3,マイン:1,ウニ:1,バルカン:1,'ハウス（攻撃）':1,'ハウス（防御）':1,セクシーマイン:3},
   'エンジェラン':{ブレス竜:1,双竜:5,大氷柱:5,エクロージョンモード:5},
   'スペシネフ':{小玉:1,鬼火:5,大玉:5,デスモード:{
     get text(){return '相手の体力が15％以下で＋'+ScoreData.points('デスモード（相手15％以下）')+'点、15％超〜20％で＋'+ScoreData.points('デスモード（相手15％超〜20％）')+'点、20％超〜25％で＋'+ScoreData.points('デスモード（相手20％超〜25％）')+'点'},
     score:(_,opponent)=>{
       const hp=opponent.hp;
       return !Number.isFinite(hp)||hp<0||hp>25?0:ScoreData.points(hp<=15?'デスモード（相手15％以下）':hp<=20?'デスモード（相手15％超〜20％）':'デスモード（相手20％超〜25％）');
     }
   }},
   'アファームドST':{置きグレ:1},
   'アファームドBT':{LT竜巻:1},
   'サイファー':{変形:{
     get text(){return '体力を50％以上リードし、残り30秒以内で＋'+ScoreData.points('変形（通常）')+'点。両方を満たし、相手がアファームドBTなら＋'+ScoreData.points('変形（対アファームドBT）')+'点'},
     score:(self,opponent,seconds)=>{
       if(!Number.isFinite(seconds)||seconds<0||seconds>30||!Number.isFinite(self.hp)||
          !Number.isFinite(opponent.hp)||self.hp-opponent.hp<50)return 0;
       return ScoreData.points(opponent.name==='アファームドBT'?'変形（対アファームドBT）':'変形（通常）');
     }
   }},
   'フェイイェンKn':{ハイパー化:3},
   'ドルドレイ':{ドリル:1,クロー:1,巨大化:10},
   'アジム':{ボム:1,バキュラ:1}
 };
 let launchPoints=defaults;
 function launchRule(type,label){
   const row=launchPoints[bal(type)?'バルシリーズ':type];
   if(type&&bal(type)&&label==='ハウス'&&!Object.hasOwn(row||{},label))label='ハウス（攻撃）';
   return row&&Object.hasOwn(row,label)?row[label]:0;
 }
 function launchValue(type,label,self={},opponent={},seconds=null){
   const rule=launchRule(type,label);
   return typeof rule==='number'?rule:rule.score(self,opponent,seconds);
 }
 const bal=name=>['バルシリーズ','バルバドス','バルバロス'].includes(name);
 const move={
   'スペシネフ':{大玉:'orb',RTLW:'orb',CRTLW:'orb',しゃがみRTLW:'orb',
     小玉:'smallOrb',スライドLW:'smallOrb',しゃがみLW:'smallOrb',立ちLW:'smallOrb',鬼火:'flames',旋回LW:'flames'},
   'シュタインボック':{'🍈':'melon',メロン:'melon',CRTCW:'melon'},
   'エンジェラン':{大氷柱:'ice',双竜:'dragons',双龍:'dragons'},
   'テムジン':{バスター:'バスター',空前ボム:'空前ボム',スライドRW:'スライドRW'},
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
   const events=[],sustained=new Set();
   sides.forEach((s,i)=>{
     const opponent=sides[1-i],n=s.name;
     // A recent button press is a temporary fact. It is not a repeated shot
     // and cannot on its own confirm a hit or a trap.
     const active=[...(s.checkedMoves||[]),...(s.launchedMoves||[])];
     const a={...s.shots};
     if(n==='スペシネフ'&&(active.includes('小玉')||active.includes('大玉'))){
       if(!active.includes('大玉')){delete a.orb;delete s.shots.orb}
       if(!active.includes('小玉')){delete a.smallOrb;delete s.shots.smallOrb}
     }
     for(const label of active){
       const key=projectile(n,label);
       if(key)a[key]=key==='flames'?2:1;
     }
     const emit=(label,weight=ScoreData.points(label),fixed=false)=>{
       if(!weight&&!fixed)return;
       const item=[(i?'相手':'自機')+'・'+label,(i?-1:1)*weight];
       events.push(item);
       if(fixed)sustained.add(item);
     };
     // Merge a visual observation and a button press before scoring. Neither
     // selecting HIT nor reading another frame creates another projectile.
     const deployed=new Map(active.filter(label=>launchRule(n,label)).map(label=>[label,label]));
     if(n==='スペシネフ'){
       if(a.orb>0)deployed.set('大玉','大玉が残っている');
       if(a.flames>=2)deployed.set('鬼火','複数の鬼火が残っている');
     }
     if(n==='シュタインボック'&&active.includes('大メロン')){
       deployed.delete('メロン');deployed.set('大メロン','大メロンが残っている');
     }else if(n==='シュタインボック'&&a.melon>0)deployed.set('メロン','🍈が残っている');
     if(n==='エンジェラン'){
       if(a.ice>0)deployed.set('大氷柱','大氷柱が残っている');
       if(a.dragons>0)deployed.set('双竜','双竜が残っている');
       if(s.wings===true)deployed.set('エクロージョンモード','エクロージョンモード');
     }
     if(bal(n)){
       const total=s.fieldCount??((a.mine||0)+(a.urchin||0));
       if(!active.some(label=>label.startsWith('ハウス'))){
         if(a.houseAttack>0)deployed.set('ハウス（攻撃）','ハウス（攻撃）');
         else if(a.houseDefense>0)deployed.set('ハウス（防御）','ハウス（防御）');
       }
       deployed.delete('マイン');deployed.delete('ウニ');
       if(total>=many||active.includes('マイン')||active.includes('ウニ')){
         const field=a.mine&&a.urchin?'マインとウニ':a.urchin?'ウニ':a.mine?'マイン':'マイン・ウニ';
         const useUrchin=a.urchin&&(!a.mine||launchValue(n,'ウニ')>=launchValue(n,'マイン'));
         deployed.set(useUrchin?'ウニ':'マイン',field+'を多数展開');
       }
       if(n!=='バルバロス'&&s.deltaTrapped===true&&!deployed.has('デルタエンド'))emit('デルタエンドで閉じ込めた');
     }
     if(n==='フェイイェンKn'&&s.hyper===true&&Number.isFinite(s.hp)&&Math.abs(s.hp-50)<=nearHalf)
       deployed.set('ハイパー化','ハイパー化中');
     for(const [label,description] of deployed){
       const points=launchValue(n,label,s,opponent,state.seconds);
       // A manual conditional move can be worth zero. Show it on the correct
       // side without awarding points when its conditions are not satisfied.
       if(points||active.includes(label))emit(description,points,true);
     }
     if(n==='ライデン'){
       if(Number.isFinite(distance)&&distance>=0&&distance<=200&&s.cwFired===false)emit('距離200以内でCWを温存');
     }
     if(s.behind===true)emit('背後を取った');
     if(Number.isFinite(s.dodgedDashAt)&&now>=s.dodgedDashAt&&now-s.dodgedDashAt<=recentDodge){
       if(s.targetVisible===true)emit('ダッシュ攻撃を避けて相手を視認');
       if(s.inMelee===true)emit('ダッシュ攻撃を避けて近接間合い');
     }
     if(s.inRange===true&&opponent.stunned===true)emit('射程内の相手がしびれている');
     if(s.invincible===true&&s.near===true)emit('無敵状態で接近');
     if(/^アファームド(ST|BT|C)$/.test(n)&&!deployed.has('ハイパー化')&&(s.hyper===true||active.includes('ハイパー化')))emit('ハイパー化中');
   });
   return {sides,factors:events,sustained,attacks:sides.map(attacks)};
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
   ring:['リング','輪を連ねる射撃です。ビットからも狙えます。'],
   melee:['近接','近接を選びました。相手の向きと間合いに注目です。'],
   delta:['デルタエンド','ビットを結んだ光で相手を囲い、逃げ道を制限します。']
 };
 function weapon(s,name){
   if(typeof name!=='string'||!name.trim())return null;
   // These two transformations require a button press, even for saved observations.
   if(s.name==='ライデン'&&['脱衣','装甲パージ','armorOff'].includes(name)||
      s.name==='ドルドレイ'&&['巨大化','giant'].includes(name)||s.name==='テムジン'&&['カッター','cutter'].includes(name))return null;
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
 return {measure:state=>read(state).factors,read,weapon,launchRule,launchValue,
   get launchPoints(){return launchPoints},
   setLaunchPoints(rules){launchPoints=rules??defaults},
   preset(type,label){return defaults[type]?.[label]}};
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
 function band(d,hint){
   if(Number.isFinite(d))return d<0?null:d<100?1:d<200?2:d<300?3:4;
   if(hint?.color==='blue'||hint?.color==='red')return 1;
   if(hint?.color==='white')return 4;
   if(hint?.color==='yellow'&&[1,2,3].includes(hint.hundreds))return hint.hundreds+1;
   return null;
 }
 function difference(a,b,index,diff){
   const source=ScoreData.current?.positions??rows;
   const me=source[seriesName(a)],foe=source[seriesName(b)];
   if(!me||!foe||!labels[index])return 0;
   if(index===0)return me[0]-foe[0];
   if(!Number.isFinite(diff)||diff===0)return 0;
   const value=(row,lead)=>index===4&&lead>=30?(row[5]??10):row[index];
   return value(me,diff)-value(foe,-diff);
 }
 const prefersFar=name=>(ScoreData.current?.positions??rows)[seriesName(name)]?.[4]>0;
 return {band,labels,difference,prefersFar,get rows(){return ScoreData.current?.positions??rows}};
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
   const source=ScoreData.current?.diagram;
   const value=(r,c)=>source?.[names[r]][c]??table[r][c]??5;
   const left=known?value(i,j):null,right=known?value(j,i):null;
   const match=known?round((left-right)*10):0;
   const row=rows[stage];
   const map=a&&b&&row?round((row[a]??0)-(row[b]??0)):0;
   return {match,left,right,map,known,start:PositionPoints.difference(a,b,0)};
 }
 return {forMatch,round,names:Object.freeze(names)};
})();

const timeBonusStart=30;
const timeWindow=seconds=>Number.isFinite(seconds)&&seconds>0&&seconds<=timeBonusStart;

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
   const who=behind?'相手':'自機';
   const missed=lastMiss(side,seconds);
   if(missed||seconds===0)return {score:sign*100,behind,final:true,missed:!!missed,
     reason:missed?who+'の最後の攻めが届かず':'時間切れ'};
   if(!timeWindow(seconds)||gap<2)return {score:raw};
   const {known,ease,choice}=options(side,other,gap);
   if(!known)return {score:raw};
   // Start gently at 30 and increase the weight only as the clock runs down.
   const late=1-seconds/timeBonusStart;
   const pressure=.045+.955*late*(.58+.42*late);
   const reach=Math.max(ease,choice&&peaks[behind]>=gap ? .8:0);
   const difficulty=(1-reach)*.65+.35*gap/(gap+12);
   const scale=.34+.55*difficulty;
   const weight=pressure*scale+late**6*(1-scale)*.88;
   const start=Math.max(-100,Math.min(100,raw));
   const score=sign*Math.min(99.99,sign*start+(100-sign*start)*weight);
   const reason=!choice?who+'は逆転の手が限られる':
     choice.kind==='melee'&&side.inMelee!==true?who+'は接近が必要':who+'は残り時間が少ない';
   return {score,behind,choice:choice?.label,reason};
 }
 return {evaluate,options,identify,explain,prepare,category,moves};
})();

// Share the two-line budget between the app, OBS and translated captions.
// Measure the actual wrapping after WebView has applied its fonts and zoom.
function captionLayout(box){
 const rows=['headline','detail','analysis'].map(id=>box.querySelector('#'+id));
 const screen=box.closest('#screen');
 let source=['','',''],mode=null,timer;
 function layout(){
   clearTimeout(timer);
   box.classList.remove('wideCaption');
   const active=[];
   rows.forEach((row,i)=>{
     row.style.removeProperty('font-size');
     row.hidden=!source[i];
     if(row.textContent!==source[i])row.textContent=source[i];
     if(source[i])active.push(row);
   });
   if(!active.length||!box.getClientRects().length)return;
   const limit=active.length===1?2:1;
   const fits=row=>row.getBoundingClientRect().height<=parseFloat(getComputedStyle(row).lineHeight)*limit+.6&&row.scrollWidth<=row.clientWidth+1;
   if(mode==='split'&&!active.every(fits))box.classList.add('wideCaption');
   const pages=[];
   for(const row of active){
     if(fits(row))continue;
     const size=parseFloat(getComputedStyle(row).fontSize);
     let lo=Math.min(size,Math.max(13,size*.72)),hi=size;
     row.style.fontSize=lo+'px';
     if(fits(row)){
       // Largest readable size that fits, without cutting off the sentence.
       while(hi-lo>.35){
         const mid=(hi+lo)/2;
         row.style.fontSize=mid+'px';
         if(fits(row))lo=mid;else hi=mid;
       }
       row.style.fontSize=lo+'px';
       continue;
     }
     // A long live translation can exceed two lines even at the minimum
     // size. Show successive phrases and retain the full text in history.
     const chunks=[],chars=Array.from(row.textContent);
     while(chars.length){
       let a=0,b=chars.length+1;
       while(b-a>1){
         const mid=Math.floor((a+b)/2);
         row.textContent=chars.slice(0,mid).join('');
         if(fits(row))a=mid;else b=mid;
       }
       if(a<chars.length){
         for(let k=a;k>a*.66;k--)if(/[\s、。！？,.!?]/u.test(chars[k-1])){a=k;break}
       }
       chunks.push(chars.splice(0,Math.max(1,a)).join(''));
     }
     row.textContent=chunks[0];
     pages.push({row,chunks});
   }
   if(pages.length){
     const count=Math.max(...pages.map(p=>p.chunks.length));
     let page=0;
     function next(){
       page++;
       for(const {row,chunks} of pages)if(chunks[page])row.textContent=chunks[page];
       if(page+1<count)timer=setTimeout(next,delay);
     }
     const delay=Math.min(1800,Math.floor(7000/count));
     timer=setTimeout(next,delay);
   }
 }
 new ResizeObserver(layout).observe(box.parentElement);
 document.fonts?.addEventListener('loadingdone',layout);
 return function show({headline='',detail='',analysis=''}){
   if(headline&&detail&&analysis){analysis=detail+'　'+analysis;detail=''}
   const lines=[headline,detail,analysis].map(x=>x||'');
   const split=box.closest('.captionSides')?'corners':
     screen?.classList.contains('split')&&!box.matches('.editing,.dragging')?'split':null;
   if(mode===split&&lines.every((text,i)=>text===source[i]))return;
   source=lines;mode=split;
   layout();
 };
}

// The preview and OBS display the same five rows at their saved positions.
const GainLines=(()=>{
 const limit=5;
 const pending=new WeakMap();
 const prefix=/^[＋−][\d.]+：/;
 function setLine(node,line){
   if(node.textContent===line)return;
   const score=prefix.exec(line)?.[0];
   if(!score){node.textContent=line;return}
   const number=document.createElement('span'),label=document.createElement('span');
   number.className='gainValue';number.textContent=score.slice(0,-1);
   label.className='gainName';label.textContent=line.slice(score.length-1);
   node.replaceChildren(number,label);
 }
 function draw(holder,text,epoch,pins=0,flash=''){
   if(holder.classList.contains('dragging'))return;
   const prev=pending.get(holder);
   if(prev&&prev.epoch===epoch&&prev.text===text&&prev.pins===pins&&prev.flash===flash)return;
   if(prev?.epoch!==epoch)holder.replaceChildren();
   pending.set(holder,{text,epoch,pins,flash});
   const lines=text?text.split('\n').slice(-limit):[];
   if(flash){
     // Keep both matchups and the most recent sustained moves in a full stack.
     if(lines.length===limit){
       const omit=pins>2?pins-1:pins;
       lines.splice(omit,1);
       if(omit<pins)pins--;
     }
     lines.push(flash);
   }
   while(holder.childElementCount>lines.length)holder.lastElementChild.remove();
   for(const [i,line] of lines.entries()){
     const row=holder.children[i]||holder.appendChild(document.createElement('div'));
     row.classList.toggle('pinned',i<pins);
     row.classList.toggle('gainChange',!!flash&&i===lines.length-1);
     setLine(row,line);
   }
 }
 return {draw,limit};
})();

// Each notice uses an absolute expiry so the preview and OBS stay in sync.
// A burst can reserve one row per reason, never a backlog of old hits.
function meterChanges(){
 const duration=1500;
 let previous=null,change={};
 return function next({epoch,on,left,right,lifePoints,rangePoints=0,movePoints=0,timeBonus,seconds,held,finished},now=Date.now()){
   if(!on||finished){
     previous=null;change={};return null;
   }
   const same=previous&&previous.epoch===epoch&&previous.left===left&&previous.right===right;
   if(!same)change={};
   if(change.notices?.at(-1)?.until<=now)change={...change,notices:[]};
   if(held&&same){
     if(change.timeBonus&&!timeWindow(seconds))change={...change,timeBonus:0,timeUntil:0};
     return change;
   }
   const points=Number.isFinite(lifePoints)?Opening.round(lifePoints):null;
   const life=same&&points!=null&&previous.points!=null?Opening.round(points-previous.points):0;
   const moves=same?Opening.round(movePoints-previous.movePoints):0;
   const distance=same?Opening.round(rangePoints-previous.rangePoints):0;
   // Compare each hit with the preceding sample, including changes under five.
   previous={epoch,left,right,points:points??(same?previous.points:null),rangePoints,movePoints};
   const hit=Math.abs(life)>=5;
   const updated=hit||moves||distance;
   if(updated){
     const rows=new Map();
     for(const row of change.notices||[])if(row.until>now)rows.set(row.reason,row);
     if(hit)rows.set('体力補正',{reason:'体力補正',points:life});
     if(moves)rows.set('持続技補正',{reason:'持続技補正',points:moves});
     if(distance)rows.set('距離補正',{reason:'距離補正',points:distance});
     const notices=[];
     for(const row of rows.values()){
       const until=notices.length?notices.at(-1).until+duration:row.until??now+duration;
       notices.push({...row,until});
     }
     change={...change,notices};
   }
   const boost=timeWindow(seconds)&&Number.isFinite(timeBonus)?timeBonus:0;
   if(boost!==change.timeBonus||updated&&change.timeUntil>now){
     // Updating a running countdown changes its value, not its display duration.
     const start=Math.max(now,change.notices?.at(-1)?.until||0);
     const restart=updated||!change.timeUntil||start>=change.timeUntil;
     const timeUntil=boost?(restart?start+duration:change.timeUntil):0;
     change={...change,timeBonus:boost,timeUntil};
   }
   return change;
 };
}

function meterNotice(change,now=Date.now()){
 const row=change?.notices?.find(item=>item.until>now);
 if(row)return {reason:row.reason,line:gainLabel(row.reason,row.points),until:row.until};
 const {timeBonus,timeUntil=0}=change||{};
 if(timeBonus&&timeUntil>now)
   return {reason:'時間補正',line:gainLabel('時間補正',timeBonus),until:timeUntil};
 const opening=change?.intro?.find(item=>item.until>now);
 if(opening)return {reason:opening.reason,line:'',until:opening.until};
 return {reason:timeBonus?'時間補正':'',line:'',until:0};
}

function gainLabel(name,n){
 const points=Opening.round(n);
 return (points>=0?'＋':'−')+Math.abs(points)+'：'+name;
}

function signedPoints(value){
 return value===0?'0点':(value>0?'＋':'−')+Math.abs(value)+'点';
}

// Coordinates describe the free space after subtracting the item's size.
// All placements use the full picture on the app and the OBS browser source.
function pictureLayout(surface){
 const get=id=>document.getElementById(id);
 const panel=get('panel'),home=panel.parentNode,after=panel.nextSibling;
 const gains=[get('gainMe'),get('gainFoe')];
 const notice=document.createElement('div'),badge=document.createElement('strong'),card=document.createElement('span');
 notice.id='cardNotice';notice.hidden=true;notice.setAttribute('role','status');
 notice.append(badge,card);surface.append(notice);
 const defaults={
   sideMe:{x:0,y:98},sideFoe:{x:100,y:98},panel:{x:50,y:20},
   gainMe:{x:10,y:96},gainFoe:{x:90,y:96}
 };
 const keys=Object.keys(defaults);
 // Keep the upper stack independent of any dragged lower placements.
 const slot=(id,mode)=>mode==='top'?'top-'+id:id;
 const slots=keys.concat(['top-panel','top-gainMe','top-gainFoe']);
 const clamp=n=>Math.max(0,Math.min(100,n));
 function normalize(raw){
   const mode=['bottom','sides','float','top'].includes(raw?.mode)?raw.mode:'top';
   const points={};
   for(const id of slots){
     const p=raw?.points?.[id];
     if(Number.isFinite(p?.x)&&Number.isFinite(p?.y))points[id]={x:clamp(p.x),y:clamp(p.y)};
   }
   const result={mode,points};
   if(Number.isFinite(raw?.transparency)&&raw.transparency>0)result.transparency=clamp(raw.transparency);
   return result;
 }
 function make(parent,kind,cls){
   const node=document.createElement(kind);
   node.className=cls;parent.append(node);
   return node;
 }
 const sides=['sideMe','sideFoe'].map((id,i)=>{
   const node=make(surface,'div','sideMeter');
   node.id=id;node.hidden=true;
   node.setAttribute('role','meter');
   node.setAttribute('aria-valuemin','-100');node.setAttribute('aria-valuemax','100');
   const tag=make(node,'div','sideTag');
   const name=make(tag,'strong','sideName'),value=make(tag,'span','sideScore');
   const track=make(node,'div','sideTrack'),fill=make(track,'i','sideFill');
   return {node,name,value,fill};
 });
 const update=(el,str)=>{if(el.textContent!==str)el.textContent=str};
 function position(el,p){
   el.classList.toggle('placed',!!p);
   if(!p)return;
   el.style.setProperty('--px',String(p.x/100));
   el.style.setProperty('--py',String(p.y/100));
 }
 function origin(id,mode){
   if(id==='panel'&&mode==='top')return {x:50,y:0};
   if(id==='gainMe'||id==='gainFoe'){
     if(mode==='top'){
       // The outer fifths of the centred 4:3 picture flank the captions.
       const frame=surface.getBoundingClientRect();
       const classic=Math.min(frame.width,frame.height*4/3);
       const inset=(frame.width-classic)/2+classic*.006;
       const x=clamp(100*inset/Math.max(1,frame.width-get(id).getBoundingClientRect().width));
       return {x:id==='gainMe'?x:100-x,y:100};
     }
     if(mode!=='sides')return {x:id==='gainMe'?1.5:98.5,y:98};
   }
   return defaults[id];
 }
 const track=get('bar').parentElement;
 const note=make(track.querySelector('.meterNames'),'span','meterNote');
 const sideNote=make(sides[0].node,'span','meterNote');
 let lastFrame,expiry,deadline=0;
 function showChanges(out,vertical){
   lastFrame=out;
   const {reason,line,until}=meterNotice(out.on&&!out.final?out.caption?.bar:null);
   update(note,reason);
   update(sideNote,reason);
   if(note.hidden!==(vertical||!reason))note.hidden=vertical||!reason;
   if(sideNote.hidden!==(!vertical||!reason))sideNote.hidden=!vertical||!reason;
   for(const [i,holder] of gains.entries()){
     const text=out.on?out.gains?.[i]||'':'';
     GainLines.draw(holder,text,out.gainEpoch,out.caption?.gainPins?.[i],i===0?line:'');
   }
   const {x=50,y=100,layout}=out.caption||{};
   const hasRows=gains.some(gain=>gain.childElementCount>0);
   surface.classList.toggle('captionSides',surface.classList.contains('topView')&&x===50&&y>=80&&
     gains.some(gain=>gain.childElementCount&&!layout?.points?.[slot(gain.id,'top')]));
   surface.classList.toggle('split',y>72&&Math.abs(x-50)<4&&layout?.mode!=='top'&&hasRows);
   if(deadline===until)return;
   clearTimeout(expiry);
   deadline=until;
   if(until)expiry=setTimeout(()=>{
     deadline=0;
     showChanges(lastFrame,surface.classList.contains('sideView'));
     clearCaptions(lastFrame);
   },Math.max(0,until-Date.now()));
 }
 // Show only the interval that changed colour. The total, captions and
 // final share update immediately, even when another hit arrives mid-fill.
 const reserve=document.createElement('i');
 reserve.className='reservedGain';
 reserve.setAttribute('aria-hidden','true');
 const red=get('bar'),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 red.after(reserve);
 const hold=250,fillTime=240;
 let previous=null,pending=null;
 function cancelReserve(){
   pending?.animation.cancel();
   pending=null;
 }
 function previewShare(out,mode,share){
   const last=previous;
   const {gainEpoch,left,right,stageLabel}=out;
   const enabled=out.on&&!out.final&&!reduced.matches&&!surface.classList.contains('placing');
   previous=enabled?{mode,share,gainEpoch,left,right,stageLabel}:null;
   if(!enabled||!last||last.mode!==mode||last.gainEpoch!==gainEpoch||
      last.left!==left||last.right!==right||last.stageLabel!==stageLabel){
     cancelReserve();return;
   }
   if(last.share===share)return;
   const vertical=mode==='sides',blue=share<last.share;
   // Combine successive gains during the white hold without extending it.
   // A reversal starts from the last score, never from the old preview.
   if(pending&&(pending.blue!==blue||pending.animation.currentTime>=hold))cancelReserve();
   const from=pending?.from??last.share;
   const delta=Math.abs(share-from);
   if(delta<.25)return; // Below half a point, a timer tick can be subpixel noise.
   const base=vertical?sides[Number(blue)].fill:red;
   if(reserve.previousElementSibling!==base)base.after(reserve);
   reserve.style.setProperty('--start',(vertical?(blue?100-from:from):Math.min(from,share))+'%');
   reserve.style.setProperty('--size',delta+'%');
   reserve.style.transformOrigin=vertical?'top':blue?'left':'right';
   if(pending)return;
   const axis=vertical?'scaleY':'scaleX';
   const animation=reserve.animate([
     {opacity:1,transform:axis+'(1)'},{opacity:1,transform:axis+'(0)'}
   ],{delay:hold,duration:fillTime,fill:'backwards'});
   pending={animation,blue,from};
   animation.onfinish=()=>{if(pending?.animation===animation)pending=null};
 }
 function drawShare(out,share,score){
   const side=score>0?'me':score<0?'foe':'even';
   if(panel.dataset.side!==side)panel.dataset.side=side;
   const value=String(Math.max(-100,Math.min(100,score)));
   if(track.getAttribute('aria-valuenow')!==value)track.setAttribute('aria-valuenow',value);
   if(track.getAttribute('aria-valuetext')!==(out.score||signedPoints(score)))track.setAttribute('aria-valuetext',out.score||signedPoints(score));
   update(get('leadPoints'),out.final&&score?out.score:signedPoints(score));
   track.style.setProperty('--red-share',share+'%');
 }
 function draw(out){
   const message=out.caption?.notice;
   if(notice.hidden!==!message)notice.hidden=!message;
   if(message){
     if(badge.textContent!==message.label)badge.textContent=message.label;
     if(card.textContent!==message.text)card.textContent=message.text;
   }
   const {mode,points,transparency=0}=normalize(out.caption?.layout);
   const opacity=String((100-transparency)/100);
   panel.style.opacity=opacity;
   const on=!!out.on,vertical=on&&mode==='sides',top=on&&mode==='top',floating=top||on&&mode==='float';
   if(panel.hidden!==(!on||vertical))panel.hidden=!on||vertical;
   surface.classList.toggle('sideView',vertical);
   surface.classList.toggle('topView',top);
   panel.classList.toggle('floatMeter',floating);
   panel.classList.toggle('topMeter',top);
   // Reuse the original horizontal gauge including its text and indicator.
   if(floating&&panel.parentNode!==surface)surface.append(panel);
   if(!floating&&panel.parentNode!==home)home.insertBefore(panel,after);
   position(panel,floating&&(points[slot('panel',mode)]||origin('panel',mode)));
   const score=Number.isFinite(out.value)?out.value:0;
   const pos=Number.isFinite(out.position)?out.position:50-score/2;
   const target=out.final&&score!==0?(score>0?100:0):100-pos;
   // The full scale spans 200 points. Keep five points of each colour visible,
   // including at the result screen, without changing the score or OBS data.
   const minShare=5/2;
   const share=Math.max(minShare,Math.min(100-minShare,target));
   for(const [i,{node,name,value,fill}] of sides.entries()){
     const gain=gains[i];
     if(gain.hidden!==!on)gain.hidden=!on;
     const saved=points[slot(gain.id,mode)];
     gain.classList.toggle('placed',!!saved||vertical||top);
     position(gain,saved||((vertical||top)&&origin(gain.id,mode)));
     if(node.hidden!==!vertical)node.hidden=!vertical;
     node.style.opacity=opacity;
     const n=i?-score:score,level=i?100-share:share;
     const label=(i?out.right:out.left)||(i?'2P':'1P');
     const status=out.final&&n?(n>0?'勝利':'敗北'):signedPoints(n);
     if(!vertical)continue;
     position(node,points[node.id]||defaults[node.id]);
     update(name,label);update(value,status);
     node.classList.toggle('winning',!!out.final&&n>0);
     node.classList.toggle('trailing',n<0);
     node.setAttribute('aria-label',label+'の評価');
     node.setAttribute('aria-valuenow',String(Math.min(100,Math.max(-100,n))));
     node.setAttribute('aria-valuetext',status);
     fill.style.height=level+'%';
   }
   drawShare(out,share,score);
   previewShare(out,mode,share);
   showChanges(out,vertical);
 }
 // Keep the default gain stacks clear of long captions. Explicitly placed
 // stacks stay put even when the wording or size of a subtitle changes.
 function clearCaptions(out){
   const box=get('cast');
   for(const el of gains){
     el.style.removeProperty('translate');
     const layout=out.caption?.layout;
     if(layout?.mode==='top')continue;
     if(!el.childElementCount||layout?.points?.[slot(el.id,layout.mode)]||box.hidden||surface.classList.contains('placing'))continue;
     const a=el.getBoundingClientRect(),b=box.getBoundingClientRect();
     if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top){
       const top=surface.getBoundingClientRect();
       const dy=b.top-a.bottom-3;
       el.style.translate='0 '+(a.top+dy>=top.y?dy:Math.min(b.bottom-a.top+3,top.bottom-a.bottom))+'px';
     }
   }
 }
 return {draw,clearCaptions,normalize,keys,origin,position,slot};
}
