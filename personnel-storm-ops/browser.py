"""Scripted browser regression. No local file permission or network access needed."""
import hashlib, re, time, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ops = Path(__file__).resolve().parent
out = ops / 'evidence'
out.mkdir(exist_ok=True)
html = (ops.parent/'personnel-storm/index.html').read_text()
print('HTML SHA-256',hashlib.sha256(html.encode()).hexdigest(),flush=True)
paths = [
 (0, '12', 0,'三人移出名單'),(0,'01',1,'多了一道會簽'),(0,'02',2,'週五前補件'),
 (1,'20',0,'獎金悄悄改回'),(1,'01',1,'更正寫進紀錄'),(1,'21',2,'一筆獎金待確認'),
 (2,'12',0,'紀錄補上 70 分鐘'),(2,'02',1,'前輩出面說明'),(2,'01',2,'書面說明已收件')]
errors,requests=[],[]
def run(b,w,h,touch,fallback=False):
    ctx=b.new_context(viewport=dict(width=w,height=h),is_mobile=touch,has_touch=touch,reduced_motion='reduce',locale='zh-TW')
    p=ctx.new_page()
    p.set_default_timeout(3800)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda req:requests.append(req.url[:32]))
    def text():return p.locator('body').inner_text()
    def check():
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth && (!popup.open || popup.scrollWidth<=popup.clientWidth+1)"), (w,'overflow',text())
    def snap(n):
        if not fallback:p.screenshot(path=out/(str(w)+'-'+n+'.png'),full_page=False)
    def tap(action):
        el=p.locator('[data-act="'+action+'"]:visible').last
        if touch:el.tap()
        else:el.click()
        check()
    def many(actions):
        for a in actions.split():tap(a)
    start=time.monotonic()
    page=html
    if fallback:
        page=re.sub(r'url\(data:image/webp;base64,[^)]*\)','none',html)
        p.add_init_script('window.AudioContext=undefined')
        p.evaluate('window.AudioContext=undefined')
    p.set_content(page)
    p.locator('[data-act="draw"]').wait_for()
    print(f'{w}x{h} touch={touch} no-art/audio={fallback}, set_content to DOM visible {(time.monotonic()-start)*1000:.0f} ms')
    assert p.locator('.case').count()==3
    assert p.locator('.draw button').bounding_box()['y']+44<=h, (w,p.locator('.draw button').bounding_box())
    check()
    snap('lobby')
    p.locator('#sound').click()
    p.locator('#help').click()
    assert '沒有隨機換牌' in text()
    tap('dismiss')
    for idx,(id,order,route,result) in enumerate(paths[:1] if fallback else paths):
        tap(f'open:{id}')
        if idx==0:snap('intro')
        if route==1:tap('goal:1')
        tap('enter')
        assert p.locator('body').get_attribute('data-view')=='office'
        assert '剩 2 次' in text()
        if idx==0:
            many('preview dismiss goals goal:1 goals goal:0 source:1 dismiss')
            assert '剩 2 次' in text()
            snap('office')
        for pos,card in enumerate(order):
            many(f'source:{card} take:{card}')
            assert f'剩 {1-pos} 次' in text(),text()
            if id==1 and order=='21' and pos==1:
                assert '17:42 儲存草稿' in text() and '阿傑 100%' not in text()
            tap('desk')
            if not pos:
                if id==0 and card!='0':assert p.locator('[data-act="source:0"]').is_disabled()
                if id==1 and card!='2':assert p.locator('[data-act="source:2"]').is_disabled()
                many(f'source:{card} desk')
                assert '剩 1 次' in text() and p.locator('[data-act="goals"]').count()==0
        assert '剩 0 次' in text()
        many('preview meeting')
        if idx==0:
            many('claim:3 pick:1 pick:2 submit')
            assert '上傳檔案和指定算法是兩件事' in text()
            snap('objection')
            tap('meeting')
        if route==2:
            many(f'claim:0 pick:{order[1]} submit')
            assert p.locator('dialog').is_visible()
            tap('meeting')
        tap('claim:'+str(route))
        if route!=2:
            for c in order:tap('pick:'+c)
            if route==1 and id in (0,2):
                tap('submit')
                assert '不能公開' in text()
                if w==390 and id==0:snap('confidential')
                many('dismiss private:0')
            if idx==0:many('pick:2 submit dismiss pick:2')
            tap('submit')
            assert p.locator('.compare strong').count()==2,text()
            if idx==0:
                assert '處理中 18 件' in text() and '已結案 0 件' in text()
                many('present submit')
                snap('proof')
            if idx==6:assert '70 分鐘' in text()
        many('resolve end')
        assert result in text() and ('目標達成' if route!=2 else '目標未達成') in text(),(idx,text())
        assert '未結案的先不要拉進去' not in text() and '先請新人照這版改' not in text()
        if idx==0:
            snap('end')
            many('retry enter')
            assert '剩 2 次' in text() and '保護同事' in text()
            p.locator('#brand').click()
            tap('home')
        else:tap('home')
        print('PASS',w,id,order,result,flush=True)
        if idx==5:
            tap('draw')
            assert '試用期最後一週' in text()
            tap('home')
    if not fallback:
        for id in range(3):
            for amount in range(2):
                many(f'open:{id} enter')
                if amount:many('source:0 take:0 desk')
                tap('preview')
                assert f'放棄剩下的 {2-amount} 次' in text()
                many('dismiss preview meeting claim:2 resolve end')
                assert paths[id*3+2][3] in text()
                tap('home')
        print('PASS 6 early exits',w)
        many('open:0 enter source:1 take:1 desk source:2 take:2 desk preview meeting claim:2 resolve end')
        assert '週五前補件' in text()
        many('home open:2 goal:1 enter source:1 take:1 desk source:2 take:2 desk preview meeting claim:0 pick:2 pick:1 submit resolve end')
        assert '目標未達成' in text() and '紀錄補上 70 分鐘' in text()
        print('PASS voluntary deferral + alternate-goal mismatch',w)
    ctx.close()

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    print('Chromium',b.version)
    for row in [(320,568,True),(390,844,True),(1280,720,False),(390,844,True,True)]:
        run(b,*row)
    b.close()
assert not errors and not requests,(errors,requests)
print('PASS 27 full paths, 18 early exits, 3 voluntary deferrals, 3 goal mismatches, 1 fallback replay, 0 requests, 0 page errors')

