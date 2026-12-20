from pathlib import Path
from math import comb, factorial
from collections import Counter
import json,subprocess,shutil,re,html
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
out=root/'office-match-ops/manual'
startcode=(root/'Jobus_game_center/office-match/app.mjs').read_text()
available=json.loads((root/'Jobus_game_center/office-match/content.json').read_text())
witness=json.loads((root/'office-match-ops/evidence/gate0/p1/story.json').read_text())['reports']
git=lambda *a:subprocess.check_output(['git',*a],cwd=root,text=True).strip()
sha=git('log','-1','--format=%H','--','Jobus_game_center/office-match')
assert not git('diff',sha,'--','Jobus_game_center/office-match')
for f in out.iterdir():
 if f.suffix not in ('.md','.html'):continue
 source=f.read_text()
 assert sha[:12] in source,f
 for ref,a,b in re.findall(r'/office-match/([a-z.]+)#L([0-9]+)-L([0-9]+)',source):
    assert 1<=int(a)<=int(b)<=len((root/'Jobus_game_center/office-match'/ref).read_text().splitlines()),(ref,a,b)
table=(out/'03-路徑對照表.html').read_text()
for filename in ('engine.mjs','progress.mjs'):
 assert (root/'Jobus_game_center/office-match'/filename).read_text().replace('export ','') in table
assert json.dumps(available,ensure_ascii=False) in table
assert "".join(re.search(r"const starterDeck=\[([^\n]+)\]",startcode)[1])=="'report','calendar','mail','bill','coffee','cake','bug','pitch','archive','tea','cat','devil'"
# A separate combinatorial count that does not execute the path indexer's algorithm.
def C(n,k):
    return comb(n,k) if 0<=k<=n else 0
def count_actions(c,p):
    ans=0
    for k in range(c+1):
        inc=C(c-1,k-1) if p else 0
        regular=C(c,k)-inc
        factor=(3**(k-1)*5 if k<3 else 27) if inc else 0
        ans+=3**(12-c)*2**(c-k)*(regular*3**min(k,3)+inc*factor)
    return ans
decks=Counter()
for u in range(2,4):
    for l in range(2,5):
        for c in range(2,5):
            for rare in (0,1):
                for p in (0,1):
                    decks[c,p]+=C(3,u)*C(4,l)*C(3,c-p)*C(6,11-u-l-c-rare)*(1+rare)
