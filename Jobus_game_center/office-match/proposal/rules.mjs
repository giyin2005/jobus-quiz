// 客戶提案日 V3.3. Indices match the independent replay script.
// [minutes before 18:00, tomorrow's existing work, personal delivery cost].
export const cfg = [[30,0,16],[45,12,16],[45,0,16],[55,20,24],[50,0,32]]
// [contract, original]. Magnitude = deferral cost. Negative = missing stamp.
export const cases = [[8,-8],[-8,8],[8,16],[16,8],[-8,16],[16,-8]]
export const parties = ['coffee','cat','calendar','cake','host']
const people = [0,1,2,3,4]
const destinations = [1,2,2,1,2,1] // 1 contract, 2 original, 3 both
const files = ['contract','original']
const tomorrowLimit = 22
export const totalWeight = 6220800
const sceneWeight = totalWeight / cfg.length

function combinations(pool,n){
  if(!n) return [[]]
  return pool.flatMap((x,i)=>combinations(pool.slice(i+1),n-1).map(t=>[x,...t]))
}
function orders(pool){
  if(!pool.length) return [[]]
  return pool.flatMap(x=>orders(pool.filter(y=>y!==x)).map(t=>[x,...t]))
}

// Enumerate each distinct deal once. Ordering and integer weights are stable,
// so the audit ID also serves as a reproducible fixture for local tests.
let population, cumulative
export function decks(){
  if(population) return population
  const rows=[], ends=[]
  let total=0
  for(let s=0;s<cfg.length;s++){
    const available=s===3?[2,3]:s===4?[4,5]:[0,1,2,3,4,5]
    for(const f of available) for(const v of [8,9]) for(const order of [0,1])
      for(const info of s===4?[0,1]:[0]){
        const paired=s<2 && (f===2 || f===3)
        const documentShare=s<2?(paired?3:12):available.length
        const weight=sceneWeight/documentShare/2/2/(s===4?2:1)
        function add(roles,routes,w){
          if(!Number.isSafeInteger(w) || w<=0) throw Error('牌組權重有誤')
          rows.push(Object.freeze({id:rows.length,s,f,v,order,info,
            roles:Object.freeze(roles),routes:Object.freeze(routes),w,k:routes.filter(Boolean).length}))
          total+=w
          ends.push(total)
        }
        if(s===2 || s===3){
          // C draws any three. D includes the truck and two ordinary coworkers.
          const sets=s===2?combinations(people,3):combinations(people.slice(0,4),2).map(pair=>[...pair,4])
          for(const group of sets) for(const roles of orders(group)){
            function visit(routes,w){
              if(routes.length===3) return add(roles,routes,w)
              if(roles[routes.length]!==4){
                for(const route of [0,1,2]) visit([...routes,route],w/3)
              }else if(s===3) visit([...routes,3],w)
              else{
                visit([...routes,0],2*w/3)
                visit([...routes,3],w/3)
              }
            }
            visit([],weight/sets.length/6)
          }
          continue
        }
        const pool=s===1?[0,1,2,3]:s===4 && info===1?[2,3]:[0,1]
        if(paired){
          const pairs=combinations(pool,2)
          for(const pair of pairs) for(const other of people.filter(r=>!pair.includes(r)))
            for(const swap of [0,1]) for(const roles of orders([...pair,other])){
              const routes=roles.map(r=>r===other?0:r===pair[swap]?1:2)
              add(roles,routes,weight/pairs.length/3/2/6)
            }
        }else{
          for(const k of [1,2]){
            const chosen=combinations(pool,k)
            const share=weight*(k===1?3:1)/4/chosen.length
            for(const valid of chosen){
              const fills=combinations(people.filter(r=>!valid.includes(r)),3-k)
              for(const fill of fills) for(const roles of orders([...valid,...fill]))
                add(roles,roles.map(r=>valid.includes(r)?destinations[f]:0),share/fills.length/6)
            }
          }
        }
      }
    if(total!==(s+1)*sceneWeight) throw Error('開局機率有誤')
  }
  population=Object.freeze(rows)
  cumulative=ends
  return population
}
export function deal(random=Math.random,exclude=-1){
  const rows=decks()
  const skip=Number.isInteger(exclude) && exclude>=0 && exclude<cfg.length
  let ticket=Math.floor(random()*(totalWeight-(skip?sceneWeight:0)))
  if(skip && ticket>=exclude*sceneWeight) ticket+=sceneWeight
  let lo=0, hi=rows.length-1
  while(lo<hi){
    const mid=(lo+hi)>>1
    if(cumulative[mid]<=ticket) lo=mid+1
    else hi=mid
  }
  return rows[lo]
}

