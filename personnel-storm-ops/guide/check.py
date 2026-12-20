"""Check the public UI, not internal story IDs, for case-specific help and header fit."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,hashlib

here=Path(__file__).resolve().parent
out=here.parent/'r3'/'evidence'
screen=Path('/workspace/scratch/storm-r3')
game=here.parents[1]/'personnel-storm/index.html'
titles=['明日早朝','年關前夕','試用期最後一週']
criteria=[
    (['人資專員','留住書吏','御史台','先不下結論'],['前輩','草稿','S17']),
    (['業務助理','S17','先標待確認','暫緩核定'],['御史台','書吏','專案經理']),
    (['新進工程師','R32','私交專案經理','兩輪順序不限'],['第一輪','御史台','書吏','草稿'])]
def verify(browser,embed):
    ctx=browser.new_context(locale='zh-TW',viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
    ctx.set_offline(True)
    p=ctx.new_page()
    p.set_default_timeout(5000)
    err=[]
    p.on('pageerror',lambda e:err.append(str(e)))
    p.set_content((screen/'preview.html' if embed else game).read_text())
    pre='frame' if embed else 'game'
    f=p.frame_locator('iframe') if embed else p
    root=f.locator('#storm-r1')
    root.locator('.cover').first.wait_for()
    def press(keys,touch=False):
        for k in keys.split():
            q=k if k.startswith('#') else '[data-act="'+k+'"]'
            b=root.locator(q+':visible').last
            if touch:
                p.wait_for_timeout(255)
                b.tap()
            else:b.evaluate('b=>b.click()')
    def fit(home=False):
        assert root.locator('#help').is_visible()!=home
        assert 'Jobus Play Lab' in root.locator('#brand').text_content()
        missed=root.evaluate("""e=>{
            const controls=[...e.querySelectorAll('header button')].filter(b=>!b.hidden);
            const bounds=e.getBoundingClientRect(),h=e.querySelector("header").getBoundingClientRect();
            let x=0;
            return controls.filter(c=>{
                const r=c.getBoundingClientRect(), ok=r.left>=x && r.height>=43.9 && r.width>=43.9 &&
                    r.bottom<=h.bottom+1 && r.right<=bounds.right-parseFloat(getComputedStyle(c.closest("header")).paddingRight)+1 &&
                    c.scrollWidth<=c.clientWidth+1 && c.scrollHeight<=c.clientHeight+1;
                x=r.right;
                return !ok;
            }).map(c=>[c.id,c.scrollWidth,c.clientWidth,h.width,c.getBoundingClientRect().right])
        }""")
        assert not missed,(pre,home,p.viewport_size,missed)
    def snap(name):
        p.wait_for_timeout(200)
        p.screenshot(path=out/f'{pre}-{name}.png',full_page=True)
    def sizes(home=False):
        for w in (320,350,366,368,369,375,390,410,422,423,450,451,468,480,539,540,736):
            p.set_viewport_size({'width':w,'height':844})
            p.wait_for_timeout(50)
            fit(home)
            if w==320:snap('320-home' if home else '320-guide')
        p.set_viewport_size({'width':390,'height':844})
        p.wait_for_timeout(90)
    def help_check(i,step):
        t=root.locator('#popup').inner_text()
        yes,no=criteria[i]
        assert all(w in t for w in [*yes,titles[i],'2 個查證點','重看免費','提示王牌'])
        assert not any(w in t for w in [*no,*[j for j in titles if j!=titles[i]]]),t
        assert step in root.locator('.instructions [aria-current]').inner_text()
        assert root.evaluate('e=>e.clientWidth+1>=e.scrollWidth')
    sizes(True)
    snap('home')
    press('#sound dismiss')
    fit(True)
    for i in (1,2,0):
        press('open:'+str(i),True)
        fit()
        assert root.locator('#popup').is_hidden()
        assert '回選案' in root.inner_text()
        press('#help',True)
        help_check(i,'選本局目標')
        if i==1:sizes()
        snap('help-'+str(i))
        press('dismiss',True)
        assert '公司訊息' in root.inner_text()
        for k in ['thought','goals']:
            if root.locator('[data-act="skip"]:visible').count():press('skip')
            press(k)
        press('goal:0 enter')
        if root.locator('[data-act="arrive"]:visible').count():press('arrive')
        if root.locator('[data-act="skip"]:visible').count():press('skip')
        press('desk')
        assert '剩 2 個查證點' in root.inner_text()
        if i:assert '書吏' not in root.inner_text()
        slot=[0,2,0][i]
        press('source:'+str(slot))
        before=root.locator('#popup').inner_text()
        press('#help')
        help_check(i,'查證兩輪')
        press('dismiss')
        assert before==root.locator('#popup').inner_text()
        press('dismiss ace source:'+str(slot)+' queue:'+str(slot)+' source:1')
        before=root.locator('#popup').inner_text()
        press('#help dismiss')
        assert before==root.locator('#popup').inner_text()
        press('cancelPlan')
        assert '剩 2 個查證點' in root.inner_text()
        press('preview meeting #help')
        help_check(i,'出牌對質')
        press('dismiss #brand home')
        fit(True)
        print('PASS',pre,titles[i],'case, help, cancel cost/ace, meeting, return')
    press('draw #help')
    i=next(i for i,t in enumerate(titles) if t in root.locator('#popup').inner_text())
    help_check(i,'選本局目標')
    press('dismiss #brand home')
    fit(True)
    assert not err,err
    print('PASS',pre,'random case and 17 header widths. No page errors.')
    ctx.close()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    print('Chromium',browser.version,hashlib.sha256(game.read_bytes()).hexdigest())
    verify(browser,'embed' in sys.argv)
    browser.close()
