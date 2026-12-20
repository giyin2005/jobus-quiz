"""Record the real card transitions on a local mobile-sized Chromium page."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile,shutil,subprocess
with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    size={'width':390,'height':844}
    p=browser.new_page(viewport=size,is_mobile=True,has_touch=True,record_video_dir=folder,record_video_size=size)
    p.set_default_timeout(5000)
    cd=p.context.new_cdp_session(p)
    def swipe(a):
        box=p.locator('#card').bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        dx,dy={'R':(104,0),'L':(-104,0),'U':(0,-110)}[a]
        def send(kind,f):
            cd.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':[{'x':x+f*dx,'y':y+f*dy}] if f is not None else []})
        send('Start',0)
        for f in [.2,.4,.6,.8,1]:send('Move',f)
        p.wait_for_timeout(110)
        send('End',None)
        p.wait_for_timeout(290)
    for case,sequence,left,win in [('first','RRRLRLRLLRLURU',0,False),('same','RRRLRLLRLULRRU',1,True),('mirror','RRRLRLRLLULRRU',0,True)]:
        if case=='same':p.tap('#same')
        else:
            p.goto('http://127.0.0.1:8093/office-match/proposal/?case='+case)
            p.wait_for_selector('#start')
            p.wait_for_timeout(1000 if case=='first' else 400)
            p.tap('#start')
        p.wait_for_timeout(1150)
        p.tap('#go')
        for i,a in enumerate(sequence):
            p.wait_for_timeout(2050 if i in (6,7) else 340)
            swipe(a)
        p.wait_for_selector('#report')
        assert p.is_visible('.win')==win
        assert '剩餘時間 '+str(left)+' 分' in p.inner_text('#report')
        p.wait_for_timeout(1700)
    video=p.video
    p.close()
    browser.close()
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(video.path()),'-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-movflags','+faststart','evidence/three-rounds.mp4'],check=True)
