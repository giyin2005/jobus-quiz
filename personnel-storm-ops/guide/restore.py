"""Restore two real case snapshots in the same frame and revisit help."""
from pathlib import Path
from playwright.sync_api import sync_playwright

here=Path(__file__).resolve().parent
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce',has_touch=True,is_mobile=True)
    p.set_default_timeout(6000)
    p.evaluate("window.openai={setWidgetState:s=>{window.snap=structuredClone(s);return Promise.resolve()}}")
    p.set_content((here.parents[1]/'personnel-storm/index.html').read_text())
    root=p.locator('#storm-r1')
    def press(key):
        sel=key if key.startswith('#') else f'[data-act="{key}"]'
        root.locator(sel+':visible').last.evaluate('e=>e.click()')
    def load(s):
        p.evaluate("s=>dispatchEvent(new CustomEvent('openai:set_globals',{detail:{globals:{widgetState:s}}}))",s)
    snaps=[]
    for i in (2,1):
        press('open:'+str(i))
        snaps.append(p.evaluate('snap'))
        press('#brand')
        press('home')
    home=p.evaluate('snap')
    for state,role in zip(snaps,('新進工程師','業務助理')):
        load(state)
        press('#help')
        assert role in root.locator('#popup').inner_text()
        print('PASS restore',role)
    load(home)
    assert root.locator('#help').is_hidden() and root.locator('.cover').count()==3
    print('PASS restored home hides help')
    b.close()
