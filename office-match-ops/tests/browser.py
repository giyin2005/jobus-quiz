"""Run against a static *office-match/* root. Prints reproducible acceptance data."""
import json, os, shutil, sys
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:3703/"
out = Path(__file__).resolve().parents[1] / "evidence" / "v02"
out.mkdir(exist_ok=True)
records=[]
errors=[]
external=[]
writes=[]
def event(test, **values):
    result=dict(check=test,**values)
    print(json.dumps(result,ensure_ascii=False),flush=True)
    records.append(result)
def open_page(w,h,touch=False,fast=False,seed=291):
    p=b.new_page(viewport=dict(width=w,height=h),is_mobile=touch,has_touch=touch,
        reduced_motion="reduce" if fast else "no-preference")
    p.set_default_timeout(5000)
    p.on("pageerror",lambda error:errors.append(str(error)))
    def request(r):
        if r.method!="GET": writes.append(r.method)
        if urlsplit(r.url).netloc!=urlsplit(base).netloc: external.append(urlsplit(r.url).netloc)
    p.on("request",request)
    p.add_init_script(f"let seed={seed};Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)")
    return p

def load(p):
    response=p.goto(base)
    assert response.ok and "Office Match" in p.title(),response.status
    p.wait_for_selector('#welcome')
    assert not p.locator('#optIn').is_checked()
    assert '12～15' in p.locator('#welcome').inner_text()
    p.locator('#start').click()
    p.wait_for_selector("#card .toy")
    p.wait_for_function("document.querySelector('.toy img').complete")
    assert p.locator('.missing').count()==0
def check_fit(p):
    bad=p.evaluate("""() => {
        const rect=q=>document.querySelector(q).getBoundingClientRect()
        const bad=[]
        for(const q of ['header','nav','.stat','.bio','.name h2','.name span','.bio p','#controls button','.tag','.number','.photo']){
          for(const e of document.querySelectorAll(q)){
            const r=e.getBoundingClientRect()
            if(r.left < -0.5 || r.top < -0.5 || r.bottom > innerHeight+0.5 || r.right > innerWidth+0.5 ||
              e.clientWidth+1<e.scrollWidth || e.clientHeight+1<e.scrollHeight)bad.push([q,r.toJSON(),e.scrollWidth,e.scrollHeight])
          }
        }
        function overlap(a,b) {
          const x=rect(a),y=rect(b)
          if(x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top) bad.push([a,b])
        }
        for(const a of ['nav','.brand','#stats','#controls'])overlap(a,'#card')
        overlap('nav','#stats')
        overlap('#stats','#controls')
        if(rect('.photo').height<124)bad.push('photo too short')
        return bad
    }""")
    assert not bad,(p.viewport_size,bad)
def count(p):
    return int(p.locator('#card .number b').inner_text())
def stats(p):
    return p.locator('.stat b').all_text_contents()
def drag(p,dx,dy,touch=None,during=None):
    bounds=p.locator('#card').bounding_box()
    x=bounds['x']+bounds['width']/2
    y=bounds['y']+bounds['height']/2
    if touch:
        def send(t,i):
            touch.send("Input.dispatchTouchEvent",dict(type=t,touchPoints=[] if not i and t=="touchEnd"
                else [dict(x=x+dx*i,y=y+dy*i,id=1)]))
        send("touchStart",0)
        for j in range(1,5):send("touchMove",j/4)
        p.wait_for_timeout(45)
        if during:during()
        send("touchEnd",0)
    else:
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x+dx,y+dy,steps=5)
        if during:during()
        p.mouse.up()
def drag_game(touch):
    w,h=(390,844) if touch else (1440,900)
    p=open_page(w,h,touch)
    load(p)
    check_fit(p)
    get=lambda q:p.locator(q)
    assert stats(p)==['60分','80','60','0分']
    p.screenshot(path=out/('phone.png' if touch else 'desktop.png'))
    client=p.context.new_cdp_session(p) if touch else None
    for x,y in [(27,4),(90,86),(-104,-100),(0,129)]:
        drag(p,x,y,client)
        p.wait_for_timeout(330)
        assert count(p)==1 and stats(p)==['60分','80','60','0分']
        assert get('#card').evaluate('e=>!e.style.transform && !e.dataset.move')
    for i,(x,y,move) in enumerate([(130,-8,'accept'),(-121,16,'reject'),(9,-131,'defer')]):
        old=get('#card .face').inner_html()
        def mid():
            assert get('#card').get_attribute('data-move')==move
            assert get('#card .face').inner_html()!=old
            assert get('#card').evaluate('e=>e.style.transform.includes("rotate")')
            if touch:p.screenshot(path=out/('swipe-'+move+'.png'))
        drag(p,x,y,client,mid)
        p.evaluate("""()=>{for(let i=0;i<10;i++)document.querySelector('#controls .accept').click()}""")
        p.wait_for_timeout(320)
        assert count(p)==i+2 and get('#feedback').is_visible()
        if i==0:
            assert stats(p)==['52分','74','75','0分']
            if touch:
                p.wait_for_timeout(200)
                p.screenshot(path=out/'feedback.png')
        assert p.url==base and p.evaluate('window.scrollY+window.scrollX')==0
    get('#past').click()
    assert get('.entry').count()==3
    p.keyboard.press('ArrowLeft')
    assert count(p)==4
    get('#close').click()
    get('#guide').click()
    assert '交完就走' in get('#detail').inner_text()
    p.keyboard.press('Escape')
    get('#audio').click()
    get('#audio').click()
    while get('#play').is_visible():
        drag(p,-123,4,client)
        p.wait_for_timeout(305)
    assert get('#report').is_visible() and '勿擾模式' in get('#report').inner_text()
    assert get('.totals b').all_text_contents()[:3]==['1','10','1']
    get('#replay').click();get('#go').click()
    assert stats(p)==['60分','80','60','0分'] and count(p)==1
    get('#past').click()
    assert get('.entry').count()==0
    event("swipe",viewport=[w,h],input="CDP touch" if touch else "mouse",round=12,invalid=4,
        moves=3,extraClicksIgnored=30,scroll=0,history=True,replay=True)
    p.close()