// 0 left, 1 up, 2 right. [minutes spent, energy change, approval change, tomorrow].
export const effects = {
  report:       [[0,1,-26,0],[0,-3,-18,12],[5,-6,15,0]],
  bill:         [[0,-3,-25,0],[0,-2,-18,16],[5,-8,15,0]],
  finance:      [[0,1,-6,0],[0,0,-4,7],[7,-5,3,0]],
  slide8:       [[0,3,-3,0],[0,2,0,6],[6,-5,5,0]],
  slide9:       [[0,3,-3,0],[0,1,0,9],[9,-9,3,0]],
  slide10:      [[0,3,-4,0],[0,0,0,4],[4,-4,6,0]],
  mail:         [[0,0,0,0],[0,0,0,2],[2,0,0,0]],
  meeting:      [[0,6,-3,0],[0,0,0,15],[15,-12,6,0]],
  agent:        [[0,1,-8,0],[0,0,-5,0],[3,-2,3,0]],
  practice:     [[0,2,0,0],[0,1,0,5],[5,-3,4,0]],
  personalNotes:[[0,1,-4,4],[0,0,0,2],[2,-1,2,0]],
  agentNotes:   [[0,1,-4,14],[0,0,0,12],[2,-1,2,10]],
  noNotes:      [[0,1,0,0],[0,0,0,0],[0,0,0,0]],
  coffee:       [[0,-3,0,0],[0,0,0,5],[1,23,0,2]],
  cat:          [[0,-1,-3,0],[0,1,0,5],[1,15,5,2]],
  calendar:     [[0,0,-11,0],[0,4,5,5],[4,-7,0,0]],
  cake:         [[0,2,-8,0],[0,4,4,6],[4,-10,1,0]],
  host:         [[0,5,-2,0],[0,0,0,23],[12,-15,7,0]]
}

export function begin(d,tool=0){
  const [time,debt]=cfg[d.s]
  return {d,tool,deck:['report','bill','slide8','mail','meeting',...d.roles.map(r=>parties[r]),
      files[d.order],files[1-d.order],'a-zhe','notes'],
    time,spirit:80,boss:60,debt,data:['',''],slide:0,read:false,meeting:null,
    ask:false,own:false,quoted:false,reserved:0,helper:null,docs:[-1,-1],bookedDocs:[false,false],
    used:false,count:[0,0,0],log:[],failure:null}
}
export const current = state=>state.deck[state.log.length]
export const info = state=>state.d.s===4 && (state.read || state.meeting!==null) ? state.d.info : null
const clip = n=>Math.max(0,Math.min(100,n))

// A reservation stays committed even if a later document is declined.
function blocked(s,f,mode,meeting,person,route){
  if(!route) return '這位同事今天不順路'
  if(s===4 && meeting!==mode*2) return '報價方式不符合外點交接通知'
  if(person===4){
    if(s===4) return '器材車今天不跑外點'
    if(cases[f].some(cost=>cost<0)) return '有文件缺章，兩箱不能一起載'
  }else{
    if(person>=2 && meeting!==2) return '會後交接要本人開完會'
    if(cases[f][route-1]<0) return '這份文件缺章，今天只能本人送'
  }
  return ''
}
export function offer(state){
  const person=parties.indexOf(current(state))
  if(person<0) return null
  const {d}=state, slot=d.roles.indexOf(person), route=d.routes[slot]
  const reason=state.reserved?'已經約好交接，不能換人':
    blocked(d.s,d.f,info(state),state.meeting,person,route)
  return {slot,person,route,eligible:!reason,reason}
}

