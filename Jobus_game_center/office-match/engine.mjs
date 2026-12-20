export const moves = ['reject','defer','accept']
export const stats = ['time','energy','boss','debt']
export const endings = ['angel','ufo','debt','cold','love','burnout','keeper','awkward','escape']
export const baseCount = 12
const maxChain = 3
const clamp = n => Math.max(0, Math.min(100,n))
const word = s => typeof s==='string' && s.trim().length>0
const ensure = (valid, field) => { if(!valid) throw Error('內容有誤：'+field) }

export function validate(data) {
  ensure(['0.1','0.2'].includes(data?.version) && Array.isArray(data.cards),'version/cards')
  const ids = new Set()
  for(const c of data.cards){
    ensure(/^[a-z][a-z0-9]*$/.test(c.id) && !ids.has(c.id),c.id)
    ids.add(c.id)
    ensure(['name','tag','kind','quote','mood','art'].every(k=>word(c[k])),c.id)
    const a=data.art?.[c.art]
    ensure(/^[a-z]+$/.test(c.art) && a && Array.isArray(a.face) && a.face.length===4 &&
      a.face.every(Number.isFinite) && a.face[3]>0 && word(a.shade),c.art)
    for(const k of moves){
      const effect=c[k]
      ensure(word(effect?.reply) && stats.every(s=>Number.isInteger(effect[s])) &&
        effect.debt>=0 && effect.time>=0 && (k==='accept' || (!effect.next && effect.time===0)),c.id+'/'+k)
    }
  }
  for(const key of endings) ensure(data.endings?.[key]?.length===2 &&
    Array.isArray(data.endings[key]) && data.endings[key].every(word),key)
  const cards=Object.fromEntries(data.cards.map(c=>[c.id,c]))
  const pool=data.cards.filter(c=>c.kind!=='連鎖')
  const has=n=>pool.filter(c=>!c.rare && n(c)).length
  ensure(has(()=>true)>=baseCount && has(c=>c.urgent)>=3 && cards.report?.urgent &&
    has(c=>c.later && !c.urgent)>=2 && has(c=>c.accept.next && !c.urgent && !c.later)>=2 &&
    cards.ufo?.rare && cards.angel?.rare,'牌組')
  for(let c of data.cards) {
    const seen=new Set([c.id])
    while(c.accept.next){
      const next=cards[c.accept.next]
      ensure(next?.kind==='連鎖' && !seen.has(next.id) && word(c.accept.limitReply),c.id+'/next')
      seen.add(next.id)
      c=next
    }
  }
  return {...data,cards,pool}
}
function shuffled(cards,random) {
  const result=[...cards]
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
}
function dealBase(data,random){
  const pool=shuffled(data.pool.filter(c=>!c.rare),random)
  const deck=['report']
  function include(test,n) {
    deck.push(...pool.filter(c=>test(c) && !deck.includes(c.id)).slice(0,n).map(c=>c.id))
  }
  include(c=>c.urgent,2)
  include(c=>c.later,2)
  include(c=>c.accept.next,2)
  if(random()<.2) deck.push(random()<.5?'angel':'ufo')
  include(()=>true,baseCount-deck.length)
  return ['report',...shuffled(deck.slice(1),random)]
}
export function begin(data,random=Math.random){
  return newRound(data,{base:dealBase(data,random)})
}
export function newRound(data,{base,challenge,tool}={}){
  // Replay starts from the original 12, never from the expanded deck.
  const order=base ?? dealBase(data,Math.random)
  ensure(Array.isArray(order) && order.length===baseCount && new Set(order).size===baseCount &&
    order.every(id=>data.pool.some(c=>c.id===id)), '原始牌組')
  const hasPitch=order.includes('pitch')
  return {base:[...order],deck:[...order],log:[],chains:0,
    challenge:challenge==='urgent' || (challenge==='v9' && hasPitch) ? challenge : null,
    tool:tool==='tea' || (tool==='ppt' && hasPitch) ? tool : null,used:false,
    count:{accept:0,defer:0,reject:0},time:60,energy:80,boss:60,debt:0}
}
export const current = state => state.deck[state.log.length]
export function choose(data,state,move) {
  const id=current(state)
  if(!id || !moves.includes(move)) return state
  const effect=data.cards[id][move]
  const deck=[...state.deck], i=state.log.length
  const next=state.chains<maxChain ? effect.next : null
  if(next) deck.splice(i+2,0,next)
  let tool=null
  if(move==='accept' && !state.used){
    if(state.tool==='ppt' && id==='pitch9')tool='ppt'
    if(state.tool==='tea' && effect.time<=5)tool='tea'
  }
  const minutes=tool==='ppt'?6:effect.time
  const energy=effect.energy+(tool==='tea'?6:0)
  const after={time:state.time-minutes,energy:clamp(state.energy+energy),
    boss:clamp(state.boss+effect.boss),debt:state.debt+effect.debt}
  const changes=Object.fromEntries(stats.map(k=>[k,after[k]-state[k]]))
  const event={id,move,changes,reply:effect.next && !next ? effect.limitReply : effect.reply,next,tool}
  return {...state,...after,deck,used:state.used || !!tool,
    chains:state.chains+Number(Boolean(next)),log:[...state.log,event],
    count:{...state.count,[move]:state.count[move]+1}}
}
// Preview with the same costs, tool effects and chain limits as a real swipe.
export function challengeDetails(data,state,move=null){
  const projected=move ? choose(data,state,move) : state
  const {base,deck,time,log,energy,chains}=projected
  const upcoming=deck.slice(log.length)
  const urgentTotal=base.filter(id=>data.cards[id].urgent).length
  const played=log.filter(e=>data.cards[e.id].urgent)
  const urgentSent=played.filter(e=>e.move==='accept').length
  const missedUrgent=urgentSent<played.length
  const urgentMinutes=upcoming.reduce((sum,id)=>{
    const card=data.cards[id]
    return sum+(card.urgent ? card.accept.time : 0)
  },0)
  const tooLate=time<urgentMinutes

  const threshold=65
  const v8=log.find(e=>e.id==='pitch')
  const v9=log.find(e=>e.id==='pitch9')
  const v9Accepted=v9?.move==='accept'
  const v9Pending=upcoming.includes('pitch9')
  let v9Failure=null
  if(v8 && v8.move!=='accept') v9Failure='missed-v8'
  else if(v9 && !v9Accepted) v9Failure='missed-v9'
  // V9 can take the final chain slot. Low energy can recover until the last card.
  else if(!v9 && !v9Pending && chains>=maxChain && base.includes('pitch')) v9Failure='chain-limit'
  else if(v9Accepted && !current(projected) && energy<threshold) v9Failure='energy'
  return {time,urgentTotal,urgentSent,urgentMinutes,missedUrgent,tooLate,
    energy,threshold,v9Accepted,v9Pending,v9Failure}
}
export function challengeStatus(data,state){
  const finished=!current(state)
  if(state.challenge==='urgent'){
    const {urgentTotal,urgentSent,missedUrgent,tooLate}=challengeDetails(data,state)
    const failed=missedUrgent || tooLate
    const status=missedUrgent?'漏了急件':state.time<0?'已加班':tooLate?'時間不足':'準時'
    return {done:finished && !failed && urgentSent===urgentTotal,failed,label:`急件 ${urgentSent}/${urgentTotal}・${status}`}
  }
  if(state.challenge==='v9'){
    const {v9Accepted,v9Pending,v9Failure,energy,threshold}=challengeDetails(data,state)
    const failed=!!v9Failure
    const status=v9Accepted?'已交 V9':failed?'錯過 V9':v9Pending?'等交 V9':'先接 V8'
    return {done:finished && v9Accepted && !failed,failed,label:`${status}・精神 ${energy}/${threshold}`}
  }
  return {done:false,failed:false,label:''}
}
export function result(data,state){
  if(current(state)) return null
  const {log,time,boss,energy,debt,count}=state
  const took=id=>log.some(e=>e.id===id && e.move==='accept')
  const missed=log.some(e=>data.cards[e.id].urgent && e.move!=='accept')
  let title
  if(took('angel')) title='angel'
  else if(took('ufo')) title='ufo'
  else if(debt>=60 || count.defer>=7) title='debt'
  else if(boss<35 || count.reject>=10) title='cold'
  else if(count.accept>=9) title='love'
  else if(energy<30) title='burnout'
  else if(!missed && time>=0 && boss>=80 && energy>=65 && debt<=22) title='keeper'
  else if(time<0) title='awkward'
  else title='escape'
  const priority=e=>{
    const c=data.cards[e.id]
    if(c.rare && e.move==='accept') return 1000
    return (c.kind==='連鎖'?100:c.kind==='超現實'?75:c.kind==='浮誇'?50:0)+
      Math.abs(e.changes.time)+e.changes.debt
  }
  const highlight=log.reduce((a,b)=>priority(a)>priority(b)?a:b)
  const mins=18*60+Math.max(0,-time)
  return {title,highlight,clock:Math.floor(mins/60)+':'+String(mins%60).padStart(2,'0')}
}
// A diagonal dead zone keeps the move stable on release.
export function gesture(x,y,width){
  const threshold=Math.min(84,Math.max(52,width*.19))
  if(Math.abs(x)>=threshold && Math.abs(x)>Math.abs(y)*1.28) return x<0?'reject':'accept'
  if(-y>=threshold && -y>Math.abs(x)*1.28) return 'defer'
  return null
}

