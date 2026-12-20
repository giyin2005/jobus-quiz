import {loadAudit} from './audit-input.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  actionCost,begin,cases,cfg,choose,current,deal,decks,hint,info,offer,preview,result,totalWeight
} from '../../Jobus_game_center/office-match/proposal/rules.mjs'

const rows=decks()
const directions=[0,1,2]
function play(id,actions,tool=0,track=true){
  let s=begin(rows[id],tool)
  for(const a of actions){
    assert.ok(current(s),'no extra move after settlement')
    s=choose(s,Number(a),track)
  }
  return s
}
function visible(s){
  return {card:current(s),info:info(s),offer:offer(s),hint:hint(s),failure:s.failure,
    previews:directions.map(a=>preview(s,a))}
}

test('42,624 distinct deals have exact integer weights and each draw interval selects its deal',()=>{
  assert.equal(rows.length,42624)
  assert.equal(totalWeight,6220800)
  const seen=new Set(), count=cfg.map(()=>0), scene=cfg.map(()=>0)
  const weights=cfg.map(()=>cases.map(()=>0))
  let total=0
  for(const d of rows){
    const {s,f,v,order,info,roles,routes,w}=d
    assert.equal(new Set(roles).size,3)
    seen.add([s,f,v,order,info,...roles,...routes].join())
    assert.ok(Number.isSafeInteger(w) && w>0)
    assert.equal(deal(()=>(total+.25)/totalWeight),d)
    total+=w
    assert.equal(deal(()=>(total-.25)/totalWeight),d)
    count[s]++
    scene[s]+=w
    weights[s][f]+=w
  }
  assert.equal(seen.size,rows.length)
  assert.deepEqual(count,[1728,5760,31104,2592,1440])
  assert.deepEqual(scene,[1244160,1244160,1244160,1244160,1244160])
  assert.equal(total,totalWeight)
  const ab=[1,1,4,4,1,1]
  assert.deepEqual(weights.map(row=>row.map(w=>w*60/total)),[
    ab,ab,[2,2,2,2,2,2],[0,0,6,6,0,0],[0,0,0,0,6,6]
  ])
  for(let s=0;s<5;s++){
    const draws=Array.from({length:4},(_,i)=>deal(()=>(i+.5)/4,s).s)
    assert.deepEqual(draws,[0,1,2,3,4].filter(x=>x!==s))
  }
})

test('first-day exact ledger and replay reset, no accidental commitment on preview or after settlement',()=>{
  const a=begin(rows[186])
  assert.deepEqual([a.time,a.spirit,a.boss,a.debt],[30,80,60,0])
  const snapshot=structuredClone(a)
  assert.equal(choose(a,null),a)
  assert.equal(preview(a,-1),null)
  for(const move of directions) assert.deepEqual(preview(a,move),choose(a,move).log[0])
  const s=play(186,'22202020020121')
  assert.deepEqual(s.count,[5,2,7])
  assert.deepEqual([s.time,s.spirit,s.boss,s.debt],[0,83,86,22])
  assert.deepEqual(s.bookedDocs,[true,false])
  const r=result(s)
  assert.deepEqual([r.win,r.sent,r.clock,r.title,r.highlight.card],[true,true,'18:00','keeper','coffee'])
  assert.deepEqual(r.missing,[])
  assert.equal(r.messages.length,1)
  assert.equal(choose(s,2),s)
  assert.equal(preview(s,2),null)
  assert.deepEqual(begin(s.d),a)
  assert.deepEqual(a,snapshot)
  const withPpt=begin(s.d,1)
  assert.deepEqual({...withPpt,tool:0},a)
  assert.ok(!withPpt.used && !withPpt.read && !withPpt.failure)
})