function cost(state,card,a,slot){
  const file=files.indexOf(card)
  let e
  if(file!==-1){
    if(a===0) e=[0,1,-6,20]
    else if(a===1) e=[0,0,0,Math.abs(cases[state.d.f][file])]
    else e=(state.reserved & (1<<file))?[0,0,3,0]:[cfg[state.d.s][2],-12,3,0]
  }else{
    let key=card
    if(card==='a-zhe') key=state.ask?'agent':'practice'
    if(card==='notes') key=!state.quoted?'noNotes':state.own?'personalNotes':'agentNotes'
    e=[...effects[key][a]]
    if(card==='finance'){
      const n=state.data.filter(value=>value==='pending').length
      e=e.map(x=>x*n)
    }
    if(a===2 && slot===0 && card!=='host') e[0]++
  }
  let tool=0
  if(a===2 && !state.used){
    if(state.tool===1 && card==='slide9'){ e[0]-=3; tool=1 }
    if(state.tool===2 && e[0]<=5){ e[1]+=6; tool=2 }
  }
  return {e,tool}
}
export function actionCost(state,a){
  const card=current(state)
  if(!card || ![0,1,2].includes(a)) return null
  return cost(state,card,a,offer(state)?.slot??-1).e
}
export function preview(state,a){
  const card=current(state)
  if(!card || ![0,1,2].includes(a)) return null
  const visit=offer(state)
  const slot=visit?.slot??-1, route=visit?.route??0
  const {e,tool}=cost(state,card,a,slot)
  const time=state.time-e[0], debt=state.debt+e[3]
  const spirit=clip(state.spirit+e[1]), boss=clip(state.boss+e[2])
  const delta=[e[0],spirit-state.spirit,boss-state.boss,e[3]]
  return {card,a,slot,route,tool,delta,time,spirit,boss,debt,booked:a===2 && !!visit?.eligible}
}

export function choose(state,a,track=true){
  const event=preview(state,a)
  if(!event) return state
  const {card,time,spirit,boss,debt}=event
  const count=state.count.slice()
  count[a]++
  const next={...state,time,spirit,boss,debt,count,
    used:state.used || !!event.tool,log:[...state.log,event]}
  function insertAfter(target,extra){
    next.deck=state.deck.slice()
    next.deck.splice(next.deck.indexOf(target)+1,0,extra)
  }
  if(card==='report' || card==='bill'){
    next.data=state.data.slice()
    next.data[card==='report'?0:1]=['pending','later','ok'][a]
    if(card==='bill' && next.data.includes('pending')) insertAfter('bill','finance')
  }else if(card==='finance'){
    next.data=state.data.map(x=>x==='pending'?['missing','later','ok'][a]:x)
  }else if(card.startsWith('slide') && a===2){
    next.slide=Number(card.slice(5))
    if(next.slide===8) insertAfter('mail','slide9')
    if(next.slide===9) insertAfter(files[state.d.order],'slide10')
  }else if(card==='mail'){
    next.read=a===2
  }else if(card==='meeting'){
    next.meeting=a
    next.ask=a===0
    next.own=next.quoted=a===2
  }else if(card==='a-zhe' && state.ask){
    next.quoted=a===2
  }else if(event.booked){
    next.reserved=event.route
    next.helper=card
  }else if(card==='contract' || card==='original'){
    const i=files.indexOf(card)
    next.docs=state.docs.slice()
    next.docs[i]=a
    if(a===2 && (state.reserved & (1<<i))){
      next.bookedDocs=state.bookedDocs.slice()
      next.bookedDocs[i]=true
    }
  }
  if(track && !next.failure){
    const reason=impossible(next)
    if(reason) next.failure={index:state.log.length,card,reason}
  }
  return next
}

// A public prefix contains the scene, document pair, known E mode and ONLY
// the coworkers already on screen (including the current one). The order of
// the two documents and the customer's version are independent of routes.
function prefixKey(d,mode,seen){
  let key=(d.s*cases.length+d.f)*2+mode
  for(let i=0;i<3;i++) key=key*21+(i<seen?1+d.roles[i]*4+d.routes[i]:0)
  return key
}

