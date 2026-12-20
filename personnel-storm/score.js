// Original score: 九點的約定. Sixteen bars, three instrumental voices and percussion.
// One audio graph per game. Musical time runs on the audio clock, not the animation clock.
function createScore(changed) {
  let ctx, music, fx, echo, task, guard, step=0, next=0, scene='quiet', role=0;
  let enabled=false, away=document.hidden, problem=false, generation=0;
  let wantMusic=true,wantFx=true;
  // Only the three in-game greetings are voiced. No external services at play time.
  const greetings=/*GREETINGS*/;
  let clips=[], talking=null;
  function stopGreeting(){
    if(!talking)return;
    talking.stop();talking=null;
  }
  function greet(index){
    stopGreeting();
    if(!active()||!wantFx||!ctx||ctx.state!=='running')return;
    if(!clips[index])return cue(['helloA','helloB','helloC'][index]);
    const src=ctx.createBufferSource();
    src.buffer=clips[index];
    src.connect(fx);
    src.onended=()=>{src.disconnect();if(talking===src)talking=null};
    talking=src;
    const t=ctx.currentTime;
    if(wantMusic){volume(music,.27,t,.018);volume(music,1,t+src.buffer.duration,.16)}
    src.start(t+.04);
  }
  const notes=[64,67,69,0,71,69,67,62, 64,0,59,62,64,0,0,0,
    60,64,67,69,0,67,64,62, 59,0,62,66,67,0,0,0,
    64,67,69,71,74,0,71,69, 67,64,62,0,64,0,0,0,
    60,62,64,67,69,67,62,59, 62,0,59,0,64,0,0,0];
  const chords=[[40,52,59,64,67],[36,48,55,60,64],[33,45,52,60,64],[38,50,57,62,66],
                [40,52,59,62,67],[36,48,55,64,67],[38,50,57,62,66],[35,47,54,59,63]];
  const pace={city:78,night:94,debate:116,dawn:80,quiet:76};
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const active=()=>enabled&&!away&&(wantMusic||wantFx);
  function volume(node,v,at=ctx.currentTime,fade=.028){
    node.gain.cancelScheduledValues(at);
    node.gain.setTargetAtTime(v,at,fade);
  }
  function sync(){
    if(music){
      volume(music,active()&&wantMusic?1:0);
      volume(fx,active()&&wantFx?1:0);
    }
    changed();
  }
  function voice(bus,frequency,t,len,vol,kind='sine',attack=.012,drop=1) {
    const o=ctx.createOscillator(), env=ctx.createGain();
    o.type=kind;
    o.frequency.setValueAtTime(frequency,t);
    if(drop!==1)o.frequency.exponentialRampToValueAtTime(frequency*drop,t+len);
    env.gain.setValueAtTime(.00001,t);
    env.gain.linearRampToValueAtTime(vol,t+attack);
    env.gain.exponentialRampToValueAtTime(.00001,t+len);
    o.connect(env);env.connect(bus);o.start(t);o.stop(t+len+.02);
    o.onended=()=>{o.disconnect();env.disconnect()};
  }
  function key(m,t,duration,amp,pluck=false) {
    const f=hz(m);
    voice(music,f,t,duration,amp,'sine',pluck?.004:.016);
    voice(music,2.003*f,t,duration*.54,amp*.33,'sine',.005);
    voice(music,3*f,t,pluck?.24:.37,amp*.13,'triangle',.004);
    if(pluck)voice(music,4.02*f,t,.12,amp*.1);
  }
  function playStep(i,t,beat) {
    const bar=Math.floor(i/8), k=i%8, intense=scene==='debate', warm=scene==='dawn', investig=scene==='night';
    const shift=(role===1?2:role===2?-2:0)+(warm?3:0);
    const chord=chords[(bar+(warm?1:0))%8];
    if(!k||k===4)voice(music,hz(chord[0]+shift+(k?7:0)),t,beat*7,.113,'triangle',.042);
    if(intense&&(k===0||k===3||k===6)) {
      voice(music,128,t,.39,k?.13:.23,'sine',.006,.34);
      voice(music,240,t,.15,.043,'triangle',.008,.26);
    }
    if(!(k%2)||investig||intense) {
      let index=(intense?[1,2,3,2,4,2,3,2]:[1,3,2,4,3,2,4,3])[k];
      key(chord[index]+shift, t,beat*(intense?1.8:4.6),k%2?.042:.067,investig||intense);
    }
    const n=notes[i%64];
    if(n && (!intense||k%2===0)){
      const melody=n+shift+(bar>=8&&k<4&&warm?12:0);
      key(melody,t+.02,beat*(notes[(i+1)%64]?3.3:6.2),.123,investig);
      if(investig||warm)voice(music,hz(melody+12)*1.001,t+.04,beat*3,.033,'sine',.1);
    }
  }
  function tick(){
    if(!active()||!ctx||!wantMusic||scene==='quiet'||ctx.state!=='running')return;
    const now=ctx.currentTime;
    if(next<now-.09)next=now+.025;
    const beat=30/pace[scene];
    while(next<now+.18) {
      playStep(step,next,beat);next+=beat;step=(step+1)%128;
    }
  }
  function stop(){clearInterval(task);clearTimeout(guard);task=guard=null}
  function awake(){
    if(!ctx||!active()||ctx.state!=='running')return;
    stop();problem=false;sync();tick();task=setInterval(tick,80);
  }
  function failed(){stop();problem=active();changed()}
  function init(){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-16;limiter.ratio.value=3.5;
    limiter.connect(ctx.destination);
    music=ctx.createGain();fx=ctx.createGain();music.connect(limiter);fx.connect(limiter);
    echo=ctx.createDelay(1);echo.delayTime.value=.255;
    const wet=ctx.createGain();wet.gain.value=.16;
    music.connect(echo);echo.connect(wet);wet.connect(limiter);
    const current=ctx;
    clips=[];
    greetings.forEach((data,i)=>{
      try{
        const bytes=Uint8Array.from(atob(data), c=>c.charCodeAt(0));
        current.decodeAudioData(bytes.buffer,clip=>{
          if(ctx===current)clips[i]=clip;
        },()=>{})?.catch(()=>{});
      }catch{} // Text and the three-note fallback remain available.
    });
    ctx.onstatechange=()=>{
      if(ctx!==current)return;
      if(ctx.state==='running')awake();
      else if(active())failed();
    };
    next=0;sync();
  }
  function open(){
    enabled=true;
    if(!active()){sync();return}
    try{
      if(!ctx||ctx.state==='closed')init();
      if(ctx.state==='running'){if(!task)awake();return}
      const ticket=++generation;
      clearTimeout(guard);
      guard=setTimeout(()=>{if(ticket===generation&&ctx.state!=='running')failed()},1800);
      Promise.resolve(ctx.resume()).then(()=>{if(ticket===generation)awake()}).catch(()=>{if(ticket===generation)failed()});
    }catch{failed()}
  }
  function toggle(type) {
    if(type==='music')wantMusic=!wantMusic;
    if(type==='fx'){wantFx=!wantFx;if(!wantFx)stopGreeting()}
    if(type==='retry'){
      stopGreeting();
      generation++;stop();
      if(ctx){const old=ctx;old.onstatechange=null;old.close().catch(()=>{});ctx=music=fx=null}
      if(!wantFx&&!wantMusic)wantFx=wantMusic=true;
    }
    problem=false;sync();
    if(wantMusic||wantFx)open();else stop();
    if(type!=='music')cue('ping');
  }
  function theme(name,id){
    if(scene===name&&role===id)return;
    scene=name;role=id||0;step=0;next=ctx?ctx.currentTime+.03:0;
    tick();
  }
  const effects={
    helloA:[60,64],helloB:[64,67],helloC:[67,72],tick:[83,88],thanks:[64,67,72],
    ping:[76,83],me:[72,76],think:[67,71],seal:[45,52,64],open:[67,74,79],
    portal:[52,64,69,71,76],card:[69,76],select:[79],error:[61,54],
    hit:[55,62,74],call:[81,83,88,83],resolve:[60,64,67,72],secret:[57,64],
    ace:[69,72,76,81],sealed:[60,67,72],pending:[60,67,74]
  };
  function cue(name){
    if(!active()||!wantFx||!ctx||ctx.state==='closed')return;
    const now=ctx.currentTime, bell=['portal','resolve','pending','sealed'].includes(name);
    if(['hit','seal','error'].includes(name)){
      voice(fx,178,now,.42,.28,'sine',.004,.22);
      if(wantMusic){volume(music,.04);volume(music,1,now+.48,.25)}
    }
    if(name==='card'||name==='seal'||name==='portal'){
      const size=Math.ceil(ctx.sampleRate*.29), b=ctx.createBuffer(1,size,ctx.sampleRate);
      const a=b.getChannelData(0);let v=0;
      for(let j=0;j<size;j++){v=.72*v+.28*(Math.random()*2-1);a[j]=v*.18*Math.sin(j/size*Math.PI)**3}
      const snd=ctx.createBufferSource();snd.buffer=b;snd.connect(fx);snd.start();
    }
    (effects[name]||[]).forEach((m,i)=>{
      const t=now+i*(bell?.13:.073)+(name==='sealed'&&i===2?.38:0);
      voice(fx,hz(m),t,bell?1.6:.54,.144);
      if(bell)voice(fx,hz(m)*2.68,t,.69,.032);
    });
  }
  function background(flag){
    if(away===flag)return;away=flag;
    if(flag){stopGreeting();generation++;stop();sync();if(ctx&&ctx.state!=='closed')ctx.suspend().catch(()=>{})}
    else if(enabled)open();
  }
  document.addEventListener('visibilitychange',()=>background(document.hidden));
  window.addEventListener('pagehide',()=>background(true));
  window.addEventListener('pageshow',()=>background(document.hidden));
  return {open,toggle,cue,theme,greet,stopGreeting,get state(){return {wantFx,wantMusic,problem,enabled}},
    restore(m,f){wantMusic=m;wantFx=f;sync()}};
}
