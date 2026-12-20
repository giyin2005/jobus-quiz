"""Re-check the written statement portrait after the entrance animation completes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page(has_touch=True,is_mobile=True,viewport={'width':390,'height':844})
    p.set_content((here.parents[1]/'personnel-storm/index.html').read_text())
    root=p.locator('#storm-r1')
    for k in 'open:2 skip thought goals goal:0 enter arrive skip desk fold source:1 take:1 desk source:0 take:0 desk preview meeting claim:2 resolve skip return send skip end'.split():
        root.locator('[data-act="'+k+'"]:visible').last.evaluate('e=>e.click()')
    actor=root.locator('.finale .actor')
    actor.evaluate("async e=>{await Promise.all(e.getAnimations().map(a=>a.finished))}")
    p.wait_for_timeout(500)
    assert actor.evaluate("e=>getComputedStyle(e).opacity==='1'&&e.getBoundingClientRect().width>100")
    assert '書面說明已收件' in root.inner_text()
    p.screenshot(path=here/'evidence/202-end.png',full_page=True)
    print('PASS final portrait visible after entrance')
    b.close()
