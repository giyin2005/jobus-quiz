"""Run the real UI from a fresh profile. Optional RECORD=1 needs Playwright ffmpeg."""
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

url = 'http://127.0.0.1:3703/'
out = Path(__file__).resolve().parents[1]/'evidence'/'v02'
out.mkdir(exist_ok=True, parents=True)
record = os.getenv('RECORD') == '1'
size = {'width':390, 'height':844}
data = json.loads((out.parents[2]/'Jobus_game_center/office-match/content.json').read_text())
endings = data['endings']
errors, writes, reports = [], [], []
base = 'report calendar mail bill coffee cake bug pitch archive tea cat devil'.split()
expanded = base[:9] + ['pitch9','tea','pitch10','cat','devil']

def tap(selector):
    p.locator(selector).tap()

def shot(name):
    p.screenshot(path=out/(name+'.jpg'),quality=92)

def swipe(move):
    bounds = p.locator('#card').bounding_box()
    x, y = bounds['x']+bounds['width']/2, bounds['y']+bounds['height']/2
    dx, dy = {'a':(122,-5),'r':(-126,4),'d':(5,-130)}[move]
    def send(kind,i):
        points = [] if kind=='touchEnd' else [dict(x=x+dx*i,y=y+dy*i,id=1)]
        touch.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=points))
    send('touchStart',0)
    for step in range(1,6):
        send('touchMove',step/5)
    p.wait_for_timeout(110)
    assert p.locator('#card').get_attribute('data-move') == {'a':'accept','r':'reject','d':'defer'}[move]
    assert p.locator('#card .stamp .changes').is_visible()
    send('touchEnd',1)

def play(moves, touch_round=False, expected_order=None):
    assert p.locator('.stat b').all_text_contents()==['60分','80','60','0分']
    assert '/ 12' in p.locator('#card .number').inner_text()
    order = []
    for n,move in enumerate(moves,1):
        assert int(p.locator('#card .number b').inner_text())==n
        card = p.locator('#card').get_attribute('data-id')
        order.append(card)
        if expected_order: assert card==expected_order[n-1],(n,card)
        if touch_round and card in ('pitch','pitch9','pitch10'):
            p.wait_for_selector('#feedback',state='hidden')
            shot(card)
            if card=='pitch9':
                assert p.locator('#card .papers i').count()==3
                assert '6 分鐘' in p.locator('#card .name span').inner_text()
                assert '省 3 分鐘' in p.locator('#card .perk').inner_text()
                assert p.locator('.time b').text_content()=='7分'
            p.wait_for_timeout(850)
        if record and len(reports)<3:
            swipe(move)
        else:
            p.keyboard.press({'a':'ArrowRight','r':'ArrowLeft','d':'ArrowUp'}[move])
        p.wait_for_function("n=>!document.querySelector('#report').hidden || +document.querySelector('.number b').textContent!==n",arg=n)
        if touch_round and card=='pitch9':
            assert '省了 3 分鐘' in p.locator('#feedback').inner_text()
            assert p.locator('.time b').text_content()=='1分'
            shot('saved')
        if record and len(reports)<3:
            p.wait_for_timeout(1500 if card in ['pitch','pitch9'] else (550 if touch_round else 210))
    assert 12<=len(moves)<=15 and p.locator('#report').is_visible()
    p.locator('.portrait img').evaluate('e=>e.decode()')
    p.wait_for_timeout(280)
    title=p.locator('#report h2').inner_text()
    key=next(k for k,v in endings.items() if v[0]==title)
    assert p.locator('.portrait img').get_attribute('src')=='scenes/'+key+'.webp'
    assert p.locator('.souvenir p').inner_text()==endings[key][1]
    assert p.locator('.souvenir').evaluate("""e=>e.scrollWidth<=e.clientWidth && e.getBoundingClientRect().bottom<=innerHeight""")
    score=p.locator('.totals b').all_text_contents()
    assert score[:3]==[str(moves.count(k)) for k in 'ard']
    entry=dict(actions=moves,order=order,key=key,title=title,clock=p.locator('.clock b').inner_text(),
               energy=int(score[3]),award=p.locator('.payout').inner_text().replace('\n',' '))
    reports.append(entry)
    if key not in [x['key'] for x in reports[:-1]]:
        p.locator('.souvenir').screenshot(path=out/(key+'.jpg'),quality=94)
    return entry

