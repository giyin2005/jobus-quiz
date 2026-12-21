const assert=require('node:assert/strict');
const pages=new Map(JSON.parse(require("node:fs").readFileSync(0,"utf8")).map(row=>[row.key,row]));
const reachable=new Set(['home']);
for(const k of reachable){
  const page=pages.get(k);
  assert.ok(page?.links.length,k);
  assert.doesNotMatch(JSON.stringify(page),/undefined|S17/);
  for(const [to] of page.links)reachable.add(to);
}
assert.equal(reachable.size,pages.size);
const legal=[{'12':0,'21':0,'01':1},{'20':0,'01':1,'10':1},{'12':0,'21':0,'02':1,'20':1}];
const counts=[0,0,0];
for(let i=0;i<3;i++)for(const op of i?['','B']:[''])for(const g of [0,1]){
  const entry='case'+i+op, prefix=entry+'g'+g;
  const orders=['','0','1','2','01',i===1?'20':'12','21',...(i===1?['10']:['02']),...(i===2?['20','10']:[])];
  for(const hand of orders)for(const route of [2,legal[i][hand]].filter(Number.isInteger)){
    let key=op?'case'+i+'g0confirm2new':'home';
    function go(to){
      assert.ok(pages.get(key).links.some(([dest])=>dest===to),key+' -> '+to);
      key=to;
    }
    go(entry);go(entry+'think');go(entry+'goals');go(entry+'portal'+g);go(entry+'arrive'+g);go(prefix);
    for(const card of hand){
      const prev=key;
      go(prev+'q'+card);go(prev+card+'read');go(prev+card);
    }
    const last=key;
    assert.ok(pages.get(key).title.includes('剩 '+(2-hand.length)+' 個查證點'));
    go(last+'pre');go(last+'meet');
    if(i){
      const target=last+'confirm'+route;
      go(target);
      for(const step of ['fact','ruling','after','now','dispatch','sent','new'])go(target+step);
    }else{
      if(route!==2)go(last+'claim'+route);
      go(prefix+'confirm'+route);go(prefix+'reply'+route);
      if(route===0){go(prefix+'return');go(prefix+'chat');go(prefix+'morning')}else go(prefix+'return'+route)
      go(prefix+'end'+route);
    }
    assert.ok(pages.get(key).paragraphs.some(t=>t.includes('本局目標'+(g===route?'已':'未')+'達成')));
    go('home');
    counts[i]++;
  }
}
assert.deepEqual(counts,[22,44,56]);
console.log('PASS reader graph. All',pages.size,'nodes reachable with onward links. 122 routes verified',counts);
