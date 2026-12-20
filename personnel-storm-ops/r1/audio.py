"""Measure both buses of the built game. The probes are installed only by the test."""
from check import *
probe="""()=>{
const orig=AudioNode.prototype.connect;
window.graphs=[];window.peaks=[0,0,0];
AudioNode.prototype.connect=function(dest,...args){
 if(this instanceof DynamicsCompressorNode && dest instanceof AudioDestinationNode){
   window.graphs.push(this.context);window.probes=[];
   if(window.recording){
     const stream=this.context.createMediaStreamDestination();orig.call(this,stream);
     const m=new MediaRecorder(stream.stream,{mimeType:'audio/webm;codecs=opus'});window.rec=m;
     m.ondataavailable=async e=>{const reader=new FileReader();reader.onload=()=>window.buffer64=reader.result.split(',')[1];reader.readAsDataURL(e.data)};
     m.start();window.startTime=performance.now();
   }
 }
 if(this instanceof GainNode && dest instanceof DynamicsCompressorNode){
  const a=this.context.createAnalyser();orig.call(this,a);window.probes.push(a)
 }
 return orig.call(this,dest,...args);
};
const a=new Float32Array(2048);
setInterval(()=>window.probes?.forEach((node,i)=>{
 node.getFloatTimeDomainData(a);let sq=0;for(let x of a)sq+=x*x;
 window.peaks[i]=Math.max(window.peaks[i],Math.sqrt(sq/a.length));
}),20)
}"""
def main(browser):
    p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    p.on('pageerror',lambda x:errs.append(str(x)))
    p.set_default_timeout(4000)
    p.evaluate(probe)
    p.set_content(game.read_text())
    def tap(key):
        p.locator('#storm-r1 '+(key if key[0]=='#' else '[data-act="'+key+'"]')).last.tap()
    def sample(label,dur,mode='m',clear=True):
        if clear:p.evaluate("peaks=[0,0,0]")
        p.wait_for_timeout(dur)
        a,b,w=p.evaluate('peaks')
        print(label,'music %.5f fx %.5f delay %.5f'%(a,b,w),flush=True)
        assert (a>.002 if 'm' in mode else a<.0001) and (b>.002 if 'f' in mode else b<.0001)
    assert p.evaluate('graphs.length===0')
    tap('open:0')
    sample('gesture',1200,'mf',False)
    assert p.evaluate("graphs.length===1 && graphs[0].state==='running'")
    p.wait_for_timeout(5250)
    for n in range(10):sample('loop %d'%n,4700)
    assert p.evaluate("graphs[0].currentTime>50")
    tap('#sound');tap('music');p.wait_for_timeout(900)
    sample('music off',650,'')
    tap('dismiss');tap('thought')
    sample('fx only',730,'f',False)
    tap('#sound');tap('fx');p.wait_for_timeout(800)
    sample('both off',800,'')
    tap('music')
    sample('music only',850)
    tap('dismiss');tap('rewind' if p.locator('[data-act="rewind"]:visible').count() else 'step')
    sample('fx muted',960,'m',False)
    p.evaluate("dispatchEvent(new Event('pagehide'))")
    p.wait_for_timeout(350)
    assert p.evaluate("graphs[0].state==='suspended'")
    p.evaluate("dispatchEvent(new Event('pageshow'))")
    sample('resume',1400)
    assert p.evaluate("graphs[0].state==='running'")
    tap('#sound');tap('fx');tap('retryAudio')
    sample('retry',1270,'mf',False)
    assert p.evaluate("graphs.map(c=>c.state)")==['closed','running']
    print('PASS pagehide / pageshow & retry without overlap')
    p.close()
    q=browser.new_page(has_touch=True)
    q.on('pageerror',lambda x:errs.append(str(x)))
    q.evaluate('window.AudioContext=window.webkitAudioContext=undefined')
    q.set_content(game.read_text())
    for k in ['open:0','skip','thought','skip','goals']:
        q.locator('#storm-r1 [data-act="'+k+'"]').last.evaluate('el=>el.click()')
    assert q.locator('#audioIssue').is_visible() and q.locator('[data-act="enter"]').is_visible()
    assert not errs,errs
    print('PASS Web Audio unavailable, game continues, JS errors',errs)
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path='/usr/bin/chromium')
        main(b)
        b.close()
