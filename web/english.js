'use strict';
// Compose the paired calls from the same event as the Japanese announcers.
// No video, captions, speech or list of speakers is sent to a translation API.
const EnglishCast=(()=>{
 const pilots=['Raiden','Stein-Vok','Grys-Vok','Temjin','10/80 SP','Bal','Angelan','Specineff','Apharmd Striker','Apharmd Battler','Apharmd Commander','Cypher','Fei-Yen Kn','Dordray','Ajim'];
 const terms={
   '大バズ':'Huge Bazuuka','しゃがバズ':'Crouch Bazuuka','バルカン':'Vulcan','ボム':'Bomb','バキュラ':'Bakyura','置きグレ':'Placed Grenade',
   '前ビ':'Forward beam','前スラ':'Forward slide','斜めスラ':'Diagonal slide','近接':'Melee',
   '高速レーザー':'Quick Laser','ネット':'Laser Net','メロン':'Melon','大メロン':'Big Melon','ミニ核':'Mini Nuke','S核':'S Nuke',
   'サーフィンラム':'Surfing Ram','メガスピンソード':'Mega Spin Sword','バスター':'Buster','空前ボム':'Air Dash Bomb','スライドRW':'Sliding Right Weapon',
   'バックスラグラボム':'Back Slide Ground Bomb','Vレーザー':'V Laser','脱衣':'Armor Purge','Wレーザー':'Double Laser',
   'マクロス':'Macross','マラカス':'Maracas','サメ':'Shark','セクシーマイン':'Sexy Mine',
   'エクロージョンモード':'Eclosion Mode','ブレス竜':'Breath Dragon','大鎌':'Great Scythe','真鎌':'True Scythe',
   '特攻':'Charge','デスモード':'Death Mode','LT竜巻':'LT Tornado','サッカーボム':'Soccer Bomb',
   'ライダーキック':'Rider Kick','ライダーパンチ':'Rider Punch','空前グレ':'Air Dash Grenade','ジャンプ縦カッター':'Jumping Vertical Cutter',
   'SLC':'SLC','空中近接':'Air Melee','RTCW':'RT Center Weapon','変形':'Transformation',
   'ドリル':'Drill','クロー':'Claw','ドリル特攻':'Drill Charge','CD特攻':'CD Charge',
   '巨大化':'Giant Mode','メガスピンドリル':'Mega Spin Drill','ちらし':'Scatter',
   'グライディングラム':'Gliding Ram','ラピッド':'Rapid Laser','リフレ':'Reflect Laser','高速近接':'Quick Melee','エビ燕':'Ebi Tsubame',
   'デルタエンド':'Delta End','ブラックホール':'Black Hole','ウニ':'Urchin','マイン':'Mine','ハウス（攻撃）':'Offensive House','ハウス（防御）':'Defensive House',
   '双竜':'Twin Dragons','大氷柱':'Giant Icicle','大玉':'Large Orb','小玉':'Small Orb','鬼火':'Will-o’-the-wisp','ハイパー化':'Hyper Mode',
   'バックスラCW':'Back Slide Center Weapon','近接耐性発動':'Melee Resistance','投げ':'Throw','バーナー':'Burner','ABOホールド':'ABO Hold',
   'リング':'Rings','弾幕':'Barrage','装甲パージ':'Armor Purge','レーザー':'Laser','ビット':'Bits'
 };
 // The following calls are tied only to registered video chapters.
 const chapters={
   0:['First to ten. Game one.','Oroshisoba is on Temjin.'],
   22:['Round one.','Watch the limbs flying away from the body.'],
   26:['Bits out.','Those detached limbs can fire independently.'],
   31:['Here come the rings.','The rings come in from the left. Temjin goes high.'],
   36:['Rings from two angles.','Temjin is on the left. The bit on the right has another angle.'],
   41:['Right up close.','A blue flash fills the screen as Temjin flies over.'],
   46:['Watch overhead.','Can Bal get Temjin back in sight?'],
   51:['Another set of rings.','They clear the obstacle, but Temjin is already moving left.'],
   56:['Temjin takes the high ground.','The camera tilts up to follow.'],
   61:['Temjin flies overhead.','Can Bal cover the landing?'],
   66:['In melee range.','Who can move first after this exchange?'],
   71:['Back behind cover.','Temjin pulls away. Bal looks around the right of the box.'],
   76:['More rings.','The left bit keeps firing from above.'],
   81:['Temjin fires the Cutter.','A wide blade of light sweeps across the screen.'],
   86:['Time is running out.','Can Bal reach Temjin in time?'],
   90:['Temjin takes the round.','Oroshisoba gets on the board first.'],
   93:['Round two.','Keep an eye on both arms.'],
   96:['Both arm bits are out.','One on each side gives Bal two firing angles.'],
   101:['Rings from the right.','The bit targets Temjin in the far left corner.'],
   106:['Temjin uses the Cutter.','A blue arc comes in. The bits flank the box.'],
   111:['They close the gap.','A blue flash. Watch where the bits go next.'],
   116:['Delta End.','The bits are linking up. Can Temjin get clear?'],
   121:['Back to trading shots.','Who will move around the box first?'],
   126:['Temjin fires the Cutter.','A wide blue blade comes in from the right.'],
   131:['That one connects.','A Cutter just went by, but the hit is hard to identify.'],
   136:['Bits out in front.','Bal stays grounded and the bits target Temjin from above.'],
   141:['Trading shots.','Temjin has to watch the air and the ground.'],
   146:['Almost point blank.','Temjin is right there. Can Bal make some space?'],
   151:['Rings in quick succession.','Temjin goes behind the box as Bal pushes on.'],
   156:['Both bits give chase.','The arms split as Temjin heads for cover.'],
   159:['One last push.','Will it reach Temjin before time runs out?'],
   161:['Temjin takes round two on time.','Oroshisoba holds on for a second straight round.'],
   167:['First to ten. Oroshisoba leads one to zero.','Two straight rounds to close out game one.'],
   27373:['Top left, Bal waits in the corner.','Bal can set the bits and let the opponent come in.'],
   13895:['Top right, pinned at the edge.','Where is the way out?'],
   13899:['A clean escape.','Top right, there was room along the perimeter.'],
   17560:['Grys-Vok takes the lead and heads for the edge.','How will Fei-Yen get through?'],
   21318:['Grys-Vok weathers it.','That shot came during invincibility.'],
   22022:['Raiden has the lead.','There is time to wait at range.'],
   22027:['Raiden is pinned at the edge.','Battler closes in. What will Raiden do?'],
   22031:['Raiden fires the laser.','Right across Battler’s path.']
 };
 const name=i=>pilots[machines.indexOf(val(i?'foe':'me'))]||(i?'the opponent':'our pilot');
 const side=i=>name(i)===name(1-i)?(i?'Their ':'Our ')+name(i):name(i);
 const cap=s=>s[0].toUpperCase()+s.slice(1);
 function make(c,battle,original){
   const pick=(...a)=>a[Math.floor(c.t*5+(c.variant||0))%a.length];
   const a=cap(side(0)),b=cap(side(1)),n=roundInfo.number||1;
   const far=farLeader();
   const wait=far==null?'':cap(side(far))+' can protect the lead at a distance.';
   const matchup=()=>{
     if(!battle?.opening?.known)return outlook();
     const level=matchupDegree(battle.opening.match);
     if(!level)return 'An even matchup.';
     return Math.abs(level)===1?(level>0?a:b)+' has a slight edge.':level>0?'This matchup favors '+a+'.':'A tough matchup for '+a+'.';
   };
   const intro=()=>{
     const trait=c.stageIntro&&stageTrait();
     const venue=trait&&({
       '広めで障害物が多い':'A large arena with plenty of cover.',
       '狭めで障害物が多い':'A tight arena with plenty of obstacles.',
       '縦に広い':'There is plenty of room lengthwise.',
       '縦に広く障害物が少ない':'A long arena with little cover.',
       '横に狭く障害物が多い':'A narrow stage with plenty of obstacles.',
       '広め':'A spacious arena.', '狭め':'A tight arena.',
       '障害物が少ない':'Very little cover here.', '障害物が多い':'Plenty of cover here.',
       '水中':'Underwater, most machines jump lower.', '水中のバル':'Bal moves faster underwater.',
       '池':'The ponds slow normal movement.',
       '池で減速しない機体':trait.target==='両者'?'Neither machine slows down in the ponds.':
         cap(side(['アジム','エンジェラン'].includes(val('me'))?0:1))+' keeps its speed in the ponds.'
     })[trait.group];
     return [c.pairIntro&&matchup(),venue].filter(Boolean).join(' ');
   };
   const outlook=()=>wait||pick('How will they attack?','Watch the distance between them.','Who can find the next opening?');
   const gap=haveBars()?life[0]-life[1]:roundInfo.assessment?.diff;
   const leader=gap==null?'':gap===0?'They are level.':cap(side(Number(gap<0)))+' leads by '+Math.abs(Math.round(gap))+' points.';
   const pov='We’re watching from '+side(0)+'’s perspective.';
   const prefix=c.viewIntro?pov+' ':'';
   if(c.quickId?.startsWith('down/')){
     const who=c.quickId==='down/1'&&val('foe')&&name(0)!==name(1)?name(1)+' is down. ':'Down. ';
     return ['',who+pick('Watch the recovery.','The next move matters.','Where will the action resume?')];
   }
   if(c.tech){
     const {i,label,outcome}=c.tech,kind=moveKind(i,label),move=moveDef(i,label)?.en||(Object.hasOwn(terms,label)?terms[label]:label);
     const shot=(i?b+' uses ':'')+move;
     const hit=outcome==='hit',miss=outcome==='miss';
     if(outcome==='launch')return ['',(i?b:a)+' uses '+move+'.'];
     if(outcome==='ready')return ['',(i?b:a)+[' is looking for ',' is lining up ',' is aiming for '][c.variant%3||0]+move+'.'];
     if(label==='ハウス（防御）')return ['',(i?b:'Our pilot')+(hit?' holds on with House.':' can’t stop it with House.')];
     if(kind==='防御')return ['',(i?b:'Our pilot')+(hit?' holds on with ':' can’t stop it with ')+move+'.'];
     if(kind==='強化')return ['',(i?b:'Our pilot')+(hit?' activates ':' fails to activate ')+move+'.'];
     if(kind==='弾幕')return ['',shot+'. '+pick('Shots everywhere.','The barrage gets thicker.','The arena fills with shots.')+(hit?' A hit.':miss?' No hit.':'')];
     const end=hit?pick('A clean hit.','It connects.','Right on target.'):miss?pick('It misses.','Just wide.','No connection.'):outlook();
     return ['',shot+'. '+end];
   }
   switch(c.kind){
     case 'guide': {const lines=chapters[c.t];if(lines)return original[0]?[...lines]:['',lines.join(' ')];break}
     case 'view':return [pov,''];
     case 'briefing':return [prefix+[val('stage').replaceAll('_',' '),a+' versus '+b].filter(Boolean).join('. ')+'.',original[1]?intro():''];
     case 'round':return [prefix+'Round '+n+'. '+pick('What’s the opening move?','How will they start?','Who will act first?'), original[1]?(n===1?intro():outlook()):''];
     case 'clock':return [c.seconds+' '+(c.seconds===1?'second':'seconds')+' left.',original[1]?leader+' What can the other side do with the time left?':''];
     case 'near':return [battle?.contact?'They’re at point-blank range.':'They’re in melee range.',''];
     case 'last':return ['The last attempt misses.','There’s no time for another one.'];
     case 'danger':return [pick('Neither side can afford a hit.','Both are down to a sliver.','One hit could decide it.'),'Even a glancing hit could be enough.'];
     case 'replay':return ['Who takes round '+n+'?',''];
     case 'win':{
       if(roundInfo.winner==='draw')return ['Round '+n+' ends in a draw.',''];
       const winner=roundInfo.winner==='me'?a:b;
       const style={heavy:'A huge finishing hit. ',chip:'That last bit of damage does it. ',photo:'Time’s up. A razor-thin margin. ',clear:'Time’s up with a clear lead. ',time:'Time’s up. '};
       return [(style[c.winStyle]||'')+winner+' takes round '+n+'.',original[1]?'That last hit sealed it.':''];
     }
     case 'edge':{
       const who=cap(side(c.edge.i)),type=c.edge.phase;
       const lines={pressed:[' is pinned at the edge.','Which way is out?'],held:[' holds on at the edge.','Can they make room now?'],
         escape:[' gets away from the edge.','There is space to move again.'],protect:[' is near the edge.','The lead lets them play at range.'],
         setUp:[' is near the edge.','The bits can cover the approach.'],near:[' is close to the boundary.','Will they stay there or head back to center?']};
       const [line,note]=lines[type];return [who+line,wait||note];
     }
     case 'pause':return [wait?'Holding the lead at range.':gap===0?'Still level.':'Both sides are waiting.',wait||'Patience matters here.'];
     case 'burst':return [pick('Oh!','What a scramble!','Wow!'),''];
     case 'recap':return ['After that exchange, '+(leader||'things settle down.'),outlook()];
     case 'change':return [/黄色/.test(c.msg[0])?'Fei-Yen is glowing yellow.':/パージ/.test(c.msg[0])&&!/可能性/.test(c.msg[0])?'Raiden sheds the armor.':'A sudden drop in health.','Watch for a change of pace.'];
     case 'impact':{
       if(c.emotion==='trade')return ['Both sides take a hit.',outlook()];
       if(c.emotion==='close')return ['A hit at melee range.',''];
       if(c.impact){
         const {i,type,loss,damage=loss,gap:before}=c.impact,who=cap(side(1-i));
         const line=before>0&&before<loss?' takes the lead.':before===loss?' draws level.':before>0?' cuts the gap.':
           type.startsWith('first')?' lands the first hit.':damage>=largeDrop?' lands a big hit.':closing()?' scores a hit.':pick(' chips away.',' adds a little damage.',' picks up a few more points.');
         return [who+line,wait||leader||outlook()];
       }
       return ['A hit connects.',leader||outlook()];
     }
   }
   const labels=(c.shot||[]).map(key=>terms[key]).filter(Boolean);
   const shooter=c.shooter===1?b:'Our pilot';
   const spread=c.spread||/ばらま|バラま|弾幕|弾をま/.test(c.msg[0]);
   const action=spread?shooter+' '+pick('spreads more shots.','thickens the barrage.','fills the space with shots.'):
      labels.length?shooter+' uses '+labels.join(' and ')+'.':battle.band===1?'They’re in melee range.':battle.band===4?'They’re at long range.':leader||'Watch the spacing.';
   return original[0]?[prefix+action,original[1]?outlook():'']:['',action+' '+outlook()];
 }
 function lines(c,battle,original){
   if(!c)return ['',''];
   if(!c.english){
     const lines=make(c,battle,original);
     const i=lines[0]?0:1;
     if(c.expressive&&c.emotion&&emotions[c.emotion])lines[i]=['Oh! ','Wow! ','Look at that! '][Math.floor(c.t*3)%3]+lines[i];
     if(!c.expressive)for(let j=0;j<2;j++)lines[j]=lines[j].replaceAll('!','.');
     c.english=lines;
   }
   return c.english;
 }
 return {lines,terms,pilot:n=>pilots[machines.indexOf(seriesName(n))]||n};
})();
