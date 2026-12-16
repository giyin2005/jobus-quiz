'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID, randomBytes } = require('node:crypto');
const handler = require('../../Jobus_game_center/api/holiday48.js');
const branch = 'dev/holiday48-acceptance';
const host = 'preview.invalid';
const config = {
  VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: branch,
  H48_SUPABASE_URL: 'https://example.supabase.co',
  H48_PUBLISHABLE_KEY: 'sb_publishable_'+randomUUID(),
  H48_INGEST_SECRET: randomBytes(32).toString('hex')
};
const event = { id: randomUUID(), code: 'start', basis: 'opt-in', test: false };
const invoke = async ({body=event, method='POST', headers={}, env={}}={}) => {
  Object.assign(process.env,config,env);
  const res = {setHeader(name,value){ this[name]=value; }, end(){ this.ended=true; }};
  await handler({method,body,headers:{host,origin:'https://'+host,'content-type':'application/json',...headers}},res);
  assert.ok(res.ended);
  if(res.statusCode!==204)assert.equal(res['X-Holiday48'],undefined);
  return res;
};
test('reject invalid requests and unavailable storage before ingestion',async()=>{
  let calls=0;
  global.fetch=async()=>{calls++;throw Error();};
  for(const [options,status] of [
    [{env:{VERCEL_ENV:'production'}},404], [{env:{VERCEL_GIT_COMMIT_REF:'main'}},404],
    [{method:'GET'},405], [{headers:{origin:'https://elsewhere.invalid'}},403],
    [{headers:{'content-type':'text/plain'}},415],[{headers:{'content-length':'193'}},413],
    [{body:{...event,id:'bad'}},400],[{body:{...event,code:'finish.plan'}},400],
    [{body:{...event,basis:'vote'}},400],[{body:{...event,code:'vote.ok'}},400],
    [{body:{...event,extra:'text'}},400],[{body:{...event,test:'no'}},400],
    [{env:{H48_INGEST_SECRET:''}},503]
  ]) assert.equal((await invoke(options)).statusCode,status);
  assert.equal(calls,0);
});
test('29 fixed events, QA isolation, minimal RPC payload, retries and failures',async()=>{
  const cards='bed phone tv coffee clean party message study chill plan pet trip'.split(' ');
  const records=[];
  global.fetch=async(url,options)=>{
    records.push({url,options});
    return Response.json(JSON.parse(options.body).p_test?'test':'friends');
  };
  const codes=['start','reset','replay','vote.fun','vote.ok','vote.lost',
    ...cards.map(c=>'first.'+c),...cards.filter(c=>c!=='plan').map(c=>'finish.'+c)];
  for(const code of codes){
    const body={...event,id:randomUUID(),code,basis:code.startsWith('vote.')?'vote':'opt-in'};
    const r=await invoke({body,headers:{cookie:'omit','user-agent':'omit'}});
    assert.equal(r.statusCode,204);
    assert.equal(r['X-Holiday48-Scope'],'test');
    const {url,options}=records.at(-1);
    assert.equal(url,config.H48_SUPABASE_URL+'/rest/v1/rpc/h48_record_v1');
    assert.deepEqual(JSON.parse(options.body),{p_id:body.id,p_code:code,p_test:true});
    assert.deepEqual(Object.keys(options.headers).sort(),['Content-Type','apikey','x-h48-ingest']);
  }
  const env={VERCEL_GIT_COMMIT_REF:'dev/holiday48-friends'};
  assert.equal((await invoke({env}))['X-Holiday48-Scope'],'friends');
  assert.equal((await invoke({env,body:{...event,test:true}}))['X-Holiday48-Scope'],'test');
  global.fetch=async()=>Response.json('conflict');
  assert.equal((await invoke()).statusCode,409);
  for(const failure of [()=>Response.json('friends'),()=>new Response('',{status:500}),()=>{throw Error();}]){
    global.fetch=failure;
    assert.equal((await invoke()).statusCode,503);
  }
});
