// Expensive acceptance test, run explicitly with node. Count terminal states,
// not probabilities. Compare engine outcomes and feasibility on every prefix.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {choose,current,newRound,result,validate,moves,challengeDetails,challengeStatus} from '../../Jobus_game_center/office-match/engine.mjs'
const file=name=>readFileSync(new URL('../../Jobus_game_center/office-match/'+name,import.meta.url),'utf8')
const data=validate(JSON.parse(file('content.json')))
const base=file('app.mjs').match(/const starterDeck=\[(.*?)\]/)[1].replaceAll("'","").split(',')
const tool=process.argv[2] || null
const expected={null:445,ppt:515,tea:481}
const counts={}, lengths={}, examples={}
let leaves=0,prefixes=0,urgent=0,v9=0
function visit(s){
  const d=challengeDetails(data,s)
  const possible=!d.missedUrgent && !d.tooLate
  const terminal=!current(s)
  let achievable=0
  if(terminal){
    const res=result(data,s)
    const title=res.title
    counts[title]=(counts[title]||0)+1
    lengths[s.log.length]=(lengths[s.log.length]||0)+1
    leaves++
    const u=s.time>=0 && s.log.every(e=>!data.cards[e.id].urgent || e.move==='accept')
    const v=s.energy>=65 && s.log.some(e=>e.id==='pitch9' && e.move==='accept')
    assert.equal(challengeStatus(data,s).done,u)
    assert.equal(challengeStatus(data,{...s,challenge:'v9'}).done,v)
    if(u)urgent++
    if(v)v9++
    const key=u && title==='escape'?'urgent-escape':v && title==='awkward'?'v9-awkward':null
    if(key && !examples[key])examples[key]=s.log.map(e=>e.move[0]).join('')
    achievable=Number(u)+2*Number(v)
  }else{
    prefixes++
    for(const m of moves)achievable|=visit(choose(data,s,m))
  }
  assert.equal(possible,!!(achievable&1))
  if(d.v9Failure)assert.equal(achievable&2,0)
  return achievable
}
visit(newRound(data,{base,tool,challenge:'urgent'}))
assert.equal(leaves,3090231)
assert.equal(counts.keeper,expected[tool])
assert.equal(Object.keys(counts).length,7)
assert.ok(Object.keys(lengths).every(n=>n>=12 && n<=15))
if(!tool)assert.deepEqual(counts,{cold:1309514,debt:786775,escape:333907,awkward:344189,burnout:143902,love:171499,keeper:445})
console.log(JSON.stringify({tool,leaves,prefixes,urgent,v9,lengths,counts,examples}))
