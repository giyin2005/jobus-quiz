"""P0 regressions, including two actual pages sharing one trial. Local only."""
import json, os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

url = 'http://127.0.0.1:' + os.getenv('PORT','3703') + '/'
out = Path(os.getenv('PROOF','office-match-ops/evidence/gate0'))
out.mkdir(parents=True,exist_ok=True)
errors, requests, observed = [], [], {}
key = dict(a='ArrowRight', r='ArrowLeft', d='ArrowUp')

def play(p, steps):
    for step in steps:
        n=p.locator('#card .number b').inner_text()
        p.keyboard.press(key[step])
        p.wait_for_function("n=>!document.getElementById('report').hidden || document.querySelector('#card .number b').textContent!=n",arg=n)

def snapshot(p):
    return p.evaluate("""()=>[document.querySelector('#card').dataset.id,document.querySelector('#card .number').innerText,
        ...Array.from(document.querySelectorAll('.stat b'),e=>e.textContent)]""")

def drag(p,x):
    r=p.locator('#card').bounding_box()
    a,b=r['x']+r['width']/2,r['y']+r['height']/2
    p.mouse.move(a,b)
    p.mouse.down()
    p.mouse.move(a+x,b,steps=5)
    return a,b

def open_round(ctx, mode='borrow'):
    p=ctx.new_page()
    p.set_default_timeout(5000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:requests.append(r.method) if r.method!='GET' else None)
    p.goto(url)
    p.locator('#start').click()
    play(p,'r'*12)
    assert p.locator('#report h2').inner_text()=='勿擾模式'
    if mode=='borrow':
        p.locator('#borrow').click()
    else:
        p.locator('#same').click()
        p.locator('input[value="v9"]').check()
        p.locator('#go').click()
    return p

def mission(p):
    return p.locator('#mission').inner_text().replace('\n',' ')

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    ctx=b.new_context(viewport=dict(width=390,height=844),reduced_motion='reduce')
    p=open_round(ctx)
    at=drag(p,-100)
    observed['skip']=mission(p)
    p.mouse.move(*at)
    p.mouse.up()
    assert snapshot(p)[2:] == ['60分','80','60','0分']
    play(p,'araaa')
    before=snapshot(p)
    at=drag(p,102)
    observed['preview']=mission(p)
    p.screenshot(path=out/'urgent-preview.png')
    p.mouse.move(*at)
    p.mouse.up()
    observed['cancel']=mission(p)
    assert snapshot(p)==before
    play(p,'a')
    observed['sent']=mission(p)
    assert snapshot(p)[0]=='bug' and snapshot(p)[2]=='12分'
    p.screenshot(path=out/'urgent-sent.png')
    play(p,'r'*6)
    assert p.locator('#report').is_visible() and '＋0 點' in p.locator('.payout').inner_text()
    v=open_round(ctx,'v9')
    play(v,'araarda')
    at=drag(v,-100)
    observed['skipV8']=mission(v)
    v.mouse.move(*at)
    v.mouse.up()
    play(v,'ar')
    at=drag(v,-100)
    observed['skipV9']=mission(v)
    v.mouse.up()
    v.wait_for_selector('#card[data-id=tea]')
    observed['missedV9']=mission(v)
    v.close()
    a,c=open_round(ctx),open_round(ctx)
    for tab in (a,c):
        play(tab,'adaaadaad')
        assert '6 分鐘' in tab.locator('#card .name span').inner_text()
    before=snapshot(a)
    play(c,'a')
    assert snapshot(c)[2]=='1分'
    a.bring_to_front()
    a.locator('#controls .accept').click()
    a.wait_for_timeout(400)
    observed.update(before=before,after=snapshot(a),message=a.locator('#message').text_content())
    a.screenshot(path=out/'trial.png')
    print(json.dumps(observed,ensure_ascii=False,indent=2),flush=True)
    assert not errors and not requests,(errors,requests)
    assert observed['after']==before and '9 分鐘' in a.locator('#card .name span').inner_text()
    assert '分頁' in observed['message'] and '9 分鐘' in observed['message']
    a.locator('#past').click()
    assert a.locator('.entry').count()==9
    a.locator('#close').click()
    play(a,'a')
    assert snapshot(a)[2]=='2分' and '已加班' in a.locator('.stat.time').inner_text()
    assert '漏' in observed['skip']
    for k in ('preview','sent'):
        assert '12' in observed[k] and '16' in observed[k] and '不足' in observed[k]
    assert '不足' not in observed['cancel'] and '29' in observed['cancel']
    for k in ('skipV8','skipV9','missedV9'):
        assert '錯過' in observed[k] and '65' in observed[k]
    assert not errors and not requests,(errors,requests)
    print('PASS P0 • drag, cancel, commit, finish, V8/V9, two tabs, price revision and retry •',b.version)
    b.close()
