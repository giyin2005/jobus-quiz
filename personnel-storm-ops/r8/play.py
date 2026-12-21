"""Walk the release HTML by touch. Never set round state to reach a route."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import hashlib, json, sys

here=Path(__file__).resolve().parent
game=(here.parents[1]/'personnel-storm/index.html').read_bytes()
role=int(sys.argv[1])
key=['hr','sales','eng'][role]
out=Path(sys.argv[2]) if len(sys.argv)>2 else here/'evidence'
out.mkdir(exist_ok=True,parents=True)
results=[]
plans=[
    [('12',1,'三個人的明天'),('01',0,'守口如瓶'),('02',0,'還沒蓋下的章')],
    [('20',0,'業績悄悄改回'),('01',1,'更正寫進紀錄'),('21',1,'一筆業績待確認')],
    [('12',1,'紀錄補上 70 分鐘'),('02',0,'前輩出面說明'),('01',1,'書面說明已收件')]
][role]
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    page=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,
                          locale='zh-TW',offline=True)
    page.set_default_timeout(45000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(game.decode())
    root=page.locator('#storm-r1')
    def button(k):
        return root.locator(f'[data-act="{k}"]:visible').last
    def tap(keys):
        for k in keys.split():
            page.wait_for_timeout(245)
            if k in ('skip','arrive') and not button(k).count():continue
            button(k).tap()
            assert not errors, errors
    def screen(stage):
        page.wait_for_timeout(500)
        assert root.get_attribute('data-view')==stage,root.inner_text()
        assert root.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        text=root.inner_text()
        assert all(w not in text for w in ['undefined','回望','看看另一邊','NaN'])
        run['scenes'][stage]=text
        page.evaluate('scrollTo(0,0)')
        page.screenshot(path=out/f'{label}-{stage}.jpg',quality=88,full_page=True)
    for op in range(2 if role else 1):
        for k,(order,answer,title) in enumerate(plans):
            g=int(k==1)
            label=key+'AB'[op]+str(k)
            run=dict(label=label,goal=g,order=order,scenes={})
            page.set_viewport_size(dict(width=320,height=568) if k==2 else dict(width=390,height=844))
            tap(('swap' if op and not k else 'retry' if k else f'open:{role}')+
                f' skip thought skip goals goal:{g} enter arrive skip desk')
            assert '剩 2 個查證點' in root.inner_text()
            for n in order:
                if not button('source:'+n).count():tap('fold')
                tap(f'source:{n} take:{n} desk')
            tap('preview meeting')
            screen('meeting')
            tap(f'claim:{k}')
            if role or k<2:
                tap(' '.join('pick:'+n for n in order)+f' submit answer:{answer}')
            screen('confirm')
            tap('resolve')
            if k or op:tap('skip')
            button('epilogue').wait_for()
            screen('resolve')
            tap('epilogue')
            if k or op:tap('skip')
            button('return').wait_for()
            screen('epilogue')
            if role:
                tap('lines dismiss rewind pause step')
                button('return').wait_for()
            tap('return')
            screen('return')
            if role:
                tap('dispatch')
                if (role,k) in [(1,0),(2,1)]:
                    tap('recipient:1')
                screen('dispatch')
                tap('send')
                screen('receipt')
                tap('reply skip')
            else:
                tap('send skip')
            screen('reply')
            if not role and not k:tap('morning skip')
            tap('end')
            screen('end')
            assert title in root.inner_text()
            results.append(run)
            print('PASS',label,title,flush=True)
    tap('home')
    assert root.get_attribute('data-view')=='home'
    (out/(key+'.json')).write_text(json.dumps(dict(sha256=hashlib.sha256(game).hexdigest(),
        browser=browser.version,plays=results),ensure_ascii=False,indent=2))
    browser.close()
