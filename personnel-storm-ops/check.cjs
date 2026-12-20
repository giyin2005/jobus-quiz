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
assert.equal(source(data[1],{cards:[2,1]},1).fact,'17:42 儲存草稿');
assert.equal(randomCase(new Set([0,1]),3),2);
console.log('PASS',total,'paths,',checks,'claim combinations, privacy, re-use, S17, draw');
