export const moves = ['reject','defer','accept']
export const stats = ['time','energy','boss','debt']
export const endings = ['angel','ufo','debt','cold','love','burnout','keeper','awkward','escape']
export const baseCount = 12
const maxChain = 3
const clamp = n => Math.max(0, Math.min(100,n))
const word = s => typeof s==='string' && s.trim().length>0
const ensure = (valid, field) => { if(!valid) throw Error('內容有誤：'+field) }

export function validate(data) {
  ensure(data?.version==='0.1' && Array.isArray(data.cards),'version/cards')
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
export function begin(data,random=Math.random){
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
  return {deck:['report',...shuffled(deck.slice(1),random)],log:[],chains:0,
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
  const after={time:state.time-effect.time,energy:clamp(state.energy+effect.energy),
    boss:clamp(state.boss+effect.boss),debt:state.debt+effect.debt}
  const changes=Object.fromEntries(stats.map(k=>[k,after[k]-state[k]]))
  const event={id,move,changes,reply:effect.next && !next ? effect.limitReply : effect.reply,next}
  return {...after,deck,chains:state.chains+Number(Boolean(next)),log:[...state.log,event],
    count:{...state.count,[move]:state.count[move]+1}}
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
