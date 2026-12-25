
(()=>{
 const host=window.chrome?.webview;if(!host || location.protocol==="file:")return;
 const by=id=>document.getElementById(id),guide=by('obsSetupGuide'),status=by('obsSetupResult');
 const seenKey='vootlive.obs-setup.hide-on-launch.v1';
 const skip=by('guideSkipNext');
 const hiddenOnLaunch=()=>{try{return localStorage.getItem(seenKey)==='1'}catch{return false}};
 const pages=[...guide.querySelectorAll('[data-guide]')];
 const data={
   home:['どのライブを実況しますか？',''],
   youtube:['YouTube LiveのURLを開く','YouTube Live　2 / 2'],
   source:['OBSからゲーム映像だけ渡す','OBS配信　2 / 4'],
   connect:['仮想カメラの映像を受け取る','OBS配信　3 / 4'],
   overlay:['OBSにゲージを重ねる','OBS配信　4 / 4'],
 };
 let step='home',configured=false;
 function setStep(name,focus=true){
   step=name;guide.dataset.step=name;
   pages.forEach(el=>el.hidden=el.dataset.guide!==name);
   by('obsSetupTitle').textContent=data[name][0];by('obsSetupStep').textContent=data[name][1];
   by('guideBack').hidden=name==='home';by('guideNext').hidden=!['source','connect'].includes(name);
   by('guideStartObs').hidden=name!=='overlay';
   by('guideStartObs').textContent=configured?'OBS実況を開始':'仮想カメラの映像を表示';
   by('obsSetupDone').textContent=name==='overlay'?'完了':'閉じる';
   if(focus)by('obsSetupTitle').focus();
 }
 const show=()=>{skip.checked=hiddenOnLaunch();by('guideOneClick').open=false;setStep('home',false);if(!guide.open)guide.showModal();host.postMessage({obsLink:'status'})};
 const close=()=>guide.close();
 skip.addEventListener('change',()=>{try{if(skip.checked)localStorage.setItem(seenKey,'1');else localStorage.removeItem(seenKey)}catch{}});
 by('obsSetupClose').onclick=close;by('obsSetupDone').onclick=close;
 by('obsSetup').hidden=false;by('obsSetup').onclick=show;
 by('guideObs').onclick=()=>setStep('source');by('guideYoutube').onclick=()=>setStep('youtube');
 by('guideNext').onclick=()=>{if(step==='source')setStep('connect');else if(step==='connect')setStep('overlay')};
 by('guideBack').onclick=()=>setStep(step==='overlay'?'connect':step==='connect'?'source':'home');
 by('guideStartObs').onclick=()=>{close();if(by('windowSource').getAttribute('aria-pressed')!=='true')by(configured?'obsGo':'obsCameraSource').click()};
 by('guideGoUrl').onclick=()=>{close();by('url').focus()};
 by('obsSetupConnect').onclick=()=>{
   status.textContent='OBSとの接続を確認します…';status.classList.remove('error');
   host.postMessage({obsLink:'configure'});
 };
 by('obsSetupCopy').onclick=async()=>{
   const url=location.origin+'/obs.html?layer=evaluation',result=by('obsSetupCopyResult');
   try{await navigator.clipboard.writeText(url);result.textContent='コピーしました。OBSのブラウザソースに貼り付けてください。'}
   catch{result.textContent=url}
 };
 host.addEventListener('message',e=>{
   const link=e.data?.obsLink;if(!link)return;
   configured=!!link.configured;
   by('guideStartObs').title=configured?'設定済みのOBSで仮想カメラを起動して取り込みます。':'OBSで開始した仮想カメラを取り込みます。';by('obsGo').hidden=!configured;
   by('guideStartObs').hidden=step!=='overlay';
   by('guideStartObs').textContent=configured?'OBS実況を開始':'仮想カメラの映像を表示';
   status.classList.toggle('error',!!link.error);
   status.textContent=link.message??(configured?'OBS接続設定は保存済みです。':'');
 });
 host.postMessage({obsLink:'status'});
 if(!hiddenOnLaunch()&&!document.querySelector('dialog[open]'))show();
})();
