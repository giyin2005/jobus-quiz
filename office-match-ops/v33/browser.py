"""V3.3 local browser regression. Supply content from Jobus_game_center at 8093.
No player data is posted. Test sessions, animations and visibility are synthetic.
"""
import json,os,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
out=here/'evidence'
base='http://127.0.0.1:8093/office-match/proposal/'
ledger=json.loads((here/'replay.json').read_text())
audit=json.loads((here/'audit.json').read_text())
def seed(d):
    assert audit['decks'][d['id']]==d
    return (sum(x['w'] for x in audit['decks'][:d['id']])+.5)/audit['totalWeight']
proof={'physicalDevice':False,'cases':{},'passes':[],'layoutChecks':0,'errors':[], 'events':[]}
def passed(s):
    proof['passes'].append(s)
    print('PASS',s,flush=True)
def intercept(route):
    req=route.request
    assert req.post_data_json.keys()=={'consent','event'} and req.post_data_json['consent'] is True
    proof['events'].append(req.post_data_json['event'])
    route.abort()
def new(w=390,h=844,touch=True,reduce=True):
    global p,cdp
    p=b.new_page(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,reduced_motion='reduce' if reduce else 'no-preference')
    p.on('pageerror',lambda err:proof['errors'].append(str(err)))
    p.route('**/api/**',intercept)
    p.set_default_timeout(3800)
    cdp=p.context.new_cdp_session(p)
def go(query='',d=None,tool=0,consent=False):
    if d:p.add_init_script('Math.random=()=>'+str(seed(d)))
    p.goto(base+query)
    p.wait_for_selector('#welcome')
    assert not p.locator('#consentArea input').is_checked()
    if consent:p.check('#consentArea input')
    p.click('#start')
    p.wait_for_selector('#go')
    assert '接下 V9，省 3 分鐘' in p.inner_text('dialog')
    if tool:p.locator('.pick').nth(tool).click()
    p.click('#go')
    p.wait_for_selector('#card')
def layout():
    error=p.evaluate("""()=>{
        const card=document.querySelector('#card'), action=document.querySelector('#controls')
        const err=[]
        for(const n of document.querySelectorAll('#brief,#files,#failure,#controls,#controls small,#stats,#card,.extra,.tag,.name,.bio,.photo')){
          if(!n.offsetHeight)continue
          const r=n.getBoundingClientRect()
          if(n.scrollWidth>n.clientWidth+2||r.left<-.5||r.right>innerWidth+1||r.top<-.5||r.bottom>innerHeight+1)
            err.push([n.className||n.id,r.top,r.bottom,n.scrollWidth,n.clientWidth])
        }
        const a=action.getBoundingClientRect(),c=card.getBoundingClientRect()
        if(a.top<c.bottom && a.right>c.left || document.querySelector('.photo').clientHeight<72)err.push(['overlap',a.top,c.bottom,document.querySelector('.photo').clientHeight])
        if(scrollY!==0||scrollX!==0)err.push(['scroll',scrollY,scrollX])
        return err
    }""")
    assert not error,(p.viewport_size,p.get_attribute('#card','data-id'),error,p.inner_text('#failure'))
    proof['layoutChecks']+=1
def shot(name):
    p.wait_for_timeout(300)
    p.screenshot(path=str(out/(name+'.jpg')),quality=90)
def touch(points):
    r=p.locator('#card').bounding_box()
    x=r['x']+r['width']*.5
    y=r['y']+r['height']*.47
    def send(kind,coords):
        cdp.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':coords})
    send('Start',[{'x':x,'y':y}])
    for dx,dy in points:send('Move',[{'x':x+dx,'y':y+dy}])
    send('End',[])
def press(a,how='key'):
    i=int(p.inner_text('.number b'))
    if how=='touch':touch([{'←':(-110,0),'↑':(0,-110),'→':(110,3)}[a]])
    elif how=='button':p.locator('#controls button').nth('←↑→'.index(a)).click()
    else:p.keyboard.press({'←':'ArrowLeft','↑':'ArrowUp','→':'ArrowRight'}[a])
    p.wait_for_function("i=>!document.querySelector('#report').hidden || +document.querySelector('.number b').textContent!==i",arg=i)
