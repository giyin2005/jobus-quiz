"""Record the actual game and its stereo master into one touch-marked playthrough."""
import subprocess, hashlib
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'r1'))
from audio import *
out=Path('/workspace/shared/storm-R3.mp4')
frames=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    ctx=b.new_context(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,locale='zh-TW')
    p=ctx.new_page()
    p.on('pageerror',lambda e:errs.append(str(e)))
    p.evaluate(probe)
    p.evaluate('window.recording=true')
    p.set_content(game.read_text())
    p.set_default_timeout(16000)
    print('single file',hashlib.sha256(game.read_bytes()).hexdigest())
    p.evaluate("""() => {
      document.addEventListener('pointerdown',e=>{
        const marker=document.createElement('i');
        marker.style.cssText='position:fixed;z-index:50;pointer-events:none;box-sizing:border-box;width:38px;height:38px;border-radius:50%;background:#ffd98399;border:3px solid white;box-shadow:0 0 5px #6a3b1b;left:'+(e.clientX-19)+'px;top:'+(e.clientY-19)+'px';
        document.body.appendChild(marker);
        marker.animate([{opacity:1,transform:'scale(.7)'},{opacity:0,transform:'scale(1.7)'}],{duration:400}).finished.then(()=>marker.remove())
      });
    }""")
    cdp=ctx.new_cdp_session(p)
    def receive(event):
        frames.append((event['metadata']['timestamp'],event['data']))
        cdp.send('Page.screencastFrameAck',{'sessionId':event['sessionId']})
    cdp.on('Page.screencastFrame',receive)
    cdp.send('Page.startScreencast',{'format':'jpeg','quality':94,'everyNthFrame':2,'maxWidth':390,'maxHeight':844})
    p.wait_for_timeout(1550)
    for a,ms in [('open:0',7920),('thought',3500),('goals',1860),('goal:0',630),('enter',7030),
                ('desk',2200),('fold',1560),('source:1',2100),('take:1',3200),('desk',1780),('source:2',1470),
                ('take:2',3380),('desk',1470),('preview',1580),('meeting',3100),('claim:0',1700),
                ('pick:1',740),('pick:2',960),('submit',2090),('answer:1',3850),('resolve',9990),
                ('epilogue',14800),('return',4820),('send',19000),('morning',12900),('end',7300),('retry',1400)]:
        p.locator('#storm-r1 [data-act="'+a+'"]:visible').last.tap()
        p.wait_for_timeout(ms)
        print(a,len(frames))
    assert p.locator('#storm-r1').get_attribute('data-view')=='intro'
    offset,ts=p.evaluate("()=>{rec.stop();return [(performance.timeOrigin+startTime)/1000,Date.now()/1000]}")
    cdp.send('Page.stopScreencast')
    offset-=frames[0][0]
    p.wait_for_function('!!window.buffer64')
    (screen/'melody.webm').write_bytes(base64.b64decode(p.evaluate("window.buffer64")))
    print('offset',offset, 'video length',ts-frames[0][0])
    b.close()
assert not errs and len(frames)>80,(errs,len(frames))
proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-itsoffset',str(offset),'-i',str(screen/'melody.webm'),'-af','afade=t=out:st='+str(ts-frames[0][0]-1.7)+':d=1.5','-c:a','aac','-b:a','144k','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart',str(out)],stdin=subprocess.PIPE)
emitted=0
for i,(t,frame) in enumerate(frames):
    next_t=frames[i+1][0] if i+1<len(frames) else max(ts,t)
    while emitted < round((next_t-frames[0][0])*24):
        proc.stdin.write(base64.b64decode(frame))
        emitted+=1
proc.stdin.close()
assert proc.wait()==0
print('PASS MP4',emitted/24,'s')
