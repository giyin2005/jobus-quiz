import {test} from 'node:test'
import assert from 'node:assert/strict'
import handler from '../../Jobus_game_center/api/office-match.js'
import {endings} from '../../Jobus_game_center/office-match/engine.mjs'
import {createCounts} from '../../Jobus_game_center/office-match/counts.mjs'

test('Preview-only endpoint, opt-in, strict schema, no raw request logging', t=>{
  const host='trial.example'
  const headers={host,origin:'https://'+host,'content-type':'application/json'}
  const good={consent:true,event:'start'}
  const log=t.mock.method(console,'info',()=>{})
  function call(body,overrides={}){
    const res={setHeader(){},end(){}}
    handler({body,headers,method:'POST',...overrides},res)
    return res.statusCode
  }
  const oldEnv={...process.env}
  t.after(()=>{process.env=oldEnv})
  process.env.VERCEL_ENV='production'
  process.env.VERCEL_GIT_COMMIT_REF='dev/game03-office-match-v02-preview'
  assert.equal(call(good),404)
  process.env.VERCEL_ENV='preview'
  process.env.VERCEL_GIT_COMMIT_REF='dev/game-02'
  assert.equal(call(good),404)
  process.env.VERCEL_GIT_COMMIT_REF='dev/game03-office-match-v02-preview'
  assert.equal(call(good,{method:'GET'}),405)
  assert.equal(call(good,{headers:{...headers,origin:'https://other.example'}}),403)
  assert.equal(call(good,{headers:{...headers,'content-type':'text/plain'}}),415)
  assert.equal(call(good,{headers:{...headers,'content-length':'8000'}}),413)
  for(const body of [undefined,{},[],{...good,consent:false},{...good,consent:'true'},
      {...good,extra:'ignored?'},{...good,event:'unknown'},{event:'start'}]){
    assert.equal(call(body),400)
  }
  assert.equal(log.mock.callCount(),0)
  for(const event of ['start',...endings.map(id=>'finish.'+id)]){
    assert.equal(call({...good,event}),204)
    assert.deepEqual(log.mock.calls.at(-1).arguments,['office-match-v0.2.0',event])
  }
  assert.equal(log.mock.callCount(),10)
})

test('no pre-consent POST, cancellation and no late finish after revocation', async t=>{
  const fake=t.mock.method(globalThis,'fetch',(_url,{signal})=>new Promise((_ok,fail)=>{
    signal.addEventListener('abort',()=>fail(new Error('cancelled')))
  }))
  const stats=createCounts()
  stats.begin()
  stats.set(true)
  stats.finish('cold')
  assert.equal(fake.mock.callCount(),0)
  stats.begin()
  const [url,init]=fake.mock.calls[0].arguments
  assert.equal(url,'/api/office-match')
  assert.deepEqual(JSON.parse(init.body),{consent:true,event:'start'})
  assert.equal(init.mode,'same-origin')
  assert.equal(init.referrerPolicy,'origin')
  assert.equal(init.redirect,'error')
  stats.set(false)
  assert.ok(init.signal.aborted)
  stats.set(true)
  stats.finish('cold')
  assert.equal(fake.mock.callCount(),1)
  stats.begin()
  stats.finish('keeper')
  stats.finish('keeper')
  stats.set(false)
  assert.equal(fake.mock.callCount(),3)
  assert.deepEqual(JSON.parse(fake.mock.calls[2].arguments[1].body),{consent:true,event:'finish.keeper'})
})