def walkthrough(name,how='key',photos=False):
    example=ledger['examples'][name]
    expected=example['rs']
    moves=expected['t']
    for i,e in enumerate(moves):
        assert p.get_attribute('#card','data-id')==e['card'],(name,i,e,p.inner_text('#card'))
        layout()
        if i==6 and name.startswith('A_') and (name.startswith('A_wrong') or 'swap' in name):
            assert ('去檔案室' if 'swap' in name else '去行政部') in p.inner_text('.tag')
            files=p.inner_text('#files')
            for item in ['合約','正本','整批件','8 分','16 分','只能約一位','尚未約人']:assert item in files,files
        if photos and i in (4,6,7):
            p.wait_for_selector('#feedback',state='hidden')
            shot(name+'-'+str(i))
        press(e['action'],how)
        if expected['win']:assert not p.is_visible('#failure'),(name,i,p.inner_text('#failure'))
        if i<len(moves)-1:
            values=p.eval_on_selector_all('#stats b','els=>els.map(e=>parseInt(e.innerText))')
            assert values==[e[k] for k in ['time','spirit','boss','debt']],(name,i,values,e)
    win=p.is_visible('.review .win')
    assert win==expected['win'],(name,p.inner_text('#report'))
    for text in ['剩餘時間 '+str(expected['time'])+' 分','留到明天 '+str(expected['debt'])+' 分','今日最有戲','下班後訊息','換一天','同一副牌再試']:
        assert text in p.inner_text('#report'),(name,text)
    if photos:shot(name+'-report')
    proof['cases'][name]=[win,expected['time'],expected['debt'],p.inner_text('#report h2')]
    passed(name)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    proof['version']=b.version
    new(reduce=False)
    p.goto(base)
    p.wait_for_selector('#welcome')
    shot('welcome')
    go('?case=first')
    for motion in [[(18,0)],[(0,101)],[(90,-89)],[(95,0),(0,0)]]:
        touch(motion)
        p.wait_for_timeout(330)
        assert p.inner_text('.number b')=='01' and p.evaluate('window.scrollY')==0
    passed('touch cancel short, down, diagonal, pull back')
    walkthrough('A_wrong_first_t0','touch',True)
    p.click('#same')
    p.locator('.pick').nth(1).click()
    p.click('#go')
    walkthrough('A_skip_first_t1','touch',True)
    p.click('#next')
    assert '怎麼現在才說' not in p.inner_text('dialog')
    passed('same day, tool change, different opening next day')
    p.close()
    for name,example in ledger['examples'].items():
        new(320,568)
        go(d=example['d'],tool=example['tool'])
        walkthrough(name)
        p.close()
    new()
    go('?case=mirror')
    walkthrough('A_swap_accept_first_t0','button',True)
    p.close()
    new(1366,800,False,False)
    go('?case=first')
    p.click('#mission')
    assert '核對營收和成本' in p.inner_text('#detail')
    p.click('#close')
    p.click('#files')
    assert '整批件' in p.inner_text('#detail')
    p.click('#close')
    p.locator('#controls .accept').dblclick(delay=16)
    p.wait_for_timeout(390)
    assert p.inner_text('.number b')=='02'
    p.click('#past')
    assert p.locator('.entry').count()==1
    p.click('#close')
    passed('double click once, details, files, history')
    for a in '→→←→←':press(a)
    p.wait_for_selector('#feedback',state='hidden')
    shot('desktop')
    for w,h in [(320,568),(360,640),(375,667),(390,844),(430,932),(412,915),(768,1024),(1366,768),(844,390)]:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(60)
        layout()
    passed('nine viewport sizes at offer')
    p.close()
    new()
    go('?case=first')
    for _ in range(13):press('←')
    assert p.inner_text('#report h2')=='勿擾模式' and p.is_visible('.lose')
    assert not proof['events']
    passed('all reject and no opt-in, zero writes')
    p.route('**/*.webp',lambda route:route.abort())
    go('?case=first',consent=True)
    for _ in range(13):press('←')
    p.wait_for_timeout(100)
    assert proof['events']==['start','finish.cold']
    passed('missing images, consent, failed API')
    p.close()
    for group in range(1,5):
        new()
        go('?test='+str(group))
        for _ in range(13):press('←')
        p.click('#pair')
        for i in range(2):
            mirror=(group-1)%2!=i
            p.wait_for_selector("#question")
            assert '07'==p.inner_text('.number b') and p.is_hidden('#failure')
            assert ('去檔案室' if mirror else '去行政部') in p.inner_text('.tag')
            assert p.locator('#stats b').first.evaluate('el=>parseInt(el.innerText)')==(5 if group<3 else 8)
            p.keyboard.press('ArrowRight' if mirror else 'ArrowLeft')
            if i==0:
                p.wait_for_selector('#continue')
                assert '30 分' not in p.inner_text('#detail') and '22 分' not in p.inner_text('#detail')
                p.click('#continue')
        p.wait_for_selector('#backToGame')
        assert p.inner_text('#report').count('保留了送整批件')==2
        p.click('#backToGame')
        p.wait_for_selector('#welcome')
        passed('observer pair '+str(group))
        p.close()
    assert not proof['errors'],proof['errors']
    b.close()
(out/'browser.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n')
