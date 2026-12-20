"""Check audio after a real touch inside the sandboxed R1 preview."""
from audio import *
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    p.on('pageerror',lambda x:errs.append(str(x)))
    p.set_default_timeout(6000)
    p.set_content((screen/'preview.html').read_text())
    f=p.frame_locator('iframe')
    cover=f.locator('#storm-r1 .cover').first
    cover.wait_for()
    frame=next(q for q in p.frames if q!=p.main_frame)
    frame.evaluate(probe)
    cover.tap()
    p.wait_for_timeout(1350)
    amp=frame.evaluate('peaks')
    print('Sandbox frame first tap RMS peaks',amp)
    assert amp[0]>.002 and amp[1]>.002
    assert frame.evaluate("graphs[0].state==='running'")
    f.locator('#sound').tap()
    f.locator('[data-act="music"]').tap()
    p.wait_for_timeout(850)
    frame.evaluate('peaks=[0,0,0]')
    p.wait_for_timeout(550)
    assert frame.evaluate("peaks[0]<.0001")
    f.locator('[data-act="music"]').tap()
    p.wait_for_timeout(1050)
    assert frame.evaluate("peaks[0]>.002")
    assert not errs,errs
    print('PASS real tap in rendered frame, music and fx, mute and unmute, no page errors')
    browser.close()
