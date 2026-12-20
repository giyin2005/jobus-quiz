"""Record a silent, touch-annotated playthrough in Chromium via the DevTools screencast."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,hashlib,subprocess,time

ops=Path(__file__).resolve().parent
html=(ops.parent/'personnel-storm/index.html').read_text()
print('HTML SHA-256',hashlib.sha256(html.encode()).hexdigest())
out=ops/'evidence'
errors=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    ctx=b.new_context(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,locale='zh-TW')
    p=ctx.new_page()
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_content(html)
    p.set_default_timeout(4000)
    def tap(action,delay=600):
        p.locator('[data-act="'+action+'"]:visible').last.tap()
        p.wait_for_timeout(delay)
    tap('open:0',150)
    tap('enter',80)
    tap('skip',120)
    assert p.locator('body').get_attribute('data-view')=='office'
    # Reuse a stale element reference after confirming a draw to mimic a delayed second click.
    tap('source:1',300)
    p.evaluate("""() => {const btn=document.querySelector('[data-act="take:1"]');btn.click();btn.click();}""")
    assert p.evaluate('remaining()')==1
    tap('desk',100)
    p.locator('#brand').tap()
    tap('home',300)
    print('PASS transition skip, duplicate confirmation charged once, exit and return')
    p.evaluate("""() => {
      document.addEventListener('pointerdown',e=>{
        const marker=document.createElement('i');
        marker.style.cssText='position:fixed;z-index:50;pointer-events:none;box-sizing:border-box;width:38px;height:38px;border-radius:50%;background:#ffd98399;border:3px solid white;box-shadow:0 0 5px #6a3b1b;left:'+(e.clientX-19)+'px;top:'+(e.clientY-19)+'px';
        (document.querySelector('dialog[open]')||document.body).appendChild(marker);
        marker.animate([{opacity:1,transform:'scale(.7)'},{opacity:0,transform:'scale(1.7)'}],{duration:400}).finished.then(()=>marker.remove())
      });
    }""")
    cdp=ctx.new_cdp_session(p)
    frames=[]
    def receive(event):
        frames.append((event['metadata']['timestamp'],event['data']))
        cdp.send('Page.screencastFrameAck',{'sessionId':event['sessionId']})
    cdp.on('Page.screencastFrame',receive)
    cdp.send('Page.startScreencast',{'format':'jpeg','quality':94,'everyNthFrame':1,'maxWidth':390,'maxHeight':844})
    p.wait_for_timeout(1200)
    for a,ms in [('open:0',2100),('enter',2650),('source:1',1100),('take:1',1900),('desk',850),('source:2',1000),('take:2',1800),('desk',1000),('preview',1200),('meeting',1900),('claim:0',850),('pick:1',500),('pick:2',1000),('submit',2400),('resolve',1600),('end',2400),('retry',1000)]:
        tap(a,ms)
    cdp.send('Page.stopScreencast')
    assert p.locator('body').get_attribute('data-view')=='intro'
    assert p.locator('[data-act="goal:1"]').get_attribute('aria-pressed')=='true'
    b.close()
assert not errors and len(frames)>15,(errors,len(frames))
print('PASS full animated route, modern return, replay, captured frames',len(frames))
proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart',str(out/'demo.mp4')],stdin=subprocess.PIPE)
emitted=0
for i,(t,frame) in enumerate(frames):
    next_t=frames[i+1][0] if i+1<len(frames) else t+1
    while emitted < round((next_t-frames[0][0])*24):
        proc.stdin.write(base64.b64decode(frame))
        emitted+=1
proc.stdin.close()
assert proc.wait()==0
print('MP4', emitted/24,'s')