// Explain the title already selected by result, independently of the challenge.
export function titleReason(data,state,title){
  const {count,boss,energy,debt,time,log}=state
  switch(title){
    case 'angel': return '你聽了離職小天使的話，寄出離職信'
    case 'ufo': return '你答應外星總部，去火星跑業務'
    case 'debt':
      if(count.defer<7) return `留到明天的工作累積了 ${debt} 分鐘`
      if(debt<60) return `你選了 ${count.defer} 次「明天再做」`
      return `${count.defer} 次「明天再做」，留到明天 ${debt} 分鐘`
    case 'cold':
      if(count.reject<10) return `主管好感剩 ${boss}，低於 35`
      if(boss>=35) return `你說了 ${count.reject} 次「先不接」`
      return `${count.reject} 次「先不接」，主管好感剩 ${boss}`
    case 'love': return `你說了 ${count.accept} 次「我來做」`
    case 'burnout': return `精神值只剩 ${energy}，低於 30`
    case 'keeper': return `急件全交，準時下班，主管好感 ${boss}`
    case 'awkward': return `工作花了 ${60-time} 分鐘，加班 ${-time} 分鐘`
    case 'escape': {
      const missed=log.filter(e=>data.cards[e.id].urgent && e.move!=='accept').length
      if(missed) return `準時下班，還有 ${missed} 件急件沒交`
      if(boss<80) return `準時下班，主管好感 ${boss}，未滿 80`
      if(energy<65) return `準時下班，精神值 ${energy}，未滿 65`
      return `留到明天 ${debt} 分鐘，超過 22 分鐘`
    }
    default: return ''
  }
}
