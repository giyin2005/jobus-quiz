"""Exercise all five arrivals with fast-forward, mute, handoff saves, and fallback text."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from hashlib import sha256

base = Path(__file__).resolve().parent
out = base.parent / 'r8' / 'evidence'
out.mkdir(exist_ok=True)
game = (base.parents[1] / 'personnel-storm/index.html').read_bytes()
print(sha256(game).hexdigest(),flush=True)
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    settings=dict(viewport=dict(width=320,height=568),has_touch=True,is_mobile=True,offline=True,locale='zh-TW')
    page=browser.new_page(**settings)
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.evaluate('window.openai={setWidgetState:async state=>window.last=structuredClone(state)}')
    page.set_content(game.decode())
    root=page.locator('#storm-r1')
    def play(steps):
        root.evaluate('''(root, steps)=>{
          for(const k of steps.split(' ')){
            const selector=k.startsWith('#')?k:'[data-act="'+k+'"]';
            const el=[...root.querySelectorAll(selector)].find(b=>b.getClientRects().length);
            if(k==='skip'&&!el)continue;
            if(!el||el.disabled)throw Error('missing '+k+' at '+root.innerText.slice(-150));
            el.click();
          }
        }''',steps)
    play('#sound music fx dismiss')
    static=browser.new_page(java_script_enabled=False, **settings)
    static.set_content(game.decode())
    for role, clues in enumerate([['小真'],['怡君','阿傑'],['研發主管','前輩']]):
        for opening,cue in enumerate(clues):
            for goal in (0,1):
                name=f'case{role}'+('B' if opening else '')
                path=f'{name}arrive{goal}'
                play(('retry' if goal else 'swap' if opening else f'open:{role}')+f' skip thought skip goals goal:{goal} enter')
                assert root.get_attribute('data-view')=='travel'
                assert page.evaluate('!last.privateContent.wantFx && !last.privateContent.wantMusic')
                page.evaluate('window.handoff=structuredClone(last)')
                play('arrive skip')
                assert root.get_attribute('data-view')=='arrive'
                narrative=root.locator('.crossing p').inner_text()
                task=root.locator('.arrival .chapterTitle b').inner_text()
                assert cue in narrative and '醒' in narrative and '職務卡' in narrative
                intro=root.locator('.identities b').all_inner_texts()
                lines=root.locator('.arrival .bubbleRow p').all_inner_texts()
                assert len(lines)==3
                static_text=static.locator('#'+path).text_content()
                for token in [*intro,narrative,task,*lines]:
                    assert token in static_text, (path,token,static_text)
                play('lines')
                assert task in root.inner_text() and narrative in root.inner_text()
                play('dismiss #brand home')
                page.evaluate("dispatchEvent(new CustomEvent('openai:set_globals',{detail:{globals:{widgetState:handoff}}}))")
                assert root.get_attribute('data-view')=='arrive'
                assert task in root.inner_text() and narrative in root.inner_text()
                play('skip')
                page.wait_for_timeout(380)
                assert root.evaluate('e=>e.scrollWidth<=e.clientWidth')
                if goal and (opening or role==0):
                    page.screenshot(path=out / f'short-{name}.png',full_page=True)
                enlarged=page.add_style_tag(content='#storm-r1 .crossing p,#storm-r1 .arrival .bubbleRow p,#storm-r1 .arrival .chapterTitle b{font-size:21px!important}')
                assert root.evaluate('e=>e.scrollWidth<=e.clientWidth')
                root.locator('[data-act="desk"]:visible').tap()
                assert '剩 2 個查證點' in root.inner_text()
                enlarged.evaluate('s=>s.remove()')
                if role:
                    play('preview meeting claim:2 submit answer:'+str(1 if role==1 else 0)+' resolve skip epilogue skip return dispatch send reply skip end')
                else:
                    play('preview meeting claim:2 resolve skip epilogue skip return send skip end')
                assert root.get_attribute('data-view')=='end'
                print('PASS',path,task,'muted skip, transcript, restore, static text, enlarged tap, 2 points, empty-hand ending',flush=True)
        play('home')
    assert not errors,errors
    browser.close()