test('E cannot leak location by mail, meeting preview, hint or tool state',()=>{
  for(const tool of [0,1,2]){
    for(const prefix of ['','2','22','222','2220','22202','2221','22212']){
      const office=play(41545,prefix,tool), meeting=play(41636,prefix,tool)
      assert.equal(info(office),null)
      assert.deepEqual(visible(office),visible(meeting))
    }
  }
  assert.equal(info(play(41545,'2222')),0)
  assert.equal(info(play(41636,'2222')),1)
  const wrong=play(41545,'222022')
  assert.equal(info(wrong),0)
  assert.equal(wrong.failure.card,'meeting')
  assert.match(wrong.failure.reason,/交接通知/)
  assert.equal(offer(wrong).eligible,false)
  assert.equal(play(41636,'222022').failure,null)
  assert.equal(info(begin(wrong.d)),null)
})

test('a hidden third coworker may still help until their route is actually public',()=>{
  // These deals differ only in the final route. The real dead end on #187
  // occurs before that route is visible, and must not be disclosed early.
  const a=play(187,'2220200'), b=play(259,'2220200')
  assert.equal(current(a),'cake')
  assert.equal(hint(a).possible,true)
  assert.deepEqual(visible(a),visible(b))
  const noRoute=choose(a,0), route=choose(b,0)
  assert.equal(hint(noRoute).possible,false)
  assert.equal(noRoute.failure.index,7)
  assert.equal(hint(route).possible,true)
  assert.equal(offer(route).eligible,true)
  assert.equal(result(play(259,'22202000220121')).win,true)
  // If the first two have already exhausted the pool, the third cannot help.
  assert.equal(play(186,'2220200').failure.index,6)
})

test('the mirrored routes invert the correct first choice, with or without PPT',()=>{
  for(const tool of [0,1]){
    const ordinary=play(792,'222020',tool), batch=play(798,'222020',tool)
    assert.equal(offer(ordinary).route,1)
    assert.equal(offer(batch).route,2)
    assert.equal(offer(ordinary).eligible,true)
    assert.equal(offer(batch).eligible,true)
    assert.deepEqual(preview(ordinary,2).delta,preview(batch,2).delta)
    assert.equal(hint(choose(ordinary,2)).possible,false)
    assert.equal(hint(choose(ordinary,0)).possible,true)
    assert.equal(hint(choose(batch,2)).possible,true)
    assert.equal(hint(choose(batch,0)).possible,false)
    const bad=play(792,'22202020020121',tool)
    const late=play(792,'22202002010221',tool)
    const early=play(798,'22202020010221',tool)
    assert.deepEqual([bad.debt,late.debt,early.debt],[30,22,22])
    assert.deepEqual([bad.time,late.time,early.time],[3*tool,1+3*tool,3*tool])
    assert.deepEqual([bad,late,early].map(s=>result(s).win),[false,true,true])
    assert.equal(result(bad).highlight.card,'coffee')
  }
})

test('finance is one combined move, repairs only declined data, and does not squeeze out either slide',()=>{
  const both=play(186,'00')
  assert.equal(current(both),'finance')
  assert.deepEqual(directions.map(a=>actionCost(both,a)),[[0,2,-12,0],[0,0,-8,14],[14,-10,6,0]])
  assert.equal(choose(both,0).boss,0)
  assert.deepEqual(choose(both,1).data,['later','later'])
  assert.deepEqual(choose(both,2).data,['ok','ok'])
  assert.deepEqual(play(186,'102').data,['later','ok'])
  const full=play(186,'002202020020121')
  assert.deepEqual(full.deck,['report','bill','finance','slide8','mail','slide9','meeting','coffee',
    'cat','cake','contract','slide10','original','a-zhe','notes'])
  assert.equal(full.log.length,15)
  assert.equal(full.count.reduce((a,b)=>a+b),15)
  assert.equal(play(186,'220').deck.length,12)
  assert.equal(play(186,'22200').deck.length,13)
  const reverse=rows.find(d=>d.s===0 && d.f===0 && d.v===9 && d.order===1)
  assert.deepEqual(play(reverse.id,'22202').deck.slice(-5),['original','slide10','contract','a-zhe','notes'])
})

