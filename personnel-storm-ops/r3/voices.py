"""Verify offline playback, disabled effects, replay and the resume boundary."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent/'r1'))
from audio import probe,game,screen
errs=[]
def verify(b,mode):
    ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
    ctx.set_offline(True)
    p=ctx.new_page()
    p.set_default_timeout(10000)
    p.on("pageerror",lambda e:errs.append(str(e)))
    if mode=='preview':
        p.set_content((screen/'preview.html').read_text())
        p.frame_locator('iframe').locator('#storm-r1 .cover').first.wait_for()
        f=next(f for f in p.frames if f!=p.main_frame)
    else:
        p.evaluate("window.openai={setWidgetState:s=>{window.snap=structuredClone(s);return Promise.resolve()}}")
        p.set_content(game.read_text())
        f=p
    if mode=='missing':
        f.evaluate('window.AudioContext=window.webkitAudioContext=undefined')
    else:
        f.evaluate(probe)
        f.evaluate("""()=>{
          window.spoken=[]
          const play=AudioBufferSourceNode.prototype.start
          AudioBufferSourceNode.prototype.start=function(...args){
            if(this.buffer?.duration>.35)spoken.push(this.buffer.duration)
            return play.apply(this,args)
          }
        }""")
    root=f.locator('#storm-r1')
    def act(cmd):
        for key in cmd.split():
            target=key if key.startswith('#') else f'[data-act="{key}"]'
            root.locator(target+':visible').last.evaluate('b=>b.click()')
    root.locator('.cover').first.tap()
    act('skip thought skip goals goal:0 enter skip desk fold source:1 take:1 desk source:2 take:2 desk preview meeting claim:0 pick:1 pick:2 submit answer:1 resolve skip epilogue skip return send skip morning pause')
    if mode=='missing':
        act('step step step')
        assert root.locator('.helloTag:visible').count()==3 and root.locator('.arrived').count()==3
        print('PASS unavailable Web Audio displays all three greetings')
    else:
        if mode=='standalone':
            f.evaluate("window.saved=structuredClone(snap)")
            act('#brand home')
            f.evaluate("window.dispatchEvent(new CustomEvent('openai:set_globals',{detail:{globals:{widgetState:saved}}}))")
            assert root.get_attribute('data-view')=='morning'
            act('pause')
        act('#sound fx dismiss step step step')
        assert f.evaluate('spoken.length')==0
        assert root.locator('.helloTag:visible').count()==3
        act('skip rewind pause #sound fx dismiss')
        for j in range(3):
            f.evaluate('peaks=[0,0,0]')
            act('step')
            p.wait_for_timeout(860)
            amps=f.evaluate('peaks')
            print(mode,j,amps)
            assert amps[1]>.01,amps
        assert f.evaluate('spoken.length')==3
        print('PASS',mode,'three actual clips and mute',f.evaluate('spoken'))
    act('skip end')
    assert '三個人的明天' in root.inner_text()
    assert not errs,errs
    ctx.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    for mode in ['standalone','preview','missing']:verify(b,mode)
    b.close()
