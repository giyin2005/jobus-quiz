import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validate, current, newRound, choose, result, challengeStatus } from '../../Jobus_game_center/office-match/engine.mjs'
import { createProgress } from '../../Jobus_game_center/office-match/progress.mjs'

const data = validate(JSON.parse(readFileSync(new URL('../../Jobus_game_center/office-match/content.json', import.meta.url))))
const base = Object.freeze(['report','calendar','mail','bill','coffee','cake','bug','pitch','archive','tea','cat','devil'])

function play(state, decide) {
  while (current(state)) {
    assert.ok(state.log.length < 15)
    state = choose(data, state, decide(current(state)))
  }
  return state
}

function route(id) {
  if (['calendar','cake','archive'].includes(id)) return 'defer'
  if (['coffee','pitch','pitch9'].includes(id) || data.cards[id].urgent) return 'accept'
  return 'reject'
}

function storage() {
  const values = new Map()
  return {
    values,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  }
}

test('same 12 cards: all left → trial PPT → earned tea, every round starts clean', () => {
  const bank = createProgress(storage())
  const first = play(newRound(data, {base}), () => 'reject')
  assert.equal(first.time, 60)
  assert.equal(result(data, first).title, 'cold')
  assert.equal(data.endings.cold[0], '勿擾模式')
  assert.equal(first.log.length, 12)
  assert.equal(challengeStatus(data, first).done, false)
  assert.equal(bank.get().points, 0)

  const second = newRound(data, {base:first.base, challenge:'urgent', tool:'ppt'})
  assert.deepEqual(second.deck, base)
  assert.deepEqual([second.time,second.energy,second.boss,second.debt], [60,80,60,0])
  assert.equal(second.used, false)
  assert.match(challengeStatus(data, second).label, /0\/4/)
  // Report, mail, bill, coffee, bug, V8 cost 8+7+11+5+16+6 = 53. V9 costs 6 more.
  const delivery = play(second, route)
  assert.deepEqual(delivery.deck.slice(7), ['pitch','archive','pitch9','tea','pitch10','cat','devil'])
  assert.deepEqual(delivery.base, base)
  assert.deepEqual([delivery.time,delivery.energy,delivery.boss,delivery.debt], [1,81,94,19])
  assert.equal(delivery.used, true)
  assert.deepEqual(delivery.log.filter(e => e.tool).map(e => [e.tool,e.id]), [['ppt','pitch9']])
  assert.equal(delivery.log[9].changes.time, -6)
  assert.equal(delivery.log[9].changes.energy, -9)
  assert.equal(data.cards.pitch9.accept.time, 9)
  assert.equal(result(data, delivery).title, 'keeper')
  assert.equal(data.endings.keeper[0], '交完就走')
  assert.equal(challengeStatus(data, delivery).done, true)
  assert.equal(bank.useTrial(), true)
  assert.equal(bank.win(delivery.challenge), 2)
  assert.equal(bank.buy('tea'), true)

  const third = newRound(data, {base:delivery.base, challenge:'v9', tool:'tea'})
  assert.deepEqual(third.deck, base)
  assert.deepEqual(third.log, [])
  assert.equal(third.used, false)
  const overtime = play(third, route)
  assert.deepEqual([overtime.time,overtime.energy], [-2,87])
  assert.equal(overtime.log[9].changes.time, -9)
  assert.deepEqual(overtime.log.filter(e => e.tool).map(e => [e.tool,e.id]), [['tea','coffee']])
  assert.equal(overtime.log[4].changes.energy, 29)
  assert.equal(result(data, overtime).clock, '18:02')
  assert.equal(challengeStatus(data, overtime).done, true)
  assert.equal(bank.win(overtime.challenge), 2)
  assert.equal(bank.buy('ppt'), true)
  assert.equal(bank.get().points, 0)
  assert.deepEqual(new Set(bank.get().owned), new Set(['tea','ppt']))
})

test('all left cannot earn either challenge, impossible V9 cannot be selected', () => {
  for (const challenge of ['urgent','v9']) {
    const state = play(newRound(data, {base,challenge}), () => 'reject')
    assert.equal(challengeStatus(data, state).failed, true)
    assert.equal(challengeStatus(data, state).done, false)
    assert.equal(result(data, state).clock, '18:00')
  }
  const absent = base.map(id => id === 'pitch' ? 'printer' : id)
  assert.equal(newRound(data,{base:absent,challenge:'v9'}).challenge, null)
  assert.throws(() => newRound(data,{base:[...base,'pitch9']}))
  assert.throws(() => newRound(data,{base:base.map(id => id==='tea'?'pitch9':id)}))
  assert.throws(() => newRound(data,{base:base.map(id => id==='tea'?'pitch':id)}))
})