test('first eligible tool use includes a zero-minute booked delivery or confirmation',()=>{
  const ppt=play(186,'22202',1)
  assert.deepEqual(ppt.log.map(e=>e.tool),[0,0,0,0,1])
  assert.equal(ppt.log[4].delta[0],6)
  assert.equal(play(186,'22201',1).used,false)
  assert.equal(play(186,'22202',2).log[4].delta[0],9)
  const tea=play(186,'22',2)
  assert.equal(tea.spirit,72)
  assert.deepEqual(tea.log.map(e=>e.tool),[2,0])
  const truck=play(39407,'0022022002',2)
  assert.equal(truck.reserved,3)
  assert.equal(truck.used,false)
  assert.deepEqual(preview(truck,2).delta,[0,6,3,0])
  const delivered=choose(truck,2)
  assert.equal(delivered.used,true)
  assert.deepEqual(preview(choose(delivered,0),2).delta,[0,0,3,0])
  const noQuote=play(186,'0000000000002',2)
  assert.equal(noQuote.log.at(-1).card,'notes')
  assert.equal(noQuote.log.at(-1).tool,2)
  const practice=play(186,'000002000002',2)
  assert.equal(practice.log.at(-1).card,'a-zhe')
  assert.equal(practice.log.at(-1).tool,2)
})

test('one reservation, no refund, truck handoffs remain independent',()=>{
  const first=play(792,'2220202')
  assert.equal(first.helper,'coffee')
  assert.equal(offer(first).eligible,false)
  assert.match(offer(first).reason,/不能換人/)
  const second=choose(first,2)
  assert.equal(second.helper,'coffee')
  assert.equal(second.reserved,1)
  assert.equal(second.time,first.time-1)
  assert.equal(second.debt,first.debt+2)
  const truck=play(39407,'222022002')
  for(const a of [0,1]){
    const skip=choose(truck,a)
    assert.equal(skip.time,truck.time)
    const final=choose(choose(skip,0),2)
    assert.deepEqual(final.bookedDocs,[false,true])
    assert.equal(final.log.at(-1).delta[0],0)
    assert.equal(final.debt,truck.debt+(a===0?20:8))
  }
})

test('meeting, agent and final notes each charge at the correct step',()=>{
  const s=play(186,'222020200201')
  assert.equal(s.ask,true)
  assert.equal(s.quoted,false)
  assert.equal(s.debt,10)
  assert.equal(current(s),'a-zhe')
  assert.equal(hint(choose(s,0)).possible,false)
  const delegated=choose(s,2)
  assert.equal(delegated.quoted,true)
  assert.equal(delegated.debt,10)
  assert.equal(result(delegated),null)
  assert.deepEqual(directions.map(a=>actionCost(delegated,a)[3]),[14,12,10])
  const personal=play(39407,'2220220022020')
  assert.deepEqual(directions.map(a=>actionCost(personal,a)[3]),[4,2,0])
  const postponed=play(186,'2220212002012')
  assert.equal(postponed.quoted,false)
  assert.deepEqual(directions.map(a=>actionCost(postponed,a)[3]),[0,0,0])
  assert.equal(postponed.failure.card,'meeting')
  assert.equal(result(choose(postponed,2)).sent,false)
})

test('wrong versions and overtime can be sent, but never complete the goal',()=>{
  const wrong=play(186,'22202020022121')
  const r=result(wrong)
  assert.deepEqual([r.win,r.sent,r.clock,r.highlight.card],[false,true,'18:04','slide10'])
  assert.match(r.reason,/V10.*V9/)
  assert.equal(r.missing.length,2)
  const late=play(186,'22202000020121')
  assert.deepEqual([result(late).sent,result(late).clock,result(late).title],[true,'18:14','awkward'])
  const edge=play(18027,'2220000101222')
  assert.equal(edge.time,8)
  assert.equal(edge.debt,23)
  assert.equal(result(edge).win,false)
  assert.match(result(edge).missing[0],/23／22/)
  const empty=result(play(186,'0000000000000'))
  assert.equal(empty.messages.length,5)
  assert.equal(empty.sent,false)
  assert.equal(empty.title,'cold')
  assert.equal(result(play(186,'111111111111')).title,'debt')
  assert.equal(result(play(186,'22222222222222')).title,'love')
})

