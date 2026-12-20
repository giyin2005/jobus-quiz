import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  validate, newRound, choose, current, result, challengeStatus, challengeDetails
} from '../../Jobus_game_center/office-match/engine.mjs'

const data = validate(JSON.parse(readFileSync(new URL('../../Jobus_game_center/office-match/content.json', import.meta.url))))
const base = ['report','calendar','mail','bill','coffee','cake','bug','pitch','archive','tea','cat','devil']

function play(state, ...moves) {
  return moves.reduce((before, move) => choose(data,before,move), state)
}

test('urgent preview includes the current card and deducts it only in projected results', () => {
  const state = newRound(data,{base,challenge:'urgent'})
  const snapshot = structuredClone(state)
  const now = challengeDetails(data,state)
  assert.equal(now.time,60)
  assert.deepEqual([now.urgentSent,now.urgentTotal],[0,4])
  assert.equal(now.urgentMinutes,42) // 8 report + 7 mail + 11 bill + 16 bug
  assert.equal(now.missedUrgent,false)
  for (const move of ['accept','reject','defer']) {
    const preview = challengeDetails(data,state,move)
    assert.deepEqual([preview.urgentSent,preview.urgentTotal],[move === 'accept' ? 1 : 0,4])
    assert.equal(preview.time,move === 'accept' ? 52 : 60)
    assert.equal(preview.urgentMinutes,34)
    assert.equal(preview.missedUrgent,move !== 'accept')
    assert.equal(preview.tooLate,false)
    assert.deepEqual(preview,challengeDetails(data,choose(data,state,move)))
  }
  assert.deepEqual(state,snapshot)
})

test('starter deck warns on card six, with 12 minutes to do 16 minutes of urgent work', () => {
  const start = newRound(data,{base,challenge:'urgent'})
  const state = play(start,'accept','reject','accept','accept','accept')
  assert.equal(current(state),'cake')
  assert.equal(challengeDetails(data,state).tooLate,false)
  const preview = challengeDetails(data,state,'accept')
  assert.deepEqual([preview.time,preview.urgentMinutes,preview.urgentSent,preview.urgentTotal],[12,16,3,4])
  assert.equal(preview.tooLate,true)
  assert.equal(challengeDetails(data,state,'defer').tooLate,false)
  const committed = play(state,'accept')
  assert.equal(current(committed),'bug')
  assert.deepEqual(challengeDetails(data,committed),preview)
  assert.equal(challengeStatus(data,committed).failed,true)
  assert.equal(result(data,committed),null)
})

test('budget turns red before overtime only when required minutes exceed the remaining time', () => {
  const order = ['report','clock','mail','bill','bug','tea','cat','pitch','cake','archive','calendar','devil']
  const start = newRound(data,{base:order,challenge:'urgent'})
  // 8 minutes on report and 18 on clock leave exactly 34 for the other three urgent cards.
  const exact = play(start,'accept','accept')
  assert.deepEqual([exact.time,challengeDetails(data,exact).urgentMinutes],[34,34])
  assert.equal(challengeDetails(data,exact).tooLate,false)
  assert.equal(challengeStatus(data,exact).failed,false)
  let complete = play(exact,'accept','accept','accept')
  assert.equal(challengeStatus(data,complete).done,false)
  while (current(complete)) complete = choose(data,complete,'reject')
  assert.equal(complete.time,0)
  assert.equal(challengeStatus(data,complete).done,true)
  const longJob = newRound(data,{base:order.map(id => id==='clock'?'meeting':id),challenge:'urgent'})
  const beforeMeeting = play(longJob,'accept')
  assert.equal(challengeDetails(data,beforeMeeting,'accept').tooLate,true)
  assert.equal(challengeDetails(data,beforeMeeting,'reject').tooLate,false)
  const short = play(beforeMeeting,'accept')
  assert.equal(short.time,22)
  assert.equal(challengeDetails(data,short).urgentMinutes,34)
  assert.equal(challengeStatus(data,short).failed,true)
  assert.equal(result(data,short),null)
  assert.equal(current(short),'mail')
})

