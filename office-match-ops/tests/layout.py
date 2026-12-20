"""No persistent storage, responsive result plus replay, then earn and redeem."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, shutil, os
results=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
 p=b.new_page(has_touch=True,is_mobile=True,reduced_motion="reduce")
 p.set_default_timeout(4000)
 p.add_init_script("Object.defineProperty(window,'localStorage',{get:()=>{throw Error('blocked')}})")
 p.goto('http://127.0.0.1:3703/')
 p.wait_for_selector('#start')
 sizes=[(320,568),(360,680),(375,812),(390,844),(412,753),(412,915),(430,932),(568,320),(640,360),(844,390),(768,1024),(935,600),(1024,768),(1280,720),(1440,900),(1728,1117)]
 for w,h in sizes:
    p.set_viewport_size(dict(width=w,height=h))
    assert p.locator('#start').evaluate("e=>e.getBoundingClientRect().bottom<=innerHeight"),w
 def play(k):
    # PPT can wait for a Web Lock. Read the next card before issuing another key.
    n=p.locator('#card .number b').inner_text()
    p.keyboard.press(dict(a='ArrowRight',d='ArrowUp',r='ArrowLeft')[k])
    p.wait_for_function("n=>!document.querySelector('#report').hidden || n!==document.querySelector('#card .number b').textContent",arg=n)
 p.locator('#start').tap()
 for i in range(12):
    play('r')
 p.wait_for_selector('#report')
 for w,h in sizes:
    p.set_viewport_size(dict(width=w,height=h))
    p.locator('#report').evaluate('e=>e.scrollTop=0')
    result=p.evaluate("""()=>{const r=q=>document.querySelector(q).getBoundingClientRect()
      return [r('#borrow').bottom,r('.souvenir').bottom,r('nav').right > r('.souvenir').left && r('nav').left<r('.souvenir').right && r('nav').bottom>r('.souvenir').top,r('.review').bottom] }""")
    assert result[0]<=h and result[1]<=h and not result[2], (w,h,result)
    results.append(dict(viewport=[w,h],retryBottom=result[0],postcardBottom=result[1],navOverlap=result[2]))
    p.locator('#same').tap()
    assert '無法儲存' in p.locator('#detail').inner_text()
    p.locator('#close').tap()
 p.locator('#borrow').tap()
 for k in "adaaadaadarrrr":
    play(k)
 assert '＋2 點' in p.locator('.payout').inner_text()
 p.locator('#same').tap()
 p.locator('input[value="tea"]').tap()
 p.locator('#go').tap()
 assert '珍奶' in p.locator('#mission').inner_text()
 print("PASS storage denied and wallet redeemed in memory")
 (Path(__file__).resolve().parents[1]/'evidence'/'v02'/'layout.json').write_text(
    json.dumps(dict(browser=b.version,physicalDevice=False,blockedStorage='earned and spent 2 points',cases=results),indent=2)+'\n')
 b.close()
