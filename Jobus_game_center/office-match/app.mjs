import {validate,begin,choose,current,result,gesture,stats,moves} from './engine.mjs'
import {createSound} from './audio.mjs'
import {createCounts} from './counts.mjs'
import {toy,expression} from './faces.mjs'
const el=id=>document.getElementById(id)
const card=el('card'), dialog=document.querySelector('dialog')
const icon=name=>`<svg aria-hidden="true"><use href="#${name}"/></svg>`
const labels={time:'剩餘時間',energy:'精神值',boss:'主管好感',debt:'明日債務',reject:'拒絕',defer:'明天',accept:'接受'}
const artIcon={time:'time',energy:'energy',boss:'heart',debt:'debt',reject:'reject',defer:'defer',accept:'heart'}
const keys={ArrowLeft:'reject',ArrowUp:'defer',ArrowRight:'accept'}
const hint={reject:'左滑拒絕',defer:'上滑延到明天',accept:'右滑接受'}
let data, state, busy=false, drag=null, mood='', feedbackTimer
const counts=createCounts()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pad=n=>String(n).padStart(2,'0')
const sound=createSound((prefs,needsTap)=>{
  el('recover').hidden=!needsTap
  document.querySelectorAll('[data-audio]').forEach(button=>{
    const key=button.dataset.audio, on=prefs[key]
    if(button.getAttribute('aria-pressed')===String(on))return
    const glyph=key==='music'?(on?'note':'silentNote'):(on?'sound':'mute')
    button.setAttribute('aria-pressed',String(on))
    button.title=(on?'關閉':'開啟')+button.getAttribute('aria-label')
    button.innerHTML=icon(glyph)+(button.closest('#welcome')?
      button.getAttribute('aria-label')+'<i aria-hidden="true"></i>':'')
  })
})
for(const button of document.querySelectorAll('[data-audio]')){
  button.onclick=()=>sound.toggle(button.dataset.audio)
}
el('recover').onclick=sound.restart

