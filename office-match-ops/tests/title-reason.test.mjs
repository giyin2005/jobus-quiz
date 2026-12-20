import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  validate, newRound, choose, current, result, challengeStatus, titleReason
} from '../../Jobus_game_center/office-match/engine.mjs'

const data = validate(JSON.parse(readFileSync(new URL('../../Jobus_game_center/office-match/content.json',import.meta.url))))
const starter = ['report','calendar','mail','bill','coffee','cake','bug','pitch','archive','tea','cat','devil']
const move = {a:'accept',r:'reject',d:'defer'}

// Replay actual decisions, including any inserted follow-ups, without patching outcomes.
function play(route, title, {challenge,swap='bug'}={}) {
  const base = starter.map(id=>id==='bug' ? swap : id)
  let state = newRound(data,{base,challenge})
  for (const key of route) {
    assert.ok(current(state) && move[key])
    state = choose(data,state,move[key])
  }
  assert.equal(current(state),undefined)
  const outcome = result(data,state)
  assert.equal(outcome.title,title)
  const snapshot = structuredClone(state)
  const reason = titleReason(data,state,outcome.title)
  assert.deepEqual(state,snapshot)
  assert.ok(reason.length>0 && reason.length<=26,reason)
  assert.doesNotMatch(reason,/[<>\n]|undefined|NaN/)
  return {state,reason,clock:outcome.clock}
}

test('all urgent cards on time can still mean 電梯等等我 with a shortfall in energy', () => {
  const {state,reason,clock} = play('araarrarrrrr','escape',{challenge:'urgent'})
  assert.equal(challengeStatus(data,state).done,true)
  assert.equal(clock,'18:00')
  assert.equal(state.energy,61)
  assert.match(reason,/精神值 61.*65/)
  assert.doesNotMatch(reason,/沒交|漏|挑戰失敗/)
})

test('V9 with exactly 65 energy earns the challenge but overtime explains 最後一盞燈', () => {
  const {state,reason,clock} = play('rrrraaaadaadddr','awkward',{challenge:'v9'})
  assert.equal(challengeStatus(data,state).done,true)
  assert.equal(state.energy,65)
  assert.equal(clock,'18:02')
  assert.match(reason,/加班 2 分鐘/)
  assert.doesNotMatch(reason,/精神值|挑戰失敗/)
})

test('rare accepted offers outrank a full tomorrow, low approval and overtime', () => {
  for (const [swap,expected] of [['angel',/離職信/],['ufo',/火星/]]) {
    const {state,reason} = play('ddddddaddddd',swap,{swap})
    assert.ok(state.debt>=60 && state.count.defer>=7)
    assert.match(reason,expected)
    const overtime = play('aaaaaaaaaaaaaaa',swap,{swap})
    assert.ok(overtime.state.time<0 && overtime.state.count.accept>=9)
    assert.match(overtime.reason,expected)
  }
})

test('明早開箱 and 勿擾模式 show the actual matching branch even if both apply', () => {
  const minutes = play('rrrrrrdrddrd','debt')
  assert.ok(minutes.state.count.defer<7 && minutes.state.boss<35)
  assert.match(minutes.reason,/留到明天.*60 分鐘/)
  const delayed = play('rrrrddrddddd','debt')
  assert.ok(delayed.state.debt<60)
  assert.match(delayed.reason,/7 次「明天再做」/)
  assert.match(play('dddddddddddd','debt').reason,/12 次「明天再做」.*129 分鐘/)
  const approval = play('rrrrrradddaar','cold')
  assert.ok(approval.state.count.reject<10)
  assert.match(approval.reason,/主管好感.*34/)
  const declined = play('arrarrrrrrrr','cold',{swap:'angel'})
  assert.ok(declined.state.boss>=35)
  assert.match(declined.reason,/10 次「先不接」/)
  assert.match(play('rrrrrrrrrrrr','cold').reason,/12 次「先不接」.*主管好感.*1/)
})

test('nine jobs outrank low energy and overtime, and remaining titles use actual data', () => {
  const pile = play('rrrrraaaaaaaraa','love')
  assert.ok(pile.state.energy<30 && pile.state.time<0)
  assert.match(pile.reason,/9 次「我來做」/)
  assert.match(play('rrrrrraadaaadda','burnout').reason,/精神值.*29/)
  assert.match(play('araarrarrrar','keeper').reason,/急件全交.*主管好感 94/)
})

test('電梯等等我 names an actual unmet 交完就走 requirement', () => {
  assert.match(play('rrrrrrardaarar','escape').reason,/3 件急件沒交/)
  assert.match(play('aaaaarrrrrrr','escape',{swap:'hole'}).reason,/主管好感 79.*80/)
  assert.match(play('araarradraadr','escape').reason,/精神值 64.*65/)
  assert.match(play('araarradddar','escape').reason,/留到明天 23 分鐘.*22/)
})
