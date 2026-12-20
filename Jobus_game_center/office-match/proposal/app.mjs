import {begin,choose,current,deal,decks,info,preview,result,offer,cfg} from './rules.mjs'
import {appointment,arrows,brief,cards,clock,description,files,impact,labels,message,mornings,notesText,perks,recap,tools} from './story.mjs'
import {gesture,moves} from '../engine.mjs'
import {createSound} from '../audio.mjs'
import {createCounts} from '../counts.mjs'
import {toy,expression} from '../faces.mjs'

const $=id=>document.getElementById(id)
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
const dialog=document.querySelector('dialog'), card=$('card'), counts=createCounts()
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const root='/office-match/'
const params=new URLSearchParams(location.search)
const group=params.get('test')
const trial=['1','2','3','4'].includes(group)
const trialTool=Number(group)>2?1:0
const answers=[]
let data,state,drag,locked=false,spot=false,timer,mood
const sound=createSound((prefs,needsTap)=>{
  $('recover').hidden=!needsTap
  for(const b of document.querySelectorAll('[data-audio]')){
    const key=b.dataset.audio,on=prefs[key]
    b.setAttribute('aria-pressed',String(on))
    b.title=(on?'關閉':'開啟')+b.getAttribute('aria-label')
    b.innerHTML=icon(key==='music'?(on?'note':'silentNote'):(on?'sound':'mute'))+
      (b.closest('#welcome')?b.getAttribute('aria-label')+'<i aria-hidden="true"></i>':'')
    b.onclick=()=>sound.toggle(key)
  }
})
$('recover').onclick=sound.restart
document.addEventListener('error',e=>{
  if(e.target.tagName!=='IMG')return
  if(e.target.closest('.toy'))e.target.closest('.toy').classList.add('missing')
  else e.target.hidden=true
},true)
function actor(art,mood){
  return toy(data,{art,mood}).replace('src="art/','src="'+root+'art/')
}
function panel(title,html){
  if(locked)return
  cancel()
  $('dialogTitle').textContent=title
  $('detail').innerHTML=html
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
$('close').onclick=()=>dialog.close()
const consent='<label class="consent"><input type="checkbox" autocomplete="off"><span>我願意提供匿名統計<small>選填</small><span>只計開局和結局，不記錄個別滑動。</span></span></label>'
function attachConsent(container){
  const input=$(container).querySelector('.consent input')
  input.checked=container==='consentArea'?false:$('consentArea').querySelector('input').checked
  input.onchange=()=>{
    counts.set(input.checked)
    $('consentArea').querySelector('input').checked=input.checked
  }
}
function paperwork(s){
  return '<div class="paperwork">'+files(s).map(f=>'<div><b>'+f.where+' · '+f.name+'（'+f.kind+'）</b><br>自送 '+f.cost+' 分 · 延期 '+f.debt+' 分 '+f.status+'</div>').join('')+'</div>'
}
const goal='<p>核對營收和成本、確認報價，讓寄件匣留下客戶指定的版本。<strong>六點前做完，留到明天最多 22 分鐘</strong>，剛好六點也算。</p>'
const details='<p>同事陸續出現，右滑合適的人就約好了，不能換人。接受其他邀約也會花時間。到文件卡時再右滑點交，不再扣時間。改選其他方向，已付的時間和人情都不退。</p><p>一般件和缺章件延期 8 分，整批件 16 分。缺章件只能本人送。拒絕一份文件，明天要花 20 分重跑。</p>'
function progress(){
  return '<div class="summary">客戶要 V'+state.d.v+'　寄件匣 '+(state.slide?'V'+state.slide:'空白')+'<br>'+
    ['營收','成本'].map((n,i)=>n+({pending:'待補',later:'延期',missing:'缺件',ok:'已核對'}[state.data[i]]||'待核')).join(' · ')+
    ' · 報價'+(state.quoted?'已核':state.ask&&!state.log.some(e=>e.card==='a-zhe')?'等阿哲':'未核')+'<br>'+
    tools[state.tool]+(state.used?' · 已用':state.tool?' · 未用':'')+'</div>'
}
function guide(){
  panel('怎麼完成客戶提案？',goal+(state?progress():'')+
    '<h3>左滑先不接，右滑我來做</h3><p>往上滑排明天。拖曳看數字，放手送出就不能反悔。短滑、斜滑到中間或拉回可取消。也能點下方按鈕或按方向鍵。只有送出才扣工時，沒過關也能玩完。</p>'+
    '<h3>寄哪一版？</h3><p>兩張藍勾是核對資料。左滑還能請王大姐補，上滑今天就來不及。接了 V8 才有 V9，接了 V9 還有 V10。右滑覆蓋舊版。資料、報價齊全，最後一張後自動寄出。</p>'+
    '<h3>誰去開會？</h3><p>左滑請阿哲代核，別忘了稍後接下他的卡。右滑本人確認，上滑改天開就無法完成。</p><p>'+notesText+'</p>'+
    '<h3>一次交接</h3>'+details+'<p>精神值和主管好感影響稱號。劇本工具每局免費選一件，不發下班獎金。稀有邀約與解鎖進度留在自由玩。</p>'+
    consent+'<button id="restartSound">重新啟動聲音</button><a href="/office-match/">回自由玩（離開這局）</a><small class="build">Jobus Play Lab · 客戶提案日 V3.3</small>')
  $('restartSound').onclick=sound.restart
  attachConsent('detail')
}
$('guide').onclick=guide
$('mission').onclick=() => {
  panel(mornings[state.d.s],goal+progress()+
    (state.failure?'<p>今日目標已無法完成 · '+state.failure.reason+'</p>':'')+
    '<h3>交接通知</h3><p>'+((state.read||info(state)!==null)?message(state):brief(state))+'</p>'+
    '<h3>這張怎麼算？</h3>'+actionList()+'<button id="more" class="primary">完整玩法</button>')
  $('more').onclick=guide
}
$('files').onclick=()=>panel(appointment(state),paperwork(state)+'<p>'+brief(state)+'</p>'+
  (state.d.s===4?'':'<p>'+message(state)+'</p>')+details)
$('past').onclick=()=>panel('今天的選擇',progress()+
  (state.read||info(state)!==null?'<p>'+message(state)+'</p>':'')+
  ([...state.log].reverse().map(e=>'<div class="entry"><b>'+cards[e.card][0]+' '+arrows[e.a]+' '+recap(state,e)+'</b><br>'+
  '剩 '+e.time+' 分 · 精神 '+e.spirit+' · 好感 '+e.boss+' · 明天 '+e.debt+' 分'+(e.tool?'<br>'+tools[e.tool]:'')+'</div>').join('')||'<p>還沒送出第一張。</p>'))
function openDay(d,same=false){
  const s=begin(d)
  const selected=trial&&!answers.length?trialTool:same?state.tool:0
  panel(mornings[d.s],'<div class="summary">'+clock(s)+'　剩 '+s.time+' 分 · 明天已排 '+s.debt+' 分<br>客戶要 <strong>V'+d.v+'</strong> · '+(same?'同一副牌':'客戶提案日')+'</div>'+
    goal+paperwork(s)+'<p>'+brief(s)+'</p>'+
    '<fieldset><legend>今天帶什麼？ <small>每局免費選一件</small></legend>'+tools.map((t,i)=>
    '<label class="pick"><input type="radio" name="tool" value="'+i+'" '+(i===selected?'checked':'')+(trial&&!answers.length&&i!==selected?' disabled':'')+'><span><strong>'+t+'</strong><small>'+perks[i]+'</small></span></label>').join('')+'</fieldset>'+
    '<div class="confirm"><button id="go" class="primary">開始滑卡　→</button></div>')
  $('go').onclick=()=>{
    const tool=Number(dialog.querySelector(':checked').value)
    dialog.close()
    state=begin(d,tool)
    sound.start()
    counts.begin()
    play()
  }
}
function play(){
  $('feedback').hidden=true
  document.body.classList.remove('opening')
  $('welcome').hidden=$('report').hidden=true
  $('music').hidden=$('audio').hidden=$('past').hidden=$('play').hidden=false
  $('cast').replaceChildren()
  $('report').replaceChildren()
  draw()
  card.focus({preventScroll:true})
}
const pad=n=>String(n).padStart(2,'0')
function status(view){
  const s=state
  const values=[['time','剩餘時間','time',view.time,cfg[s.d.s][0]],['energy','精神值','energy',view.spirit,100],
    ['boss','主管好感','heart',view.boss,100],['debt','留到明天','debt',view.debt,22]]
  $('stats').innerHTML=values.map(([key,label,glyph,n,total],i)=>'<div class="stat '+key+'"><span>'+label+'</span><b>'+icon(glyph)+n+
    (i===0?'<small>分</small>':i===3?'<small>/22</small>':'')+'</b><i><i style="width:'+Math.min(100,Math.max(0,n/total*100))+'%"></i></i></div>').join('')
  $('mission').classList.toggle('projected',view!==state)
  $('mission').innerHTML='<time>'+icon('timer')+' '+clock(view)+'</time>'+(view===state?'客戶要 V'+s.d.v+'　寄件匣 '+(s.slide?'V'+s.slide:'空白'):'留到明天 '+view.debt+'／22')+'<b>詳情 ›</b>'
}
function actionList(){
  return labels.map((l,a)=>{
    const e=preview(state,a)
    return '<div class="entry"><b>'+arrows[a]+' '+l+' · '+impact(state,a)+'</b><br>剩 '+e.time+' 分 · 精神 '+e.spirit+' · 好感 '+e.boss+' · 明天 '+e.debt+' 分</div>'
  }).join('')
}
function draw(){
  const s=state,k=current(s),c=description(s),taken=preview(s,2),a=offer(s)
  const night=Math.min(1,Math.max(0,(60-s.time)/60))
  document.documentElement.style.setProperty('--night',night)
  document.body.classList.toggle('dark',night>.6)
  status(s)
  const showFiles=a||['contract','original','slide10'].includes(k)
  $('files').className=showFiles?'expanded':''
  $('files').innerHTML=(showFiles?'<div>'+files(s).map((f,i)=>'<span>'+f.where+' · '+f.name+' '+f.kind+'<b>'+(f.status&&s.docs[i]!==-1?f.status:'延期 '+f.debt+' 分')+'</b></span>').join('')+'</div>':'')+
    '<strong>'+(showFiles?appointment(s):s.read||info(s)!==null?s.d.s===4?message(s):'交接通知已讀':'兩份文件 · 一次交接')+'　›</strong>'
  $('failure').hidden=!s.failure
  $('failure').textContent=s.failure?'今日目標已無法完成 · '+s.failure.reason:''
  card.className=data.art[c.art].shade
  card.dataset.id=k
  delete card.dataset.move
  card.style.transform=''
  mood=null
  card.innerHTML='<div class="photo"><div class="tag '+(c.blue?'chain':'')+'">'+icon(c.blue?'verified':'spark')+c.tag+'</div>'+
    '<div class="number"><b>'+pad(s.log.length+1)+'</b> / '+s.deck.length+'</div><div class="ground"></div>'+
    '<i class="tw one">'+icon('spark')+'</i><i class="tw two">'+icon('spark')+'</i>'+
    '<i class="prop love"></i><i class="prop star"></i>'+
    (k==='slide9'||k==='slide10'?'<div class="papers"><i></i><i></i><i></i></div>':'')+
    actor(c.art,c.mood)+(taken.tool?'<div class="perk">'+(taken.tool===1?'用上次那份 PPT 改 · 省 3 分鐘':'先喝一口珍奶 · 精神 +6')+'</div>':'')+
    '<div class="stamp"></div></div><div class="bio"><div class="name"><h2>'+c.name+'</h2><span>'+icon('timer')+' '+taken.delta[0]+' 分鐘</span></div>'+
    '<p>'+c.quote+'</p><div class="extra">'+c.extra+'</div>'+
    (k==='meeting'?'<div class="notes">最後的紀錄（今天／明天）<br>本人　← 0/4　↑ 0/2　→ 2/0<br>阿哲　← 0/14　↑ 0/12　→ 2/10</div>':'')+'</div>'
  for(const [i,b] of [...$('controls').children].entries()){
    b.querySelector('small').textContent=impact(s,i)
    b.setAttribute('aria-label',labels[i]+'，'+impact(s,i))
  }
  $('message').textContent=c.name+'。'+c.tag+'。'+c.quote+'。'+c.extra
}
function showReport(){
  const s=state,r=result(s),[name,line]=data.endings[r.title],e=r.highlight
  counts.finish(r.title)
  $('play').hidden=true
  card.replaceChildren()
  $('report').innerHTML='<article class="souvenir"><div class="ribbon">客戶提案日</div><h2 tabindex="-1">'+name+'</h2>'+
    '<div class="portrait"><img src="'+root+'scenes/'+r.title+'.webp" alt=""></div><div class="clock"><b>'+r.clock+'</b> '+(s.time<0?'加班 '+(-s.time)+' 分鐘':'準時下班')+'</div><p>'+line+'</p></article>'+
    '<section class="review"><h3 class="'+(r.win?'win':'lose')+'">今日目標'+(r.win?'完成':'未完成')+'</h3>'+
    '<p>客戶要 V'+s.d.v+' · '+(r.sent?'已寄出':'未寄出')+' '+(s.slide?'V'+s.slide:'')+'</p>'+
    (r.missing.length?'<p class="missingText">'+r.missing.join('、')+'</p>':'')+
    '<div class="highlight"><span>今日最有戲　<strong>'+cards[e.card][0]+'</strong></span><br>'+r.reason+'</div>'+
    (trial&&!answers.length?'<button class="primary" id="pair">下一段試玩</button>':'')+
    '<div class="retries"><button id="same">同一副牌再試</button><button id="next">換一天</button></div>'+
    '<p>剩餘時間 '+s.time+' 分 · 留到明天 '+s.debt+' 分<br>精神值 '+s.spirit+' · 主管好感 '+s.boss+'<br>'+labels.map((l,i)=>l+' '+s.count[i]).join('　')+'</p>'+
    '<h4>下班後訊息 · '+r.messages.length+'</h4>'+r.messages.map(m=>'<div class="sms">'+m+'</div>').join('')+
    '<a href="/office-match/">回自由玩</a></section>'
  $('report').hidden=false
  $('report').scrollTop=0
  $('report').querySelector('h2').focus({preventScroll:true})
  $('same').onclick=()=>openDay(s.d,true)
  $('next').onclick=()=>openDay(deal(Math.random,s.d.s))
  if($('pair'))$('pair').onclick=beginPair
}

// The observer records reasons offline. No result or second coworker before both answers.
function mirrorDeck(reverse){
  return decks().find(d=>d.s===0&&d.v===9&&d.f===2&&!d.order&&d.roles.join()==='0,1,2'&&d.routes[0]===(reverse?2:1))
}
function beginPair(){
  spot=true
  const reverse=Boolean((Number(group)-1)%2)!==Boolean(answers.length)
  state=begin(mirrorDeck(reverse),trialTool)
  for(const a of [2,2,2,0,2,0])state=choose(state,a)
  play()
  $('message').textContent='你會怎麼滑？為什麼？'
  $('mission').insertAdjacentHTML('afterend','<div id="question">你會怎麼滑？為什麼？</div>')
}
function recordPair(a){
  $('question').remove()
  answers.push({reverse:state.d.routes[0]===2,a})
  if(answers.length===1){
    panel('已記下第一張的選擇','<p>你會怎麼滑？為什麼？</p><button class="primary" id="continue">看第二張</button>')
    $('continue').onclick=()=>dialog.close()
    dialog.addEventListener('close',beginPair,{once:true})
    return
  }
  spot=false
  const verdict=answers.map(({reverse,a},i)=>{
    const saves=reverse?a===2:a===0
    return '<div class="entry">第 '+(i+1)+' 張 · '+(reverse?'檔案室':'行政部')+'　'+arrows[a]+labels[a]+'<br>'+
      (a===1?'上滑又多了 5 分，這局無法完成。':saves?'保留了送整批件的機會。':'已錯過送整批件的機會。')+'</div>'
  }).join('')
  $('play').hidden=true
  $('past').hidden=true
  $('report').hidden=false
  $('report').innerHTML='<section class="review"><h3>兩次選擇</h3>'+verdict+'<p>只能約一位。合約明天要 8 分，整批正本要 16 分。請人送合約、正本延期，明天共 30 分。換成送正本、合約延期，就能壓到 22 分。</p><button id="backToGame" class="primary">回到遊戲</button></section>'
  $('backToGame').onclick=()=>location.replace(root+'proposal/')
}
function react(a){
  if(a===mood)return
  mood=a
  card.querySelector('.face').innerHTML=expression(moves[a]||description(state).mood)
  if(a===null){
    delete card.dataset.move
    status(state)
  }else{
    card.dataset.move=moves[a]
    const next=preview(state,a)
    status(next)
    card.querySelector('.stamp').textContent=labels[a]
  }
}
function decide(a){
  if(locked||drag||dialog.open||!state||!current(state)||$('play').hidden)return
  locked=true
  $('feedback').hidden=true
  react(a)
  sound.cue(moves[a])
  const x=a-1, duration=reduced.matches?50:222
  const motion=card.animate?.([{transform:card.style.transform||'none',opacity:1,offset:.18},
    {transform:x?'translateX('+x*122+'%) rotate('+x*21+'deg)':'translateY(-103%) rotate(7deg) scale(.52)',opacity:0}],
    {duration,fill:'both',easing:'ease-in'})
  setTimeout(()=>{
    motion?.cancel()
    locked=false
    if(spot){recordPair(a);return}
    state=choose(state,a)
    if(!current(state)){showReport();sound.cue('finish');return}
    draw()
    const e=state.log.at(-1)
    const reply=(e.card==='meeting'&&info(state)!==null)?message(state):(e.tool?tools[e.tool]+' · ':'')+(e.card==='mail'&&state.read?message(state):recap(state,e))
    $('feedback').textContent=reply
    $('feedback').hidden=false
    clearTimeout(timer)
    timer=setTimeout(()=>$('feedback').hidden=true,e.card==='mail'||e.card==='meeting'&&info(state)!==null?1950:820)
    $('message').textContent=reply+'。'+$('message').textContent
  },duration)
}
function cancel(){
  if(!drag)return
  drag=null
  card.classList.remove('dragging')
  card.classList.add('returning')
  card.style.transform=''
  react(null)
}
function action(e){
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  const i=moves.indexOf(gesture(x,y,drag.width))
  return i<0?null:i
}
card.onpointerdown=e=>{
  if(locked||drag||e.button!==0||!e.isPrimary)return
  $('feedback').hidden=true
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,width:card.offsetWidth}
  card.setPointerCapture(e.pointerId)
  card.classList.remove('returning')
  card.classList.add('dragging')
}
card.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  card.style.transform='translate('+x+'px,'+y+'px) rotate('+x*.054+'deg)'
  react(action(e))
}
card.onpointerup=e=>{
  if(e.pointerId!==drag?.id)return
  const a=action(e)
  if(a===null)return cancel()
  drag=null
  card.classList.remove('dragging')
  decide(a)
}
card.onlostpointercapture=card.onpointercancel=e=>{if(e.pointerId===drag?.id)cancel()}
window.addEventListener('blur',cancel)
window.addEventListener('keydown',e=>{
  if(e.key==='Escape')return cancel()
  const a=['ArrowLeft','ArrowUp','ArrowRight'].indexOf(e.key)
  if(a===-1||dialog.open||$('play').hidden||e.ctrlKey||e.altKey||e.metaKey)return
  e.preventDefault()
  if(!e.repeat)decide(a)
})
$('controls').innerHTML=moves.map((m,i)=>'<button class="'+m+'"><span>'+icon(i===2?'heart':m)+'</span><b>'+labels[i]+'</b><small></small></button>').join('')
for(const [a,b] of [...$('controls').children].entries())b.onclick=()=>decide(a)
async function load(){
  try{
    const res=await fetch(root+'content.json')
    if(!res.ok)throw Error('資料載入失敗')
    data=await res.json()
    const day=['first','mirror'].includes(params.get('case'))?mirrorDeck(params.get('case')==='mirror'):deal()
    $('cast').innerHTML=['coffee','slide8','cat'].map((k,i)=>{
      const art=actor(cards[k][1],cards[k][2])
      return '<div>'+(i?art.replace(/<defs>[\s\S]*?<\/defs>/,''):art)+'</div>'
    }).join('')
    $('consentArea').innerHTML=consent
    attachConsent('consentArea')
    $('start').onclick=()=>openDay(day)
    $('welcome').hidden=false
    $('loading').hidden=true
  }catch(error){
    console.error(error)
    $('loading').innerHTML='今天的工作還沒送到。<button class="primary" id="retry">再試一次</button>'
    $('retry').onclick=load
  }
}
load()
