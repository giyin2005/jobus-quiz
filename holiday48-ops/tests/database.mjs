// Offline regression only. No connection to any live project.
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
const db = new PGlite();
const sql = name => readFileSync(new URL('../sql/'+name+'.sql',import.meta.url),'utf8');
const query = async (s,values=[]) => (await db.query(s,values)).rows;
const errorCode = code => error => error.code === code;
try {
  await db.exec('create role anon; create role authenticated; create role service_role;');
  await db.exec('begin;\n'+sql('001_holiday48')+'\ncommit;');
  const [access,role] = await db.exec(sql('check_access'));
  assert.equal(access.rows.length,4);
  assert.ok(access.rows.every(r=>r.relrowsecurity && r.relforcerowsecurity && !r.schema_usage &&
    !r.can_read && !r.can_insert && !r.can_change && !r.can_delete && r.rpc===(r.rolname==='anon')));
  const writer=role.rows[0];
  assert.ok(writer.prosecdef && !writer.rolcanlogin && !writer.rolsuper && !writer.rolbypassrls && !writer.can_create_public);
  assert.equal((await query(sql('check_qa')))[0].passed,false);
  const testKey = randomBytes(32).toString('hex');
  const friendsKey = randomBytes(32).toString('hex');
  for(const [key,only] of [[testKey,true],[friendsKey,false]]){
    await query("insert into h48_private.writers values(sha256(convert_to($1,'UTF8')),$2)",[key,only]);
  }
  const headers = key => query("select set_config('request.headers',$1,false)",[JSON.stringify({'x-h48-ingest':key})]);
  const write = async (id,code,test) => (await query("select public.h48_record_v1($1,$2,$3) as result",[id,code,test]))[0].result;
  for(const role of ['anon','authenticated']){
    await db.exec('set role '+role);
    for(const name of ['events','writers','friends_daily']){
      await assert.rejects(query('select * from h48_private.'+name),errorCode('42501'));
    }
    await assert.rejects(query("insert into h48_private.events default values"),errorCode('42501'));
    await assert.rejects(write(randomUUID(),'start',true),errorCode('42501'));
    await db.exec('reset role');
  }
  await db.exec('set role anon');
  await headers(randomBytes(32).toString('hex'));
  await assert.rejects(write(randomUUID(),'start',true),errorCode('42501'));
  await headers(testKey);
  await assert.rejects(write(randomUUID(),'start',false),errorCode('42501'));
  await assert.rejects(write(randomUUID(),'finish.plan',true),errorCode('23514'));
  const codes = ['start','replay','reset',...Array.from(sql('breakdown').matchAll(/\('([a-z]+\.[a-z]+)',/g),m=>m[1])];
  assert.equal(new Set(codes).size,29);
  for(const code of codes){
    const id=randomUUID();
    assert.equal(await write(id,code,true),'test');
    assert.equal(await write(id,code,true),'test');
    assert.equal(await write(id,code==='start'?'replay':'start',true),'conflict');
  }
  await db.exec('reset role');
  assert.equal((await query('select count(*)::int n from h48_private.events'))[0].n,29);
  assert.equal((await query('select * from h48_private.friends_daily')).length,0);
  assert.equal(Number((await query(sql('summary')))[0]['開局含重玩與重開']),0);
  await db.exec('set role anon');
  const ids=[];
  for(let i=0;i<2;i++){
    for(const code of ['start','first.bed','finish.chill','vote.fun','replay','reset','first.bed','finish.bed','vote.fun']){
      const id=randomUUID();
      ids.push(id);
      assert.equal(await write(id,code,true),'test');
    }
  }
  await db.exec('reset role');
  assert.equal((await query(sql('check_qa').replace('array[]','$1'),[ids]))[0].passed,true);
  await db.exec('set role anon');
  await headers(friendsKey);
  for(const code of codes)assert.equal(await write(randomUUID(),code,false),'friends');
  await db.exec('reset role');
  const summary=(await query(sql('summary')))[0];
  assert.deepEqual(['開局含重玩與重開','已選首卡','完成','主動票數'].map(k=>Number(summary[k])),[3,12,11,3]);
  const breakdown=await query(sql('breakdown'));
  assert.equal(breakdown.length,26);
  assert.ok(breakdown.every(x=>Number(x['次數'])===1));
  console.log('PASS offline database: 29 codes, retries, conflicts, roles, isolation and two reports');
} finally { await db.close(); }