test('the 42-minute alien assignment rules out even the 26-minute urgent set', () => {
  const order = ['report','ufo','mail','bill','coffee','cake','calendar','pitch','archive','tea','cat','devil']
  const start = newRound(data,{base:order,challenge:'urgent'})
  assert.equal(challengeDetails(data,start).urgentMinutes,26)
  const afterReport = play(start,'accept')
  const alien = challengeDetails(data,afterReport,'accept')
  assert.deepEqual([alien.time,alien.urgentMinutes,alien.tooLate],[10,18,true])
  let state = play(afterReport,'accept','accept','accept')
  while (current(state)) state = choose(data,state,'reject')
  assert.equal(challengeStatus(data,state).done,false)
  assert.equal(result(data,state).title,'ufo')
  assert.equal(result(data,state).clock,'18:08')
})

test('skipped V8 or V9 is irreversible, but a queued V9 survives the third insertion', () => {
  const order = ['report','meeting','tea','pitch','mail','bill','bug','cat','coffee','archive','calendar','devil']
  const start = newRound(data,{base:order,challenge:'v9'})
  const v8 = play(start,'accept','accept','accept','reject','reject')
  assert.equal(current(v8),'pitch')
  assert.equal(v8.chains,2)
  assert.equal(challengeDetails(data,v8).v9Failure,null)
  for (const move of ['reject','defer']) {
    assert.equal(challengeDetails(data,v8,move).v9Failure,'missed-v8')
  }
  const queued = play(v8,'accept')
  assert.equal(queued.chains,3)
  assert.equal(challengeDetails(data,queued).v9Pending,true)
  assert.equal(challengeDetails(data,queued).v9Failure,null)
  const v9 = play(queued,'accept')
  assert.equal(current(v9),'pitch9')
  for (const move of ['reject','defer']) {
    assert.equal(challengeDetails(data,v9,move).v9Failure,'missed-v9')
  }
  const accepted = challengeDetails(data,v9,'accept')
  assert.equal(accepted.v9Accepted,true)
  assert.equal(accepted.v9Pending,false)
  assert.equal(accepted.v9Failure,null)
})

test('a third unrelated insertion blocks V9 before V8 appears', () => {
  const order = ['report','meeting','tea','devil','mail','bill','bug','cat','coffee','archive','calendar','pitch']
  const before = play(newRound(data,{base:order,challenge:'v9'}),'accept','accept','accept','reject','reject')
  assert.equal(current(before),'devil')
  assert.equal(challengeDetails(data,before,'accept').v9Failure,'chain-limit')
  assert.equal(challengeDetails(data,before,'defer').v9Failure,null)
  let state = play(before,'accept')
  assert.equal(challengeStatus(data,state).failed,true)
  while (current(state) !== 'pitch') state = choose(data,state,'reject')
  assert.equal(challengeDetails(data,state,'accept').v9Failure,'chain-limit')
  assert.equal(challengeStatus(data,choose(data,state,'accept')).done,false)
})

test('low energy remains recoverable through the final decision, including tea and PPT previews', () => {
  const state = newRound(data,{base,challenge:'v9',tool:'tea'})
  const choices = ['accept','reject','accept','accept','reject','defer','accept','accept','reject','accept','reject','reject']
  const beforeCat = play(state,...choices)
  assert.equal(current(beforeCat),'cat')
  assert.equal(challengeDetails(data,beforeCat).threshold,65)
  assert.equal(challengeDetails(data,beforeCat).v9Accepted,true)
  assert.equal(challengeDetails(data,beforeCat).v9Failure,null)
  const withTea = challengeDetails(data,beforeCat,'accept')
  assert.equal(withTea.energy,65)
  assert.equal(beforeCat.used,false)
  const withoutTea = {...beforeCat,tool:null}
  assert.equal(challengeDetails(data,withoutTea,'accept').energy,59)
  const wait = play(withoutTea,'accept')
  assert.equal(challengeDetails(data,wait).v9Failure,null)
  assert.equal(challengeDetails(data,wait,'defer').v9Failure,'energy')
  assert.equal(challengeDetails(data,wait,'reject').v9Failure,null)
  assert.equal(challengeDetails(data,wait,'reject').energy,65)
  const beforeV9 = play(newRound(data,{base,challenge:'urgent',tool:'ppt'}),
    'accept','defer','accept','accept','accept','defer','accept','accept','defer')
  assert.equal(beforeV9.time,7)
  assert.equal(challengeDetails(data,beforeV9,'accept').time,1)
  assert.equal(challengeDetails(data,beforeV9,'accept').tooLate,false)
  assert.equal(challengeDetails(data,{...beforeV9,tool:null},'accept').tooLate,true)
  assert.equal(beforeV9.used,false)
})
