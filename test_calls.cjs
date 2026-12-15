'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const root=path.resolve(process.argv[2]||'web');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage({viewport:{width:1370,height:872}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://**',r=>r.abort());
 await p.addInitScript(()=>{
   window.fetch=async url=>({ok:true,json:async()=>url==='/stage-table'?{headers:shortNames,rows:Object.fromEntries(stages.map(({name})=>[name,{}]))}:[]});
   window.spokenLines=[];
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
     getVoices:()=>['実況者','解説者'].map(name=>({name,lang:'ja-JP',localService:true})),cancel(){spokenLines.push('stop')},speak(u){spokenLines.push(u.text);u.onend()}
   }});
   window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
   window.chrome.webview={postMessage:o=>window.latest=o,addEventListener(){}};
 });
 await p.goto(pathToFileURL(path.join(root,'index.html')).href);
 const sampleData=JSON.parse(fs.readFileSync(path.resolve(root,'../match-data/I8DW4i2XQAw.json'),'utf8').replace(/^\uFEFF/,''));
 console.log(await p.evaluate(data=>{
   const ok=(v,s)=>{if(!v)throw Error(s+' '+JSON.stringify(latest)+' speech '+JSON.stringify(spokenLines.slice(-5)))};
   const say=()=>spokenLines.slice(spokenLines.lastIndexOf('stop')+1).join(' '),h=()=>latest.headline,detail=()=>latest.analysis;
   const tap=(side,label)=>{
     if(label==='win')finishRound(side?'foe':'me','manual');
     else queueMove(side,label,'test/'+side+'/'+label);
     render();
   };
   $('autoStage').checked=false;$('stage').value='AIRPORT';$('guide').checked=false;$('voice').checked=true;
   playing=true;vid='test_video1';t=1;
   const setup=(me='バルシリーズ',foe='テムジン')=>{
     newMatch();resetHistory();clearTime();life=last=null;stable=0;vision.clear();
     $('me').value=me;$('foe').value=foe;$('dist').value='';$('bullets').value='';
     $('match').value=0;$('map').value=0;segments=[];t+=12;
     camera={id:vid};render();spokenLines.length=0;
   };
   const step=(p,n=55,dt=.25)=>{
     t+=dt;autoSec=n;autoAt=Date.now();clockTime=t;
     observe(p);observe(p);render();
   };
   setup();ok(h()==='バル視点で実況します。','opening view');
   step([68,87]);step([68,73]);
   ok(h().startsWith('取り返した')&&!h().includes('バル'),'short self');
   ok(say().includes('取り返した')&&!/[！!]|おおっ/.test(say()),'direct explanation');
   t+=1;render();ok(say().includes('取り返した'),'explain');
   const length=spokenLines.length;render();render();ok(spokenLines.length===length,'speech dedup');
   step([68,66],55,1);step([53,66]);step([53,59]);
   ok(!/[！!]|おおっ|ああっ|おっと|うわっ/.test(h()+say())&&!!roundInfo.reaction,'flurry');
   t+=1.7;render();ok(/テムがリード/.test(h())&&say().includes('テムがリード'),'summary');
   const recap=h();
   $('mine').value='4';$('theirs').value='1';$('myGauge').value='撃てる';$('bullets').value='自機マイン、敵カッター';
   $('swap').click();
   ok(h()==='テム視点'&&val('me')==='テムジン'&&val('foe')==='バルシリーズ'&&val('mine')==='1'&&val('gauge')==='撃てる'&&val('bullets')==='敵マイン、自カッター','swap');
   ok(latest.gains[1].includes('マイン')&&life[0]===59,'side data');
   step([33,91]);ok(!/取り返|リード/.test(h()),'no damage when camera changes');
   $('swap').click();ok(h()==='バル視点','swap back');
   $('mine').value=$('theirs').value=$('myGauge').value='';
   setup();step([40,60],12);step([40,55],11);ok(!/じわじわ/.test(h()),'short clock');
   for(const i of [0,1]){
     const pair=(target,attacker)=>i?[attacker,target]:[target,attacker];
     setup();step(pair(80,60));step(pair(78,60));step(pair(70,60));
     ok(lastCall?.impact?.loss===10&&lastCall.impact.damage===8&&lastCall.impact.type==='catch','use individual damage');
     ok(/ダメージを取りました|削り|差を詰め|差を縮め/.test(h())&&!/一気|取り返/.test(say()),'small hits remain small');
     for(const gap of [0,2,5,20])for(const amount of [3,5,9]){
       const call=exchangeLine(i,t+=2,pair(70,70-gap),amount,null,pair(70-amount,70-gap));
       ok(!/一気|取り返|大き/.test(call.msg[0]),'calm small hit');
       ok((call.impact.type==='pass')===(gap>0&&amount>gap),'small reversal');
     }
     for(const amount of [10,14,19,20,25]){
       const call=exchangeLine(i,t+=2,pair(70,60),amount,null,pair(70-amount,60));
       ok(/一気|大き/.test(call.msg[0])===(amount>=20),'strong comeback needs a strong hit');
     }
   }
   setup();step([72,55]);step([72,41]);t+=.9;render();
   ok(/距離|間合い|待て/.test(latest.analysis)&&!/近づく/.test(latest.analysis),'far lead');
   setup('テムジン','エンジェラン');step([70,71]);
   ok(farLeader()===1&&farLeader([90,50])===null,'far side and no bonus from lead');
   setup();step([67,73]);$('bullets').value='自マイン×5、自デルタエンド';render();
   ok(!h()&&detail().includes('デルタエンド')&&say().includes('デルタエンド')&&!detail().includes('閉じ込め'),'delta priority');
   ok(evaluate(-6).factors.length===1,'no trap points');
   t+=.35;$('bullets').value='自ウニ×4';render();ok(say().includes('デルタエンド'),'special not cut');
   t+=3;tap(1,'近接');ok(!h()&&detail().includes('テム')&&detail().includes('近接'),'melee button');
   t+=3;tap(1,'サーフィンラム');ok(say().includes('サーフィンラム'),'special button');
   setup();step([50,51]);$('dist').value=95;render();ok(!say().includes('近接間合い'),'range is reserved for the second voice');
   roundInfo.hitInput=t;render();ok(lastCall.kind==='impact'&&h()==='ヒットです。'&&say()===h(),'melee hit');
   const hitLength=spokenLines.length;t+=.2;render();ok(hitLength===spokenLines.length,'no repeat hit');
   setup();$('bullets').value='敵近接';render();ok(!h()&&detail().includes('テム')&&detail().includes('近接'),'tagged attack');
   for(const [name,limit,label,flag] of [['フェイイェンKn',30,'ハイパー','hyper'],['ライデン',10,'装甲','armorOff']]){
     for(const i of [0,1])for(const signed of [false,true]){
       setup(...(i?['テムジン',name]:[name,'テムジン']));
       step([80,80]);
       if(signed)segments=[{from:t+.1,to:t+2,[i?'foe':'me']:{[flag]:true}}];
       step(i?[80,limit]:[limit,80]);t+=1;render();
       if(name==='ライデン'){
         ok(!/脱衣|パージ|装甲/.test(h()+latest.analysis+latest.gains.join(''))&&!roundInfo.boosts?.[i]?.named,'manual only '+name);
       }else{
         ok(!/リード|取り返|被弾|逆転|大きく/.test(h()+latest.analysis)&&!roundInfo.peaks?.[1-i],'no fake damage '+name);
         ok(signed?h().includes('黄色'):!h().includes(label),'no unconfirmed transform '+name);
       }
     }
   }
   setup('バルシリーズ','スペシネフ');let tested=0;
   for(const lead of [-50,-10,-5,-1,0,1,5,10,50])for(const adj of [-150,-15,0,15,150]){
     $('match').value=String(adj);
     for(const seconds of [79,50,29,10,1,0]){
       const o=evaluate(lead,seconds);
       if(lead)ok(o.scale===1&&(seconds!==0||o.score===Math.sign(lead)*100),'full modifiers until time up');
       else ok(o.score===(seconds===0?0:adj),'full at equal');
       tested++;
     }
   }
   $('match').value=15;
   roundInfo.timerMoved=true;ok(evaluate(-5,null).score===10,'5 behind and 15 bonus');
   // A render alone cannot certify an automatic zero. Drive the HUD reader.
   const screenData=new Uint8ClampedArray(480*270*4);
   const frame=(raw,seconds,word='',lights=[0,0],dt=.25)=>{
     t+=dt;
     const pair=raw.every(hp=>hp>=4)?raw:null;
     detect(screenData,{},null,false,{data:screenData,raw,pair,seconds,word,lights});render();
   };
   setup();step([80,60],1);frame([80,60],0);frame([80,60],0);
   ok(!roundInfo.done&&!latest.final,'last fraction is still playable');
   t+=1.6;render();ok(/時間/.test(h())&&h().endsWith('バルが一本。'),'time');
   const wins=spokenLines.filter(s=>s.includes('いっぽん')).length;
   t+=.3;render();render();ok(wins===1&&spokenLines.filter(s=>s.includes('いっぽん')).length===1,'one win');
   setup();step([80,80],0);ok(!/一本|勝利/.test(h())&&!latest.final,'tie');finishByTime(life);render();ok(h().includes('引き分け')&&latest.value===0,'confirmed draw');
   const originalLines=scriptLines;scriptLines=new ScriptLines();
   const playingOn=()=>!latest.final&&!roundInfo.done&&!roundInfo.replay&&!roundInfo.resultCall&&!/本目|勝利|一本/.test(h());
   for(const mode of ['timed','death']){
     setup();$('timeMode').value=mode;
     const seconds=mode==='death'?null:36,hp=[63,27];
     frame(hp,seconds);frame(hp,seconds);frame(hp,seconds);
     for(const word of ['lose','win','replay']){
       frame([0,0],null,word);frame([0,0],null,word,[0,0],0);
       frame(hp,seconds,word);frame(hp,seconds,word);frame(hp,seconds);
       ok(playingOn(),'unconfirmed or contradicted text '+word+' '+mode);
     }
     frame([63,0],null);frame([63,0],null);
     ok(roundInfo.pendingEnd?.reason==='ko','provisional empty bar '+mode);
     frame(hp,null);t+=3;render();
     ok(playingOn()&&!roundInfo.pendingEnd,'bar returned without a readable clock '+mode);
     if(mode==='timed'){
       frame(hp,36);frame(hp,36);frame([63,0],null);frame([63,0],null);
       frame([63,0],35);t+=3;render();
       ok(playingOn()&&!roundInfo.pendingEnd,'clock counts down despite missing bar');
     }
     frame(hp,seconds);frame(hp,seconds);frame([63,0],null,'',[1,0]);
     frame(hp,seconds);t+=3;render();
     ok(playingOn(),'blinking lamp '+mode);
     frame([0,0],null,'win');ok(playingOn(),'one result frame '+mode);
     frame([0,0],null,'win');
     ok(roundInfo.done&&latest.final&&roundInfo.winner==='me','confirmed lettering '+mode);
   }
   $('timeMode').value='timed';
   setup();step([50,64],37);
   frame([50,64],0);frame([50,64],0);t+=2;render();
   ok(playingOn()&&!roundInfo.pendingEnd,'implausible jump to zero');
   setup();step([50,64],1);frame([50,64],0);frame([50,64],0);
   frame([50,64],1);t+=2;render();
   ok(playingOn()&&!roundInfo.pendingEnd,'clock resumed during grace period');
   setup();step([50,64],0);t+=2;render();ok(playingOn(),'stale zero is not a timeout');
   setup();step([65,50],1);frame([65,50],0);t+=2;render();ok(playingOn(),'one zero cannot settle the game');
   setup();step([65,50],1);frame([65,50],0);frame([31,50],0);frame([31,50],0);
   t+=1.6;render();ok(latest.final&&roundInfo.winner==='foe','late hit reverses the timeout result');
   scriptLines=originalLines;
   setup('テムジン','テムジン');tap(1,'win');ok(h()==='一本目とったのは2P。','mirror result');
   setup();step([64,35]);roundInfo.active=roundInfo.started=true;roundInfo.number=2;
   rawBars=[64,0];followRounds(null,null);t+=.26;followRounds(null,null);
   roundInfo.replay=makeCall(t,'2本目を取ったのは……','','replay');render();ok(h().includes('2本目'),'suspense');
   t+=1.6;render();ok(['バルが一本。','このラウンドはバルが勝利。'].some(s=>h().endsWith(s))&&/大きな一撃|一気に|大きく取って/.test(h())&&latest.value===100,'replay');
   setup();step([64,35]);roundInfo.active=roundInfo.started=true;rawBars=[64,1];
   followRounds(null,null);t+=.26;followRounds(null,null);t+=3;render();ok(!roundInfo.done,'1 life');
   ok(!$('autoTech').checked,'automatic names disabled by default');
   setup();vid=sample;segments=data;$('guide').checked=false;camera={id:vid,told:'バル'};
   for(const at of [22,66,90,93,116,161]){
     t=at;render();
     if(at===90||at===161){const n=spokenLines.length;render();ok((say().match(/テム/g)||[]).length===1&&n===spokenLines.length,'one name per win '+at)}
     if(at===90||at===161)ok(['テムが一本。',(at===90?'一':'二')+'本目とったのはテム。','このラウンドはテムが勝利。'].some(s=>h().endsWith(s))&&(at!==161||h().includes('時間')),'recorded winner '+at);
     if(at===66||at===116)ok(!h().includes(at===66?'近接。':'デルタエンド'),'manual names by default '+at);
   }
   for(const guide of [true,false]){
     for(const enabled of [false,true]){
       setup();segments=data;$('guide').checked=guide;$('autoTech').checked=enabled;camera={id:vid,told:'バル'};
       t=116;render();
       ok(!h().includes('デルタエンド')&&detail().includes('デルタエンド')===enabled&&!(!enabled&&spokenLines.some(s=>s.includes('デルタエンド'))),'guide and data '+guide+' '+enabled);
     }
   }
   $('guide').checked=false;$('autoTech').checked=false;
   setup();vid='test_video1';camera={id:vid,told:'バル'};
   step([100,100],80);$('match').value=2;$('map').value=-3;render();
   ok(latest.gains[0].includes('＋2：機体補正')&&latest.gains[1].includes('＋3：ステージ相性')&&$('reason').hidden,'side gains');
   step([100,100],79);ok(!latest.gains[1].includes('開幕'),'opening cleared');
   for(let j=0;j<5;j++){t+=.2;segments=[{from:t,to:t+1,me:{behind:j%2===0,invincible:true,near:true,deltaTrapped:true,inRange:true},foe:{stunned:true}}];render()}
   ok(latest.gains[0].split('\n').length===5&&new Set(latest.gains[0].split('\n')).size===5,'5 max');
   t+=4.2;seen=autoAt=Date.now();render();
   ok(latest.gains[0]==='−20：機体相性\n−3：ステージ相性\n＋2：機体補正'&&latest.gains[1]==='＋20：機体相性\n＋3：ステージ相性','keep only current factors');
   const fixedText=latest.gains.join('|');render();
   ok(latest.gains.join('|')===fixedText&&latest.caption.gainPins.join()==='3,2','steady pins');
   const mirrored=n=>gainText({items:[['体力差',n]],end:{}},true,false);

   ok(!mirrored(30).join('')&&!mirrored(-2.25).join(''),'no permanent life row');
   const flash=meterChanges();
   const normal={epoch:1,on:true,left:'バル',right:'テム',lifePoints:20,score:24,seconds:32,timeBonus:4};
   ok(!meterNotice(flash(normal,0),0).reason,'initial baseline, no time boost at 32');
   const less=flash({...normal,lifePoints:8,score:12},100);
   ok(meterNotice(less,100).line==='−12：体力補正'&&meterNotice(less,100).until===1600,'smaller gap, delta and expiration');
   ok(flash({...normal,lifePoints:null,held:true},200)===less,'ignore dropout');
   ok(flash({...normal,lifePoints:8,score:12},300)===less,'no timer restart on redraw');
   ok(meterNotice(flash({...normal,lifePoints:-8},400),400).line==='−16：体力補正','equal gap after reversal');
   const five=flash({...normal,lifePoints:-13},500);
   ok(meterNotice(five,500).line==='−5：体力補正','negative threshold');
   ok(flash({...normal,lifePoints:-9},600)===five&&meterNotice(five,600).until===2000,'small change does not restart notice');
   ok(!meterNotice(flash({...normal,lifePoints:-5},2100),2100).reason,'do not combine two small changes');
   ok(meterNotice(flash({...normal,lifePoints:0},2200),2200).line==='＋5：体力補正','positive threshold');
   const reset=flash({...normal,epoch:2,seconds:30.01},2300);
   ok(!meterNotice(reset,2300).reason&&!reset.timeBonus,'new round, too early for time');
   const thirty=flash({...normal,epoch:2,seconds:30},2400);
   ok(meterNotice(thirty,2400).line==='＋4：時間補正','enable at exactly 30');
   const death=flash({...normal,epoch:2,seconds:null},2500);
   ok(!meterNotice(death,2500).reason&&!death.timeBonus,'untimed');
   ok(!flash({...normal,finished:true},2600)&&!meterNotice(flash(normal,2700),2700).line,'finish clears flashes');
   {
     const notices=meterChanges();
     notices(normal,0);
     const next={...normal,rangePoints:5,movePoints:-3,lifePoints:24.99};
     const both=notices(next,100);
     ok(meterNotice(both,100).line==='−3：持続技補正'&&meterNotice(both,1599).reason==='持続技補正','sustained and small hit');
     ok(meterNotice(both,1600).line==='＋5：距離補正'&&!meterNotice(both,3100).reason,'1500 ms for each change');
     ok(notices(next,250)===both,'no replay on redraw');
     const expiry=notices({...next,movePoints:0},3300);
     ok(meterNotice(expiry,3300).line==='＋3：持続技補正','opponent expiry');
     const flipped=notices({...next,rangePoints:-10,movePoints:0},5000);
     ok(meterNotice(flipped,5000).line==='−15：距離補正','net change crossing zero');
     ok(!meterNotice(notices({...normal,epoch:2},5100),5100).reason,'reset with pending changes');
   }
   {
     const pulses=meterChanges();
     pulses(normal,0);
     const both=pulses({...normal,lifePoints:8,seconds:20,timeBonus:6},100);
     const tick=pulses({...normal,lifePoints:8,seconds:19,timeBonus:7},1100);
     ok(meterNotice(both,100).reason==='体力補正'&&meterNotice(tick,1599).line==='−12：体力補正','life change in the white stack for 1500 ms');
     ok(meterNotice(tick,1600).line==='＋7：時間補正'&&meterNotice(tick,3099).line&&
       meterNotice(tick,3100).line===''&&meterNotice(tick,3100).reason==='時間補正','independent 1500 ms for the time row');
     ok(!meterNotice(death,1000).reason&&!meterNotice(death,1000).line,'untimed display clears');
   }
   const mine=['自機・マイン',1],pins=[];
   const many={items:[['体力差',-2.25],['機体相性',3],['ステージ',1],['近距離',4],['機体補正',5],['武装補正',2],mine],sustained:new Set([mine]),end:{}};
   const crowded=gainText(many,true,false,pins);
   ok(pins[0]===4&&crowded[0].split('\n').length===5&&crowded[0].includes('マイン')&&!crowded.join().includes('体力差'),'retain fixed rows and latest move');
   t+=4.2;
   const restored=gainText(many,true,false,pins);
   ok(pins[0]===5&&restored[0].includes('武装補正')&&!/体力差|マイン/.test(restored.join()),'transient lines expire and return slots');
   const unreadable=gainText({items:[],end:{}},true,true);
   ok(unreadable[0]===restored[0].split('\n').filter(s=>!s.includes('近距離')).join('\n')&&unreadable[1]===restored[1],'hide only the stale distance during a dropout');
   ok(gainText({items:[['中距離',-5]],end:{}},true,false).join('|')==='|＋5：中距離','obsolete factors removed');
   ok(!mirrored(0).join('').includes('体力差'),'no stale lead on a tie');
   setup('バルシリーズ','アファームドC');$('stage').value='FLOATING_CARRIER';
   const evenLabel='＋0：機体相性\n＋0：ステージ相性';
   step([100,100],80);
   ok(latest.value===0&&latest.gains.every(s=>s===evenLabel),'Bal vs Commander is even, not unknown');
   step([65,74],48);step([65,74],42,5.1);
   ok(latest.gains.every(s=>s===evenLabel)&&latest.caption.gainPins.join()==='2,2','even label lasts past the life text');
   delete roundInfo.gains;
   ok(gainText(evaluate(-9,42),true,true).every(s=>s===evenLabel),'even label on held frame');
   $('foe').value='フェイイェンKn';render();
   ok(latest.gains[1].startsWith('＋40：機体相性')&&latest.gains[0].startsWith('−40：機体相性'),'opposite signed matchup labels');
   $('foe').value='';render();
   ok(!latest.gains.join().includes('相性'),'unidentified opponent does not imply a tie');
   setup();step([100,100],79);
   delete roundInfo.gains;
   const list=i=>Array.from($(i?'techFoe':'techMe').querySelectorAll('.techButton'));
   ok(!$('techList').querySelector('.techClear'),'no extra button');
   ok(!$('techList').querySelector('input'),'no checkboxes');
   const check=(i,label,outcome='hit')=>{
     const before=spokenLines.length;
     const button=list(i).find(n=>n.value===label),launch=button.classList.contains('launchMove');
     button.click();
     ok(roundInfo.selectedMove?.label===label,'selected '+label);
     if(launch){
       ok(spokenLines.length>before&&lastCall.tech?.outcome==='launch'&&!h()&&($('insight').checked?detail().includes(label.split('（')[0]):!detail())&&!/ヒット|命中|外れ|準備完了/.test(detail()),'announce launch '+label);
     }else ok(before===spokenLines.length,'silent selection '+label);
     $('techOutcome').querySelector('[data-outcome="'+outcome+'"]').click();
     ok(!roundInfo.selectedMove,'clear selection after result');
   };
   $('detailTab').click();
   ok($('matchSettings').hidden&&!$('detailSettings').hidden&&
      !$('detailSettings').querySelector('summary')&&!$('edgeControls')&&tabs.length===4,'details');
   $('csvTab').click();
   ok($('detailSettings').hidden&&!$('csvSettings').hidden&&$('csvSettings').contains($('commentaryOptions')),'CSV settings');
   $('matchTab').click();
   ok(!$('matchSettings').hidden&&$('detailSettings').hidden&&$('matchSettings').contains($('pointControls')),'main');
   const expected=[
     '大バズ しゃがバズ 高速レーザー レーザー ネット バックスラグラボム Vレーザー 脱衣',
     'メロン 大メロン Wレーザー 高速近接',
     'ミニ核 S核 マクロス マラカス サメ',
     'サーフィンラム メガスピンソード バスター 空前ボム スライドRW',
     'グライディングラム',
     'ラピッド リフレ 高速近接 エビ燕 デルタエンド ブラックホール ウニ マイン バルカン ハウス（攻撃） ハウス（防御） セクシーマイン',
     '双竜 大氷柱 エクロージョンモード ブレス竜',
     '大玉 小玉 鬼火 大鎌 真鎌 特攻 デスモード',
     'ハイパー化 置きグレ ライダーパンチ サッカーボム 空前グレ',
     'ハイパー化 LT竜巻 サッカーボム ライダーキック',
     'ハイパー化 サッカーボム ライダーキック ジャンプ縦カッター',
     'バックスラCW SLC 空中近接 RTCW 高速近接 変形',
     '近接耐性発動 ハイパー化',
     '投げ バーナー ドリル クロー ドリル特攻 CD特攻 巨大化 メガスピンドリル ちらし',
     'ABOホールド ボム バキュラ'
   ];
   let checked=0;
   for(const [index,me] of machines.entries()){
     setup(me,me);step([75,75]);
     for(const i of [0,1]){
       const labels=list(i).map(n=>n.value);
       const ordered=('前ビ 前スラ 斜めスラ 近接 '+expected[index]).split(' ').sort((a,b)=>Number(isLaunchMove(me,a))-Number(isLaunchMove(me,b)));
       ok(labels.join(' ')===ordered.join(' '),'moves '+me+' '+i+' '+labels.join(' '));
       for(const label of labels){
         step([75,75],55,.9);check(i,label);
         const call=detail();
         ok(!h()&&call,'techniques only in analysis '+label);
         ok(lastCall?.quickId===i+'/'+label&&call&&!!say()&&say()!=='stop','announce '+label);
         ok(!call.includes('推定')&&!say().includes('推定')&&!call.includes('相手の')&&!call.includes('自分の')&&call.includes('2P')===!!i,'speaker '+label);
         if(['ウニ','マイン'].includes(label))ok(/弾/.test(call)&&call.includes(label)&&latest.analysis.includes(label),'spread '+label);
         else if(label.startsWith('ハウス'))ok(call.includes('ハウス')&&(label.includes('攻撃')?/ヒット|入った|入りました|当て|捉え|決まった/.test(call):/しの|守/.test(call)),'house intent');
         else ok(call.includes(label),'named '+label);
         const reading=label.replace('エビ燕','エビつばめ').replace('前ビ','まえビ').replace('前スラ','まえスラ').replace('空前ボム','くうまえボム').replace('斜めスラ','ななめスラ').replace('S核','エスかく').replace('CW','シーダブリュー').replace('RW','アールダブリュー').replace('ABO','エービーオー').replace('SLC','エスエルシー').replace('CD特攻','シーディーとっこう').split('（')[0];
         ok(say().includes(reading),'spoken '+label);
         const length=spokenLines.length;render();render();
         ok(detail()===call&&spokenLines.length===length,'dedup '+label);
         check(i,label);ok(detail()!==call&&checkedMoves(i).length===1&&spokenLines.length>length,'repeat '+label);
         const playingLength=spokenLines.length;
         t+=4.05;seen=autoAt=Date.now();render();
         ok(!checkedMoves(i).length&&spokenLines.length===playingLength,'auto clear keeps voice '+label);
         checked++;
       }
     }
   }
   setup('バルシリーズ','バルシリーズ');step([76,76]);check(0,'ウニ');
   ok(latest.value===1&&latest.gains[0].includes('ウニ'),'manual Bal');
   check(0,'マイン');ok(latest.value===1,'one field');check(0,'ハウス（攻撃）');ok(latest.value===2&&latest.gains[0].includes('攻撃'),'attack house');
   check(0,'ハウス（防御）');
   ok(latest.value===2&&latest.gains[0].includes('防御')&&!latest.gains[0].includes('攻撃')&&
     !checkedMoves(0).includes('ハウス（攻撃）')&&/守|しの/.test(say()),'one house per side');
   check(1,'ラピッド','ready');check(1,'ハウス（攻撃）');
   ok(latest.value===1&&readyMove(1)==='ラピッド'&&checkedMoves(0).includes('ハウス（防御）')&&
      checkedMoves(1).includes('ハウス（攻撃）'),'independent mirror');
   $('swap').click();
   ok(readyMove(0)==='ラピッド'&&checkedMoves(1).includes('マイン')&&checkedMoves(1).length===3,'swap recent moves');
   beginRound(2,'me');render();ok(!checkedMoves(0).length&&!checkedMoves(1).length,'new round clear');
   setup('スペシネフ','バルシリーズ');step([74,74]);
   segments=[{from:t,to:t+4,me:{shots:{orb:1},estimated:true}}];render();ok(latest.value===5,'auto large');
   check(0,'小玉');ok(latest.value===1&&detail().includes('小玉')&&!latest.gains[0].includes('大玉'),'small corrects large');
   setup('バルシリーズ','スペシネフ');step([75,75]);add({k:'bullets',a:'自前ビ',p:2});add({k:'bullets',a:'敵斜めスラ',p:-3});
   check(0,'前ビ');ok(latest.value===2,'configured forward');
   t+=.35;check(1,'斜めスラ');ok(latest.value===-1,'configured side');
   t+=3.7;seen=autoAt=Date.now();render();ok(latest.value===-3,'configured expiry');
   $('rules').replaceChildren();
   setup();roundInfo.started=roundInfo.introduced=true;step([87,88],54);step([87,88],49,5.2);
   ok(lastCall?.idle&&h().includes('49秒'),'idle countdown');
   const idle=h(),nLines=spokenLines.length;t+=.5;render();ok(spokenLines.length===nLines,'no repeat');
   check(1,'前ビ');ok(!h().includes('秒')&&detail().includes('前ビ'),'act over idle');
   t+=6;autoAt=seen=0;render();ok(!h().includes('秒'),'never read a stale clock');
   setup();$('autoTime').checked=false;$('sec').value='27.3';render();t+=5.2;render();
   ok(!h().includes('秒'),'no countdown in a menu');
   roundInfo.started=roundInfo.introduced=true;t+=1;render();
   ok(h().includes('28秒'),'manual countdown');
   t+=10;render();ok(!h(),'frozen timer');
   $('sec').value='';$('autoTime').checked=true;
   setup();roundInfo.started=roundInfo.introduced=true;step([80,90],31);check(0,'ラピッド','ready');step([80,90],30,3.4);
   ok(h().includes('30秒')&&latest.analysis.includes('ラピッド'),'ready in countdown');
   setup();step([100,100],80);step([100,100],80,7);ok(!h().includes('秒'),'no countdown before clock');
   setup();step([15,16],27);step([15,16],24,3);
   ok(!roundInfo.dangerCalled,'one side above threshold');
   step([15,15],24);
   ok(lastCall?.kind==='danger'&&h().includes('何も食らえない')&&say().includes('何も食らえない'),'both 15');
   const low=h();
   step([14,15],17,6);
   ok(spokenLines.filter(line=>line.includes(low)).length===1,'danger once');
   $('swap').click();step([15,14],14,3);ok(roundInfo.dangerCalled&&lastCall?.kind!=='danger','no second danger on swap');
   setup();step([25,11],18);step([9,11],17);
   ok(!roundInfo.dangerCalled&&lastCall.kind==='impact','big hit priority');
   t+=1;render();step([9,11],14,2.1);
   ok(lastCall?.kind==='danger'&&low!==h(),'danger after an exchange');
   setup();step([0,11],12,4);ok(!roundInfo.dangerCalled,'no danger on KO');
   setup();step([75,75],45);step([75,52],44);$('insight').checked=false;
   const beforeHidden=spokenLines.length;check(0,'ハウス（攻撃）');ok(!h()&&!detail()&&spokenLines.slice(beforeHidden).some(s=>s.includes('ハウス')),'speak despite hidden analysis');
   $('commentary').click();setup();
   ok(!h()&&!detail()&&$('cast').hidden&&$('history').innerText.includes('視点'),'voice-only introduction in history');
   step([68,87]);step([68,73]);ok(!h()&&!detail()&&say().includes('取り返')&&spokenLines.filter(s=>s!=='stop').length>=2,'voice-only commentary');
   const count=spokenLines.length;
   $('commentary').click();$('insight').click();$('commentary').click();$('insight').click();
   ok(spokenLines.length===count,'caption switches do not interrupt or repeat speech');
   check(0,'マイン');ok(!h()&&!detail()&&say().includes('マイン'),'voice-only analyst');
   $('voice').click();const silent=spokenLines.length;
   tap(0,'近接');ok(spokenLines.length===silent,'all outputs disabled');
   $('voice').click();
   $('insight').checked=true;$('commentary').checked=false;
   check(0,'ハウス（防御）');ok(say().includes('ハウス')&&/しの|守/.test(say())&&!say().includes('ヒット'),'defense call');
   check(0,'ウニ');ok(say().includes('ウニ')&&say().includes('弾'),'urchin in commentary');
   check(0,'マイン');ok(say().includes('マイン')&&say().includes('弾'),'mine in analysis');
   $('commentary').checked=true;
   ok(!$('expressive').checked,'calm by default');
   setup();$('expressive').click();step([68,87]);step([68,73]);
   ok(/^おおっ！/.test(h())&&/取り返し|ダメージを取りました|差を縮め/.test(say())&&!/一気/.test(say()),'big hit with emotion');
   const initial=h(),initialCount=spokenLines.length;render();render();
   ok(h()===initial&&initialCount===spokenLines.length,'no repeated reaction');
   step([68,66]);ok(lastCall.kind==='burst'&&emotions.burst.includes(h()),'flurry reaction');
   const burst=h();step([53,66]);ok(h()===burst,'flurry limited');
   t+=1.7;render();ok(lastCall.kind==='recap'&&/リード/.test(h()),'flurry recap');
   setup();step([70,80]);step([70,53]);
   ok(lastCall.emotion==='reverse'&&h().includes('！')&&/逆転|リードを奪|リードは/.test(h()),'reversal');
   setup();step([80,80]);roundInfo.hitInput=t;render();
   ok(lastCall.emotion==='close'&&h().includes('！'),'live close hit');
   step([80,80]);check(0,'高速近接','miss');ok(!h()&&detail().includes('！')&&emotions.miss.some(x=>detail().startsWith(x)),'emotional miss in analysis');
   check(0,'ハウス（防御）');ok(emotions.defense.some(x=>detail().startsWith(x)),'relief');
   for(const group of Object.values(emotions))ok(new Set(group).size>=3,'interjections');
   const lengthBeforeOff=spokenLines.length;$('expressive').click();render();
   ok(lengthBeforeOff===spokenLines.length,'setting does not replay current call');
   step([80,65],42,.9);check(0,'ラピッド');
   ok(!h()&&lastCall.emotion==='hit'&&detail().includes('ラピッド')&&!/[！!]/.test(say()+detail()),'calm again');
   const field=Array.from({length:6},(_,j)=>describeShot(0,[{key:'field'}],t+30+j*3).msg[1]).join(' ');
   ok(/弾幕を厚く/.test(field)&&field.includes('物量がバル')&&field.includes('まいておきたい')&&!spreadNotes(1).join('').includes('バル'),'Bal commentary');
   setup();$('autoStage').checked=true;
   for(let i=0;i<2;i++){
     t+=.2;identifyStage(null,null,'AIRPORT',['バルシリーズ','テムジン'],0);render();
   }
   const brief=h();
   const firstBadge=latest.caption.bar?.intro;
   ok(firstBadge?.length===3,'briefing badge');
   const at=firstBadge[0].until-1500;
   for(const [i,label] of ['機体相性','ステージ相性','開幕相性'].entries()){
     const notice=meterNotice(latest.caption.bar,at+i*1500);
     ok(notice.reason===label&&!notice.line&&notice.until===at+(i+1)*1500,'one opening label '+label);
   }
   ok(!meterNotice(latest.caption.bar,at+4500).reason,'finish introduction');
   ok(brief.includes('エアポート')&&brief.includes('バル視点')&&brief.includes('相手はテム')&&latest.analysis.includes('相性'),'briefing names');
   for(let i=0;i<8;i++){t+=.2;identifyStage(null,null,'AIRPORT');render()}
   ok(spokenLines.filter(line=>line.includes('エアポート')).length===1,'briefing once');
   identifyStage(null,[100,100],null);beginRound(1,'unknown');
   step([100,100],80,1.4);ok(lastCall.kind==='round'&&!/エアポート|対|相性/.test(h()+latest.analysis),'no duplicate intro');
   ok(latest.caption.bar?.intro?.[0].until===firstBadge[0].until,'first round keeps briefing deadline');
   ok(!openingForBar(evaluate(0,80),at+4500),'do not restart after expiry');
   step([100,100],79,.2);ok(!latest.caption.bar?.intro,'initial labels stop with opening points');
   beginRound(2,'unknown',t,null,null,true);roundInfo.awaitingStart=true;render();
   ok(!latest.caption.bar?.intro,'no opening labels on second round');
   clearReading();$('autoStage').checked=false;setup();beginRound(1,'unknown');step([100,100],80,.3);
   const shortIntro=latest.caption.bar?.intro;
   ok(shortIntro?.length===3&&shortIntro[1].until-shortIntro[0].until===600,'short opening without briefing');
   ok(h().includes('エアポート')&&h().includes('バル 対 テム'),'fallback without briefing');
   ok(checked===278,'all machine / side options '+checked);
   return {tested,checked,recap,idle,brief,low};
 },sampleData));
 const rows=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')).moveRows:
   fs.readFileSync(path.resolve(root,'../攻撃.csv'),'utf8').trim().split(/\r?\n/).slice(1).map((line,j)=>({line:j+2,values:line.split(',')}));
 console.log(await p.evaluate(rows=>{
   const verify=(ok,label)=>{if(!ok)throw Error(label+' '+JSON.stringify(latest))};
   $('autoStage').checked=false;$('insight').checked=true;$('voice').checked=true;
   useMoveRows(rows);
   verify($('moveStatus').textContent.includes(rows.length+'件'),'load CSV');
   const groups={'バルシリーズ':'デルタエンド ブラックホール ウニ マイン ハウス（攻撃） ハウス（防御） バルカン セクシーマイン','スペシネフ':'鬼火 小玉 大玉 デスモード',
     'シュタインボック':'メロン 大メロン','グリスボック':'ミニ核 S核','エンジェラン':'双竜 大氷柱 ブレス竜 エクロージョンモード',
     'アジム':'ボム バキュラ','アファームドST':'置きグレ','アファームドBT':'LT竜巻','サイファー':'変形',
     'ライデン':'ネット バックスラグラボム 脱衣','ドルドレイ':'ドリル クロー 巨大化','フェイイェンKn':'ハイパー化'};
   let n=0;
   for(const m of machines){
     newMatch();resetHistory();segments=[];t+=9;
     $('me').value=$('foe').value=m;camera={id:vid,told:abbreviated(m)};
     life=[70,70];seen=autoAt=Date.now();render();
     for(const [i,holder] of [$('techMe'),$('techFoe')].entries()){
       const buttons=[...holder.querySelectorAll('.launchMove')];
       const entries=[...holder.children];
       if(buttons.length)verify(entries.slice(-buttons.length).every(b=>b.classList.contains('launchMove'))&&buttons[0].offsetLeft===entries[0].offsetLeft&&buttons[0].offsetTop>entries.at(-buttons.length-1).offsetTop,'sustained attacks start a new bottom row '+m);
       verify([...holder.children].every(b=>b.offsetHeight<=40&&b.scrollWidth<=b.clientWidth+1),'button sizes '+m+' '+[...holder.children].filter(b=>b.offsetHeight>40).map(b=>b.value));
       verify(buttons.map(b=>b.value).sort().join(' ')===(groups[m]||'').split(' ').sort().join(' '),m+' launch list');
       for(const button of buttons){
         const label=button.value,before=latest.value;
         verify(getComputedStyle(button).backgroundColor!==getComputedStyle(holder.querySelector('.techButton')).backgroundColor,'different color');
         t+=.2;seen=autoAt=Date.now();spokenLines.length=0;button.click();
         const amount=['デルタエンド','鬼火','大玉','メロン','大メロン','S核','双竜','大氷柱','エクロージョンモード'].includes(label)?5:
           ['脱衣','巨大化'].includes(label)?10:['ブラックホール','バックスラグラボム','セクシーマイン','ハイパー化'].includes(label)?3:
           ['デスモード','変形'].includes(label)?0:1;
         verify(lastCall.tech?.outcome==='launch'&&latest.analysis.includes(label.split('（')[0])&&!latest.headline&&!checkedMoves(i).length,'launch without hit '+label);
         verify(latest.value===before+(i?-amount:amount)&&latest.gains[i].includes('＋'+amount)&&
           latest.gains[i].includes(label.slice(0,Math.min(3,label.length)))&&latest.caption.gainTickets?.[i]?.some(Boolean),'launch score and text '+label);
         verify(spokenLines.some(line=>line.includes(moveDef(i,label).reading||label)),'CSV reading '+label);
         const count=spokenLines.length;button.click();
         verify(spokenLines.length===count&&!roundInfo.selectedMove&&latest.value===before,'cancel '+label);
         button.click();$('techOutcome').querySelector('[data-outcome=hit]').click();
         verify(latest.value===before+(i?-amount:amount),'HIT does not double '+label);
         t+=4.05;seen=autoAt=Date.now();render();
         verify(latest.value===before&&latest.gains[i]==='＋0：機体相性\n＋0：ステージ相性','expiry '+label);
         n++;
       }
     }
   }
   verify(n===64,'all sustained moves');
   newMatch();t+=7;
   $('me').value='バルシリーズ';$('foe').value='アファームドC';
   life=[62,71];seen=autoAt=Date.now();autoSec=51;barTime=clockTime=t;
   roundInfo.timerMoved=true;render();
   const press=document.querySelector('#techMe [value="デルタエンド"]');
   const baseline=latest.value;
   press.click();
   const first=latest.caption.gainTickets[0].at(-1);
   verify(latest.gains[0].includes('＋5：デルタエンド')&&latest.value===baseline+5,'first launch');
   verify(meterNotice(latest.caption.bar).line==='＋5：持続技補正','launch delta on gauge');
   t+=4.1;seen=autoAt=0;render();
   verify(!roundInfo.selectedMove&&latest.value===baseline&&!latest.gains[0].includes('デルタエンド'),'expired choice clears without HIT');
   verify(meterNotice(latest.caption.bar).line==='−5：持続技補正','expiry delta on missing HUD');
   press.click();
   verify(latest.gains[0].includes('＋5：デルタエンド')&&latest.value===baseline+5&&latest.caption.gainTickets[0].at(-1)!==first,'repeat launch during HUD gap');
   const second=latest.caption.gainTickets[0].at(-1);
   $('techOutcome').querySelector('[data-outcome=hit]').click();
   verify(latest.value===baseline+5&&latest.caption.gainTickets[0].at(-1)===second,'HIT retains points and animation');
   press.click();verify(latest.value===baseline+5&&latest.caption.gainTickets[0].at(-1)!==second,'new press replays without stacking');
   press.click();verify(latest.value===baseline&&!latest.gains[0].includes('デルタエンド'),'cancel removes temporary points');
   for(const [i,lifePair,seconds] of [[0,[45,46],7],[1,[75,10],3],[0,[72,68],20],[1,[64,64],42]]){
     newMatch();t+=7;
     $('me').value='ドルドレイ';$('foe').value='ライデン';
     life=lifePair;seen=autoAt=Date.now();autoSec=seconds;barTime=clockTime=t;
     roundInfo.timerMoved=true;render();
     const before=latest.value,label=i?'脱衣':'巨大化';
     const hit=document.querySelector('#'+(i?'techFoe':'techMe')+' [value="'+label+'"]');
     hit.click();
     verify(latest.value===Opening.round(before+(i?-10:10))&&latest.gains[i].includes('＋10：'+label),'fixed move '+label);
     hit.click();verify(latest.value===before,'remove fixed points');
   }
   newMatch();t+=7;
   $('me').value='バルシリーズ';$('foe').value='テムジン';
   $('dist').value='120';life=[62,71];seen=autoAt=Date.now();autoSec=31;barTime=clockTime=t;
   roundInfo.timerMoved=true;render();
   const nearScore=latest.value;
   $('dist').value='250';render();
   verify(latest.value===Opening.round(nearScore+15)&&meterNotice(latest.caption.bar).line==='＋15：距離補正','near to mid change');
   verify(!latest.caption.bar.timeBonus&&evaluate(-9,31).timeBonus===0,'no time correction at 31');
   verify(evaluate(-9,30).timeBonus<0,'time correction begins at 30');
   $('dist').value='';
   return {launchButtons:n,rows:rows.length};
 },rows));
 await p.evaluate(()=>{
   $('empty').style.display='none';
   newMatch();resetHistory();$('me').value='テムジン';$('foe').value='ライデン';$('match').value=-5;$('map').value=3;
   $('matchTab').click();camera={id:vid,told:'テム'};
   t=30;life=[88,90];seen=autoAt=Date.now();autoSec=64;
   segments=[{from:30,to:34,me:{behind:true},foe:{cwFired:false}}];$('dist').value='110';
   render();$('techMe').querySelector('.techButton[value="サーフィンラム"]').click();
   $('techOutcome').querySelector('[data-outcome="ready"]').click();
 });
 await p.screenshot({path:'verification/calls.png',animations:'disabled'});
 await p.setViewportSize({width:931,height:630});
 await p.locator('#me').selectOption('バルシリーズ');
 await p.locator('#foe').selectOption('スペシネフ');
 await p.locator('#techMe .techButton[value="マイン"]').click();
 await p.locator('[data-outcome="hit"]').click();
 await p.locator('#techFoe .techButton[value="小玉"]').click();
 await p.locator('[data-outcome="hit"]').click();
 await p.locator('#techMe .techButton[value="ラピッド"]').click();
 await p.locator('[data-outcome="hit"]').click();
 assert.deepEqual(await p.evaluate(()=>[checkedMoves(0).length,checkedMoves(1).length]),[2,1]);
 assert.ok(await p.evaluate(()=>['techMe','techFoe','matchSettings'].every(id=>$(id).scrollWidth<=$(id).clientWidth+1)&&
   ['techMe','techFoe'].every(id=>new Set([...$(id).children].map(x=>x.offsetLeft)).size===2)&&
   [...$('techList').querySelectorAll('.techButton')].every(n=>n.scrollWidth<=n.clientWidth+1&&n.offsetHeight<=40)&&
   $('techMe').getBoundingClientRect().bottom<=document.querySelector('aside').getBoundingClientRect().bottom));
 await p.locator('#techMe .techButton[value="ハウス（攻撃）"]').click();
 await p.locator('[data-outcome="hit"]').click();
 await p.locator('#techMe .techButton[value="ハウス（防御）"]').click();
 await p.locator('[data-outcome="hit"]').click();
 assert.equal(await p.locator('#techList .techClear').count(),0);
 await p.locator('#techMe .techButton[value="リフレ"]').click();
 await p.screenshot({path:'verification/quick-small.png',animations:'disabled'});
 await p.locator('#detailTab').click();
 assert.ok(await p.locator('#detailSettings').isVisible());
 assert.ok(!await p.locator('#techList').isVisible());
 await p.locator('#detailTab').press('ArrowLeft');
 assert.ok(await p.locator('#techList').isVisible());
 assert.equal(await p.evaluate(()=>checkedMoves(0).length),3);
 assert.deepEqual(errors,[]);
 console.log('View, voice, bursts, techniques, manual and automatic effects, rounds, score weighting and gains passed.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
