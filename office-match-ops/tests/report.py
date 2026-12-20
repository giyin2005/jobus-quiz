"""Check P1 explanation, menus, screen limits and actionable recommendations."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,shutil,json
out=Path(os.getenv('PROOF','office-match-ops/evidence/gate0'))
out.mkdir(parents=True,exist_ok=True)
url='http://127.0.0.1:3703/'
events,errors,writes=[],[],[]
def click(q):p.locator(q).click()
def txt(q):return p.locator(q).inner_text()
def play(seq):
    for move in seq:
        n=txt('#card .number b')
        p.keyboard.press({'r':'ArrowLeft','a':'ArrowRight','d':'ArrowUp'}[move])
        p.wait_for_function("n=>!document.querySelector('#report').hidden || n!==document.querySelector('#card .number b').textContent",arg=n)
def report(name,reason,award,tip):
    p.wait_for_selector('#report')
    actual={q:txt(q) for q in ['#report h2','.clock','.why','.payout','.hook','.highlight']}
    print(actual,flush=True)
    assert actual['#report h2']==name and reason in actual['.why']
    assert award in actual['.payout'] and tip in actual['.hook']
    assert '今日最有戲' in actual['.highlight']
    assert not p.evaluate("document.querySelector('#report').scrollWidth>document.querySelector('#report').clientWidth+1")
    p.screenshot(path=out/('report-'+str(len(events))+'.png'))
    events.append(actual)
def shape(w,h):
    p.set_viewport_size(dict(width=w,height=h))
    rects=p.evaluate("""()=>['#mission','#stats','#card','#controls'].map(q=>{
      const e=document.querySelector(q),r=e.getBoundingClientRect()
      if(e.scrollWidth>e.clientWidth+1 || r.right>innerWidth+1 || r.left<0 || r.bottom>innerHeight+1)throw Error(q+' '+JSON.stringify(r))
      return r
    })""")
    bar,stats,card,controls=rects
    assert stats['bottom']<=bar['top'] and bar['bottom']<=controls['top'],(w,h,rects)
    if w<h or h>535:assert bar['bottom']<=card['top'] and card['bottom']<=controls['top']
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,reduced_motion='reduce')
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('request',lambda r:writes.append(r.method) if r.method!='GET' else None)
    p.set_default_timeout(4500)
    p.goto(url)
    click('#guide')
    click('details:first-of-type summary')
    assert p.locator('.rules li').count()==9 and '兩成' in txt('#detail')
    click('#close')
    click('#start')
    assert '名字旁' in txt('#mission')
    play('r'*12)
    report('勿擾模式','12','自由玩','藍勾')
    assert '＋0 點' in txt('.payout') and '18:00' in txt('.clock')
    click('#same')
    assert '還差 2 點' in txt('#detail') and p.locator('input[value="tea"]').is_disabled()
    click('input[value="ppt"]')
    assert txt('#go')=='借舊檔，開始挑戰'
    click('#close')
    click('#same')
    assert p.locator('input[name="tool"][value=""]').is_checked()
    click('#go')
    play('araarrarrrrr')
    report('電梯等等我','61','＋2 點','珍奶')
    assert '急件全交，準時走' in txt('.goal')
    click('#same')
    click('input[value="tea"]')
    click('#go')
    for w,h in [(320,568),(568,320),(390,844),(1440,900)]:shape(w,h)
    p.set_viewport_size(dict(width=390,height=844))
    play('araardaararrad')
    report('最後一盞燈','2 分','＋2 點','六點')
    assert '改完還有精神' in txt('.goal') and '65' in txt('.goal') and '18:02' in txt('.clock')
    p.reload()
    click('#start')
    assert txt('#dialogTitle')=='今天帶什麼？'
    click('#go')
    play('araaa')
    for w,h in [(320,568),(568,320),(390,844),(1440,900)]:shape(w,h)
    play('a')
    for w,h in [(320,568),(568,320),(390,844),(1440,900)]:shape(w,h)
    play('r'*6)
    assert '挑戰沒過' in txt('.payout') and '＋0 點' in txt('.payout')
    assert not errors and not writes,(errors,writes)
    print('PASS P1', b.version,flush=True)
    (out/'report.json').write_text(json.dumps(dict(simulation=True,events=events,errors=errors,writes=writes),ensure_ascii=False,indent=2)+'\n')
    b.close()
