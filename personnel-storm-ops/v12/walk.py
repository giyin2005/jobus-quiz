"""Drive only visible controls of the packaged game. Touch suite, then full state matrix."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,itertools
here=Path(__file__).resolve().parent
game=here.parents[1]/'personnel-storm'
artifacts=Path('/workspace/scratch/storm-v12')
artifacts.mkdir(parents=True,exist_ok=True)
cases=json.loads((game/'cases.json').read_text())
args=sys.argv[1:]
preview='preview' in args
touch='touch' in args
matrix='matrix' in args
shots='shots' in args
w=int(args[0]) if args else 390
errs=[]; requests=[]
def action(k):
    return root.locator((k if k[0]=='#' else '[data-act="'+k+'"]')+':visible').last
def has(k):
    return action(k).count()>0
def txt():
    return root.inner_text()
def take(keys):
    for k in keys.split():
        b=action(k)
        try:
            if touch:
                p.wait_for_timeout(244)
                b.tap()
            else:
                root.evaluate('''(root,k)=>{
                    const e=Array.from(root.querySelectorAll(k.startsWith('#')?k:'[data-act="'+k+'"]')).filter(x=>x.getClientRects().length).at(-1);
                    if(!e||e.disabled)throw Error(k);e.click()
                }''',k)
            assert not errs,errs
        except Exception:
            print('failed',k,errs,txt()[-410:])
            raise
def reveal():
    if has('skip'):take('skip')
def shot(name):
    if matrix:return
    if shots and (not touch or name.endswith(("-end","-slots","-chat","-desk","-reply","seats"))):
        p.wait_for_timeout(590 if touch else 80)
        p.screenshot(path=artifacts/(str(w)+'-'+name+'.png'),full_page=True)
    if touch and not matrix:p.wait_for_timeout(540)
    width=root.evaluate('e=>e.scrollWidth-e.clientWidth')
    assert width<=3,(width,name)
def openRole(i,o,g,replay=False):
    if not replay:take('open:'+str(i))
    reveal()
    if i:
        assert ('開場 '+'AB'[o]) in txt()
        if i==2 and o:assert '17:40' not in txt()
    if shots:shot(str(i)+str(o)+'-chat')
    take('thought')
    reveal()
    take('goals')
    if not replay:assert action('enter').is_disabled()
    take('goal:'+str(g)+' enter')
    if has('arrive'):take('arrive')
    reveal()
    take('desk')
    assert '2 個查證點' in txt()
def source(n):
    if not has('source:'+n):take('fold')
    take('source:'+n)
def path(i,o,g,cards,k,ace=False):
    label=str(i)+str(o)+str(k)
    if ace:take('ace')
    for j,n in enumerate(cards):
        source(n)
        if ace:
            if not j:take('queue:'+n);continue
            take('spend:'+n+' nextRead desk')
        else:
            take('take:'+n+' desk')
        assert not has('goals')
    if ace:assert '已使用' in txt()
    if i==1 and cards and cards[0]!='2':assert '暫緩公布已關閉' in txt()
    if i==1 and cards=='21':assert '17:42' in txt()
    shot(label+'-desk')
    take('preview')
    if i==1 and not cards:assert '含 S17 的草稿將寄出' in txt()
    if len(cards)<2:
        assert '放棄 '+str(2-len(cards)) in txt()
        take('dismiss preview')
    take('meeting')
    if i:
        for a in range(2):
            ok=set(map(int,cards))==set(cases[i]['routes'][a]['pair'])
            assert action('claim:'+str(a)).is_disabled()!=ok
        if i==1 and not cards:assert '含 S17 的草稿已寄全組' in txt()
    shot(label+'-meeting')
    take('claim:'+str(k))
    if k!=2:
        for n in cards:take('pick:'+n)
        if i==2 and k:
            if not matrix:
                take('public:0')
                assert '不能公開' in txt()
                take('dismiss')
            take('private:0')
        shot(label+'-slots')
        take('submit')
        corr=[[1,0],[0,1],[1,0]][i][k]
        if not matrix:
            take('answer:'+str(1-corr))
            assert '可以修正' in txt()
            take('dismiss')
        take('answer:'+str(corr))
        if i==2 and k==0:assert '70 分鐘' in txt()
        if i==2 and k:assert '密件已封存' in txt() and '17:40' not in txt()
    shot(label+'-confirm')
    take('resolve');reveal()
    if i==1 and k==2:
        assert ('兩個版本都' in txt())==(set(cards)==set('01'))
        assert ('先把複核日期' in txt())!=(set(cards)==set('01'))
    if not i:
        take('epilogue');reveal()
    shot(label+'-ancient')
    take('return');reveal()
    if i==2 and k==1:
        take('lines')
        assert all(t not in txt() for t in ['前輩','17:40','單子我晚點補']),txt()
        take('dismiss')
    shot(label+'-return')
    take('send');reveal()
    if i:
        take('lines')
        t=txt()
        if i==1 and k==1:assert ('怡君早就想' in t)==(not o) and '能讓她接著說嗎' in t
        if i==1 and k==0:assert ('我也跟怡君說了' in t)==bool(o)
        if i==2 and k==0:assert ('看到摘要了' in t)==bool(o)
        if i==2 and k==2:assert ('謝謝你有先跟我說' in t)==bool(o)
        take('dismiss')
    shot(label+'-reply')
    if not i and not k:
        take('morning')
        if touch:
            for _ in range(3):take('step')
        reveal()
        assert '能像平常一樣說聲早安' in txt()
        assert root.locator('.arrived').count()==3
        shot('seats')
    take('end')
    result=cases[i]['routes'][k]['result'] if i else ['三個人的明天','守口如瓶','還沒蓋下的章'][k]
    assert result in txt(),txt()
    assert ('本局目標已達成' if g==k else '本局目標未達成') in txt()
    if ace and i:assert '提示王牌' in txt()
    shot(label+'-end')
    print('PASS',i,'AB'[o],g,cards or 'none','ace' if ace else 'normal',result)
def run():
    shot('home')
    if matrix:
        for i,orders in [(1,['','0','1','2','01','10','20','21']),(2,['','0','1','2','01','02','10','12','20','21'])]:
            stats=[0,0,0]
            for o in [0,1]:
                for g,order in itertools.product(range(2),orders):
                    for k in (2,0,1):
                        if k!=2 and set(cases[i]['routes'][k]['pair'])!=set(map(int,order)):continue
                        if o:take('swap' if '換開場 B' in txt() else 'retry')
                        openRole(i,o,g,bool(o))
                        path(i,o,g,order,k,len(order)==2 and bool(g^o))
                        stats[2 if k==2 else int(k!=g)]+=1
                        if o==0:take('home')
                if o==0:
                    openRole(i,0,0)
                    path(i,0,0,'',2)
                else:take('home')
            assert stats==([6,6,32] if i==1 else [8,8,40])
            print('MATRIX',i,stats)
        return
    for i,orders in enumerate([['12','01','02'],['20','01','21'],['12','02','10']]):
        if 'case' in args and i!=int(args[-1]):continue
        for k,order in enumerate(orders):
            openRole(i,0,int(k==1))
            path(i,0,int(k==1),order,k)
            if i:
                take('swap')
                openRole(i,1,int(k==1),True)
                alt=([None,['20','10',''],['21','20','0']][i])[k]
                path(i,1,int(k==1),alt,k,len(alt)==2)
            take('home')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':w,'height':844 if w>=390 else 667},has_touch=True,is_mobile=True,locale='zh-TW',reduced_motion='no-preference' if touch else 'reduce')
    p=context.new_page()
    p.on('pageerror',lambda x:errs.append(str(x)))
    p.on('request',lambda req:requests.append(req.url[:70]) if req.url.startswith(('http:','https:')) else None)
    p.set_default_timeout(15000)
    context.set_offline(True)
    p.set_content(((artifacts/'preview.html') if preview else (game/'index.html')).read_text())
    root=(p.frame_locator('iframe') if preview else p).locator('#storm-r1')
    root.locator('.cover').first.wait_for()
    run()
    if preview:requests[:]=[url for url in requests if not url.startswith('https://unpkg.com/lucide@')]
    assert not errs and not requests,(errs,requests)
    print('PASS offline',w,args,'no uncaught errors or external requests')
    browser.close()
