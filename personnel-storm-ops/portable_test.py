"""Exercise the actual document via a temporary loopback-only HTTP listener."""
from pathlib import Path
import hashlib
from threading import Thread
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'personnel-storm'
out=Path(__file__).resolve().parent/'r8'/'evidence'
out.mkdir(exist_ok=True,parents=True)
paths=[
 (0,0,'12',0,'三人移出名單'),(0,1,'01',1,'守口如瓶'),(0,0,'02',2,'還沒蓋下的章'),
 (1,0,'20',0,'業績悄悄改回'),(1,1,'01',1,'更正寫進紀錄'),(1,0,'21',2,'一筆業績待確認'),
 (2,0,'12',0,'紀錄補上 70 分鐘'),(2,1,'02',1,'前輩出面說明'),(2,0,'01',2,'書面說明已收件')]
digest=hashlib.sha256((root/'index.html').read_bytes()).hexdigest()
print('SHA-256',digest)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def verify(b,url,w,h,mode):
    p=b.new_page(has_touch=True,is_mobile=True,java_script_enabled=mode!='off',reduced_motion='reduce',viewport=dict(width=w,height=h))
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.set_default_timeout(12000)
    if mode=='old':
        p.add_init_script("HTMLDialogElement.prototype.showModal=undefined")
    resp=p.goto(url)
    assert resp.status==200 and digest==hashlib.sha256(resp.body()).hexdigest()
    assert p.locator('main .case:visible' if mode=='off' else 'main .cover:visible').count()==3
    p.screenshot(path=out/f'{w}-{mode}.png')
    if mode!='off':
        for action in 'open:0 skip thought skip goals goal:0 enter skip desk fold source:1 take:1 desk source:2 take:2 desk preview meeting claim:0 pick:1 pick:2 submit answer:1 resolve skip epilogue skip return send skip morning skip end retry'.split():
            p.wait_for_timeout(255)
            p.locator('[data-act="'+action+'"]:visible').last.tap()
        assert p.locator('#storm-r1').get_attribute('data-view')=='intro'
        print('PASS HTTP animated edition (reduced motion), landing to result and replay',w)
    else:
        def go(key):
            p.locator('.leaf:is(:target,#home):visible a[href="#'+key+'"]').first.tap()
            dest=p.locator('#'+key)
            dest.wait_for(state='visible')
            assert p.locator('.leaf:visible').count()==1
            assert dest.bounding_box()['width']<=w
        for i,g,cards,end,expected in paths:
            entry='case'+str(i)
            go(entry)
            prefix=entry+'g'+str(g)
            for step in ("think","goals","portal"+str(g),"arrive"+str(g)):go(entry+step)
            go(prefix)
            key=prefix
            for card in cards:
                go(key+'q'+card)
                key+=card
                go(key+'read')
                go(key)
            go(key+'pre')
            go(key+'meet')
            if i:
                target=key+'confirm'+str(end)
                go(target)
                go(target+'err')
                go(target)
                for stage in ('fact','ruling','after','now','dispatch'):go(target+stage)
                if (i,end) in [(1,0),(2,1)]:
                    go(target+'blocked')
                    assert '不能公開' in p.locator('.leaf:visible').inner_text()
                    go(target+'dispatch')
                for stage in ('sent','new'):go(target+stage)
                assert expected in p.locator('.leaf:visible').inner_text()
                go('home')
                continue
            if end!=2:
                go(key+'claim'+str(end))
            if end==1 and i==0:
                assert '紙條僅私交御史台' in p.locator('.leaf:visible').inner_text()
            go(prefix+'confirm'+str(end))
            go(prefix+'reply'+str(end))
            if i==0 and end==0:
                for phase in ['return','chat','morning']:go(prefix+phase)
            else:go(prefix+'return'+str(end))
            go(prefix+'end'+str(end))
            assert ('三個人的明天' if i==0 and end==0 else expected) in p.locator('.leaf:visible').inner_text()
            go('home')
        print('PASS',w,mode,'9/9 endings, 2 disclosure interceptions and 1 fixed recipient and return')
    assert not errors,errors
    p.close()

with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=root)) as http:
    Thread(target=http.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/chromium')
        for w,h,mode in [(390,844,'off'),(320,568,'old'),(390,844,'on')]:
            verify(b,f'http://127.0.0.1:{http.server_port}/index.html',w,h,mode)
        b.close()
    http.shutdown()