expected={f'{c}:{p}':count_actions(c,p) for (c,p),n in decks.items() if n}
total=sum(decks[c,p]*count_actions(c,p)*factorial(11) for c,p in decks)
assert total==2081218397701766400
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 p=b.new_page(viewport={'width':390,'height':844})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_content((out/'03-路徑對照表.html').read_text())
 verified=p.evaluate("""({witness,expected})=>{
  function assert(ok,message){if(!ok)throw Error(message)}
  const tested=new Map()
  // All abstract original orders, preserving positions of every relevant trigger.
  // Tasks with no follow-up are indistinguishable for this check only.
  const masks=['pitch','meeting','tea','devil']
  let arrangements=0
  for(let mask=0;mask<16;mask++){
    const selected=masks.filter((_id,i)=>mask&(1<<i))
    if(selected.length<2)continue
    const label=selected.length+':'+Number(selected.includes('pitch'))
    const value=BigInt(expected[label])
    const base=Array(12).fill('report')
    function visit(list){
      if(!list.length){
        assert(leaves(base,0)===value,'不同排列的列數不一致')
        arrangements++
        return
      }
      for(let i=1;i<12;i++)if(base[i]==='report'){
        base[i]=list[0];visit(list.slice(1));base[i]='report'
      }
    }
    visit(selected)
  }
  assert(document.querySelectorAll('section.panel')[2].querySelectorAll('tbody tr').length===75,'卡片選項表數')
  function rank(base,letters){
   let s=newRound(cards,{base}),index=0n
   for(const letter of letters){
    const m=({r:'reject',d:'defer',a:'accept'})[letter]
    for(const x of moves){
      const after=choose(cards,s,x)
      if(x===m){s=after;break}
      index+=leaves(after.deck.slice(after.log.length),after.chains)
    }
   }
   assert(!current(s),'路徑未結束')
   return index
  }
  function globalIndex(base,rank){
   const group=groups.find(g=>g.base.every(id=>base.includes(id)))
   assert(group,'牌組不合法')
   const tail=group.base.slice(1)
   let i=0n
   for(const id of base.slice(1)){
    const pos=tail.indexOf(id)
    i+=BigInt(pos)*factorial[tail.length-1]
    tail.splice(pos,1)
   }
   return group.start+i*group.count+rank
  }
  const same=(a,b)=>a.join()===b.join()
  const cases=[]
  for(let i=0;i<witness.length;i++){
   const rec=witness[i]
   const base=rec.order.filter(id=>cards.cards[id].kind!=='連鎖')
   const cfg=i===1?{tool:'ppt',challenge:'urgent'}:i===2||i===3?{tool:'tea',challenge:'v9'}:i===4?{tool:'ppt',challenge:'urgent'}:{}
   const rankAt=rank(base,rec.actions)
   const index=globalIndex(base,rankAt)
   const ordered=deckAt('random',index)
   assert(same(ordered.base,base) && ordered.rank===rankAt,'洗牌全域編號無法還原')
   const got=playAt(base,rankAt,cfg)
   assert(same(got.steps.map(x=>x.id),rec.order),'順序不符')
   assert(got.result.title===rec.key,'稱號不符 '+i)
   assert(got.result.clock===rec.clock,'時間不符 '+i)
   assert(got.state.energy===rec.energy,'精神值不符 '+i)
   if(!tested.has(rec.key)){tested.set(rec.key,true);cases.push({key:rec.key,title:rec.title,mode:same(base,starter)?'固定牌組':'換一副牌',index:String((same(base,starter)?rankAt:index)+1n),actions:rec.actions,...cfg,actualClock:got.result.clock})}
  }
  assert(tested.size===9,'結局不足')
  for(const mode of ['fixed','random']){
   const total=mode==='fixed'?proofFixed:proofTotal
   for(const k of [0n,1n,2n,total/2n,total-2n,total-1n]){
    const {base,rank:index}=deckAt(mode,k)
    const result=playAt(base,index,{})
    assert(result.steps.length>=12 && result.steps.length<=15,'長度')
    const reencoded=rank(base,result.steps.map(x=>x.move[0]).join(''))
    assert(reencoded===index,'牌序內的路徑編號不能反解')
    if(mode==='random')assert(globalIndex(base,reencoded)===k,'全域編號不能反解')
   }
  }
  return {arrangements,cases,baseSets:groups.length}
 }""",dict(witness=witness,expected=expected))
 assert not errors,errors
 p.select_option('#entry','quick')
 p.fill('#index',verified['cases'][1]['index'])
 p.locator('button[type=submit]').click()
 assert '《交完就走》 18:00' in p.locator('#results').inner_text()
 assert '挑戰成功，+2 點' in p.locator('#results').inner_text()
 p.check('#otherTab')
 assert '18:02' in p.locator('#results').inner_text()
 assert '留在 V9，重選' in p.locator('#steps').inner_text()
 p.uncheck('#otherTab')
 p.select_option('#entry','menu')
 p.check('#won-urgent')
 p.check('#trial')
 p.select_option('#challenge','v9')
 p.select_option('#tool','tea')
 p.fill('#index',verified['cases'][2]['index'])
 p.locator('button[type=submit]').click()
 assert '《最後一盞燈》 18:02' in p.locator('#results').inner_text()
 assert '已交 V9・精神 65/65' in p.locator('#results').inner_text()
 p.select_option('#mode','random')
 p.select_option('#challenge','')
 p.select_option('#tool','')
 p.fill('#index',str(total))
 p.locator('button[type=submit]').click()
 assert p.locator('#next').is_disabled()
 assert p.locator('#results tr').count()==1
 p.fill('#index',str(total+1))
 p.locator('button[type=submit]').click()
 assert '輸入' in p.locator('#error').inner_text()
 assert not errors,errors
 b.close()
verified.update(commit=sha,fixed=count_actions(3,1),total=total,positions=factorial(11)*sum(decks.values()))
(root/'office-match-ops/evidence/gate0/p1/manual.json').write_text(json.dumps(verified,ensure_ascii=False,indent=2)+'\n')
print(verified)