def strategies():
    for strategy in ["accept","reject","defer","mixed"]:
        p=open_page(360,640,True,True,seed=14)
        load(p)
        actions=[]
        names=[]
        while p.locator('#play').is_visible():
            check_fit(p)
            n=count(p)
            assert n==len(actions)+1 and n<=15
            name=p.locator('#card .name h2').inner_text()
            names.append(name)
            if strategy=='mixed':
                move='accept' if p.locator('#card .urgent').count() or name in ('續命小拿鐵','董事長的貓') else 'defer' if name in ('行事曆妹妹','歸檔小箱','慶生蛋糕','逆時小鬧鐘') else 'reject'
            else:move=strategy
            actions.append(move)
            p.keyboard.press(dict(accept='ArrowRight',reject='ArrowLeft',defer='ArrowUp')[move])
            p.wait_for_function("n=>!document.querySelector('#report').hidden || +document.querySelector('.number b').textContent!==n",arg=n)
        clock=p.locator('.clock b').inner_text()
        ending=p.locator('#report h2').inner_text()
        assert (clock=='18:00') == (strategy!='accept')
        assert p.locator('.totals b').all_inner_texts()[:3]==[str(actions.count(m)) for m in ('accept','reject','defer')]
        if strategy=='accept':
            assert 14<=len(actions)<=15 and any(n in names for n in ['簡報寶寶 V9','飲料錢還沒轉','會議紀錄君','負責人寫你'])
            p.screenshot(path=out/'report.png')
        if strategy!='mixed': assert ending!='交完就走'
        p.locator('#replay').click();p.locator('#go').click()
        assert stats(p)==['60分','80','60','0分'] and count(p)==1 and '/ 12' in p.locator('#card .number').inner_text()
        event("strategy",strategy=strategy,clock=clock,title=ending,cards=names)
        p.close()
def welcome_layout(cases):
    p=open_page(390,844,True,True)
    p.goto(base)
    p.wait_for_selector('#start')
    p.evaluate("Promise.all([...document.querySelectorAll('#cast img')].map(img=>img.decode()))")
    for w,h in cases:
        p.set_viewport_size(dict(width=w,height=h))
        assert p.locator('#welcome').evaluate('e=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1'),(w,h)
        assert p.locator('#start').evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight')
        if w in (390,320,1440):p.screenshot(path=out/('welcome-'+str(w)+'.png'))
    event('welcome',viewports=cases)
    p.close()

def responsive():
    cases=[(320,568),(360,640),(375,667),(390,844),(412,915),(430,932),(568,320),(844,390),(768,1024),(1024,768),(1280,720),(1440,900)]
    welcome_layout(cases)
    p=open_page(390,844,True,True)
    load(p)
    for w,h in cases:
        p.set_viewport_size(dict(width=w,height=h))
        check_fit(p)
        if w==320:p.screenshot(path=out/'small.png')
        p.locator('#guide').click()
        p.locator('#close').click()
    event('layout',viewports=cases)
    p.close()
def failures():
    p=open_page(320,568,True,True)
    p.route('**/content.json',lambda route: route.fulfill(status=200,body="{}"),times=1)
    p.route('**/*.webp',lambda route: route.abort())
    p.route('**/api/**',lambda route: route.abort())
    p.add_init_script("window.AudioContext=undefined;window.webkitAudioContext=undefined")
    p.goto(base)
    p.locator('#loading button').click()
    p.wait_for_selector('.missing')
    p.locator('#start').click()
    p.locator('#audio').click()
    for i in range(12):p.locator('#controls .reject').tap()
    p.wait_for_selector('#report .missing')
    assert p.locator('#report h2').inner_text()=='勿擾模式'
    p.locator('#replay').tap();p.locator('#go').tap()
    assert count(p)==1
    event("fallback",malformedJSON="retry",allWebP="blocked",audio="unavailable",api="blocked",round=12,replay=True)
    p.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"))
    event('browser',chromium=b.version,physicalDevice=False)
    responsive()
    drag_game(False)
    drag_game(True)
    strategies()
    failures()
    assert not errors and not writes and not external,(errors,writes,external)
    event('network',pageErrors=errors,writes=writes,thirdParty=external)
    b.close()
(out/'browser.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
