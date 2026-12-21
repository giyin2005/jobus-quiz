from pathlib import Path
from hashlib import sha256
from playwright.sync_api import sync_playwright

base = Path(__file__).parent
rootpath = base.resolve().parents[1]
file = rootpath/'personnel-storm/index.html'
out = base.parent / 'r8' / 'evidence'
out.mkdir(exist_ok=True)
print(sha256(file.read_bytes()).hexdigest(), flush=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    print(browser.version, flush=True)
    for role, key in enumerate(('hr', 'sales', 'eng')):
        page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, offline=True, locale='zh-TW')
        page.set_default_timeout(14000)
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.set_content(file.read_text())
        root = page.locator('#storm-r1')
        def button(k):
            return root.locator((k if k.startswith('#') else f'[data-act="{k}"]')+':visible').last
        def tap(keys):
            for k in keys.split():
                page.wait_for_timeout(248)
                el = button(k)
                if k=='skip' and not el.count():
                    continue
                el.tap()
            assert not errors, errors
        def capture(name):
            page.evaluate("scrollTo(0,0)")
            page.screenshot(path=out/(name+'.png'),full_page=True)
        if role==0:
            page.wait_for_timeout(850)
            capture('home')
        for opening in range(2 if role else 1):
            label = key + ('B' if opening else 'A')
            if opening:
                tap('swap')
            else:
                tap(f'open:{role}')
            tap('skip thought skip goals')
            goal = 1 if opening else 0
            tap(f'goal:{goal} enter')
            assert root.get_attribute('data-view')=='travel'
            if not opening:
                page.wait_for_timeout(190)
                capture(label+'-flip1')
                page.wait_for_timeout(1050)
                capture(label+'-flip2')
            else:
                tap('arrive')
            page.locator('#storm-r1[data-view=arrive] .crossing').wait_for()
            assert button('desk').count()==0
            story=root.locator('.crossing p').inner_text()
            task=root.locator('.chapterTitle b').inner_text()
            assert '醒' in story and '職務卡' in story
            if opening:
                tap('skip')
            button('desk').wait_for()
            page.wait_for_timeout(480)
            assert len(root.locator('.bubbleRow:visible').all_inner_texts())==3
            assert root.evaluate('(e)=>e.scrollWidth<=e.clientWidth')
            capture(label)
            print('PASS', label, 'skip' if opening else 'auto',task, button('desk').bounding_box(), flush=True)
            tap('lines')
            assert story in root.inner_text() and task in root.inner_text()
            tap('dismiss rewind pause step skip')
            assert task in root.inner_text() and story in root.inner_text()
            tap('desk')
            assert '剩 2 個查證點' in root.inner_text()
            if role==0:
                tap('fold source:1 take:1 desk source:2 take:2 desk preview meeting')
                tap('claim:0 pick:1 pick:2 submit answer:1 resolve skip epilogue skip return send skip morning skip end')
            else:
                if role==1:
                    if opening:
                        tap('fold source:0 take:0 desk source:1 take:1 desk preview meeting claim:1 pick:0 pick:1 submit answer:1 resolve skip epilogue skip return dispatch')
                    else:
                        tap('source:2 take:2 desk source:0 take:0 desk preview meeting claim:0 pick:2 pick:0 submit answer:0 resolve skip epilogue skip return dispatch recipient:1')
                else:
                    if opening:
                        tap('source:0 take:0 desk source:2 take:2 desk preview meeting claim:1 pick:0 pick:2 submit answer:0 resolve skip epilogue skip return dispatch recipient:1')
                    else:
                        tap('fold source:1 take:1 desk source:2 take:2 desk preview meeting claim:0 pick:1 pick:2 submit answer:1 resolve skip epilogue skip return dispatch')
                tap('send reply skip end')
            assert '本局目標已達成' in root.inner_text(), root.inner_text()
            print('PASS', label, 'touch to end, goal achieved', flush=True)
        tap('home')
        assert root.get_attribute('data-view')=='home'
        page.close()
    browser.close()
assert not errors