function consentOption(id){
  if(!counts.enabled)return '<p class="offline">離線版不傳送任何統計。</p>'
  return `<label class="consent"><input id="${id}" type="checkbox" autocomplete="off">
    <span>我願意提供匿名統計<small>選填</small>
    <span>只計開局和結局，不記錄個別滑動。</span></span></label>`
}
function syncConsent(event){
  el('optIn').checked=event.target.checked
  counts.set(event.target.checked)
}
function welcome(){
  const cast=el('cast')
  for(const id of ['tea','report','cat']){
    const actor=document.createElement('div')
    actor.innerHTML=toy(data,data.cards[id])
    if(cast.childElementCount)actor.querySelector('defs').remove()
    cast.append(actor)
    checkArt(actor)
  }
  el('consentArea').innerHTML=consentOption('optIn')
  if(counts.enabled){
    el('optIn').checked=false
    el('optIn').onchange=syncConsent
  }
  el('welcome').hidden=false
  el('start').onclick=()=>{
    if(state)return
    el('welcome').hidden=true
    el('cast').replaceChildren()
    for(const id of ['music','audio','past'])el(id).hidden=false
    if(counts.enabled)counts.set(el('optIn').checked)
    start()
  }
}
function status(){
  el('stats').innerHTML=stats.map(k=>{
    const overtime=k==='time' && state.time<0
    const pct={time:state.time/60*100,energy:state.energy,boss:state.boss,debt:state.debt/60*100}[k]
    const warn=overtime || (k==='debt'?pct>=100:pct<30)
    return `<div class="stat ${k}${warn?' warn':''}"><span>${overtime?'已加班':labels[k]}</span>
      <b>${icon(artIcon[k])}${Math.abs(state[k])}${['time','debt'].includes(k)?'<small>分</small>':''}</b>
      <i><i style="width:${Math.min(100,Math.max(0,pct))}%"></i></i></div>`
  }).join('')
}
function checkArt(parent){
  const img=parent.querySelector('.toy img')
  const fail=()=>{
    img.parentNode.classList.add('missing')
    const face=img.parentNode.querySelector('.face')
    face.setAttribute('transform','translate(400 340)')
  }
  img.onerror=fail
  if(img.complete && !img.naturalWidth) fail()
}
function fillCard(target,index){
  const c=data.cards[state.deck[index]]
  const tag=c.urgent?'urgent':c.rare?'rare':c.kind==='連鎖'?'chain':''
  target.className=data.art[c.art].shade
  target.innerHTML=`<div class="photo">
    <div class="tag ${tag}">${icon(c.urgent?'fire':'spark')}${escape(c.tag)}</div>
    <div class="number"><b>${pad(index+1)}</b> / ${state.deck.length}</div>
    <div class="ground"></div>
    <i class="tw one">${icon('spark')}</i><i class="tw two">${icon('spark')}</i><i class="tw three">${icon('spark')}</i>
    <i class="prop love"></i><i class="prop star"></i>
    ${toy(data,c)}
    <div class="stamp"></div>
  </div>
  <div class="bio">
    <div class="name"><h2>${escape(c.name)}${c.urgent?icon('verified'):''}</h2>
    <span>${icon('timer')}${c.accept.time} 分鐘</span></div>
    <p>${escape(c.quote)}</p>
  </div>`
  if(target!==card) target.querySelector('defs').remove()
  checkArt(target)
}
function showCard(){
  const index=state.log.length
  fillCard(card,index)
  const back=el('peek')
  if(state.deck[index+1])fillCard(back,index+1)
  else back.innerHTML='<div class="backLogo">Office Match</div>'
  mood=data.cards[current(state)].mood
  card.removeAttribute('data-move')
  card.style.transform=''
  card.style.opacity=''
}
function changes(e){
  return stats.filter(k=>e.changes[k]).map(k=>`<span class="${k}">${icon(artIcon[k])}<span class="sr">${labels[k]}</span>${e.changes[k]>0?'+':''}${e.changes[k]}</span>`).join('')
}
function respond(e){
  const f=el('feedback')
  f.style.top=(card.querySelector('.photo').offsetHeight-53)+'px'
  clearTimeout(feedbackTimer)
  f.innerHTML=`<div>${escape(e.reply)}${e.next?' <b>＋1 張</b>':''}</div><div class="changes">${changes(e)}</div>`
  f.hidden=false
  feedbackTimer=setTimeout(()=>{ f.hidden=true },2000)
}
function react(move){
  const target=move||data.cards[current(state)].mood
  if(target===mood) return
  mood=target
  if(move)card.dataset.move=move
  else card.removeAttribute('data-move')
  card.querySelector('.face').innerHTML=expression(target)
  card.querySelector('.stamp').textContent=move?labels[move]:''
}
function decide(move){
  if(!data || busy || drag || dialog.open || !current(state)) return
  busy=true
  el('feedback').hidden=true
  react(move)
  sound.cue(move)
  const x=move==='reject'?-1:move==='accept'?1:0
  const duration=reduced.matches?0:245
  const transform=x?`translateX(${x*128}%) rotate(${x*22}deg)`:'translateY(-108%) scale(.53) rotate(6deg)'
  card.classList.remove('dragging','returning')
  card.style.transition='none'
  const motion=card.animate?.([{transform:card.style.transform||'none',opacity:1,offset:0},
    {transform:card.style.transform||'none',opacity:1,offset:.24},
    {transform,opacity:0,offset:1}],{duration,easing:'ease-in',fill:'forwards'})
  setTimeout(()=>{
    motion?.cancel()
    state=choose(data,state,move)
    const e=state.log.at(-1)
    card.style.transition=''
    status()
    if(current(state)){
      showCard()
      const c=data.cards[current(state)]
      el('message').textContent=e.reply+'。下一張，'+c.name+'，'+c.tag+'，'+c.quote+'，'+c.accept.time+' 分鐘。'
      respond(e)
    }else{
      el('peek').replaceChildren()
      showReport()
      sound.cue('finish')
    }
    busy=false
  },duration)
}
function release(){
  if(!drag)return
  drag=null
  card.classList.remove('dragging')
  if(current(state)){
    card.classList.add('returning')
    card.style.transform=''
    react(null)
  }
}
card.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0 || busy || drag || !current(state))return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:card.offsetWidth}
  el('feedback').hidden=true
  card.setPointerCapture(e.pointerId)
  card.classList.remove('returning')
  card.classList.add('dragging')
})
card.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  const angle=reduced.matches?0:Math.max(-16,Math.min(16,x/drag.w*32))
  card.style.transform=`translate3d(${x}px,${y>0?y*.38:y}px,0) rotate(${angle}deg)`
  react(gesture(x,y,drag.w))
})
card.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return
  const move=gesture(e.clientX-drag.x,e.clientY-drag.y,drag.w)
  if(!move) return release()
  drag=null
  decide(move)
})
for(const k of ['pointercancel','lostpointercapture'])card.addEventListener(k,e=>{if(e.pointerId===drag?.id) release()})
window.addEventListener('blur',release)
window.addEventListener('resize',()=>{release();el('feedback').hidden=true})
card.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('keydown',e=>{
  if(!keys[e.key]||dialog.open||e.ctrlKey||e.metaKey||e.altKey||el('play').hidden)return
  e.preventDefault()
  if(!e.repeat)decide(keys[e.key])
})
function showReport(){
  const {title,clock,highlight}=result(data,state)
  counts.finish(title)
  const [name,line]=data.endings[title]
  const c=data.cards[highlight.id]
  const summary=[['接受',state.count.accept],['拒絕',state.count.reject],['延期',state.count.defer],
    ['精神值',state.energy],['主管好感',state.boss],['明日債務',state.debt+' 分']]
  el('play').hidden=true
  card.replaceChildren()
  const report=el('report')
  report.innerHTML=`
    <div class="ribbon">✦　職 場 感 情 報 告　✦</div>
    <div class="portrait ${data.art[c.art].shade}">${toy(data,c)}</div>
    <h2 tabindex="-1">${escape(name)}</h2>
    <p>${escape(line)}</p>
    <div class="clock">${state.time<0?'加班 '+(-state.time)+' 分鐘':'準時下班'} <b>${clock}</b></div>
    <div class="totals">${summary.map(([label,n])=>'<span>'+label+'<b>'+n+'</b></span>').join('')}</div>
    <div class="highlight">今日最有戲　<b>${labels[highlight.move]}・${escape(c.name)}</b><p>${escape(highlight.reply)}</p></div>
    <button class="primary" id="replay">${icon('again')}再玩一次</button>
    <small>純屬娛樂，沒有心理或職涯評估效力。</small>`
  checkArt(report)
  el('replay').onclick=start
  report.hidden=false
  report.querySelector('h2').focus({preventScroll:true})
  report.scrollTop=0
}
function start(){
  sound.start()
  counts.begin()
  clearTimeout(feedbackTimer)
  el('feedback').hidden=true
  el('report').hidden=true
  el('report').replaceChildren()
  el('message').textContent=''
  el('play').hidden=false
  state=begin(data)
  status()
  showCard()
  card.focus({preventScroll:true})
}
function panel(title,body){
  if(busy)return
  release()
  el('feedback').hidden=true
  el('dialogTitle').textContent=title
  el('detail').innerHTML=body
  dialog.showModal()
  dialog.scrollTop=0
}
el('close').onclick=()=>dialog.close()
el('guide').disabled=true
dialog.onclick=e=>{if(e.target===dialog && (e.clientX<dialog.getBoundingClientRect().left || e.clientX>dialog.getBoundingClientRect().right || e.clientY<dialog.getBoundingClientRect().top || e.clientY>dialog.getBoundingClientRect().bottom))dialog.close()}
el('guide').onclick=()=>{
  if(busy)return
  panel('怎麼守住下班時間？',`
  <p class="slogan">工作一直來，但你不必每個都愛。</p>
  <p>下午五點，離下班還有 60 分鐘。滑完 12 張任務卡就能看報告，有些工作會再帶來新卡，最多加 3 張。</p>
  <div class="guideList">
    <p class="reject">${icon('reject')}<b>左滑拒絕</b>　放過自己，小心急件。</p>
    <p class="defer">${icon('defer')}<b>上滑到明天</b>　累積明日債務。</p>
    <p class="accept">${icon('heart')}<b>右滑接受</b>　花掉卡上的分鐘數。</p>
  </div>
  <p>慢慢讀，時間只跟著選擇走。用超過 60 分鐘就算加班。可用方向鍵或下方按鈕，隨時按 ${icon('history')} 回顧選擇。</p>
  <p><b>挑戰「下班守門員」</b><br>準時完成所有 ${icon('verified')} 急件，保留 65 精神、80 主管好感，明日債務不超過 22 分。外星和離職邀約另有特殊結局。</p>
  ${state && document.querySelector('nav [data-audio][aria-pressed=true]')?
    '<button id="restartSound">'+icon('again')+'重新啟動聲音</button>':''}
  ${counts.enabled?`<div class="privacy">${consentOption('guideOptIn')}
  <p>同意後，僅在這次開啟的頁面生效。中途開啟從下一局開始，關閉後立即停止後續傳送。已送出的匿名紀錄無法個別辨識或撤回。</p>
  <p>統計用於改善遊戲，事件只寫入 Vercel 短期日誌。平台可能另存 IP 等連線資料。</p></div>`:''}
  <small>Jobus Play Lab　•　Game 03　•　V0.1.1</small>`)
  if(el('restartSound'))el('restartSound').onclick=()=>{
    sound.restart()
    dialog.close()
  }
  if(counts.enabled){
    el('guideOptIn').checked=el('optIn').checked
    el('guideOptIn').onchange=syncConsent
  }
}
el('past').onclick=()=>panel('選擇紀錄',state.log.length?[...state.log].reverse().map((e,i)=>`
  <section class="entry"><h3>${pad(state.log.length-i)}　${escape(data.cards[e.id].name)} <b class="${e.move}">${labels[e.move]}</b></h3>
  <p>${escape(e.reply)}</p><div class="changes">${changes(e)}</div>
  ${e.next?'<small>追加任務・'+escape(data.cards[e.next].name)+'</small>':''}</section>`).join(''):'<p>滑出第一張卡後，就能回來看工作們的回覆。</p>')
el('controls').innerHTML=moves.map(k=>`<button class="${k}" aria-label="${hint[k]}" title="${hint[k]}">
  <span>${icon(artIcon[k])}</span><b>${k==='defer'?'上滑排明天':hint[k]}</b></button>`).join('')
moves.forEach(k=>document.querySelector('#controls .'+k).addEventListener('click',()=>decide(k)))
async function load(){
  el('loading').textContent='正在配對工作…'
  try{
    const response=await fetch('./content.json',{signal:AbortSignal.timeout?.(9000)})
    if(!response.ok)throw Error('內容載入失敗')
    data=validate(await response.json())
    welcome()
    el('guide').disabled=false
    el('loading').hidden=true
  }catch{
    el('welcome').hidden=true
    el('play').hidden=true
    el('loading').innerHTML='工作卡片暫時連不上，請再試一次。<button class="primary">重新載入</button>'
    el('loading').querySelector('button').onclick=load
  }
}
load()
