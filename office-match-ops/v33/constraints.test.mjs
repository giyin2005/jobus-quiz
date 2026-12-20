import {test} from 'node:test'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import handler from '../../Jobus_game_center/api/office-match.js'
import {audit} from './replay.mjs'
import {begin,choose,current,decks,parties,result} from '../../Jobus_game_center/office-match/proposal/rules.mjs'

// Existential search for a pass, starting before card 1, without live hints.
// For unconstrained cards only discard actions dominated in BOTH resources.
// Checks, correct slides and quoting are mandatory. Repair always costs more.
// Reading cannot improve a clairvoyant strategy. Decline unused colleagues.
// Sending a document or postponing it dominates refusal. Notes can be
// finished or postponed. Energy and goodwill are not goal predicates.
function search(d,tool,person,force){
  function visit(s){
    if(s.time<0||s.debt>22)return null
    const k=current(s)
    if(!k)return result(s).win?s.log.map(t=>t.a).join(''):null
    let options
    if(k===person)options=force?[2]:[0]
    else if(k==='meeting'||parties.includes(k))options=[0,2]
    else if(['contract','original','notes'].includes(k))options=[1,2]
    else if(k==='a-zhe')options=[s.ask?2:0]
    else if(k==='mail'||k==='slide10'||k==='slide9'&&d.v===8)options=[0]
    else options=[2]
    for(const a of options){
      const answer=visit(choose(s,a,false))
      if(answer)return answer
    }
    return null
  }
  return visit(begin(d,tool))
}
test('force or forbid each colleague from the start and check A/B by file pair',()=>{
  const rows=decks(),evidence=[]
  for(const {tool,influence} of audit.results){
    const checkpoints=[],split={}
    for(const [r,x] of influence.entries()){
      const name=parties[r]
      for(const force of [false,true]){
        const d=rows[force?x.harmfulExample:x.necessaryExample]
        assert(d.roles.includes(r))
        const legal=search(d,tool,name,!force)
        assert(legal)
        assert.equal(search(d,tool,name,force),null)
        checkpoints.push({d,name,legal,noSolution:force?'must accept':'cannot accept'})
      }
    }
    for(const d of rows){
      if(d.s>=2||![2,3].includes(d.f))continue
      const name=parties[d.roles[d.routes.findIndex(Boolean)]]
      const key='AB'[d.s]+'丙丁'[d.f-2]
      const row=split[key]??={total:0,mustSkip:0,mustTake:0}
      row.total+=d.w
      if(!search(d,tool,name,true))row.mustSkip+=d.w
      if(!search(d,tool,name,false))row.mustTake+=d.w
    }
    for(const x of Object.values(split)){
      assert.equal(x.total,414720)
      assert.equal(x.mustSkip*2,x.total)
      assert.equal(x.mustTake*2,x.total)
    }
    evidence.push({tool,checkpoints,split})
  }
  writeFileSync(new URL('evidence/constraints.json',import.meta.url),JSON.stringify(evidence,null,2)+'\n')
})
test('V3.3 opt-in counter accepts only preview, no play details, no production',t=>{
  const env={...process.env}
  t.after(()=>{process.env=env})
  process.env.VERCEL_GIT_COMMIT_REF='dev/game03-office-match-v33-preview'
  const log=t.mock.method(console,'info',()=>{})
  const request=body=>{
    const res={setHeader(){},end(){}}
    handler({method:'POST',headers:{host:'test.example',origin:'https://test.example','content-type':'application/json'},body},res)
    return res.statusCode
  }
  const ok={event:'start',consent:true}
  process.env.VERCEL_ENV='production'
  assert.equal(request(ok),404)
  process.env.VERCEL_ENV='preview'
  assert.equal(request({...ok,consent:false}),400)
  assert.equal(request({...ok,route:'hidden'}),400)
  assert.equal(request(ok),204)
  assert.deepEqual(log.mock.calls.map(x=>x.arguments),[['office-match-v3.3','start']])
})
