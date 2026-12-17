// Original 16-bar loop. Bake once into a mono buffer, so scrolling, card
// transitions and throttled timers don't need to schedule individual beats.
export function makeTrack(context) {
  const rate=24000, beat=.625, length=64*beat
  const buffer=context.createBuffer(1,rate*length,rate)
  const samples=buffer.getChannelData(0)
  const chords=[
    [41,57,60,64,67], [43,59,62,65,69], [40,55,59,62,67], [45,55,60,64,71],
    [38,53,57,60,64], [43,53,59,62,69], [36,55,59,64,67], [36,55,58,62,64],
    [41,57,60,64,67], [41,56,60,62,65], [40,55,59,62,67], [45,55,61,64,70],
    [38,53,57,60,64], [43,53,59,62,69], [36,55,59,62,64], [36,55,58,62,64]
  ]
  const melody=[
    [76,79,81,79], [74,71,0,74], [76,0,71,74], [72,0,0,0],
    [69,72,76,79], [81,79,0,74], [76,0,74,71], [72,0,0,0],
    [81,84,83,79], [80,77,74,72], [71,74,79,83], [81,0,76,73],
    [74,77,81,84], [83,81,79,74], [76,0,74,71], [72,0,0,0]
  ]
  const voices=new Map()
  function note(start,key,voice,level) {
    const id=voice+key
    if(!voices.has(id)){
      const decay={keys:.2,bass:.19,bell:.29,hat:.024,tap:.056}[voice]
      const wave=new Float32Array(rate*decay*5)
      const omega=2*Math.PI*440*2**((key-69)/12)
      let noise=7,previous=0
      for(let i=0;i<wave.length;i++){
        const t=i/rate, phase=t*omega
        let v=Math.sin(phase)
        if(voice==='hat'||voice==='tap'){
          noise=(Math.imul(noise,1664525)+1013904223)>>>0
          const next=noise/2147483648-1
          v=(next-previous)*.46+(voice==='tap'?v*.65:0)
          previous=next
        }else{
          v+=.19*Math.sin(phase*2)+.08*Math.sin(phase*3)
          if(voice==='bell')v+=.14*Math.sin(phase*4.005)
        }
        wave[i]=v*Math.min(1,t/(voice==='keys' ? .017 : .006),(wave.length-i)/160)*Math.exp(-t/decay)
      }
      voices.set(id,wave)
    }
    const source=voices.get(id),offset=Math.round(start*rate*beat)
    for(let i=0;i<source.length;i++)samples[(offset+i)%samples.length]+=level*source[i]
  }
  chords.forEach(([root,...keys],bar)=>{
    const start=bar*4
    for(const tick of [0,1.57,2.62]){
      keys.forEach((key,j)=>note(start+tick+j*.019,key,'keys',tick===0 ? .037 : .023))
    }
    note(start,root,'bass',.117)
    note(start+2,root+7,'bass',.078)
    if(bar%2===1)note(start+3.57,root+12,'bass',.05)
    melody[bar].forEach((key,i)=>{
      if(key)note(start+[.52,1.06,1.58,2.55][i],key,'bell',.059)
    })
    for(let i=0;i<4;i++)note(start+i+.56,90,'hat',.021)
    for(const tick of [1,3])note(start+tick,64,'tap',.03)
  })
  return buffer
}