test('success highlight and title follow the actual work, including repair and agent branches',()=>{
  const repaired=play(20619,'022202000010221',1)
  assert.equal(result(repaired).win,true)
  assert.equal(result(repaired).highlight.card,'finance')
  assert.doesNotMatch(result(repaired).messages.join(''),/營收|成本/)
  const delegated=play(20619,'22202000010221')
  assert.equal(result(delegated).highlight.card,'a-zhe')
  assert.equal(result(delegated).title,'escape')
  const both=play(39407,'22202200220201')
  assert.equal(result(both).title,'burnout')
  assert.equal(result(both).highlight.card,'host')
  assert.match(result(both).reason,/合約和正本/)
  const untracked=play(187,'22202000020121',0,false)
  assert.equal(untracked.failure,null)
  assert.equal(result(untracked).highlight.card,'cake')
})

test('independent fixtures match every ledger entry, direction count, tool and reservation',()=>{
  const {examples}=JSON.parse(readFileSync(new URL('./replay.json',import.meta.url)))
  for(const [name,{d,tool,rs}] of Object.entries(examples)){
    assert.deepEqual(rows[d.id],d,name)
    let s=begin(rows[d.id],tool)
    for(const line of rs.t){
      const a='←↑→'.indexOf(line.action)
      assert.equal(current(s),line.card,name)
      assert.deepEqual(actionCost(s,a),line.delta,name)
      s=choose(s,a)
      for(const key of ['time','spirit','boss','debt','quoted','slide','data','reserved'])
        assert.deepEqual(s[key],line[key],name+' '+line.card+' '+key)
      if(rs.win) assert.equal(hint(s).possible,true,name)
    }
    assert.deepEqual(s.count,rs.count,name)
    assert.equal(s.used,rs.used,name)
    assert.equal(result(s).win,rs.win,name)
    assert.equal(hint(s).possible,rs.win,name)
  }
})

