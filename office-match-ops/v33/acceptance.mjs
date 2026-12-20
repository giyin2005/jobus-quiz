// Run the optimum policies from the independent mathematical model through the
// browser's actual module, checking the independent ledger after every swipe.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {audit,replay,directPolicy,fixedPolicy,maskedPolicy} from './replay.mjs'
import {begin,choose,current,decks,result,totalWeight,cases,offer,info,cfg} from '../../Jobus_game_center/office-match/proposal/rules.mjs'
const write=(name,data)=>writeFileSync(new URL('evidence/'+name,import.meta.url),data)
const save=(name,data)=>write(name,JSON.stringify(data,null,2)+'\n')
const actual=decks()
assert.equal(totalWeight,audit.totalWeight)
assert.deepEqual(actual,audit.decks)
const summary=[], strata={}, examples={}, split={}, paths=['tool,id,w,noHelpers,role,scene,version,masked,online,unread,memory,full,first']
let games=0,steps=0
const count=(m,key,w)=>m[key]=(m[key]||0)+w
function accumulate(m,values,w){
  count(m,'den',w)
  for(const [key,v] of Object.entries(values))count(m,key,w*Number(v))
}
function run(d,tool,strategy,policy){
  const rs=replay(d,tool,policy,true)
  let s=begin(d,tool),path=''
  for(const t of rs.t){
    const a='←↑→'.indexOf(t.action)
    assert.equal(current(s),t.card)
    // Use the full in-game hint logic on all paths.
    s=choose(s,a)
    steps++
    path+='LUR'[a]
    if(s.time!==t.time||s.spirit!==t.spirit||s.boss!==t.boss||s.debt!==t.debt||s.quoted!==t.quoted||
        s.slide!==t.slide||s.reserved!==t.reserved||s.data[0]!==t.data[0]||s.data[1]!==t.data[1])
      assert.fail(JSON.stringify({tool,strategy,d,t,s}))
  }
  const r=result(s)
  assert.equal(r.win,rs.win)
  assert.equal(s.used,rs.used)
  assert.equal(!s.failure,r.win)
  assert(s.log.length>=12&&s.log.length<=15)
  games++
  const id=tool+'-'+strategy
  if(!examples[id]&&(r.win||!Object.hasOwn(strategies,strategy))){
    examples[id]={d,tool,path,log:s.log,firstFailure:s.failure,win:r.win,title:r.title}
  }
  return {won:r.win,path:path+(r.win?'+':'-')}
}
// A causal first-play policy. Only the E message after payment and the
// current coworker's route may influence the moves. No future coworker lookup.
function online(d,mode){
  let booked=0,note=0
  const mail=d.s===4&&mode==='paid'
  const meeting=d.s===4?(mode==='unread'?0:d.info):+(d.s===1||d.s===3)
  const target=[1,2,2,1,2,1][d.f]
  const fallback=directPolicy({meeting,mail,mask:0,docs:0,note:0},d.v)
  return (k,s)=>{
    if(s.slot!==undefined){
      const road=d.routes[s.slot]
      if(mode==='none'||d.s===2||booked||!road)return 0
      if(d.s===3?road!==3:road!==target)return 0
      booked=road
      if(d.s===1&&s.person<2)note=2
      return 2
    }
    if(k==='contract'||k==='original'){
      const mask=d.s===2?(Math.abs(cases[d.f][0])===8?2:1):booked
      return mask&(k==='contract'?1:2)?2:1
    }
    if(k==='notes')return note||1
    return fallback(k,s)
  }
}
// Fixed section 7 opening. Select the first physical offer. Once reserved,
// later coworkers cannot improve it. Optimize both file moves and minutes.
function first(d,t){
  const meeting=d.s===4?d.info:+(d.s===1||d.s===3)
  const mail=+(d.s===4)
  const p={meeting,mail,mask:0,docs:0,note:0}
  let s=begin(d,t)
  while(!offer(s))s=choose(s,directPolicy(p,d.v)(current(s)),false)
  for(let i=0;i<3;i++){
    if(offer(s).eligible){p.mask=1<<i;break}
    s=choose(s,0,false)
  }
  for(let docs=0;docs<4;docs++)for(let note=0;note<2;note++){
    const policy=directPolicy({...p,docs,note},d.v)
    if(replay(d,t,policy).win)return policy
  }
  return directPolicy(p,d.v)
}
const strategies={noHelpers:1,role:2,scene:3,version:4,masked:5,online:6,unread:6,memory:6,full:7,first:8}
for(const it of audit.results){
  const t=it.tool,byMask=new Map(it.routesMasked.map(p=>[p.key,p]))
  const totals={},str=strata[t]={},pairs=split[t]={}
  for(const d of actual){
    const q=it.tables
    const config=byMask.get([d.s,d.f,d.v,d.order,...d.roles].join(','))
    const policies={
      noHelpers:online(d,'none'),role:fixedPolicy(q.g2,d),scene:fixedPolicy(q.g3[d.s],d),
      version:fixedPolicy(q.g4[d.s*2+d.v-8],d),masked:maskedPolicy(config,d),
      online:online(d,'paid'),unread:online(d,'unread'),memory:online(d,'memory'),
      full:directPolicy(it.witnesses[d.id],d.v),first:first(d,t),
      reject:()=>0,accept:()=>2,defer:()=>1,blueOnly:k=>['report','bill'].includes(k)?2:0,
      pitchAndQuote:k=>['slide8','meeting'].includes(k)||k==='slide9'&&d.v===9?2:0
    }
    const values={},record=[t,d.id,d.w]
    for(const [k,policy] of Object.entries(policies)){
      const {won,path}=run(d,t,k,policy)
      values[k]=won
      if(k in strategies)record.push(path)
      else assert(!won)
    }
    paths.push(record.join(','))
    assert.equal(values.noHelpers,d.s===2)
    const scene='ABCDE'[d.s],group='甲乙丙丁戊己'[d.f]
    const prefix=scene+'-'+group+'-V'+d.v+'-'+d.k+'-'+(d.s===4?d.info:'na')
    accumulate(totals,values,d.w)
    for(const key of [scene,prefix])accumulate(str[key]??={},values,d.w)
    if(d.s===4)accumulate(str['E-'+d.info]??={},values,d.w)
    if(d.s<2&&[2,3].includes(d.f))accumulate(pairs[scene+group]??={},values,d.w)
  }
  const W=totals.den
  assert.deepEqual([totals.role,totals.scene,totals.version],it.tables.stats)
  assert.equal(totals.masked,it.maskedTotal)
  assert(totals.masked*10<=W*9&&totals.version<=totals.masked&&totals.masked<=totals.full)
  assert.equal(totals.first,it.stats.literal)
  assert.equal(totals.noHelpers*5,W)
  assert.equal(totals.unread*10,9*W)
  assert.equal(str.E.unread*2,str.E.den)
  for(const k of ['online','full','memory'])assert.equal(totals[k],W)
  for(const p of Object.values(pairs))assert.equal(p.first*2,p.den)
  for(const p of it.pairedStats)assert.equal(p.rejectFirstCostsWin*2,p.den)
  if(t===0)for(const r of it.influence)assert(r.necessary>0&&r.harmful>0)
  summary.push({t,totals,percent:Object.fromEntries(Object.keys(strategies).map(k=>[k,100*totals[k]/W])),
    gainPoints:[100*(totals.scene-totals.role)/W,100*(totals.version-totals.scene)/W],
    influence:it.influence.map(r=>({...r,necessaryPct:100*r.necessary/W,harmfulPct:100*r.harmful/W})),
    pairs:it.pairedStats,tables:it.tables})
  console.log('PASS',t,totals)
}
save('acceptance.json',{decks:actual.length,starts:actual.length*3,games,steps,summary,split})
save('strata.json',strata)
save('examples.json',examples)
write('paths.csv.gz',gzipSync(paths.join('\n')+'\n',{level:9}))
console.log('PASS',games,'games',steps,'steps')
