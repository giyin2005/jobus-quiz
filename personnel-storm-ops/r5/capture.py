"""Capture the played scenes and distinguish entrance motion from a clipped control."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from hashlib import sha256
base=Path(__file__).resolve().parent
out=base/'evidence'
doc=(base.parents[1]/'personnel-storm/index.html').read_bytes()
print('SHA-256',sha256(doc).hexdigest())
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    p.context.set_offline(True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_content(doc.decode())
    root=p.locator('#storm-r1')
    root.locator('.cover').first.wait_for()
    def take(keys,shot):
        data=root.evaluate("""async(root,steps)=>{
          for(let key of steps.split(' ')){
            const b=root.querySelector('main>:not([hidden]) [data-act="'+key+'"]')
            if(!b&&key==='skip')continue;
            if(!b||b.disabled)throw Error(key+' '+root.innerText.slice(-120));
            b.click()
          }
          const delta=()=>root.scrollWidth-root.clientWidth;
          const right=()=>Math.max(...Array.from(root.querySelectorAll('button')).map(e=>e.getBoundingClientRect().right));
          const before=delta(),actors=root.querySelector('.duo .side:last-child')?.getBoundingClientRect().right;
          const buttonEdge=right();
          await Promise.allSettled(root.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished));
          return {before,actors,buttonEdge,settled:delta(),right:right(),width:root.clientWidth};
        }""",keys)
        print(shot,data,flush=True)
        assert data['settled']<=3 and data['right']<=data['width'] and data['buttonEdge']<=data['width'],data
        p.screenshot(path=out/(shot+'.jpg'),full_page=True,quality=90)
    take('open:1 skip thought skip goals goal:0 enter arrive skip desk','sales-desk')
    take('source:2 take:2 desk source:0 take:0 desk preview meeting pick:0 pick:2 submit','sales-proof')
    take('answer:0 return','sales-now')
    take('claim:0 recipient:1 send','sales-time')
    take('echo holdEcho','sales-echo')
    take('reply skip end','sales-end')
    take('home open:2 skip thought skip goals goal:0 enter arrive skip desk','engineer-desk')
    take('fold source:1 take:1 desk source:2 take:2 desk preview meeting pick:1 pick:2 submit','engineer-proof')
    take('answer:1 return','engineer-now')
    take('claim:0 send echo reply skip','engineer-reply')
    take('end swap skip thought skip goals goal:1 enter arrive skip desk ace source:0 queue:0 source:2 spend:2 nextRead desk preview meeting pick:2 pick:0 submit','engineer-private')
    take('answer:0 return claim:1 recipient:1','engineer-send')
    take('send echo reply skip end','engineer-end')
    assert not errors,errors
    browser.close()
