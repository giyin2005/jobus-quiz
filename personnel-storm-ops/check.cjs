const assert = require('node:assert/strict');
const {newRound, available, uncover, source, objection, randomCase} = require('../personnel-storm/rules.js');
const data = require('../personnel-storm/cases.json');
const expected = [
  {'12':0,'21':0,'01':1,'02':2},
  {'20':0,'01':1,'10':1,'21':2},
  {'12':0,'21':0,'02':1,'20':1,'01':2,'10':2}
];
let total=0, checks=0;
data.forEach((s,id)=>{
  const visit = r => {
    total++;
    const path = r.cards.join('');
    const want = path.length < 2 ? 2 : expected[id][path];
    assert.notEqual(want,undefined);
    for(let claim=0;claim<=3;claim++) {
      const candidate = {...r, claim, selected:r.cards, sealed:r.cards.filter(i=>s.sources[i].private)};
      assert.equal(!objection(s,candidate),claim===2 || claim===want, id+' '+path+' '+claim);
      checks++;
      if(claim===want && want!==2) {
        assert.ok(objection(s,{...candidate,selected:[r.cards[0]]}));
        if(candidate.sealed.length)assert.match(objection(s,{...candidate,sealed:[]}),/不能公開/);
      }
    }
    for(let i=0;i<3;i++) {
      if (available(s,r,i)) {
        let copy=structuredClone(r);
        assert.ok(uncover(s,copy,i));
        assert.equal(uncover(s,copy,i),false);
        visit(copy);
      }
    }
  };
  visit(newRound(id));
});
assert.equal(total,26);
assert.equal(source(data[1],{cards:[2,1]},1).fact,'酉時謄錄');
const {recordFor,routeGap}=require('../personnel-storm/rules.js');
const scenes=require('../personnel-storm/scenes.json');
assert.equal(recordFor(scenes[1],{id:1,cards:[2,1]},1).fact,'17:42 儲存草稿');
for(const id of [1,2]){
  for(const [order,which] of Object.entries({...expected[id],'':2,0:2,1:2,2:2})){
    const r={id,cards:Array.from(order,Number)};
    for(const i of [0,1,2]){
      assert.equal(!!recordFor(scenes[id],r,i),order.includes(String(i)));
      assert.equal(!routeGap(data[id],r,i),i===which||i===2);
    }
  }
}
assert.equal(randomCase(new Set([0,1]),3),2);
console.log('PASS',total,'paths,',checks,'claim combinations, privacy, re-use, S17, draw');

// Compare every pair with the independent table above, including illegal repeat/late pairs.
const {spendAce}=require('../personnel-storm/rules.js');
let accepted=0;
data.forEach((s,id)=>{
  for (let a=0;a<3;a++) for(let b=0;b<3;b++) {
    const r=newRound(id), exp=Object.hasOwn(expected[id],String(a)+b);
    assert.equal(spendAce(s,r,[a,b]),exp);
    if(exp){
      accepted++;
      assert.deepEqual(r.cards,[a,b]);
      assert.equal(r.ace,true);
      assert.equal(spendAce(s,r,[b,a]),false);
      assert.equal(uncover(s,r,3-a-b),false);
    }else assert.deepEqual(r,newRound(id));
    const partial=newRound(id);
    assert.equal(uncover(s,partial,a),true);
    assert.equal(spendAce(s,partial,[a,b]),false);
    assert.deepEqual(partial.cards,[a]);
  }
});
assert.equal(accepted,14);
console.log("PASS 27 full ace pairs (14 legal, 13 rejected), 27 partial-hand attempts rejected");
