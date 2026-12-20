const $ = selector => document.querySelector(selector);
const stories = JSON.parse($('#cases').textContent);
const app = $('#app'), popup = $('#popup');
const played = new Set();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const icons = {
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
 help:'<path d="M3 4q6-1 9 2 3-3 9-2v15q-6-1-9 2-3-3-9-2zM12 6v15M6 9l3 .5M6 13l3 .5M15 9.5l3-.5M15 13.5l3-.5"/>',
 arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 msg:'<path d="M4 4h16q2 0 2 2v10q0 2-2 2H9l-6 4V6q0-2 1-2zM7 9h10M7 13h6"/>',
 shuffle:'<rect x="3" y="3" width="18" height="18" rx="4" transform="rotate(16 12 12)"/><path d="M8 6h.5M12 12h.5M16 18h.5" stroke-width="3"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 check:'<path d="m5 12 4 4 10-10"/>',
 mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
 ledger:'<path d="M4 19V5a2 2 0 0 1 2-2h14v14H6a2 2 0 1 0 0 4h14v-4M9 4v13m4-9h4m-4 4h3"/>',
 stamp:'<path d="M8 7a4 4 0 1 1 8 0l-1 5q6 0 6 5H3q0-5 6-5zM4 21h16"/>',
 back:'<path d="m11 5-7 7 7 7m-6-7h16"/>',
 repeat:'<path d="M4 11a8 8 0 1 1 1 6M4 5v7h7"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24">${icons[name]}</svg>`;
const btn = (act, label, cls='primary', attrs='') => `<button data-act="${act}" class="${cls}" ${attrs}>${label}</button>`;
let r, s, page, timer, audio, muted = true;
function play(notes) {
  if (muted) return;
  try {
    audio ||= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(()=>{});
    notes.forEach((hz,i)=>{
      const t = audio.currentTime + i * .1, osc = audio.createOscillator(), gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = hz;
      osc.connect(gain).connect(audio.destination);
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(.065,t+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.47);
      osc.start(t); osc.stop(t+.5);
    });
  } catch { muted = true; updateSound(); }
}
function rustle() {
  if (!audio || muted || !audio.createBuffer) return;
  const buf=audio.createBuffer(1, Math.floor(audio.sampleRate*.38), audio.sampleRate);
  const samples=buf.getChannelData(0);
  let n=0;
  for (let i=0;i<samples.length;i++) {
    const pos=i/samples.length;
    n=.78*n+.22*(Math.random()*2-1);
    samples[i]=n*.12*Math.sin(Math.PI*pos)*(1+.35*Math.cos(38*pos));
  }
  const src=audio.createBufferSource();
  src.buffer=buf; src.connect(audio.destination); src.start(audio.currentTime+.14);
}
function updateSound() {
  $('#sound').innerHTML = icon(muted?'mute':'sound');
  $('#sound').setAttribute('aria-label',muted?'開啟音效':'靜音');
}
function show(view, html, keep=false) {
  clearTimeout(timer);
  if(popup.open) popup.close();
  page = view;
  document.body.dataset.view=view;
  app.innerHTML = html;
  if(!keep) {
    app.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}
function modal(tag, title, body, buttons, close='dismiss') {
  popup.innerHTML = `<div class="inside"><p class="kicker">${tag}</p><h2 id="popTitle">${title}</h2>${body}
    <div class="actions">${buttons}</div></div>`;
  popup.dataset.close=close;
  if(!popup.open) popup.showModal();
  popup.scrollTop=0;
  popup.querySelector('button').focus({preventScroll:true});
}
const tag = txt => `<div class="ornament"><i></i>${txt}<i></i></div>`;
const portrait = (i, extra='') => `<span aria-hidden="true" class="portrait p${i} ${extra}"></span>`;
const num = i => ['壹','貳','參'][i];
function home() {
  r=s=null;
  show('home',`<div class="lobby">
    <div class="title">${tag('職 場 狼 人 殺')}<h1>人事風暴</h1>
    <p>選一則訊息，揭開明天會議的真相。</p></div>
    <div class="deck">${stories.map((c,i)=>btn('open:'+i,`
      <span class="art">${portrait(c.art)}<span class="number">${num(i)}</span></span>
      <span class="paper"><span class="role"><b>${c.suit} ${c.role}</b><small>${c.en}</small></span>
        <strong>${c.title}</strong>
        <span class="hook">${c.hook}</span>
        <span class="open">${icon('msg')} ${c.time}　${played.has(i)?'再查一次':'查看訊息'} ${icon('arrow')}</span>
      </span>`,'case c'+i)).join('')}</div>
    <div class="draw">${btn('draw',icon('shuffle')+' 隨機抽一案','gold')}
    <small>單人推理　·　每局 2–3 分鐘</small></div>
  </div>`);
}
function start(id,goal=0) {
  s=stories[id]; r=newRound(id,goal); play([740,988]); intro();
}
function hero(extra='') {
  return `<div class="hero">${portrait(s.art,extra)}<div><small>${s.role}　·　${s.en}</small><h2>${s.title}</h2></div></div>`;
}
function goals() {
  return `<div class="choices">${s.routes.slice(0,2).map((rt,i)=>btn('goal:'+i,`<i>${r.goal===i?icon('check'):''}</i>${rt.goal}`,'goal',`aria-pressed="${r.goal===i}"`)).join('')}</div>`;
}
function intro(keep=false) {
  show('intro',`<div class="phone">
   <div class="status">${btn('home',icon('back')+' 選案','link')}<b>公司訊息</b><time>${s.time}</time></div>
   ${hero()}
   <div class="chat"><small>${s.from}　${s.time}</small><p>${s.message}</p></div>
   <p>${s.story}</p><aside>${s.stakes}</aside>
   <h3>這一局，你想先做到哪件事？</h3>${goals()}
   ${btn('enter','翻開職務卡，穿越查證 '+icon('arrow'))}
  </div>`,keep);
}
function travel() {
  if (reduced.matches) return office();
  play([330,494,659,988]);
  rustle();
  show('travel',`<div class="portal"><span class="fold">${icon('mail')}<b>${s.title}</b></span>
  ${tag('卷 宗 展 開')}<h2>${s.office} · 入夜</h2>${btn('skip','略過穿越 '+icon('arrow'),'glass')}</div>`);
  timer=setTimeout(office,1150);
}
const remaining = () => 2-r.cards.length;
const aim = () => s.routes[r.goal].goal;
function head(text, title) {
  return `<div class="scene">${portrait(s.art,s.art===0?'worried':'')}<div><small>${text}</small><h2>${title}</h2></div></div>`;
}
function office() {
  const left=remaining();
  show('office',`<div class="sheet">
    ${head('古代辦公室 · '+s.office,'夜間查證')}
    <div class="inside">
    <div class="focus"><span>目標　${aim()}</span>${left===2?btn('goals','更換','link'):icon('lock')}</div>
    <div class="meter"><h3>${left===2?'你要先查哪一份？':left?'最後一次，查哪份？':'查證結束'}</h3><b>剩 ${left} 次　${left?'◆'.repeat(left):''}${'◇'.repeat(2-left)}</b></div>
    <p class="note">${deadline(s,r)}</p>
    <div class="choices">${s.sources.map((item,i)=>{
      const card=source(s,r,i), own=r.cards.includes(i), can=available(s,r,i);
      return btn('source:'+i,`
        <span class="tile">${icon(['mail','ledger','stamp'][i])}</span>
        <span><b>${item.name}</b><small>${own?card.fact:item.hint}</small></span>
        <em>${own?'重看':can?item.first?'限首手':'查 1 次':left?'已錯過':'未查'}</em>`,'source '+(own?'own':''),can||own?'':'disabled');
    }).join('')}</div>
    <p class="foot">${left?'翻開一份花 1 次。預覽、重看都免費。':'點已查的資料可免費重看。'}</p>
    ${btn('preview','預覽會議 '+icon('arrow'),left?'outline':'primary')}
    </div></div>`);
}
function previewCard(i) {
  if (r.cards.includes(i)) return readCard(i,false);
  if (!available(s,r,i)) return;
  const x=s.sources[i];
  let cost=x.afterCost?.[r.cards[0]]||x.cost;
  if (!r.cards.length && s.sources.some(a=>a.first) && !x.first) cost+= ' '+s.later[1];
  modal('翻牌前 · 剩 '+remaining()+' 次',x.name,`<p>${cost}</p><aside>確認後剩 ${remaining()-1} 次，不能收回這一步。</aside>`,
    btn('take:'+i,x.first&&i===2?'蓋印暫緩，花 1 次':'確認查證，花 1 次')+btn('dismiss','再想想','link'));
}
function readCard(i, fresh) {
  const x=source(s,r,i);
  play(fresh?[440,659]:[494]);
  modal(x.label+'　·　剩 '+remaining()+' 次',x.fact,
    `<p>${x.detail}</p>${x.private?`<b class="warn">${icon('lock')} 限私交${x.private}</b>`:''}
    <aside>${x.limit}</aside>${fresh?`<p class="note">${deadline(s,r)}</p>`:''}`,
    btn('desk',remaining()?'回木案選資料':'回木案整理證據'),'desk');
}
function preview() {
  const left=remaining();
  modal('會前預覽 · '+s.meeting,'進會議前，最後確認',
  `<p>${r.cards.length?'已查過'+r.cards.map(i=>source(s,r,i).label).join('、')+'。':'還沒有證據，仍能選擇保留判斷。'}</p>
   <p class="note">可提議${s.routes.map(x=>x.name).join('、')}。手上的資料會決定哪些說法站得住腳。</p>
   <aside>${left?'現在入會會放棄剩下的 '+left+' 次查證。':'兩次查證都已使用。'}入會後不能回到昨晚。</aside>`,
   btn('meeting',left?'放棄 '+left+' 次，進入會議':'進入會議')+btn('dismiss','回到木案','link'));
}
function meeting() {
  r.claim=null; r.selected=[];r.sealed=[];
  show('meeting',`<div class="sheet">
    ${head(s.meeting,s.meeting.includes('會前')?'月會前的追問':'會議對質')}
    <div class="inside"><small class="kicker">${s.speaker}</small><blockquote>「${s.challenge}」</blockquote>
    <p class="note">本局目標　${aim()}</p>
    <h3>你怎麼回應？</h3>
    <div class="choices">${[0,3,1,2].map(i=>{
      const route=s.routes[i];
      return btn('claim:'+i,`<span><b>${route?.name||s.confront}</b>${route?.reply||s.trap}</span>${icon('arrow')}`,'say');
    }).join('')}</div></div></div>`);
}
function present(keep=false) {
  const route=s.routes[r.claim];
  const target=route?.audience||'會上公開';
  show('present',`<div class="sheet"><div class="inside">
   <p class="kicker">${route?.location||'會議桌 · 選擇證據'}</p>
   <blockquote>「${route?.reply||s.trap}」</blockquote>
   <p class="note">${r.cards.length?'點兩份資料出牌，再確認誰能看到。再點可收回。':'手上沒有證據。你可以改成先保留判斷。'}</p>
   <div class="choices">${r.cards.map(i=>{
     const x=source(s,r,i), chosen=r.selected.includes(i), safe=r.sealed.includes(i);
     return `<div class="record ${chosen?'on':''}">${btn('pick:'+i,`<span><small>${x.label}</small><b>${x.fact}</b></span><i>${chosen?icon('check'):'＋'}</i>`,'pick',`aria-pressed="${chosen}"`)}
     ${chosen&&x.private?`<div class="recipients">${btn('public:'+i,'會上公開','',`aria-pressed="${!safe}"`)}${btn('private:'+i,'私交'+x.private,'',`aria-pressed="${safe}"`)}</div>`:
      `<small>${x.private?'原訊息限私交'+x.private:target}</small>`}
     <details><summary>查看原始內容</summary>${x.detail}</details></div>`;
   }).join('')}</div>
   <div class="actions">${btn('submit',`出牌對質　${r.selected.length} / 2`)}${btn('meeting','改個說法','link')}</div></div></div>`,keep);
}
function submit() {
  const issue=objection(s,r);
  if (!issue) return confirmRoute();
  play([294,220]);
  modal('暫停出牌 · 資料尚未送出','這樣說，證據夠嗎？',`<p>${issue}</p>`,
    btn('dismiss','再選一次證據')+btn('meeting','改個說法','outline')+btn('claim:2',s.routes[2].name,'link'));
}
function confirmRoute() {
  const route=s.routes[r.claim];
  const gap=s.routes.slice(0,2).map(x=>missing(s,r,x));
  const pair=route.pair;
  play([523,784]);
  show('confirm',`<div class="sheet"><div class="inside">
    <p class="kicker">${pair?'兩份證據 · 對照結果':'會議決定 · 不公開證據'}</p>
    <h2>${route.name}</h2>
    ${pair?`<div class="compare">${pair.map(i=>{
      const x=source(s,r,i);return `<div><small>${x.label}</small><strong>${x.fact}</strong><em>${x.private?'私交'+x.private:route.audience||'會上公開'}</em></div>`;
    }).join('')}</div><p>${route.link}</p>`:
    `<blockquote>「${route.reply}」</blockquote><p>${gap.every(Boolean)?'還欠哪一步？'+gap[r.goal]:'你已有足夠資料提出其他處置，也可以先保留判斷。'}</p>`}
    <aside>${route.risk}</aside>
    <div class="actions">${btn('resolve','確認'+route.name)}${btn(pair?'present':'meeting',pair?'返回選牌':'改個說法','link')}</div>
    </div></div>`);
}
function resolve() {
  const rt=s.routes[r.claim];
  play([392,523,659]);
  show('resolve',`<div class="sheet">${head(rt.location||s.meeting,rt.name)}
   <div class="inside"><p class="kicker">${s.speaker}</p><blockquote>「${rt.answer}」</blockquote>
   ${btn('end','回到現代，查看後續 '+icon('msg'))}</div></div>`);
}
function end() {
  played.add(r.id);
  const rt=s.routes[r.claim],win=r.goal===r.claim, next=s.routes[win?1-r.goal:r.goal];
  play(win?[523,659,784,1046]:[494,659]);
  show('end',`<div class="phone">
    <div class="status"><b>回到現代</b><time>${rt.when}</time></div>
    <div class="result">${portrait(s.art,s.art===0&&r.claim!==2?'happy':'')}<div>
      <small>${win?'本局目標達成':'本局目標未達成'} · ${rt.name}</small><h2>${rt.result}</h2></div></div>
    <p>${rt.after}</p><div class="chat"><small>${rt.contact||s.contact}</small>
      ${rt.chat.map((line,i)=>`<p class="${i%2?'me':''}">${line}</p>`).join('')}</div>
    <aside><b>再試一次 · ${next.goal}</b><br>${next.tip}</aside>
    <div class="actions">${btn('retry',icon('repeat')+(win?' 換目標再玩':' 同案再試'))}${btn('home','換一個職位','outline')}</div>
  </div>`);
}
function act(action) {
  const [key,n]=action.split(':'), i=Number(n);
  switch(key) {
    case 'home': return home();
    case 'open': return start(i);
    case 'draw': return start(randomCase(played,stories.length));
    case 'retry': return start(r.id,r.goal===r.claim?1-r.goal:r.goal);
    case 'goal':
      if(r.cards.length) return;
      r.goal=i;
      return page==='intro'?intro(true):office();
    case 'goals': return modal('翻第一張牌後鎖定','更換本局目標',goals(),btn('dismiss','返回','link'));
    case 'enter':return travel();
    case 'skip':case 'desk':return office();
    case 'source':return previewCard(i);
    case 'take':if (uncover(s,r,i)) readCard(i,true);return;
    case 'preview':return preview();
    case 'meeting':return meeting();
    case 'claim':r.claim=i; r.selected=[]; r.sealed=[];return i===2?confirmRoute():present();
    case 'pick':
      if (!r.cards.includes(i)) return;
      r.selected=r.selected.includes(i)?r.selected.filter(x=>x!==i):[...r.selected,i];
      play([r.selected.includes(i)?659:392]);
      return present(true);
    case 'public':case 'private':
      r.sealed=r.sealed.filter(x=>x!==i);
      if(key==='private')r.sealed.push(i);
      return present(true);
    case 'present':return present();
    case 'submit':return submit();
    case 'resolve':return resolve();
    case 'end':return end();
    case 'dismiss':return popup.close();
  }
}
document.addEventListener('click', e=>{
  const button=e.target.closest('button[data-act]');
  if (!button || button.disabled || !button.isConnected) return;
  act(button.dataset.act);
});
popup.addEventListener('cancel', e=>{ e.preventDefault();act(popup.dataset.close); });
$('#sound').onclick=()=>{muted=!muted; updateSound();play([523,784]);};
$('#brand').onclick=()=>{
  if (page==='travel') return office();
  if (['end','intro','home'].includes(page)) return home();
  modal('重新選案','離開這一局？','<p>這次取得的證據和決定都不會保留。</p>',btn('dismiss','繼續這一局')+btn('home','清除本局，回到選案','link'));
};
$('#help').innerHTML=icon('help');
$('#help').onclick=()=>{
  if(page==='travel') office();
  modal('職客卡牌 · 單人推理','怎麼玩？',`
    <p><b>壹　選一則訊息</b><br>選好你想爭取的結果，穿越到古代辦公室。事件只隨選擇推進，慢慢看沒關係。</p>
    <p><b>貳　最多查兩次</b><br>翻新牌才扣次數，重看免費。第一手會改變能查的資料。沒有隨機換牌，也能少查或不查就進會議。</p>
    <p><b>參　用兩份證據說話</b><br>先選回應，再點牌。私訊要選對收件人。反問時能換牌或改口，也能保留判斷看完故事。</p>
    <aside>三案各有三個結局。重玩可換目標和順序。案件純屬虛構，重整頁面會重置進度。</aside>`,btn('dismiss','知道了'));
};
document.addEventListener('visibilitychange',()=>{
  if(!audio || muted) return;
  if(document.hidden) audio.suspend().catch(()=>{});
  else audio.resume().catch(()=>{});
});
updateSound();
home();