def select(kind,value):
    tap(f'input[name="{kind}"][value="{value}"]')

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"))
    video=dict(record_video_dir=tmp,record_video_size=size) if record else {}
    p=browser.new_page(viewport=size,has_touch=True,is_mobile=True,reduced_motion="no-preference" if record else 'reduce',**video)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:writes.append(r.method) if r.method!='GET' else None)
    p.set_default_timeout(4800)
    touch=p.context.new_cdp_session(p)
    p.goto(url)
    p.wait_for_selector('#start')
    if record:p.wait_for_timeout(850)
    tap('#start')
    first=play('r'*12,expected_order=base)
    assert first['key']=='cold' and first['clock']=='18:00' and '＋0 點' in first['award']
    shot('round1')
    if record:p.wait_for_timeout(1400)
    tap('#borrow')
    second=play('adaaadaadarrrr',True,expanded)
    assert second['key']=='keeper' and second['clock']=='18:00' and second['energy']==81 and '＋2 點' in second['award'],second
    shot('round2')
    if record:p.wait_for_timeout(1500)
    tap('#same')
    assert p.locator('input[value="v9"]').is_checked()
    select('tool','tea')
    assert '花 2 點' in p.locator('#go').inner_text()
    shot('tools')
    if record:p.wait_for_timeout(1600)
    tap('#go')
    third=play('araardaararrad',False,expanded)
    assert third['energy']==65 and '＋2 點' in third['award'],third
    assert '珍奶' in p.locator('.review').inner_text()
    shot('round3')
    if record:
        p.wait_for_timeout(1600)
        p.emulate_media(reduced_motion='reduce')
    tap('#same')
    select('challenge','v9')
    select('tool','tea')
    assert '花 2 點' not in p.locator('#go').inner_text()
    tap('#go')
    repeat=play(third['actions'],expected_order=expanded)
    assert '已領過' in repeat['award'] and '目前 2 點' in repeat['award']
    p.reload()
    tap('#start')
    assert '2 點' in p.locator('.balance').inner_text() and '已解鎖' in p.locator('fieldset').last.inner_text()
    select('tool','ppt')
    tap('#go')
    assert p.locator('#mission b').inner_text()=='PPT'
    play('a'*15)
    tap('#same')
    assert '0 點' in p.locator('.balance').inner_text()
    assert '免費借一次' not in p.locator('#detail').inner_text()
    assert p.locator('fieldset').last.inner_text().count('已解鎖')==2
    tap('#go')
    play('d'*12)
    # Use seeds for ordinary shuffles. No changes to decks, rules or outcomes.
    for seed,key,moves in [(1,'awkward','raaarardraada'),(10,'burnout','dradaraaaraada'),
                           (50,'angel','adaddaarraaad'),(52,'ufo','aaaraddaadarr'),(160,'escape','aaradrdrddda')]:
        p.evaluate("s=>{Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)}",seed)
        tap('#replay')
        if seed==10:
            assert p.locator('input[value="v9"]').is_disabled() and p.locator('input[value="ppt"]').is_disabled()
        select('challenge','')
        tap('#go')
        assert play(moves)['key']==key
    assert {r['key'] for r in reports}==set(endings)
    assert not errors and not writes,(errors,writes)
    p.close()
    if record:
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(p.video.path()),'-c:v','libx264','-crf','24',
                        '-pix_fmt','yuv420p','-movflags','faststart',str(out/'story.mp4')],check=True)
    proof=dict(browser=browser.version,physicalDevice=False,reports=reports,errors=errors,writes=writes)
    (out/'story.json').write_text(json.dumps(proof,indent=2,ensure_ascii=False)+'\n')
    print('Complete',len(reports),'rounds, all nine cards, saved progress, no duplicate award.')
    browser.close()