// At most one reservation is allowed. A union of reachable single offers is
// therefore exact: every entry has a compatible deal, and other requests can
// all be declined for zero time and debt. For the same destination and debt,
// only the quickest offer can affect feasibility. Never use the true suffix.
let publicOffers
function offersByPrefix(){
  if(publicOffers) return publicOffers
  const table=new Map()
  for(const d of decks()){
    if(d.order!==0 || d.v!==8) continue
    for(let seen=0;seen<=3;seen++){
      const key=prefixKey(d,d.info,seen)
      let row=table.get(key)
      if(!row){ row=[[],[]]; table.set(key,row) }
      for(let i=Math.max(0,seen-1);i<3;i++){
        const r=d.roles[i], route=d.routes[i]
        if(!route) continue
        const e=effects[parties[r]][2]
        const time=e[0]+Number(i===0 && r!==4)
        for(const m of [0,1]){
          if(blocked(d.s,d.f,d.info,2*m,r,route)) continue
          const found=row[m].find(x=>x.route===route && x.debt===e[3])
          if(!found) row[m].push({route,time,debt:e[3]})
          else found.time=Math.min(found.time,time)
        }
      }
    }
  }
  publicOffers=table
  return table
}

// Rejecting a document costs 20 tomorrow, never better than postponing it.
// Self-deliveries cost the same, so use any available trips on larger batches.
function documentsFit(state,route,time,room){
  if(time<0 || room<0) return false
  const sheet=cases[state.d.f], trip=cfg[state.d.s][2]
  const a=state.docs[0]===-1 && !(route&1)?Math.abs(sheet[0]):0
  const b=state.docs[1]===-1 && !(route&2)?Math.abs(sheet[1]):0
  return room>=(time>=2*trip?0:time>=trip?Math.min(a,b):a+b)
}
function finishFits(state,meeting,route,time,room){
  // Declining notes is dominated by deferral. Delegation always adds 10.
  if(!current(state)) return time>=0 && room>=0
  const notes=effects[meeting===2?'personalNotes':'agentNotes']
  return documentsFit(state,route,time,room-notes[1][3]) ||
    documentsFit(state,route,time-notes[2][0],room-notes[2][3])
}
function feasible(state,meeting,time,room){
  if(meeting===0 && !state.quoted) time-=effects.agent[2][0]
  if(meeting===2 && state.meeting===null) time-=effects.meeting[2][0]
  if(time<0) return false
  if(finishFits(state,meeting,state.reserved,time,room)) return true
  const sinceMeeting=state.log.length-state.deck.indexOf('meeting')
  if(state.reserved || sinceMeeting>3) return false
  // Before E is read or the meeting is committed, either notice remains
  // possible. Reading is optional and cannot improve existential feasibility.
  const mode=state.d.s===4?(info(state)??meeting/2):0
  const key=prefixKey(state.d,mode,Math.max(0,sinceMeeting))
  const offers=offersByPrefix().get(key)?.[meeting/2] || []
  return offers.some(o=>finishFits(state,meeting,o.route,time-o.time,room-o.debt))
}

function impossible(state){
  const {d,time,debt,data,deck,log,slide,meeting,quoted}=state
  const missing=data.findIndex(x=>x==='later' || x==='missing')
  if(missing>=0) return (missing===0?'營收':'成本')+(data[missing]==='later'?'已延到明天':'已錯過最後一次補件')
  if(!slide && log.length>deck.indexOf('slide8')) return '寄件匣空白，今天沒有下一版了'
  if(slide>d.v || (slide===8 && d.v===9 && log.length>deck.indexOf('slide9')))
    return `寄件匣是 V${slide}，客戶指定 V${d.v}`
  if(meeting===1) return '報價會議已改到明天'
  if(meeting===0 && !quoted && log.length>deck.indexOf('a-zhe')) return '已錯過今天最後一次核對報價'
  if(d.s===4 && meeting!==null && meeting!==2*info(state)) return '報價方式與外點交接通知不符'
  if(time<0) return `已經加班 ${-time} 分鐘`
  if(debt>tomorrowLimit) return `留到明天 ${debt}／${tomorrowLimit} 分鐘`

  // Only time and tomorrow's workload affect feasibility. A direct check
  // beats leaving a new item for finance. A required slide must be accepted.
  let available=time
  for(const value of data){
    if(!value) available-=effects.report[2][0]
    if(value==='pending') available-=effects.finance[2][0]
  }
  if(!slide) available-=effects.slide8[2][0]
  if(d.v===9 && slide<9) available-=state.tool===1 && !state.used?6:effects.slide9[2][0]
  const room=tomorrowLimit-debt
  if((meeting===null || meeting===0) && feasible(state,0,available,room)) return ''
  if((meeting===null || meeting===2) && feasible(state,2,available,room)) return ''
  return '剩餘時間和明天的額度已不足以完成目標'
}
export function hint(state){
  const reason=state.failure?.reason || impossible(state)
  if(reason) return {possible:false,reason}
  const waiting=!state.reserved && state.log.length<=state.deck.indexOf('meeting')+3
  return {possible:true,reason:waiting?'還要等交接資訊':''}
}

