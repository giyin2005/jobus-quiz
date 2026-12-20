"""Browser rehearsal. This checks the actual built game, never a mock of its story."""
import sys,time,io,base64,os,struct,json
from pathlib import Path
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
game=here.parents[1]/'personnel-storm'/'index.html'
ev=here/'evidence'
screen=Path('/workspace/scratch/storm-r3')
screen.mkdir(exist_ok=True,parents=True)
errs=[]
def run(browser,width,height,allcases=False,preview=False,motion=False,record=False):
    context=browser.new_context(viewport={'width':width,'height':height},has_touch=True,is_mobile=True,locale='zh-TW',reduced_motion='no-preference' if motion else 'reduce')
    p=context.new_page()
    p.on('pageerror',lambda x:errs.append(str(x)))
    network=[]
    p.on('request',lambda req: network.append(req.url[:80]) if req.url.startswith(('http:','https:')) else None)
    p.set_default_timeout(5500)
    if preview:
        context.set_offline(True)
        p.set_content((screen/'preview.html').read_text())
        f=p.frame_locator('iframe')
    else:
        p.evaluate("window.openai={setWidgetState:state=>{window.saved=structuredClone(state);return Promise.resolve()}}")
        p.set_content(game.read_text())
        f=p
    root=f.locator('#storm-r1')
    root.locator('.cover').first.wait_for()
    target=next(frame for frame in p.frames if frame!=p.main_frame) if preview else p
    def txt():return target.evaluate("document.getElementById('storm-r1').innerText")
    def snap(label,delay=40):
        if label:
            p.wait_for_timeout(delay if not motion else max(delay,570))
            path=screen/(str(width)+('-embed' if preview else '')+'-'+label+'.png')
            p.screenshot(path=path,full_page=True)
        info=root.evaluate('e=>[e.clientWidth,e.scrollWidth,e.offsetHeight,e.dataset.view]')
        if info[1]>info[0]+3:print('WIDTH',width,label,info)
    def click(seq,real=False):
        for token in seq.split():
            key='#'+token[1:] if token.startswith('#') else '[data-act="'+token+'"]'
            btn=root.locator(key+':visible').last
            try:
                if real:
                    p.wait_for_timeout(258);btn.tap()
                else:target.evaluate('k=>Array.from(document.getElementById("storm-r1").querySelectorAll(k)).filter(e=>e.getClientRects().length).at(-1).click()',key)
            except Exception:
                print('ERROR',width,key,errs,txt()[:320])
                raise
        if errs:raise RuntimeError(errs)
    def acts(k):return target.evaluate('k=>Array.from(document.getElementById("storm-r1").querySelectorAll(k)).filter(e=>e.getClientRects().length).length','[data-act="'+k+'"]')
    def skip(a):
        if acts('skip'):click('skip')
        click(a)
    def reveal():
        if acts('skip'):click('skip')
    def enter(i,g=0,shots=False):
        click('open:'+str(i),shots and motion)
        reveal()
        if shots:snap('intro')
        click('thought');reveal()
        if shots:snap('thought')
        click('goals goal:'+str(g))
        if shots:snap('goals')
        click('enter')
        if acts('arrive'):click('arrive')
        skip('desk')
        if shots:snap('desk')
        assert '2 個查證點' in txt()
    def source(n,act):
        if not acts('source:'+n):click('fold')
        click('source:'+n+' '+act+':'+n)
    def decide(i,cards,k,shots=False,ace=False):
        if ace:click('ace')
        for pos,n in enumerate(cards):
            if ace:
                source(n,'queue' if pos==0 else 'spend')
                if pos:click('nextRead desk')
            else:
                source(n,'take')
                if shots:snap('record'+str(pos))
                assert '剩 '+str(1-pos)+' 個查證點' in txt()
                click('desk')
        if shots:snap('spent')
        if ace:assert '已使用' in txt() and '0 個查證點' in txt()
        click('preview dismiss preview meeting')
        if shots:snap('meeting')
        if k!=2:
            if shots and k==0:
                click('claim:3 pick:1 pick:2 submit')
                assert '哪一行' in txt()
                click('meeting')
            click('claim:'+str(k)+' '+' '.join('pick:'+n for n in cards))
            if shots:snap('present')
            click('submit')
            if k==1 and i==2:
                assert '不能公開' in txt(),txt()
                click('dismiss private:0 submit')
            if shots:snap('cross')
            corr=[[1,0],[0,1],[1,0]][i][k]
            click('answer:'+str(1-corr))
            assert '可以修正' in txt()
            click('dismiss answer:'+str(corr))
        else:click('claim:2')
        if shots:snap('proof',1450)
        click('resolve');reveal()
        if shots:snap('resolve')
        click('epilogue');reveal()
        if shots:snap('epilogue')
        click('return')
        if shots:snap('real')
        click('send');reveal()
        if shots:snap('reply')
        if i==0 and k==0:
            click('morning');reveal()
            if shots:snap('morning')
            assert '能像平常一樣說聲早安' in txt()
        click('end')
        if shots:snap('end',1000)
        assert '換一個職位' in txt()
    snap('home',850 if preview else 80)
    jobs=[(0,'12',0,'三個人的明天'),(0,'01',1,'守口如瓶'),(0,'02',2,'還沒蓋下的章'),(1,'20',0,'獎金悄悄改回'),(1,'01',1,'更正寫進紀錄'),(1,'21',2,'一筆獎金待確認'),(2,'12',0,'紀錄補上 70 分鐘'),(2,'02',1,'前輩出面說明'),(2,'10',2,'書面說明已收件')]
    for j,(i,cards,k,result) in enumerate(jobs if allcases else jobs[:1]):
        enter(i,int(k==1),not j)
        decide(i,cards,k,not j,False)
        assert result in txt(),txt()
        click('retry')
        assert '公司訊息' in txt()
        click('#brand home')
        print('PASS',width,'embed' if preview else 'game',result)
    if allcases:
        for j,(i,cards,k,result) in enumerate(jobs):
            enter(i,int(k==1))
            decide(i,cards,k,False,True)
            assert result in txt(),txt()
            click('home')
        print('PASS 9 ace routes')
        enter(0)
        click('ace fold source:1 queue:1')
        assert not acts('source:0')
        click('source:2 cancelPlan')
        assert '2 個查證點' in txt()
        click('fold source:1 dismiss source:1 take:1 desk')
        assert not acts('ace') and '1 個查證點' in txt()
        click('source:1 desk preview dismiss')
        assert '1 個查證點' in txt()
        click('preview meeting claim:2 resolve'); skip('epilogue');skip('return');click('send');skip('end')
        click('retry');skip('thought');skip('goals');click('enter');skip('desk')
        decide(0,'',2)
        print('PASS ace cancel, missed first, free reread, 1 or 0 evidence, replay')
        if not preview:
            click('home')
            click('open:0 pause')
            p.wait_for_timeout(2050)
            assert root.locator('.beats > *').count()==1
            click('step')
            assert root.locator('.beats > *').count()==2
            click('skip rewind')
            assert root.locator('.beats > *').count()==1
            click('skip thought skip goals goal:1 enter')
            if acts('arrive'):click('arrive')
            skip('desk')
            click('source:0')
            root.locator('[data-act="take:0"]').evaluate("b=>{b.click();b.click()}")
            assert "剩 1 個查證點" in txt()
            click('desk')
            p.evaluate("window.bookmark=structuredClone(saved)")
            click('source:1 take:1 desk')
            assert '0 個查證點' in txt()
            p.evaluate("""() => {
              const invalid=structuredClone(bookmark);
              invalid.privateContent.round.cards=[1,0];
              window.loadGame=s=>window.dispatchEvent(new CustomEvent('openai:set_globals',{detail:{globals:{widgetState:s}}}));
              window.loadGame(invalid)
            }""")
            assert '0 個查證點' in txt()
            p.evaluate("loadGame(bookmark)")
            assert '1 個查證點' in txt() and acts('source:1')
            print('PASS pause, step, rewind, double confirmation, legal resume and invalid resume')
    if preview:
        print('Offline test, host frame attempts',network)
        # The preview shell always tries to load Lucide. The game includes only its own SVG.
        assert all(u=='https://unpkg.com/lucide@1.17.0/dist/umd/lucide.js' for u in network)
    else:assert not network,network
    assert not errs,errs
    context.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/chromium')
        for arg in sys.argv[1:]:
            w=int(arg.split('-')[0])
            run(b,w,568 if w==320 else 844,'all' in arg,'embed' in arg,'anim' in arg)
        b.close()
    print('JS errors',errs)