// Independent oracle for the public hint. Enumerate *all* possible continuations
// by replaying the engine with hints disabled. Unlike the production test, there
// is no "pick at most one offer" reduction, greedy delivery or notes formula.
// A suffix keeps the Pareto frontier of additional (time, debt) pairs. Energy,
// approval and counts only affect titles. Earlier arrivals don't change costs.
test('stratified public histories vs. backwards search over compatible deals and three-way moves',()=>{
  const audit=loadAudit()
  const groups=new Map(), samples=new Map(), memo=new Map()
  let seed=0x3300
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(const d of audit.decks){
    const key=[d.s,d.f,d.v].join()
    if(!groups.has(key)) groups.set(key,[])
    groups.get(key).push(d)
    const cell=[key,d.order,d.info,d.k].join()
    if(!samples.has(cell)) samples.set(cell,[])
    samples.get(cell).push(d)
  }
  function compatible(s){
    const d=s.d
    const seen=s.meeting===null?0:s.log.length-s.deck.indexOf('meeting')
    return groups.get([d.s,d.f,d.v].join()).filter(other=>{
      if((s.read || seen>0) && other.info!==d.info) return false
      for(let i=0;i<seen;i++)
        if(other.roles[i]!==d.roles[i] || other.routes[i]!==d.routes[i]) return false
      return true
    })
  }
  function withDeal(s,d){
    const deck=s.deck.slice()
    // Swap only the unseen part. Existing insertions stay in their exact slots.
    const i=deck.indexOf('meeting')+1
    deck.splice(i,3,...begin(d).deck.slice(5,8))
    if(s.d.order!==d.order){
      const a=deck.indexOf('contract'), b=deck.indexOf('original')
      deck[a]='original'
      deck[b]='contract'
    }
    return {...s,d,deck}
  }
  function remaining(s){
    const card=current(s)
    if(!card) return s.data.every(x=>x==='ok') && s.quoted && s.slide===s.d.v ? [[0,0]] : []
    // Discard objectives which are already irreversibly absent. All other
    // histories go through every action, even actions that only cost tomorrow.
    if(s.data.includes('later') || s.data.includes('missing')) return []
    if(s.meeting===1) return []
    if(s.meeting!==null && s.slide!==s.d.v) return []
    if(card==='meeting' && s.slide!==s.d.v) return []
    const {d}=s
    const seen=s.log.length-s.deck.indexOf('meeting')
    // Before the meeting no hidden schedule matters yet. Until the first
    // document both document orders remain possible. After all three peers,
    // their identities are irrelevant because the booked mask is public.
    let key
    if(seen<=0){
      key=['early',d.s,d.f,d.v,s.read?d.info:'?',card,s.data.join('/'),s.slide,s.tool===1 && !s.used].join()
    }else if(seen<=3){
      key=['peers',d.id,seen,s.meeting,s.reserved].join()
    }else{
      key=['late',d.s,d.f,d.v,s.meeting,s.quoted,s.reserved,...s.deck.slice(s.log.length)].join()
    }
    if(memo.has(key)) return memo.get(key)
    const pairs=[]
    function add(choice,child){
      for(const [minutes,debt] of remaining(child)){
        const x=choice.delta[0]+minutes, y=choice.delta[3]+debt
        if(pairs.some(p=>p[0]<=x && p[1]<=y)) continue
        for(let j=pairs.length-1;j>=0;j--)
          if(x<=pairs[j][0] && y<=pairs[j][1]) pairs.splice(j,1)
        pairs.push([x,y])
      }
    }
    const deals=card==='meeting'?compatible(s):null
    for(const a of directions){
      const child=choose(s,a,false)
      const move=child.log.at(-1)
      if(deals && a!==1){
        for(const d of deals) add(move,withDeal(child,d))
      }else if(card==='mail' && a===2 && d.s===4){
        for(const mode of [0,1]) add(move,{...child,d:{...d,info:mode}})
      }else add(move,child)
    }
    memo.set(key,pairs)
    return pairs
  }
  function possible(s){
    const fits=state=>remaining(state).some(([time,debt])=>s.time>=time && s.debt+debt<=22)
    const seen=s.log.length-s.deck.indexOf('meeting')
    if(seen>0 && seen<=3) return compatible(s).some(d=>fits(withDeal(s,d)))
    return fits(s)
  }

  const stats={cells:samples.size,tools:3,histories:0,impossible:0,falseFailures:0,missedFailures:0}
  const failures=[]
  function check(s){
    const expected=possible(s)
    const actual=hint(s).possible
    stats.histories++
    if(!expected) stats.impossible++
    if(expected!==actual){
      if(actual) stats.missedFailures++
      else stats.falseFailures++
      if(failures.length<5) failures.push({id:s.d.id,tool:s.tool,actions:s.log.map(e=>e.a).join(),expected,actual})
    }
  }
  // One random deal per (scene, documents, version, order, E mode, route count)
  // and tool. At each step in a known solution, branch into all three moves.
  // Also sample an entire unconstrained playthrough, including after failures.
  for(const cell of samples.values()) for(const tool of [0,1,2]){
    const d=cell[Math.floor(random()*cell.length)]
    const p=audit.results[tool].witnesses[d.id]
    const policy={report:2,bill:2,finance:2,slide8:2,mail:0,slide9:d.v===9?2:0,slide10:0,
      meeting:p.meeting?2:0,contract:p.docs&1?2:1,original:p.docs&2?2:1,'a-zhe':p.meeting?0:2,notes:p.note?2:1}
    let s=begin(d,tool)
    check(s)
    while(current(s)){
      const card=current(s)
      const chosen=policy[card]??(p.mask & (1<<offer(s).slot)?2:0)
      const next=directions.map(a=>choose(s,a))
      for(const child of next) check(child)
      s=next[chosen]
    }
    assert.equal(result(s).win,true)
    s=begin(d,tool)
    while(current(s)){
      s=choose(s,Math.floor(random()*3))
      check(s)
    }
  }
  console.log('V3.3 public hints',JSON.stringify(stats))
  assert.deepEqual(failures,[])
  assert.ok(stats.impossible>0 && stats.impossible<stats.histories)
})