function titleOf(state,win){
  const {count,boss,spirit,time,debt,log}=state
  if(debt>=60 || count[1]>=7) return 'debt'
  if(boss<35 || count[0]>=10) return 'cold'
  if(count[2]>=9) return 'love'
  if(spirit<30) return 'burnout'
  if(win && log[0].a===2 && log[1].a===2 && spirit>=65 && boss>=80) return 'keeper'
  return time<0?'awkward':'escape'
}
function highlightOf(state,win){
  const {log}=state
  if(!win){
    let failure=state.failure
    // Audits can skip live hints. If a recap is requested, reconstruct the
    // first public failure, not the first dead end in the actual hidden deal.
    if(!failure){
      let replay=begin(state.d,state.tool)
      for(const {a} of log){
        replay=choose(replay,a)
        if(replay.failure){ failure=replay.failure; break }
      }
    }
    if(failure) return [log[failure.index],failure.reason]
  }else{
    if(state.bookedDocs.some(Boolean)){
      const labels=['合約','正本'].filter((_,i)=>state.bookedDocs[i])
      return [log.find(e=>e.card===state.helper),`順路幫你送了${labels.join('和')}`]
    }
    const fixed=log.find(e=>e.card==='finance' && e.a===2)
    if(fixed) return [fixed,'下班前把缺的資料補齊了']
    if(state.ask) return [log.find(e=>e.card==='a-zhe'),'阿哲幫你核對了報價']
    const saved=log.find(e=>e.card===(state.d.v===8?'slide9':'slide10') && e.a!==2)
    if(saved) return [saved,`保住了客戶指定的 V${state.d.v}`]
  }
  return [log[0],'今天的第一件工作']
}
export function result(state){
  if(current(state)) return null
  const {time,debt,data,quoted,slide,d}=state
  const missing=[], messages=[]
  if(data[0]!=='ok'){ missing.push('營收未核對'); messages.push('報表小乖：營收那個零，明早再對一下？') }
  if(data[1]!=='ok'){ missing.push('成本未核對'); messages.push('核銷精靈：成本那欄還沒核喔。') }
  if(!quoted){ missing.push('報價未確認'); messages.push('客戶：報價明早能確認嗎？') }
  if(!slide){ missing.push('寄件匣空白'); messages.push('簡報寶寶：寄件匣裡怎麼沒人？') }
  else if(slide!==d.v){
    missing.push(`寄件匣是 V${slide}，客戶指定 V${d.v}`)
    messages.push(`簡報寶寶：這份是 V${slide}，客戶要的是 V${d.v}。`)
  }
  if(time<0) missing.push(`加班 ${-time} 分鐘`)
  if(debt>tomorrowLimit) missing.push(`留到明天 ${debt}／${tomorrowLimit} 分鐘`)
  if(debt>0) messages.push(`行事曆：明天已排了 ${debt} 分鐘的工作。`)
  const sent=!!slide && quoted && data.every(x=>x==='ok')
  const win=missing.length===0, title=titleOf(state,win)
  const mins=18*60+Math.max(0,-time)
  const clock=Math.floor(mins/60)+':'+String(mins%60).padStart(2,'0')
  let recap
  return {win,clock,title,sent,missing,messages,
    get highlight(){ return (recap??=highlightOf(state,win))[0] },
    get reason(){ return (recap??=highlightOf(state,win))[1] }}
}
