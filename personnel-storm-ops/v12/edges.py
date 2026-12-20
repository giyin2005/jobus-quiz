"""Budget warnings, saves, independent audio paths and replay. No game code is replaced."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import time
here=Path(__file__).resolve().parent
source=(here.parents[1]/'personnel-storm/index.html').read_text()
for marker in ['decodeAudioData','speechSynthesis','SpeechSynthesisUtterance','hello0.mp3','<audio','data:audio','GREETINGS','stopGreeting','MeloTTS']:
    assert marker not in source,marker
print('PASS no speech playback, voice samples or TTS in HTML')
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page(viewport=dict(width=320,height=568),is_mobile=True,has_touch=True,reduced_motion='reduce')
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.evaluate("""()=>{
      window.openai={setWidgetState:async state=>{window.saved=structuredClone(state)}};
      window.restoreTest=state=>dispatchEvent(new CustomEvent('openai:set_globals',{detail:{globals:{widgetState:state}}}));
      window.tunes=[];const start=OscillatorNode.prototype.start;
      OscillatorNode.prototype.start=function(...args){tunes.push(this.type);return start.apply(this,args)};
      window.ctxs=[];const gain=AudioNode.prototype.connect;
      window.meters=[];window.maxima=[0,0,0];
      AudioNode.prototype.connect=function(dest,...args){
        if(this instanceof DynamicsCompressorNode)ctxs.push(this.context);
        if(this instanceof GainNode && dest instanceof DynamicsCompressorNode){
          const a=this.context.createAnalyser();gain.call(this,a);meters.push(a);
        }
        return gain.call(this,dest,...args)
      };
      setInterval(()=>meters.forEach((m,i)=>{
        const a=new Float32Array(1024);m.getFloatTimeDomainData(a);
        maxima[i]=Math.max(maxima[i],...a);
      }),10);
    }""")
    start=time.monotonic()
    p.set_content(source)
    root=p.locator('#storm-r1')
    root.locator('.cover').first.wait_for()
    print('Local Chromium ready ms',round((time.monotonic()-start)*1000))
    def click(keys):
        root.evaluate("""(root,keys)=>{for(const k of keys.split(" ")){
            const b=Array.from(root.querySelectorAll(k.startsWith("#")?k:'[data-act="'+k+'"]')).filter(x=>x.getClientRects().length).at(-1);
            if(k==='skip'&&!b)continue;if(!b||b.disabled)throw Error(k+' '+root.innerText.slice(-100));b.click()
        }}""",keys)
        assert not errors,errors
    def view():return root.inner_text()
    def home():click('#brand home')
    def office(i,g):click(f'open:{i} skip thought skip goals goal:{g} enter skip desk')
    for i in (1,2,0):
        p.evaluate('maxima=[0,0,0]')
        root.locator(f'[data-act="open:{i}"]').tap()
        p.wait_for_timeout(720)
        m,f,_=p.evaluate('maxima')
        assert m>.001 and f>.001,(m,f)
        print('PASS role',i,'music %.4f effects %.4f'%(m,f))
        click('#help')
        assert ['明日早朝','年關前夕','試用期最後一週'][i] in view()
        click('dismiss pause step')
        if root.locator('[data-act="skip"]:visible').count():click('skip')
        click('rewind skip')
        p.evaluate("dispatchEvent(new Event('pagehide'))")
        p.wait_for_timeout(240)
        assert p.evaluate('ctxs[0].state')=='suspended'
        p.evaluate("dispatchEvent(new Event('pageshow'))")
        p.wait_for_timeout(420)
        assert p.evaluate('ctxs[0].state')=='running'
        home()
    click('open:0 skip thought skip goals goal:0 enter skip desk fold source:1 take:1 desk source:2 take:2 desk preview meeting claim:0 pick:1 pick:2 submit answer:1 resolve skip epilogue skip return send skip #sound music dismiss morning pause')
    p.wait_for_timeout(1150)
    for j,name in enumerate(['志明','阿晴','小真']):
        p.evaluate('maxima=[0,0,0]; tunes=[]')
        click('step')
        p.wait_for_timeout(440)
        m,f,_=p.evaluate('maxima')
        assert p.evaluate('tunes.length')==3 and f>.005 and m<.0001,(j,m,f)
        assert name in view() and root.locator('.arrived').count()==j+1
        p.screenshot(path=here/'evidence'/f'greeting{j}.png',full_page=True)
        print('PASS',name,'seat, 3 instrumental oscillators, bus peak %.5f'%f)
    click('skip #sound fx dismiss rewind')
    p.wait_for_timeout(760)
    p.evaluate('maxima=[0,0,0]')
    click('step step step')
    p.wait_for_timeout(260)
    assert max(p.evaluate('maxima'))<.0001 and root.locator('.arrived').count()==3
    click('skip end home')
    print('PASS replay all three greetings in silence')
    for i,g,route,warning in [(1,0,'fold source:0','錯過公布前更正'),(1,0,'fold source:1','錯過公布前更正'),(1,1,'source:2','沒有已公布'),(2,1,'fold source:2',None),(2,0,'fold source:2',None),(2,1,'fold source:1','交辦原話與變更單'),(2,0,'source:0','原話只供私下核實')]:
        office(i,g)
        click(route)
        assert (warning in view()) if warning else not root.locator('.warning').count()
        click('dismiss preview dismiss goals')
        assert p.evaluate('saved.privateContent.round.cards.length')==0
        home()
    print('PASS 7 first choices and cancellation preserve mail, points and change of goal')
    for i,g,choices,warning in [(1,0,'source:2 queue:2 source:1','只會看到儲存時間'),(1,1,'source:2 queue:2 source:0','略過 S17'),(1,0,'fold source:1 queue:1 source:0','錯過公布前更正'),(2,0,'fold source:2 queue:2 source:0','只供私下核實'),(2,1,'fold source:2 queue:2 source:1','同時查到交辦原話')]:
        office(i,g)
        click('ace '+choices)
        assert warning in view()
        click('cancelPlan')
        assert '剩 2 個查證點' in view() and '更換' in view()
        home()
    print('PASS 5 ace final warnings and zero-cost cancel')
    office(1,0)
    click('source:2')
    root.locator('[data-act="take:2"]').evaluate('b=>{b.click();b.click()}')
    click('desk source:2 desk source:1')
    assert '剩 1 個查證點' in view() and '只會看到儲存時間' in view()
    click('dismiss')
    p.evaluate("window.backup=structuredClone(saved);backup.privateContent.ver='storm-r3';delete backup.privateContent.round.opening")
    home()
    p.evaluate("restoreTest(backup)")
    assert '剩 1 個查證點' in view()
    p.evaluate("let bad=structuredClone(backup);bad.privateContent.round.cards=[0,2];restoreTest(bad)")
    assert '剩 1 個查證點' in view()
    click('source:0 take:0 desk preview meeting claim:2')
    assert '仍可達成' in view()
    click('meeting claim:0 pick:0 pick:2 submit answer:0 resolve skip return send skip end retry skip thought skip goals')
    assert root.locator('[data-act="goal:1"]').get_attribute('aria-pressed')=='true'
    click('enter skip desk')
    assert '剩 2 個查證點' in view() and '已使用' not in view()
    print('PASS double tap, free reread, lost-goal warning, R3 restore, illegal restore, voluntary defer and same-opening goal swap')
    assert not errors,errors
    browser.close()
