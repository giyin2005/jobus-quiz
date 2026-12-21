"""Check a 320px new session and the R5 host snapshots independently of route totals."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import hashlib,subprocess
here=Path(__file__).resolve().parent
repo=here.parents[1]
old=subprocess.check_output(['git','show','cc2e372ccd2b4fbe6c2259838a2ad01cd16b2752:personnel-storm/index.html'],cwd=repo)
current=(repo/'personnel-storm/index.html').read_bytes()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 errors=[]
 def load(data):
  global page,root
  page=b.new_page(viewport=dict(width=320,height=568),is_mobile=True,has_touch=True,reduced_motion='reduce',locale='zh-TW')
  print(b.version,hashlib.sha256(data).hexdigest(),flush=True)
  page.context.set_offline(True)
  page.set_default_timeout(90000)
  page.on('pageerror',lambda err:errors.append(str(err)))
  page.evaluate("window.openai={setWidgetState:async s=>{window.saved=structuredClone(s)}}")
  page.set_content(data.decode())
  root=page.locator('#storm-r1')
 def act(seq):
  root.evaluate("""(el,seq)=>{
   for(const k of seq.split(' ')){
    const b=[...el.querySelectorAll(k.startsWith('#')?k:'[data-act="'+k+'"]')].find(n=>n.getClientRects().length);
    if(!b && k==='skip')continue;
    if(!b || b.disabled)throw Error(k+el.innerText);
    b.click()
   }
  }""",seq)
 def stage(k):
  return root.get_attribute('data-view')==k
 def check(label):
  data=root.evaluate("""el=>{
   const nodes=[...el.querySelectorAll('button')].filter(b=>b.getClientRects().length);
   const overflow=nodes.filter(n=>n.getBoundingClientRect().x<0||n.getBoundingClientRect().right>innerWidth+1);
   const tip=el.querySelector('#app .direction');
   return [el.scrollWidth-el.clientWidth,overflow.map(n=>n.innerText),tip?.getBoundingClientRect().bottom,Math.min(...nodes.map(n=>n.offsetHeight))];
  }""")
  print(label,data,flush=True)
  assert data[0]<=2 and not data[1] and (not data[2] or data[2]<568)
  assert data[3]>=44 and not errors
 load(old)
 act('open:0 skip thought skip goals goal:0 enter skip desk preview meeting claim:0')
 assert stage('present')
 stranded=page.evaluate('saved')
 act('#brand home open:2 skip thought skip goals goal:1 enter skip desk source:0 take:0 desk')
 active=page.evaluate('saved')
 page.close()
 load(current)
 def resume(data):
  page.evaluate("s=>dispatchEvent(new CustomEvent('openai:set_globals',{detail:{globals:{widgetState:s}}}))",data)
 resume(stranded)
 assert stage('meeting') and '查看缺哪份' in root.inner_text()
 act('gap:0 dismiss claim:2')
 assert stage('confirm')
 resume(active)
 assert stage('office') and '剩 1 個查證點' in root.inner_text() and '私下證言' in root.inner_text()
 print('PASS original R5 HR unsupported presentation -> choose again, R5 engineering hand retained')
 act('#brand home')
 check('home')
 assert '裁撤名單' in root.inner_text() and '明日早朝' not in root.inner_text()
 for idx,(g,seq) in enumerate([(1,'fold source:2 take:2'),(0,'fold source:1 take:1'),(0,'source:0 take:0')]):
  act(f'open:{idx} skip')
  check('intro')
  act('thought skip goals')
  check('goals')
  act(f'goal:{g} enter skip')
  check('arrival')
  act('desk '+seq+' desk')
  check('lost')
  act('preview dismiss')
  btn=root.locator('[data-act="source:'+str([1,0,2][idx])+'"]:visible')
  assert btn.locator('b').inner_text() in root.locator('.direction:visible').inner_text()
  btn.tap(timeout=12000)
  assert '查證前' in root.inner_text()
  act('dismiss #brand home')
  print('PASS additional lost choice -> tap recommended card',idx,flush=True)
 assert not errors
 b.close()
