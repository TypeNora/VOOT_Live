'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const root=path.resolve(process.argv[2]||'web')
const inputs=[
 ['マインを出しました。','ここから少しずつダメージを取りたいところです。'],
 ['リングで挟む','左にテムジン、右にビット。本体と別の角度から狙います。'],
 ['ビット展開','切り離した手足がビット。本体とは別の場所から撃てる。'],
 ['A hit at melee range.','Now there is no room for either player to take another hit.'],
 ['訂正します。自機はライデン、相手はテムジン、ステージはアウトバーン。',''],
 ['','画面左から水色の輪が連続で飛ぶ。テムジンは上へ。手足が切り離され、本体とは別の場所から追いかけます。'],
 ['The commentary can be translated on the local computer while the players move around the arena. '.repeat(3),''],
 ['','ダウンです。'],
 ['自機はバル、相手はテム。','攻撃のあと、どちらが先に動けるか。','開幕の選択は？']
]
function bounds(){
 const box=document.getElementById('cast'),screen=box.parentElement.getBoundingClientRect(),area=box.getBoundingClientRect()
 const rows=Array.from(box.querySelectorAll('#headline,#analysis,#detail')).filter(x=>!x.hidden)
 const lines=rows.reduce((n,el)=>n+Math.round(el.getBoundingClientRect().height/parseFloat(getComputedStyle(el).lineHeight)),0)
 return {lines,inside:area.left>=screen.left-1&&area.right<=screen.right+1&&area.bottom<=screen.bottom+1&&area.top>=screen.top-1&&rows.every(el=>el.scrollWidth<=el.clientWidth+1),text:rows.map(n=>n.textContent).join('')}
}
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const errors=[]
  const page=await browser.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://**',r=>r.abort())
  await page.addInitScript(()=>{window.setInterval=()=>0;window.fetch=async()=>({ok:false,json:async()=>[]})})
  await page.goto(pathToFileURL(path.join(root,'index.html')).href)
  let count=0
  const verify=async p=>{
    const b=await p.evaluate(bounds)
    assert.ok(b.lines>0&&b.lines<=2&&b.inside,JSON.stringify(b))
    count++
    return b.text
  }
  for(const width of [1920,1340,931]){
    await page.setViewportSize({width,height:Math.round(width*.57)+101})
    for(const mode of ['plain','gains','program']){
      for(const [headline,analysis,detail=''] of inputs){
        await page.evaluate(({mode,headline,analysis,detail})=>{
          document.body.classList.toggle('program',mode==='program')
          $('empty').style.display='none'
          showGains({on:true,caption:{x:50,y:100,layout:{mode:'bottom',points:{}}},headline,analysis,detail,gains:mode==='plain'?['','']:['＋5：開幕','＋5：ステージ相性'],gainEpoch:1})
        },{mode,headline,analysis,detail})
        const current=await verify(page)
        if(headline==='リングで挟む')assert.equal(current,headline+analysis)
      }
    }
  }
  const first=inputs[6][0]
  await page.evaluate(line=>{
    document.body.classList.remove('program')
    showGains({on:true,caption:{x:50,y:100,layout:{mode:'bottom',points:{}}},headline:line,analysis:'',detail:'',gains:['','']})
  },first)
  const pieces=[await verify(page)]
  for(let n=0;n<38&&pieces.join('')!==first;n++){
    await page.waitForTimeout(215)
    const next=await verify(page)
    if(next!==pieces.at(-1))pieces.push(next)
  }
  assert.equal(pieces.join(''),first)
  await page.evaluate(()=>caption.show({headline:'短い字幕',detail:'',analysis:''}))
  await page.waitForTimeout(1900)
  assert.equal(await verify(page),'短い字幕')
  const obs=await browser.newPage()
  obs.on('pageerror',e=>errors.push(e.message))
  let payload={}
  await obs.route('http://127.0.0.1:18746/**',r=>{
    const name=new URL(r.request().url()).pathname
    return name==='/state'?r.fulfill({json:payload}):['/obs.html','/obs.js','/style.css','/battle.js'].includes(name)?r.fulfill({path:root+name}):r.abort()
  })
  await obs.goto('http://127.0.0.1:18746/obs.html')
  for(const width of [1920,960]){
    await obs.setViewportSize({width,height:width*9/16})
    for(const [headline,analysis,detail=''] of inputs){
      payload={on:true,headline,analysis,detail,gains:['＋5：開幕','＋5：機体相性'],left:'バル',right:'テム',score:String(count)}
      await obs.waitForFunction(s=>document.getElementById('score').textContent===s,payload.score)
      await verify(obs)
    }
  }
  assert.deepEqual(errors,[])
  console.log('PASS',count,'caption measurements. Long translation shown in',pieces.length,'parts, no loss.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