const cues={reject:[392,262],accept:[587,880],defer:[659,554,440],finish:[523,659,784,1046],start:[523,784]}
export function createSound(update) {
  const prefs={music:true,effects:true}
  let active=false, visible=!document.hidden, ctx, loop, track, musicBus, effectBus
  let pending, watchdog, failed=false, queued=null
  const wanted=()=>active && visible && (prefs.music||prefs.effects)
  const notify=()=>update({...prefs},wanted() && failed)
  function stopLoop(){
    if(!loop)return
    loop.stop()
    loop.disconnect()
    loop=null
  }
  function reset(){
    clearTimeout(watchdog)
    pending=null
    if(!ctx)return
    ctx.onstatechange=null
    try{stopLoop()}catch{loop=null}
    if(ctx.state!=='closed')ctx.close().catch(()=>{})
    ctx=null
  }
  function build(){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    musicBus=ctx.createGain()
    musicBus.gain.value=.46
    musicBus.connect(ctx.destination)
    effectBus=ctx.createGain()
    effectBus.connect(ctx.destination)
    ctx.onstatechange=()=>{
      if(!wanted())return
      if(ctx.state==='running')playReady()
      else if(ctx.state==='closed')problem()
      else if(!pending && !failed)wake()
    }
  }
  function problem(){
    clearTimeout(watchdog)
    pending=null
    queued=null
    failed=true
    notify()
  }
  function playReady(){
    if(!wanted() || ctx?.state!=='running')return
    clearTimeout(watchdog)
    pending=null
    failed=false
    try{
      if(prefs.music && !loop){
        track??=makeTrack(ctx)
        loop=ctx.createBufferSource()
        loop.buffer=track
        loop.loop=true
        loop.connect(musicBus)
        loop.start()
      }
      if(!prefs.music)stopLoop()
      effectBus.gain.value=Number(prefs.effects)
      const cue=queued
      queued=null
      if(prefs.effects && cue && performance.now()-cue.when<650){
        cues[cue.name].forEach((freq,i)=>{
          const t=ctx.currentTime+.01+i*.073
          const wave=ctx.createOscillator(), gain=ctx.createGain()
          wave.frequency.value=freq
          gain.gain.setValueAtTime(.0001,t)
          gain.gain.exponentialRampToValueAtTime(.094,t+.011)
          gain.gain.exponentialRampToValueAtTime(.0001,t+.195)
          wave.connect(gain).connect(effectBus)
          wave.start(t)
          wave.stop(t+.21)
        })
      }
    }catch{return problem()}
    notify()
  }
  function pause(){
    clearTimeout(watchdog)
    pending=null
    queued=null
    if(ctx && ctx.state!=='closed'){
      if(!prefs.music)stopLoop()
      effectBus.gain.value=0
      if(ctx.state==='running')ctx.suspend().catch(()=>{})
    }
    notify()
  }
  function wake(gesture=false){
    if(!wanted())return
    try{
      if(ctx?.state==='closed' || (failed && gesture))reset()
      if(!ctx){
        if(!gesture)return
        build()
      }
      if(ctx.state==='running'){
        if(failed || queued || !!loop!==prefs.music || effectBus.gain.value!==Number(prefs.effects))playReady()
        return
      }
      // A background resume can stay pending until a genuine input. Allow the
      // next touch to retry synchronously and ignore obsolete promise results.
      if(pending && !gesture)return
      const ticket={}
      pending=ticket
      clearTimeout(watchdog)
      watchdog=setTimeout(()=>{if(pending===ticket)problem()},1300)
      ctx.resume().then(()=>{
        if(pending===ticket && ctx.state==='running')playReady()
        else if(!wanted() && ctx?.state==='running')pause()
      }).catch(()=>{if(pending===ticket)problem()})
    }catch{problem()}
  }
  function cue(name){
    if(!wanted())return
    if(prefs.effects)queued={name,when:performance.now()}
    wake(true)
  }
  function toggle(key){
    prefs[key]=!prefs[key]
    if(!prefs.effects)queued=null
    notify()
    if(!active)return
    if(!wanted())pause()
    else if(key==='effects' && prefs.effects)cue('accept')
    else wake(true)
  }
  function visibility(front){
    visible=front && !document.hidden
    if(!visible)pause()
    else wake()
  }
  document.addEventListener('visibilitychange',()=>visibility(true))
  window.addEventListener('pagehide',()=>visibility(false))
  window.addEventListener('pageshow',()=>visibility(true))
  window.addEventListener('focus',()=>visibility(true))
  const unlock=()=>wake(true)
  for(const event of ['pointerdown','touchend','keydown']){
    document.addEventListener(event,e=>{
      if(!e.target.closest?.('[data-audio],#recover'))unlock()
    },{capture:true,passive:true})
  }
  notify()
  function restart(){
    if(!wanted())return
    reset()
    failed=false
    cue('start')
  }
  return {start(){active=true;cue('start')},toggle,cue,restart}
}
