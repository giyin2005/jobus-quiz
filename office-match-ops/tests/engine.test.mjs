import {readFileSync,existsSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validate,begin,current,choose,result,moves,gesture,endings} from '../../Jobus_game_center/office-match/engine.mjs'
const dir=new URL('../../Jobus_game_center/office-match/',import.meta.url)
const raw=JSON.parse(readFileSync(new URL('content.json',dir)))
const data=validate(raw)
const rng=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const play=(s,k)=>choose(data,s,k)
test('20 characters, 10/6/4 split, 5 follow-ups, two rare encounters, all art exists',()=>{
  assert.equal(data.pool.length,20)
  assert.deepEqual(['日常','浮誇','超現實','連鎖'].map(kind=>raw.cards.filter(c=>c.kind===kind).length),[10,6,4,5])
  assert.equal(data.pool.filter(c=>c.rare).length,2)
  assert.equal(new Set(data.pool.map(c=>c.art)).size,20)
  for(const key in raw.art)assert.ok(existsSync(new URL('art/'+key+'.webp',dir)))
})
test('reject malformed cards, broken references, duplicate IDs, cycles, missing endings',()=>{
  for(const corrupt of [
    d=>d.cards.push(d.cards[0]),d=>d.cards[1].accept.next='oops',d=>d.cards[20].accept.next='pitch9',
    d=>d.cards[4].defer.debt=-1,d=>d.cards[0].accept.energy=NaN,d=>delete d.endings.keeper,
    d=>delete d.art.report,d=>delete d.cards[2].reject.reply]){
    const d=structuredClone(raw)
    corrupt(d)
    assert.throws(()=>validate(d))
  }
})
test('dominant axis with diagonal, short and downward dead zones',()=>{
  for(const [x,y,expected] of [[90,0,'accept'],[-90,12,'reject'],[38,-104,'defer'],[91,90,null],
    [-110,-100,null],[0,100,null],[0,0,null],[53,0,null],[0,-53,null]]) assert.equal(gesture(x,y,340),expected)
})
test('every chain changes the deck only if accepted, even on the last card',()=>{
  for(const [id,next] of Object.entries({meeting:'notes',devil:'pan',tea:'coin',pitch:'pitch9',pitch9:'pitch10'})){
    const s={...begin(data),deck:[id]}
    assert.equal(result(data,s),null)
    for(const k of ['defer','reject'])assert.equal(current(play(s,k)),undefined)
    const after=play(s,'accept')
    assert.equal(current(after),next)
    assert.equal(after.chains,1)
    assert.equal(after.time,60-data.cards[id].accept.time)
    for(const k of moves)assert.notDeepEqual(play(after,k).log[1].changes,{time:0,energy:0,boss:0,debt:0})
  }
  let s={...begin(data),deck:['pitch','tea','meeting','devil']}
  while(current(s))s=play(s,'accept')
  assert.equal(s.chains,3)
  assert.equal(s.deck.length,7)
  assert.equal(s.log.filter(e=>e.next).length,3)
  assert.equal(play(s,'reject'),s)
})
test('choice changes actual state, including reported cap and overtime',()=>{
  const s=begin(data)
  assert.equal(play(s,'down'),s)
  const step=play(s,'accept')
  assert.deepEqual([step.time,step.energy,step.boss,step.debt],[52,74,75,0])
  assert.equal(play(s,'defer').debt,12)
  assert.equal(play(s,'reject').boss,34)
  const coffee=play({...s,energy:96,deck:['coffee']},'accept')
  assert.equal(coffee.energy,100)
  assert.equal(coffee.log[0].changes.energy,4)
  assert.equal(result(data,coffee).clock,'18:00')
  assert.equal(result(data,{...coffee,time:-72}).clock,'19:12')
  assert.equal(s.log.length,0)
})
test('ending boundaries and priority',()=>{
  const sample={...play({...begin(data),deck:['report']},'accept'),time:0,energy:65,boss:80,debt:22}
  for(const [changes,id] of [[{},'keeper'],[{boss:79},'escape'],[{time:-1},'awkward'],[{energy:64},'escape'],
    [{debt:23},'escape'],[{debt:60,boss:0},'debt'],[{boss:34},'cold'],[{energy:29},'burnout']]){
    assert.equal(result(data,{...sample,...changes}).title,id)
  }
  for(const id of ['angel','ufo']){
    const s=play({...begin(data),deck:[id]},'accept')
    assert.equal(result(data,{...s,debt:100}).title,id)
  }
})
test('seeded strategy runs terminate, preserve invariants, reach every ending',()=>{
  const all=new Set(), n=2000
  for(const strategy of [...moves,'mixed','random']){
    const counts={}, length={}, rare={ufo:0,angel:0}
    let onTime=0
    for(let i=1;i<=n;i++){
      const random=rng(Math.imul(i,2654435761))
      let state=begin(data,random)
      assert.equal(state.deck.length,12)
      assert.equal(new Set(state.deck).size,12)
      for(const id in rare) if(state.deck.includes(id))rare[id]++
      while(current(state)){
        const c=data.cards[current(state)]
        const move=strategy==='mixed'?
          (c.urgent || ['coffee','cat'].includes(c.id)?'accept':c.later && state.debt<16?'defer':'reject'):
          strategy==='random'?moves[Math.floor(random()*3)]:strategy
        state=play(state,move)
        assert.ok(state.log.length<=15 && state.chains<=3)
        assert.ok(state.boss>=0 && state.boss<=100 && state.energy>=0 && state.energy<=100)
      }
      assert.equal(state.log.length,12+state.chains)
      assert.equal(Object.values(state.count).reduce((a,b)=>a+b),state.log.length)
      const {title,clock,highlight}=result(data,state)
      assert.match(clock,/^\d\d:[0-5]\d$/)
      assert.ok(highlight.reply)
      if(moves.includes(strategy))assert.notEqual(title,'keeper')
      if(state.time>=0)onTime++
      all.add(title)
      counts[title]=(counts[title]||0)+1
      length[state.log.length]=(length[state.log.length]||0)+1
    }
    if(strategy==='mixed')assert.ok(counts.keeper>0)
    console.log(JSON.stringify({strategy,n,onTime,length,rare,counts}))
  }
  assert.deepEqual(all,new Set(endings))
})
