"""Measure Web Audio signals in a desktop browser with mobile viewport & touch."""
import json, os, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3703/'
proposal="/office-match/proposal/" in base
instrument="""
window.contexts=[]
window.AudioContext=class TracedAudio extends AudioContext {
  constructor(){
    super()
    this.meters=[]
    contexts.push(this)
  }
  createGain(){
    const gain=super.createGain()
    const connect=gain.connect.bind(gain)
    gain.connect=(target,...args)=>{
      if(target!==this.destination)return connect(target,...args)
      const meter=this.createAnalyser()
      meter.fftSize=2048
      this.meters.push(meter)
      connect(meter)
      return meter.connect(target,...args)
    }
    return gain
  }
}
window.level=i=>{
  const meter=contexts.at(-1).meters[i]
  const xs=new Float32Array(meter.fftSize)
  meter.getFloatTimeDomainData(xs)
  return xs.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
}
"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which('chromium'))
    p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.set_default_timeout(5200)
    p.add_init_script(instrument)
    p.goto(base)
    brave=p.evaluate("navigator.brave?.isBrave() || false")
    kind="brave" if brave else "chromium"
    timed=[]
    def step(check):
        print(kind,check,flush=True)
        timed.append(check)
    def music():
        p.wait_for_function("contexts.at(-1).state==='running' && level(0)>.001")
    def effects():
        p.wait_for_function("level(1)>.002",timeout=1200)
    def tap(selector):
        p.locator(selector).tap()
    def muted(i):
        p.wait_for_timeout(330)
        assert p.evaluate(f"level({i})<.0001")
    p.wait_for_selector('#welcome')
    assert p.evaluate('contexts.length')==0
    tap('#startEffects')
    assert p.evaluate('contexts.length')==0
    tap('#start')
    if proposal:tap('#go')
    music()
    muted(1)
    step('no autoplay, music only after Start')
    p.wait_for_function("contexts[0].currentTime>40.12",timeout=48000)
    music()
    assert p.evaluate('contexts.length')==1
    step('music signal beyond 40-second loop')
    tap('#audio')
    effects()
    tap('#music')
    muted(0)
    tap('#controls .accept')
    effects()
    step('music muted, effect signal on choice')
    tap('#music')
    music()
    tap('#audio')
    tap('#controls .reject')
    muted(1)
    music()
    step('effects muted independently of music')
    tap('#audio')
    p.evaluate("window.dispatchEvent(new PageTransitionEvent('pagehide'))")
    p.wait_for_function("contexts[0].state==='suspended'")
    p.evaluate("window.dispatchEvent(new PageTransitionEvent('pageshow'))")
    music()
    tap('#controls .defer')
    effects()
    step('pagehide/pageshow events, music and effects restored')
    p.evaluate("contexts[0].suspend()")
    music()
    step('spontaneous suspend/resume')
    p.evaluate("""async()=>{
      const ctx=contexts[0], wake=ctx.resume.bind(ctx)
      await ctx.suspend()
      Object.defineProperty(ctx,'state',{configurable:true,value:'interrupted'})
      ctx.resume=()=>{delete ctx.state;return wake()}
      ctx.dispatchEvent(new Event('statechange'))
    }""")
    music()
    step('simulated interrupted state returns to real running context')
    p.evaluate("contexts[0].close()")
    p.wait_for_selector('#recover')
    tap('#controls .accept')
    music()
    effects()
    assert p.evaluate('contexts.length')==2
    step('closed context rebuilt on gesture')
    p.evaluate("""async()=>{
      const ctx=contexts.at(-1)
      ctx.resume=()=>Promise.reject(new Error("simulated mobile rejection"))
      await ctx.suspend()
    }""")
    p.wait_for_selector('#recover')
    assert p.locator('#audio').get_attribute('aria-pressed')=='true'
    assert p.locator('#music').get_attribute('aria-pressed')=='true'
    tap('#recover')
    music()
    effects()
    step('rejected resume, preferences preserved, manual recovery')
    p.evaluate("""async()=>{
      const ctx=contexts.at(-1)
      ctx.resume=()=>new Promise(()=>{})
      await ctx.suspend()
    }""")
    p.wait_for_selector('#recover')
    tap('#recover')
    music()
    assert p.evaluate('contexts.length')==4
    step('stalled resume, retry after watchdog')
    assert p.locator('#card .number b').inner_text()=='05'
    while p.locator('#play').is_visible():
        n=int(p.locator('#card .number b').inner_text())
        assert 5<=n<=15
        tap('#controls .reject')
        p.wait_for_function("n=>!document.querySelector('#report').hidden || +document.querySelector('.number b').textContent!==n",arg=n)
    p.wait_for_selector('#report')
    music()
    tap('#next' if proposal else '#replay');tap('#go')
    music()
    assert p.evaluate('contexts.length')==4
    step('full round and replay, no extra context')
    tap('#guide')
    tap('#restartSound')
    if proposal:tap('#close')
    music()
    assert p.evaluate("contexts.length===5 && contexts[3].state==='closed'")
    assert p.locator('#card .number b').inner_text()=='01'
    step('manual restart from Help preserves current card')
    tap('#music')
    tap('#audio')
    p.wait_for_function("contexts.at(-1).state==='suspended'")
    tap('#controls .defer')
    assert p.evaluate("contexts.at(-1).state==='suspended'")
    tap('#audio')
    effects()
    step('both off, re-enable effects alone')
    assert not errors,errors
    result=dict(browser=kind,chromium=b.version,physicalDevice=False,viewport=[390,844],
                method='Web Audio AnalyserNode on both buses, synthetic lifecycle events',
                checks=timed,pageErrors=errors)
    b.close()
(Path(__file__).resolve().parents[1]/('v33/evidence' if proposal else 'evidence/v02')/('audio-'+kind+'.json')).write_text(json.dumps(result,indent=2)+'\n')