test('winning the spirit challenge can depend on a late five-minute task', () => {
  function takeCat(id) {
    if (data.cards[id].urgent || ['pitch','pitch9','cat'].includes(id)) return 'accept'
    if (id==='cake' || id==='devil') return 'defer'
    return 'reject'
  }
  const empty = play(newRound(data,{base,challenge:'v9'}), takeCat)
  const drink = play(newRound(data,{base,challenge:'v9',tool:'tea'}), takeCat)
  assert.equal(empty.energy,59)
  assert.equal(challengeStatus(data,empty).failed,true)
  assert.equal(drink.energy,65)
  assert.equal(challengeStatus(data,drink).done,true)
  assert.deepEqual(drink.log.filter(e=>e.tool).map(e=>e.id), ['cat'])
})

test('challenge completion requires final card, accepted V9, and precise thresholds', () => {
  const v9 = play(newRound(data, {base, challenge:'v9'}), route)
  assert.equal(challengeStatus(data, {...v9, energy:65}).done, true)
  assert.equal(challengeStatus(data, {...v9, energy:64}).failed, true)
  const recovering = {...v9, log:v9.log.slice(0,-1), energy:64}
  assert.equal(challengeStatus(data, recovering).failed, false)
  assert.equal(challengeStatus(data, {...recovering,energy:78}).done, false)
  const urgent = play(newRound(data, {base, challenge:'urgent'}), route)
  assert.equal(challengeStatus(data, {...urgent,time:0}).done, true)
  assert.equal(challengeStatus(data, {...urgent,time:-1}).failed, true)
  const missed = choose(data,newRound(data,{base,challenge:'urgent'}),'defer')
  assert.equal(challengeStatus(data, missed).failed,true)
  const cap = ['report','meeting','tea','devil','mail','bug','cat','coffee','cake','bill','archive','pitch']
  const closed = play(newRound(data, {base:cap,challenge:'v9',tool:'ppt'}), () => 'accept')
  assert.equal(closed.deck.length, 15)
  assert.equal(closed.log.at(-1).reply,data.cards.pitch.accept.limitReply)
  assert.equal(closed.used,false)
  assert.equal(challengeStatus(data,closed).failed,true)
})

test('previews are pure, tools apply only on the first eligible acceptance', () => {
  const start = {...newRound(data, {base,tool:'tea'}), deck:['coffee','cat','pitch10'],energy:78}
  const defer = choose(data,start,'defer')
  assert.equal(defer.used,false)
  assert.equal(choose(data,start,'reject').used,false)
  const drink = choose(data,defer,'accept')
  assert.equal(drink.energy, 99)
  assert.equal(drink.log[1].tool,'tea')
  assert.equal(choose(data,drink,'accept').energy, 95)
  assert.equal(choose(data,start,'accept').log[0].changes.energy,22)
  assert.equal(start.used,false)
  const atSeven = {...newRound(data,{base,tool:'ppt'}),deck:['pitch9'],time:7,energy:74}
  assert.equal(choose(data,atSeven,'accept').time, 1)
  assert.equal(choose(data,atSeven,'accept').energy, 65)
  assert.equal(choose(data,{...atSeven,tool:null},'accept').time, -2)
  assert.equal(choose(data,atSeven,'defer').debt,9)
  assert.equal(choose(data,atSeven,'defer').used,false)
  assert.equal(choose(data,atSeven,'reject').used,false)
})

test('reopening and stale tabs cannot collect or spend the same reward twice', () => {
  const disk = storage()
  const a = createProgress(disk)
  const b = createProgress(disk)
  assert.equal(a.useTrial(),true)
  assert.equal(b.useTrial(),false)
  assert.equal(a.win('v9'),2)
  assert.equal(b.win('v9'),0)
  assert.equal(b.win('unknown'),0)
  assert.equal(a.buy('unknown'),false)
  assert.equal(b.buy('tea'),true)
  assert.equal(a.buy('ppt'),false)
  assert.equal(a.win('urgent'),2)
  assert.equal(a.buy('tea'),false)
  assert.equal(b.get().points,2)
  assert.equal(b.buy('ppt'),true)
  const saved = createProgress(disk).get()
  assert.equal(saved.points,0)
  assert.equal(saved.trialUsed,true)
  assert.equal(saved.persistent,true)
  assert.deepEqual(new Set(saved.won), new Set(['urgent','v9']))
  assert.deepEqual(new Set(saved.owned), new Set(['ppt','tea']))
  for (const key of disk.values.keys()) disk.setItem(key,'damaged')
  assert.equal(a.get().points,0)
  assert.deepEqual(a.get().owned,[])
})

test('unavailable storage keeps progress in memory and preserves previously earned points', () => {
  const disk = storage()
  const a = createProgress(disk)
  assert.equal(a.win('v9'),2)
  disk.setItem = () => { throw new Error('storage blocked') }
  assert.equal(a.win('urgent'),2)
  assert.equal(a.get().points,4)
  assert.equal(a.get().persistent,false)
  assert.equal(a.buy('ppt'),true)
  assert.equal(a.buy('tea'),true)
  disk.getItem = () => { throw new Error('storage blocked') }
  const b = createProgress(disk)
  assert.equal(b.get().persistent,false)
  assert.equal(b.win('urgent'),2)
  assert.equal(b.buy('tea'),true)
  assert.equal(b.buy('tea'),false)
})
