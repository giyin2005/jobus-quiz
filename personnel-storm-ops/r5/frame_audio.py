"""Verify the embedded edition's initial tap and mute on the rendered iframe."""
from hashlib import sha256
from os import environ
from pathlib import Path
from playwright.sync_api import sync_playwright
here = Path(__file__).resolve().parent
doc = Path(environ.get('STORM_PREVIEW', here/'preview.html')).read_bytes()
print('SHA-256',sha256(doc).hexdigest())
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    for role in (0,1,2):
        page = browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        page.context.set_offline(True)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.set_content(doc.decode())
        root = page.frame_locator('iframe').locator('#storm-r1')
        card = root.locator(f'[data-act="open:{role}"]')
        card.wait_for()
        frame = next(f for f in page.frames if f!=page.main_frame)
        frame.evaluate("""()=>{
            const connect=AudioNode.prototype.connect;
            window.peaks=[0,0,0];
            window.bus=[];
            AudioNode.prototype.connect=function(dest,...args){
              if(this instanceof GainNode && dest instanceof DynamicsCompressorNode){
                let meter=this.context.createAnalyser();
                connect.call(this,meter);
                bus.push(meter);
              }
              return connect.call(this,dest,...args)
            };
            const a=new Float32Array(2048);
            setInterval(()=>bus.forEach((meter,i)=>{
              meter.getFloatTimeDomainData(a);
              peaks[i]=Math.max(peaks[i],...a);
            }),12);
        }""")
        card.tap()
        frame.wait_for_function('peaks[0]>.001 && peaks[1]>.001', timeout=8000)
        print('PASS', role,'music and fx peaks',frame.evaluate('peaks'))
        root.locator('#sound').tap()
        toggle = root.locator('[data-act="music"]')
        toggle.tap()
        page.wait_for_timeout(850)
        frame.evaluate('peaks=[0,0,0]')
        page.wait_for_timeout(700)
        assert frame.evaluate('peaks[0]<.0001')
        toggle.tap()
        frame.wait_for_function('peaks[0]>.001', timeout=8000)
        assert not errors, errors
        print('PASS',role,'music off and on')
        page.close()
    browser.close()
