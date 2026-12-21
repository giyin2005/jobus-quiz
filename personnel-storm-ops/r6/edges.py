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
        assert ['裁撤名單','年關前夕','試用期最後一週'][i] in view()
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
        p.screenshot(path=here.parent/'r8'/'evidence'/f'greeting{j}.png',full_page=True)
        print('PASS',name,'seat, 3 instrumental oscillators, bus peak %.5f'%f)
    click('skip #sound fx dismiss rewind')
    p.wait_for_timeout(760)
    p.evaluate('maxima=[0,0,0]')
    click('step step step')
    p.wait_for_timeout(260)
    assert max(p.evaluate('maxima'))<.0001 and root.locator('.arrived').count()==3
    click('skip end home')
    print('PASS replay all three greetings in silence')
    def assert_old():
        assert not any(term in view() for term in ['S17','R32','主管','專案經理','開單','70 分鐘','協理','阿傑','上線','業績','17:40','17:42','怡君','私訊','群組','系統']),view()
    def snap():
        p.evaluate("window.backup=structuredClone(saved)")
    def restore():
        home()
        p.evaluate("restoreTest(backup)")
    for i,g,route,warning in [(1,0,'fold source:0','來不及'),(1,0,'fold source:1','來不及'),(1,1,'source:2','當眾訂正'),(2,1,'fold source:2',None),(2,0,'fold source:2',None),(2,1,'fold source:1','不夠同時'),(2,0,'source:0','不能呈堂')]:
        office(i,g)
        click(route)
        assert_old()
        assert (warning in view()) if warning else not root.locator('.warning').count()
        click('#help')
        assert_old()
        click('dismiss dismiss preview dismiss goals')
        assert_old()
        assert p.evaluate('saved.privateContent.round.cards.length')==0
        home()
    print('PASS 7 first choices, nested help, no charge on cancellation or change of goal')
    for i,g,choices,warning in [(1,0,'source:2 queue:2 source:1','謄錄時辰'),(1,1,'source:2 queue:2 source:0','略過這一筆'),(1,0,'fold source:1 queue:1 source:0','來不及'),(2,0,'fold source:2 queue:2 source:0','這兩份查完'),(2,1,'fold source:2 queue:2 source:1','這兩份查完')]:
        office(i,g)
        click('ace '+choices)
        assert_old()
        assert warning in view()
        click('dismiss replan cancelPlan')
        assert '剩 2 個查證點' in view() and '更換' in view()
        home()
    print('PASS 5 ace warnings and free reordering')
    office(1,0)
    click('source:2')
    root.locator('[data-act="take:2"]').evaluate('b=>{b.click();b.click()}')
    click('desk source:2 desk source:1')
    assert '剩 1 個查證點' in view() and '謄錄時辰' in view()
    click('dismiss')
    snap()
    p.evaluate("backup.privateContent.ver='storm-r3';delete backup.privateContent.round.opening")
    restore()
    assert '剩 1 個查證點' in view()
    p.evaluate("let bad=structuredClone(backup);bad.privateContent.round.cards=[0,2];restoreTest(bad)")
    assert '剩 1 個查證點' in view()
    click('source:0 take:0 desk preview meeting claim:2 pick:0 pick:2 submit')
    snap()
    restore()
    assert '最後一問' in view()
    click('answer:0')
    assert '已有足夠資料' in view()
    click('meeting claim:0 pick:2 pick:0 submit answer:0 resolve skip')
    for stage in ('resolve','epilogue'):
        snap()
        restore()
        click('skip')
        assert root.get_attribute('data-view')==stage
        assert_old()
        click('epilogue skip' if stage=='resolve' else 'return')
    click('dispatch recipient:1')
    snap()
    restore()
    assert not root.locator('[data-act="send"]:visible').is_disabled()
    root.locator('[data-act="send"]:visible').evaluate('b=>{b.click();b.click()}')
    assert '09:10' in view() and root.get_attribute('data-view')=='receipt'
    snap()
    restore()
    assert '09:10' in view()
    p.evaluate("backup.privateContent.ver='storm-r6';backup.privateContent.page='echo'")
    restore()
    assert root.get_attribute('data-view')=='reply' and not root.locator('[data-act="send"]:visible').count()
    p.evaluate("backup.privateContent.ver='storm-r4';backup.privateContent.page='reply'")
    restore()
    assert '選擇處置' in view() and '送出' not in view()
    click('claim:0 pick:2 pick:0 submit answer:0 resolve skip epilogue skip return dispatch recipient:1 send reply skip end retry skip thought skip goals')
    assert root.locator('[data-act="goal:1"]').get_attribute('aria-pressed')=='true'
    click('enter skip desk')
    assert '剩 2 個查證點' in view() and '已使用' not in view()
    home()
    print('PASS double tap, free reread, R3/R4 migration, invalid state rejection, reselect, R8 question, ruling, reaction, recipient and receipt saves, old echo resumes without resending, retry')
    office(2,0)
    click('source:0 take:0 desk source:1')
    assert not root.locator('.warning:visible').count()
    click('dismiss source:2 take:2 desk preview meeting claim:1 pick:0 pick:2 submit answer:1')
    assert_old()
    assert '私下' not in view() or '資深匠師' not in view()
    click('dismiss answer:0 resolve skip epilogue skip return')
    snap()
    p.evaluate("backup.privateContent.ver='storm-r6';backup.privateContent.round.claim=null")
    restore()
    assert '選擇處置' in view() and '私下' in view()
    click('claim:1')
    assert p.evaluate("saved.privateContent.round.cards.join('')")=='02'
    click('pick:2 pick:0 submit answer:0 resolve skip epilogue skip return dispatch recipient:0 dismiss')
    assert root.locator('[data-act="send"]:visible').is_disabled()
    click('recipient:1 send')
    snap()
    home()
    p.evaluate('backup.privateContent.round.recipient=false;restoreTest(backup)')
    assert root.get_attribute('data-view')=='home'
    print('PASS no repeated warning, blocked disclosure, reject missing recipient at receipt')
    assert not errors,errors
    browser.close()
