import {validate,newRound,challengeStatus,challengeDetails,choose,current,result,gesture,stats,moves,endings,titleReason} from './engine.mjs'
import {createProgress} from './progress.mjs'
import {createSound} from './audio.mjs'
import {createCounts} from './counts.mjs'
import {toy,expression} from './faces.mjs'
const el=id=>document.getElementById(id)
const card=el('card'), dialog=document.querySelector('dialog')
const icon=name=>`<svg aria-hidden="true"><use href="#${name}"/></svg>`
const labels={time:'剩餘時間',energy:'精神值',boss:'主管好感',debt:'留到明天',reject:'先不接',defer:'明天再做',accept:'我來做'}
const artIcon={time:'time',energy:'energy',boss:'heart',debt:'debt',reject:'reject',defer:'defer',accept:'heart'}
const keys={ArrowLeft:'reject',ArrowUp:'defer',ArrowRight:'accept'}
const hint={reject:'左滑先不接',defer:'上滑明天再做',accept:'右滑我來做'}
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
  cast.replaceChildren()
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
    const info=wallet.get()
    if(info.trialUsed || info.won.length) return challengeMenu(starterDeck,true)
    start({base:starterDeck})
  }
}
function status(){
  timeline()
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
  const saving=c.id==='pitch9' && state.tool==='ppt' && !state.used
  const short=target===card && state.tool==='tea' && !state.used && c.accept.time<=5
  target.dataset.id=c.id
  target.className=data.art[c.art].shade
  target.innerHTML=`<div class="photo">
    <div class="tag ${tag}">${icon(c.urgent?'fire':'spark')}${escape(c.tag)}</div>
    <div class="number"><b>${pad(index+1)}</b> / ${state.deck.length}</div>
    <div class="ground"></div>
    <i class="tw one">${icon('spark')}</i><i class="tw two">${icon('spark')}</i><i class="tw three">${icon('spark')}</i>
    <i class="prop love"></i><i class="prop star"></i>
    ${c.id==='pitch9'?'<div class="papers"><i></i><i></i><i></i></div>':''}
    ${toy(data,c)}
    ${saving || short?'<div class="perk">'+(saving?'用上次那份 PPT 改 · 省 3 分鐘':'先喝一口珍奶 · 精神再加 6')+'</div>':''}
    <div class="stamp"></div>
  </div>
  <div class="bio">
    <div class="name"><h2>${escape(c.name)}${c.urgent?'<svg role="img" aria-label="急件"><use href="#verified"/></svg>':''}</h2>
    <span>${icon('timer')}${saving?6:c.accept.time} 分鐘</span></div>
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
  f.style.top=(card.querySelector('.photo').offsetHeight-(card.querySelector('.perk')?87:56))+'px'
  clearTimeout(feedbackTimer)
  f.innerHTML=`<div>${e.tool?' <b>'+toolNote(e)+'</b><br>':''}${escape(e.reply)}${e.next?' <b>＋1 張</b>':''}</div><div class="changes">${changes(e)}</div>`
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
  const stamp=card.querySelector('.stamp')
  const projected=move?choose(data,state,move):state
  if(state.challenge && (drag || !move))mission(projected)
  if(!move){stamp.replaceChildren();return}
  stamp.innerHTML=labels[move]+'<div class="changes">'+changes(projected.log.at(-1))+'</div>'
}
// Recheck the displayed trial price before the card moves or an effect plays.
// Serialize simultaneous claims on browsers that support same-origin Web Locks.
async function claimPpt(){
  const claim=()=>wallet.get().owned.includes('ppt') || wallet.useTrial()
  if(!navigator.locks?.request)return claim()
  try{return await navigator.locks.request('jobus.office-match.v02.trial',claim)}
  catch{return claim()}
}
async function decide(move){
  if(!data || busy || drag || dialog.open || !current(state)) return
  busy=true
  el('feedback').hidden=true
  if(move==='accept' && current(state)==='pitch9' && state.tool==='ppt' && !state.used && !await claimPpt()){
    state={...state,tool:null}
    card.classList.remove('dragging')
    card.classList.add('returning')
    status()
    showCard()
    const notice=document.createElement('div')
    notice.className='perk expired'
    notice.textContent='另一個分頁已借過 PPT，請重新選擇'
    card.querySelector('.photo').append(notice)
    el('message').textContent=notice.textContent+'。接下 V9 要 '+data.cards.pitch9.accept.time+' 分鐘，這次沒有扣時間。'
    busy=false
    return
  }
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
      el('message').textContent=e.reply+'。下一張，'+c.name+'，'+c.tag+'，'+c.quote+'，'+(-choose(data,state,'accept').log.at(-1).changes.time)+' 分鐘。'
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
const starterDeck=['report','calendar','mail','bill','coffee','cake','bug','pitch','archive','tea','cat','devil']
const wallet=createProgress()
const targets={urgent:'急件全交，準時走',v9:'改完還有精神'}
const gear={ppt:'用上次那份 PPT 改',tea:'先喝一口珍奶'}
function toolNote(e){
  return e.tool==='ppt'?'舊檔省了 3 分鐘':e.tool==='tea'?'喝珍奶，精神加 6（上限 100）':''
}
function timeline(){
  const t=60-state.time
  const now=pad(17+Math.floor(t/60))+':'+pad(t%60)
  document.body.style.setProperty('--night',Math.min(1,Math.max(0,(t-25)/35)))
  document.body.classList.toggle('dark',t>=46)
  mission(state,now)
}
function mission(view,now){
  const preview=view!==state
  const bar=el('mission')
  const clock=preview?'放開後':now || bar.dataset.now
  if(now)bar.dataset.now=now
  let failed=false, tip
  if(view.challenge){
    const d=challengeDetails(data,view)
    if(view.challenge==='urgent'){
      failed=d.missedUrgent || d.tooLate
      const budget=d.time<0?'加班 '+(-d.time)+' 分':'剩 '+d.time+' 分'
      const need=d.urgentMinutes?'急件 '+d.urgentSent+'/'+d.urgentTotal+' 需 '+d.urgentMinutes+' 分':'急件全交'
      tip=d.missedUrgent?'漏了急件・挑戰沒過':d.tooLate?
        (d.time<0?budget+'・挑戰沒過':'時間不足・'+budget+'／需 '+d.urgentMinutes+' 分'):
        budget+'・'+need
    }else{
      failed=!!d.v9Failure
      const reason={'missed-v8':'錯過 V8','missed-v9':'錯過 V9','chain-limit':'追加已滿，沒 V9','energy':'精神不足'}
      const step=reason[d.v9Failure] || (d.v9Accepted?'已交 V9':d.v9Pending?'等交 V9':'先接 V8')
      tip=step+'・精神 '+d.energy+'/'+d.threshold
    }
  }else{
    tip=state.log.length===0?'名字旁有藍勾，今天就要交':state.time<0?'已經加班了':state.time===0?'六點了，別再接啦！':'今天能準時走嗎？'
  }
  const badge=view.tool?(view.tool==='ppt'?'PPT':'珍奶')+(view.used?' ✓':''):''
  bar.classList.toggle('warning',failed)
  bar.classList.toggle('projected',preview)
  bar.innerHTML=`<time>${preview?'':icon('timer')} ${clock}</time><span>${tip}</span>${badge?'<b>'+badge+'</b>':''}`
}
function scene(key){
  return `scenes/${key}.webp`
}
function challengeMenu(base,same){
  const info=wallet.get()
  const pitch=base.includes('pitch')
  // Short follow-ups also count, provided that they can fit under the chain limit.
  const short=base.some(id=>{
    let c=data.cards[id]
    for(let i=0;c && i<=3;i++,c=data.cards[c.accept.next])if(c.accept.time<=5)return true
    return false
  })
  const pick=pitch && info.won.includes('urgent') && !info.won.includes('v9')?'v9':'urgent'
  const reward=k=>info.won.includes(k)?'已領獎':'首次成功 +2 點'
  function choice(group,id,name,desc,tag,disabled=false,checked=false){
    return `<label class="pick"><input type="radio" name="${group}" value="${id}" ${disabled?'disabled':''} ${checked?'checked':''}>
      <span><strong>${name}</strong>${desc?'<small>'+desc+'</small>':''}</span><b>${tag}</b></label>`
  }
  function item(k,desc,enabled){
    const owned=info.owned.includes(k)
    const trial=k==='ppt' && !info.trialUsed && !owned
    const unavailable=k==='ppt'?'這副沒 V8':'沒有 5 分鐘內的工作'
    const locked=!owned && !trial && info.points<2
    const tag=!enabled?unavailable:owned?'已解鎖':trial?'免費借一次':locked?'還差 2 點':'2 點解鎖'
    return choice('tool',k,gear[k],desc,tag,!enabled || locked)
  }
  panel(!state?'今天帶什麼？':same?'同一副牌再試':'換一副牌',`
    <p class="balance">下班獎金 <b>${info.points} 點</b> · 每個挑戰只發一次</p>
    <fieldset><legend>這次想挑戰哪一個？</legend>
      ${choice('challenge','urgent',targets.urgent,'有藍勾的都要接，最晚六點做完。',reward('urgent'),false,pick==='urgent')}
      ${choice('challenge','v9',targets.v9,'接 V8、V9，結算精神值至少 65。',pitch?reward('v9'):'這副沒 V8',!pitch,pick==='v9')}
      ${choice('challenge','','自由玩','','不發下班獎金')}
    </fieldset>
    <fieldset><legend>最多帶一件工具，自動用一次</legend>
      ${item('ppt','接 V9 花 6 分鐘，接了才算用過。',pitch)}
      ${item('tea','第一次接 5 分鐘內的工作，精神值多 6。',short)}
      ${choice('tool','','空手上班','','',false,true)}
    </fieldset>
    <small>${info.persistent?'解鎖後可重複帶，進度只存在這個瀏覽器。':'無法儲存，關閉或重整後進度會消失。'}</small>
    <div class="confirm"><button class="primary" id="go"></button></div>`)
  const select=k=>dialog.querySelector('input[name="'+k+'"]:checked').value || null
  function update(){
    const tool=select('tool')
    const borrow=tool==='ppt' && !info.trialUsed && !info.owned.includes(tool)
    const buy=tool && !info.owned.includes(tool) && !borrow
    const action=select('challenge')?'開始挑戰':'開始這局'
    el('go').textContent=(buy?'花 2 點解鎖，':borrow?'借舊檔，':'')+action
    el('go').onclick=()=>{
      if(buy && !wallet.buy(tool) && !wallet.get().owned.includes(tool)){
        challengeMenu(base,same)
        return
      }
      const challenge=select('challenge')
      dialog.close()
      start({base,challenge,tool})
    }
  }
  for(const input of dialog.querySelectorAll('input'))input.onchange=update
  update()
}
function replayTip(info,canBorrow,missed){
  if(canBorrow){
    const goal=missed?'先接藍勾急件':'留時間給急件'
    return goal+'，準時交齊拿 2 點。借上次那份 PPT，改 V9 省 3 分鐘。'
  }
  if(!info.won.includes('urgent')){
    if(missed)return '同一副牌再試，先把名字旁有藍勾的 '+state.base.filter(id=>data.cards[id].urgent).length+' 件工作接下來。'
    if(state.time<0)return '同一副牌再試，先交急件，其他工作少接至少 '+(-state.time)+' 分鐘。'
    return '同一副牌再試，選「急件全交，準時走」拚 2 點。'
  }
  if(!info.won.includes('v9')){
    if(!state.base.includes('pitch'))return '換一副牌找簡報寶寶 V8，才有機會挑戰「改完還有精神」。'
    const d=challengeDetails(data,state)
    if(d.v9Failure==='chain-limit')return '同一副牌再試，少接一件會追加的工作，留個位置給 V9。'
    if(d.v9Failure==='missed-v9')return '同一副牌再試，這次接下 V9，結算時留住 65 精神值。'
    if(!info.owned.includes('tea') && info.points>=2 && state.base.some(id=>data.cards[id].accept.time<=5))
      return '同一副牌再試，花 2 點解鎖「先喝一口珍奶」，拚「改完還有精神」。'
    return '同一副牌再試，接下 V8 和 V9，結算時留住 65 精神值。'
  }
  return state.time<0?'同一副牌再試，看看能不能把下班時間拉回六點。':'換一副牌，偶爾會接到離職或外星邀約。'
}
function showReport(){
  const {title,clock,highlight}=result(data,state)
  counts.finish(title)
  const [name,line]=data.endings[title]
  const ch=challengeStatus(data,state)
  const prize=ch.done?wallet.win(state.challenge):0
  const info=wallet.get()
  const summary=[['我來做',state.count.accept],['先不接',state.count.reject],['明天再做',state.count.defer],
    ['精神值',state.energy],['主管好感',state.boss],['留到明天',state.debt+' 分']]
  const missed=state.log.filter(e=>data.cards[e.id].urgent && e.move!=='accept').length
  const canBorrow=state.base.includes('pitch') && !info.trialUsed && !info.owned.includes('ppt') && !info.won.includes('urgent')
  const spent=state.log.find(e=>e.tool)
  const point=data.cards[highlight.id].rare?highlight:state.log.find(e=>e.id==='pitch9') || highlight
  const timeOff=state.time<0?'加班 '+(-state.time)+' 分鐘':'準時下班'
  const reason=titleReason(data,state,title)
  const hook=replayTip(info,canBorrow,missed)
  const outcome=ch.done?'挑戰成功':state.challenge?'挑戰沒過':'自由玩'
  const award=prize?'＋2 點':ch.done?'已領過':'＋0 點'
  const goal=state.challenge?targets[state.challenge]+' · '+ch.label:''
  el('play').hidden=true
  card.replaceChildren()
  const report=el('report')
  report.innerHTML=`
    <article class="souvenir">
      <div class="ribbon">下班保衛戰</div>
      <h2 tabindex="-1">${escape(name)}</h2>
      <div class="portrait ${data.art[data.cards[highlight.id].art].shade}"><img src="${scene(title)}" alt=""></div>
      <div class="clock"><b>${clock}</b> ${timeOff}</div>
      <p>${escape(line)}</p>
    </article>
    <section class="review">
      <p class="why"><b>稱號由來</b>${escape(reason)}</p>
      <div class="payout"><b>${outcome} · ${award}</b><span>下班獎金　目前 ${info.points} 點</span></div>
      ${goal || spent?'<p class="goal">'+[goal,spent?toolNote(spent):''].filter(Boolean).join(' · ')+'</p>':''}
      <p class="hook">${hook}</p>
      ${canBorrow?'<button id="borrow" class="primary">借 PPT 拚急件全交、準時走 '+icon('again')+'</button>':''}
      <div class="retries"><button id="same">同一副牌再試</button><button id="replay">換一副牌</button></div>
      <div class="highlight">${point.id==='pitch9'?'<img src="'+scene('v9')+'" alt="">':''}<div>今日最有戲　<b>${escape(data.cards[point.id].name)}</b><p>${point.id==='pitch9'?'才交 V8，V9 又來了。':''}${escape(point.reply)}</p></div></div>
      <div class="totals">${summary.map(([label,n])=>'<span>'+label+'<b>'+n+'</b></span>').join('')}</div>
      <small>純屬娛樂，沒有心理或職涯評估效力。</small>
    </section>`
  report.querySelector('.portrait img').onerror=()=>{
    report.querySelector('.portrait').innerHTML=toy(data,data.cards[highlight.id])
    checkArt(report)
  }
  const thumb=report.querySelector('.highlight img')
  if(thumb)thumb.onerror=()=>thumb.remove()
  if(canBorrow)el('borrow').onclick=()=>start({base:state.base,challenge:'urgent',tool:'ppt'})
  el('same').onclick=()=>challengeMenu(state.base,true)
  el('replay').onclick=()=>challengeMenu(newRound(data).base,false)
  report.hidden=false
  report.querySelector('h2').focus({preventScroll:true})
  report.scrollTop=0
}
function start(config){
  if(!state){
    el('welcome').hidden=true
    el('cast').replaceChildren()
    for(const id of ['music','audio','past'])el(id).hidden=false
    if(counts.enabled)counts.set(el('optIn').checked)
    document.body.classList.remove('opening')
  }
  sound.start()
  counts.begin()
  clearTimeout(feedbackTimer)
  el('feedback').hidden=true
  el('report').hidden=true
  el('report').replaceChildren()
  el('message').textContent=''
  el('play').hidden=false
  state=newRound(data,config)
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
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
el('close').onclick=()=>dialog.close()
el('guide').disabled=true
dialog.onclick=e=>{if(e.target===dialog && (e.clientX<dialog.getBoundingClientRect().left || e.clientX>dialog.getBoundingClientRect().right || e.clientY<dialog.getBoundingClientRect().top || e.clientY>dialog.getBoundingClientRect().bottom))dialog.close()}
const titleRules=[
  '接下離職小天使的邀約。','接下外星總部特派員的任務。',
  '留到明天至少 60 分，或選「明天再做」至少 7 次。',
  '主管好感低於 35，或選「先不接」至少 10 次。',
  '選「我來做」至少 9 次。','精神值低於 30。',
  '急件全交、準時下班，主管好感至少 80，精神值至少 65，留到明天最多 22 分。',
  '加班。','其餘準時下班的情況。'
]
el('guide').onclick=()=>{
  if(busy)return
  panel('怎麼守住下班時間？',`
  <p class="slogan">工作一直來，但你不必每個都愛。</p>
  <p>下午五點，離下班還有 60 分鐘。滑完 12 張任務卡就能看報告，有些工作會再帶來新卡，最多加 3 張。</p>
  <div class="guideList">
    <p class="reject">${icon('reject')}<b>左滑先不接</b>　放過自己，小心急件。</p>
    <p class="defer">${icon('defer')}<b>上滑明天再做</b>　留到明天。</p>
    <p class="accept">${icon('heart')}<b>右滑我來做</b>　花掉卡上的分鐘數。</p>
  </div>
  <p>名字旁有 ${icon('verified')} 藍勾的是急件。拖曳看變化，放開前拉回就能取消。方向鍵或按鈕會直接送出。按 ${icon('history')} 能看紀錄，送出後不能改。</p>
  <p>只有接工作才扣時間。17:00 開始，最早 18:00 下班，剩 0 分也算準時。加班照樣玩到最後一張。</p>
  <details class="rules"><summary>《交完就走》等九種稱號怎麼拿？</summary>
    <p>每局只拿一個，從上往下看，先符合的算。挑戰成功也可能拿到不同稱號。</p>
    <ol>${endings.map((key,i)=>'<li><b>'+escape(data.endings[key][0])+'</b>　'+titleRules[i]+'</li>').join('')}</ol>
    <p>固定牌組沒有稀有邀約。「換一副牌」有兩成機會遇到一張，離職與外星各占一半。</p>
  </details>
  <details class="rules"><summary>怎麼重玩、拿下班獎金？</summary>
    <p>第一次先自由玩。結算後選「同一副牌再試」或「換一副牌」，就能選挑戰和工具。領過下班獎金或用過試借的舊檔，重開後也能選。</p>
    <p>「同一副牌再試」保留原本 12 張的順序。接下 V8 會追加 V9，最多只能追加 3 張，額滿就不會再來。</p>
    <p>急件全接、準時走，或接 V8、V9 並在結算時保有至少 65 精神值。每次只選一個挑戰，第一次成功拿 2 點。自由玩不發下班獎金。</p>
    <p>花 2 點解鎖一件工具，以後每局可選一件。免費借用「用上次那份 PPT 改」，接 V9 才用掉。進度只存在這個瀏覽器，重整會中斷這局。</p>
  </details>
  ${state && document.querySelector('nav [data-audio][aria-pressed=true]')?
    '<button id="restartSound">'+icon('again')+'重新啟動聲音</button>':''}
  ${counts.enabled?`<div class="privacy">${consentOption('guideOptIn')}
  <p>同意後，僅在這次開啟的頁面生效。中途開啟從下一局開始，關閉後立即停止後續傳送。已送出的匿名紀錄無法個別辨識或撤回。</p>
  <p>統計用於改善遊戲，事件只寫入 Vercel 短期日誌。平台可能另存 IP 等連線資料。</p></div>`:''}
  <small>Jobus Play Lab　•　Game 03　•　V0.2 精修試玩版</small>`)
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
  ${e.tool?'<small>'+toolNote(e)+'</small>':''}
  ${e.next?'<small>追加任務・'+escape(data.cards[e.next].name)+'</small>':''}</section>`).join(''):'<p>滑出第一張卡後，就能回來看工作們的回覆。</p>')
el('controls').innerHTML=moves.map(k=>`<button class="${k}" aria-label="${hint[k]}" title="${hint[k]}">
  <span>${icon(artIcon[k])}</span><b>${labels[k]}</b></button>`).join('')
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
    el('loading').innerHTML='工作卡片載入失敗。確認網路連線後再試。<button class="primary">重新載入</button>'
    el('loading').querySelector('button').onclick=load
  }
}
load()
