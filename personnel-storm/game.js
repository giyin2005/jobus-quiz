const $=sel=>root.querySelector(sel);
const app=$('#app'), popup=$('#popup'), played=new Set();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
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
Object.assign(icons,{
 people:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M16 4a4 4 0 0 1 0 8m2 2q4 1 4 6"/>',
 shield:'<path d="M12 2 3 6v6q1 6 9 10 8-4 9-10V6z M8 12l3 3 5-6"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 7 7M7 10h6"/>',
 ace:'<path d="M12 2Q11 11 3 12q8 1 9 10 1-9 9-10Q13 11 12 2ZM3 2v5M1 4.5h5M20 17v5M18 19h5"/>',
 clock:'<circle cx="12" cy="12" r="10"/><path d="M12 5v7l4 2"/>',
 play:'<path d="M6 3v18l15-9z"/>',pause:'<path stroke-width="4" d="M8 4v16M16 4v16"/>',
 skip:'<path d="M2 4v16l8-8zM11 4v16l8-8zM22 4v16"/>',
 music:'<path d="M9 18V6l12-3v12M9 10l12-3"/><ellipse cx="5.5" cy="18" rx="3.5" ry="2.8"/><ellipse cx="17.5" cy="15" rx="3.5" ry="2.8"/>',
 phone:'<path d="M3 13v-2a9 9 0 1 1 18 0v6q0 4-6 4M3 11h4v7H4q-2 0-2-2v-3q0-2 1-2ZM21 11h-4v7h3q2 0 2-2v-3q0-2-1-2Z"/>'
});
let r,s,d,page='home',plan=null,folded=false,reel=null,clock,lastState='',modalKey='',oldFocus;
let coveredDialog=null;
const sound=createScore(soundUI);
const remaining=()=>2-r.cards.length;
const caseTitle=()=>!r.id&&oldView()?d.oldTitle:s.title;
const goal=()=>s.routes[r.goal].goal;
const route=()=>s.routes[r.claim];
const rolePic=()=>r.id===0?0:'office'+r.id;
const ancient=(mood=3)=>r.id===0?mood:'job'+r.id;
const pos=(i)=>'<span class="actor a'+i+'" aria-hidden="true"></span>';
const badge=(i)=>'<span class="headpic">'+pos(i)+'</span>';
const chip=t=>'<div class="eyebrow">'+t+'</div>';
const hint=t=>'<p class="hint">'+t+'</p>';
const strip=t=>'<div class="ribbon">'+t+'</div>';
const title=(t,c='')=>'<h2 class="'+c+'">'+t+'</h2>';
const link=(a,t)=>btn(a,t,'bare');
const box=(html,cls='')=>'<div class="scroll '+cls+'">'+html+'</div>';
const card=(a,pic,name,desc,extra='',attr='')=>btn(a,
  '<span class="emblem">'+(icons[pic]?icon(pic):pic)+'</span><b>'+name+'</b><small>'+desc+'</small>','playcard '+extra,attr);
const pair=(a,b='')=>'<div class="twins">'+a+b+'</div>';
const line=(who,body,right=false,pic=0)=>'<div class="bubbleRow '+(right?'right':'')+'">'+badge(pic)+'<div><b>'+who+'</b><p>'+body+'</p></div></div>';
const stage=(pic,mode='',caption='')=>'<div class="stage '+mode+'">'+pos(pic)+(caption?'<span class="nameplate">'+caption+'</span>':'')+'</div>';
function soundUI(){
  const {wantFx:f,wantMusic:m,problem}=sound.state;
  $('#sound').innerHTML=icon(f||m?'sound':'mute')+'<span>'+(m?(f?'有聲':'音樂'):f?'音效':'靜音')+'</span>';
  $('#sound').setAttribute('aria-label','聲音設定 · '+$('#sound span').textContent);
  $('#audioIssue').hidden=!problem;
}
function soundMenu(){
  const {wantFx:f,wantMusic:m,problem}=sound.state;
  const sw=(a,t,v)=>btn(a,icon(a==='music'?'music':'sound')+t+'<b>'+(v?'開啟':'關閉')+'</b>','switch','aria-pressed="'+v+'"');
  dialog('sound','聲音設定','九點的約定',sw('music','背景音樂',m)+sw('fx','操作音效',f)+
    hint(problem?'瀏覽器暫停了聲音。可以重試，也能靜音繼續。':'原創配樂隨場景變化。切換到其他分頁會暫停播放。'),
    btn('dismiss','回到遊戲')+link('retryAudio','重新啟動聲音'));
}
function firstVisit(){
  return !!r && !played.has(r.id);
}
function guide(){
  if(!r)return;
  if(r.id)return chapterGuide();
  const g=d.guide;
  const step=['intro','thought','goals'].includes(page)?0
    : ['travel','arrive','office'].includes(page)?1
    : ['meeting','present','cross','confirm'].includes(page)?2:-1;
  const steps=[
    ['選本局目標',g.goal,'確認查證或赴會前可以換目標。'],
    ['查證兩輪',g.check,'共 2 個查證點。點卡先看，確認才花 1 點，重看免費。'],
    ['出牌對質',g.play,r.id?'選擇處置，放入兩張證據，再回答最後一問。':'選開場說法、選兩份證據，再回答最後一問。']
  ];
  const tips=steps.map(([name,tip,rule],i)=>{
    const here=i===step;
    const label=here?'<em>'+(['intro','thought','arrive'].includes(page)?'接下來':'目前步驟')+'</em>':'';
    return '<li'+(here?' aria-current="step"':'')+'><b>'+name+label+'</b>'+tip+'<span>'+rule+'</span></li>';
  }).join('');
  dialog('help',s.role+' · '+caseTitle(),'怎麼玩？',
    '<ol class="instructions">'+tips+'</ol>'+
    '<p class="hint">提早赴會會放棄剩餘查證點。證據不足時，可以選「'+s.routes[2].name+'」。</p>'+
    '<details class="advanced"><summary>提示王牌怎麼用？</summary>剩 2 個查證點時，自己排好兩份證據。確認前可免費取消，確認後一次扣完，得到一條提示。</details>'+
    '<small>點左上「職 Jobus Play Lab」回到選案首頁。</small>',
    btn('dismiss',page==='end'?'回到結局':'繼續這一局'));
}
function closeDialog(resume=false){
  if(resume && coveredDialog){
    popup.replaceChildren(coveredDialog.node);
    modalKey=coveredDialog.key;
    coveredDialog=null;
    popup.querySelector('button')?.focus({preventScroll:true});
    return;
  }
  coveredDialog=null;
  popup.hidden=true;popup.replaceChildren();
  app.hidden=false;
  modalKey='';
  if(resume && oldFocus?.isConnected)oldFocus.focus({preventScroll:true});
  if(resume && page==='echo')echoTimer();
  if(resume && reel && !reel.paused)schedule();
}
function dialog(key,tag,name,body,actions){
  clearTimeout(clock);
  if(!modalKey)oldFocus=document.activeElement;
  // An interrupting header action must not discard an unconfirmed turn.
  const headerActions=['help','sound','reset'];
  if(modalKey && !headerActions.includes(modalKey) && headerActions.includes(key)){
    coveredDialog={key:modalKey,node:popup.firstElementChild};
  }
  modalKey=key;
  popup.innerHTML=box(chip(tag)+title(name)+body+'<div class="actions">'+actions+'</div>','modal');
  app.hidden=true;
  popup.hidden=false;
  popup.querySelector('button')?.focus({preventScroll:true});
  scrollToScene();
}
function scrollToScene(){
  if(root.getBoundingClientRect().top < -80)root.scrollIntoView({block:'start',behavior:'instant'});
}
function show(view,html,light='study',song='night'){
  clearTimeout(clock);reel=null;closeDialog();
  page=view;root.dataset.view=view;root.dataset.role=r?.id??'';root.dataset.light=light;
  const help=$('#help');
  help.hidden=!r;
  if(r)help.setAttribute('aria-label','怎麼玩 · '+caseTitle());
  else help.removeAttribute('aria-label');
  app.innerHTML=html;
  sound.theme(song,r?.id||0);
  scrollToScene();
}
function home(){
  r=s=d=plan=null;folded=false;
  show('home','<div class="lobby">'+chip('職 場 狼 人 殺')+
    '<h1>人事風暴</h1><p>兩次查證，你會替誰說話？</p><div class="deck">'+
    stories.map((c,i)=>btn('open:'+i,
    '<span class="coverArt c'+i+'"><i>'+['壹','貳','參'][i]+'</i></span><span class="coverText">'+
    '<span class="job">'+c.suit+' '+c.role+' <small>'+c.en+'</small></span><strong>'+c.title+'</strong>'+
    '<span>'+c.hook+'</span><b>'+icon('msg')+c.time+'　'+(played.has(i)?'再玩一次':'查看訊息')+icon('arrow')+'</b></span>','cover cover'+i)).join('')+
    '</div>'+btn('draw',icon('shuffle')+'隨機抽一案','gold')+
    '<small class="sub" id="welcomeSound"></small></div>','study','quiet');
  welcome();
}
function welcome(){
  const v=sound.state;
  if($('#welcomeSound'))$('#welcomeSound').textContent='點一張職務卡  ·  2–3 分鐘  ·  '+(v.wantFx||v.wantMusic?'點卡有聲開始':'已選擇靜音');
}
function start(id,g=0,replay=false,opening=0){
  s=stories[id];d=scenes[id];r=newRound(id,g);plan=null;folded=false;
  r.goalChosen=replay;r.opening=opening;
  sound.open();intro();
}
// Scroll-free cue sequence. Players can see previous messages, stop, or reveal all.
function schedule(){
  clearTimeout(clock);
  if(!reel||reel.paused||modalKey||reel.at>=reel.lines.length||document.hidden)return;
  clock=setTimeout(addBeat,reel.lines[reel.at-1].delay||1850);
}
function controls(){
  const done=reel.at===reel.lines.length;
  const rail=$('.transport');
  rail.innerHTML=(done?link('rewind',icon('repeat')+'重看'):
    link('pause',icon(reel.paused?'play':'pause')+(reel.paused?'繼續':'暫停'))+
    link('skip',icon('skip')+'快轉'))+btn(done?reel.next:'step',done?reel.cta:'下一句'+icon('arrow'),'gold');
}
function addBeat(silent=false){
  if(!reel||reel.at>=reel.lines.length)return;
  const node=reel.lines[reel.at++];
  if(node.pic!==undefined&&$('.stage'))$('.stage').innerHTML=pos(node.pic);
  if(node.actor!==undefined&&$('.duo'))$('.duo').dataset.talk=node.actor;
  if(page==='resolve'&&!r.id&&!isTomorrow()){
    const panel=$('.duo i');
    panel.classList.toggle('sealText',node.actor===0);
    panel.innerHTML=node.actor===0?(route().pair?'准':'查'):'對<br>質';
  }
  if(node.draw)node.draw();
  $('.beats').insertAdjacentHTML('beforeend',node.html);
  if(!silent){
    if(node.sound!=='')sound.cue(node.sound||'ping');
  }
  controls();schedule();
}
function sequence(lines,act,cta){
  reel={lines,at:0,next:act,cta,paused:false};
  addBeat();
}
const reelArea='<div class="beats"></div><div class="transport"></div>';
function companyChat(label,rows){
  const navigation=firstVisit()?'<p class="navHint">點左上「職 Jobus Play Lab」回選案</p>':'';
  show('intro',strip(label)+navigation+
    '<div class="thread"><div class="threadTitle">'+icon('msg')+' 公司訊息　/　'+s.role+'</div>'+reelArea+'</div>','city','city');
  sequence(rows,'thought','看看疑點');
}
function intro(){
  if(r.id)return openChapter();
  companyChat(d.night+'　·　'+s.time,d.intro.map(([kind,who,t])=>kind==='system'?{
    html:'<div class="system"><small>'+who+'</small><b>'+t+'</b><div>'+['小真','志明','阿晴'].map(x=>'<span>'+x+'<strong>0 件</strong></span>').join('')+'</div></div>',sound:'think'
  }:{html:line(who,t,kind==='me',kind==='me'?rolePic():kind==='manager'?1:2),sound:kind==='me'?'me':'ping'}));
}
function innerThought(rows,reminder){
  show('thought',strip(s.role+'　·　心聲')+stage(rolePic(),'ponder')+
    '<div class="cloud">'+reelArea+'</div>','city','city');
  const beats=rows.map(t=>({html:'<div class="thought">'+t+'</div>',sound:'think'}));
  if(reminder)beats.push({html:'<div class="reminder">'+icon(sales()?'clock':'ledger')+reminder+'</div>',sound:'card'});
  sequence(beats,'goals','決定目標');
}
function thought(){
  if(r.id)return inspectChapter();
  innerThought(d.thought);
}
function goals(){
  const message=firstVisit() && !r.entered
    ? (r.id===0?'今晚最多查兩份資料。明早開會，你要怎麼替三人說明？':'最多查兩份資料。確認第一份證據前，可以換目標。')
    : '確認第一份證據前，可以更換目標。';
  const old=r.entered;
  const choices=(old&&r.id?d.oldGoals:d.goals).map(([name,desc],i)=>{
    const chosen=r.goalChosen && r.goal===i;
    return card('goal:'+i,i?'search':'shield',name,desc,chosen?'chosen':'','aria-pressed="'+chosen+'"');
  });
  const action=r.entered?'desk':'enter';
  const label=r.entered?'回到本案':'翻開職務卡，穿越查證';
  show('goals',strip((old?(r.id?s.office:d.oldTitle):s.title)+'　·　本局目標')+stage(old?ancient():rolePic(),'ponder mini')+
    '<div class="caption">這次，你想先做到哪件事？</div>'+
    hint(r.id?'選一個目標。共 2 個查證點，確認第一份證據前可以更換。':message)+pair(...choices)+
    btn(action,r.goalChosen?label+icon('arrow'):'先點一張目標卡','primary',r.goalChosen?'':'disabled'),
    old?'study':'city',old?'night':'city');
}
function selectGoal(i){
  if(r.cards.length || page!=='goals')return;
  r.goal=i;
  r.goalChosen=true;
  sound.cue('select');
  root.querySelectorAll('.playcard').forEach((el,n)=>{
    el.classList.toggle('chosen',n===i);
    el.setAttribute('aria-pressed',n===i);
  });
  const action=app.querySelector('.primary');
  action.disabled=false;
  action.innerHTML=(r.entered?'回到本案':'翻開職務卡，穿越查證')+icon('arrow');
}
function travel(){
  r.entered=true;
  sound.cue('portal');
  if(reduced.matches)return arrive();
  const face=(pic,label)=>'<div class="cardFace">'+pos(pic)+'<b>'+label+'</b></div>';
  show('travel','<div class="passage"><div class="token">'+face(rolePic(),s.role)+face(ancient(),d.alias)+
    '</div>'+chip('時空交錯')+title(d.setting)+btn('arrive','略過動畫','glass')+'</div>','study','night');
  clock=setTimeout(()=>{arrive();persist()},1800);
}
function arrive(){
  const role=(pic,name)=>'<div>'+pos(pic)+'<b>'+name+'</b></div>';
  const bridge='<section class="crossing"><div class="identities">'+role(rolePic(),s.role)+
    '<span aria-label="穿越成為">→</span>'+role(ancient(),d.alias)+'</div><p>'+crossingText()+'</p></section>';
  const place=r.id?d.setting:d.setting+' · '+d.oldTitle;
  const lines=r.id?openingStory().ancient:d.arrival;
  show('arrive',strip(place)+bridge+storyRail(d.tasks[r.goal],'arrival'));
  sequence(lines.map(([who,text],i)=>{
    const mine=who==='我';
    const name=mine?d.alias:who;
    const delay=Math.max(2000,880+text.length*104);
    return {who:name,text,html:line(name,text,mine,portrait(who,true)),
      delay:i===0?delay+2500:delay,sound:r.id?'card':mine?'me':'seal'};
  }),'desk','開始查證');
}
function sourceCard(i){
  const item=source(s,{...r,cards:plan||r.cards},i);
  const pic=[['people','ledger','stamp'],['stamp','ledger','stamp'],['people','ledger','stamp']][r.id][i];
  const tag=item.first?'<span class="limitTag">限時線索 · 限第一輪</span>':'';
  return card('source:'+i,pic,item.name,(item.after===2?'只能查到謄錄時辰':item.hint)+tag);
}
function collection(){
  return '<div class="records">'+r.cards.map(i=>{
    const item=source(s,r,i);
    return btn('source:'+i,icon(item.private?'lock':'ledger')+
      '<span>'+item.label+'<br>'+item.fact+' · 重看</span>','glass');
  }).join('')+'</div>';
}
function cardChoices(order){
  const choices=[0,1,2].filter(i=>available(s,{...r,cards:order},i));
  const [idx,name,desc]=d.fork;
  if(choices.length===3 && !folded){
    return pair(sourceCard(idx),card('fold','ledger',name,desc));
  }
  const cards=choices.filter(i=>!folded || i!==idx).map(sourceCard);
  if(cards.length===1 && plan)cards.push(card('replan','back','重新安排','回到第一輪查證'));
  return pair(...cards);
}
function searchDesk(){
  const order=plan||r.cards;
  const count=order.length;
  const left=remaining();
  const phase=['第一輪查證','最後一輪查證','整理證據'][count];
  const budget='<div class="budget"><b>'+phase+'</b><span>'+icon('search')+' 剩 '+left+' 個查證點</span></div>';
  const step=guidance(s,d,r);
  let info;
  if(plan){
    info=count?'已排「'+s.sources[order[0]].name+'」。再選一份，確認前可重排。':
      '自己排好兩份，確認後一次花完 2 個查證點，獲得一條提示。';
  }else if(count===0){
    info=deadline(s,r)+' 點卡先看，確認才花 1 點。';
  }else if(count===1 && !step.lost){
    info=deadline(s,r);
  }
  const guidancePanel=box(budget+(info?'<p>'+info+'</p>':direction(step)),'short advice');
  const goalBar=mission(ancient(),r.id?oldGoal():goal(),step.lost,!count&&!plan);
  let tools='';
  if(plan){
    tools=(count?link('replan','重選第一輪'):'')+btn('cancelPlan','取消提示王牌，不扣點','glass');
  }else{
    if(r.ace){
      const code=r.cards.slice().sort().join('');
      tools=box(chip('提示王牌 · 已使用')+'<b>'+d.ace[code]+'</b>','short');
    }else if(left===2){
      tools=btn('ace',icon('ace')+'提示王牌 · 自選兩份，一次用完 2 個查證點','ace');
    }
    tools=collection()+tools+btn('preview','預覽赴會'+icon('arrow'),left?'glass':'gold');
  }
  show('office',strip(plan?'提示王牌 · 安排查證順序':(r.id?d.setting:d.oldTitle+' · '+s.office)+'　／　夜間查證')+
    goalBar+guidancePanel+(count<2?cardChoices(order):'')+
    (folded?link('unfold',icon('back')+'回到查證選項'):'')+tools);
}
function chooseSrc(i){
  if(r.cards.includes(i))return read(i);
  const order=plan||r.cards;
  if(!available(s,{...r,cards:order},i))return;
  const x=s.sources[i];
  if(plan && plan.length===1){
    const first=s.sources[plan[0]];
    dialog('commitAce','提示王牌 · 最後確認','要一起查這兩份嗎？',
      '<div class="order">'+first.name+icon('arrow')+x.name+'</div>'+
      goalWarning([...plan,i])+'<p>'+(r.id?first.cost:firstCost(s,r,plan[0],true))+'</p><p>'+(x.afterCost?.[plan[0]]||x.cost)+'</p>'+
      hint('確認後剩 0 個查證點，途中不能改查。你會得到一條提示，仍要自己出牌。'),
      btn('spend:'+i,'花 2 個查證點，翻開兩份')+link('dismiss','重選最後一輪')+link('cancelPlan','取消提示王牌'));
    return;
  }
  const cost=order.length?(x.afterCost?.[order[0]]||x.cost):r.id?x.cost:firstCost(s,r,i,!!plan);
  const notice=plan?'先排好兩份證據，確認前不扣點。':'確認後剩 '+(remaining()-1)+' 個查證點，無法撤銷。';
  dialog('cost',plan?'提示王牌 · 第一輪查證':'查證前 · 剩 '+remaining()+' 個查證點',x.name,
    '<p>'+cost+'</p>'+(plan?'':goalWarning([...order,i]))+hint(notice)+
    (!order.length && !plan?'<small>確認後，本局目標也會鎖定。</small>':''),
    btn((plan?'queue:':'take:')+i,plan?'排在第一輪':'確認查證，花 1 個查證點')+link('dismiss','再想想'));
}
function read(i,firstAce=false){
  const x=source(s,r,i),priv=!!x.private;
  const witness=priv?stage(8,'mini'):i===1?counts():'';
  const privacy=priv?'<b class="locked">'+icon('lock')+' 僅私交'+x.private+'</b>':'';
  dialog('read',x.label+'　·　剩 '+remaining()+' 個查證點',x.fact,
    (r.id?inspectScroll(i,x):witness+'<p>'+x.detail+'</p>')+privacy+hint(x.limit),
    firstAce?btn('nextRead','翻開第二份證據'):btn('desk',remaining()?'回本案選資料':'回本案整理證據'));
}
function preview(){
  const n=remaining(),step=guidance(s,d,r,'meeting');
  const hand=r.cards.map(i=>source(s,r,i).label).join('、')||'尚未取得證據';
  const consequence=n?'<p class="warning">將放棄 '+n+' 個查證點。'+
    (sales()&&!r.cards.length?'各房將收到城南這筆。':'')+
    (goalOpen(s,r,r.cards)?'確認後，本局目標將無法達成。':'原目標已無法達成。')+'</p>':'';
  dialog('preview',s.meeting,'確認要赴會嗎？',
    '<p>手上證據　'+hand+'</p>'+consequence+direction(step)+
    hint('確認赴會後不能再查證或更換目標。'+(r.id?'依手上的憑據回答一問。':'')),
    btn('meeting','確認赴會')+link('dismiss','再想想'));
}
function duo(boss=6,me=ancient(4),cls=''){
  return '<div class="duo '+cls+'"><div class="side">'+pos(boss)+'</div><i>對<br>質</i><div class="side">'+pos(me)+'</div></div>';
}
function hearingSteps(current){
  const stages=[r.id?'選擇處置':'選開場說法','選證據','回答最後一問'];
  return '<ol class="hearingSteps" aria-label="對質進度">'+stages.map((name,n)=>
    '<li'+(current===n?' aria-current="step"':'')+'><b>'+(current>n?'✓':n+1)+'</b>'+name+'</li>'
  ).join('')+'</ol>';
}
function meeting(){
  r.claim=null;r.selected=[];r.sealed=[];r.inference=false;
  if(r.id)return hearing();
  const step=guidance(s,d,r,'meeting');
  const options=[0,1,2].filter(i=>i===2||step.option===i).map(i=>
    btn('claim:'+i,'<span><b>'+s.routes[i].name+'</b><small>'+d.stances[i]+'</small></span>'+icon('arrow'),
      i===step.option?'primary stance':'glass stance'));
  const gaps=[0,1].filter(i=>i!==step.option).map(i=>btn('gap:'+i,
    icon('lock')+s.routes[i].name,'glass reason'));
  show('meeting',hearingSteps(0)+duo(6,ancient(4),'small')+
    '<div class="speech"><b>'+s.meeting+' · '+s.speaker+'</b><p>'+s.challenge+'</p></div>'+
    (step.lost?box(direction(step),'short'):hint('選一句手上證據能支持的說法。'))+
    options.join('')+'<div class="whyMissing"><small>查看缺哪份</small>'+gaps.join('')+'</div>'+
    link('gap:3','另作指控 · '+s.confront),'study','debate');
}
function showGap(i){
  const rt=s.routes[i];
  const detail=rt?rt.pair.filter(n=>!r.cards.includes(n)).map(n=>s.sources[n].need).join(''):
    r.cards.includes(2)?s.rebuke:'還不能證明誰指定這樣統計。即使有具印人的印，也只能證明誰呈報。';
  dialog('gap','尚未送出 · 證據不足',rt?rt.name:s.confront,
    '<p>'+detail+'</p>'+direction(guidance(s,d,r,'meeting')),btn('dismiss','回去選說法'));
}
function recipientLabel(x,picked,sealed,i){
  if(x.private && r.id===0){
    return '<small class="recipient sealed">'+icon('lock')+'僅私交御史台'+(picked?' · 已封存':'')+'</small>';
  }
  if(picked && x.private){
    return '<div class="recipients">'+btn('public:'+i,'會上公開','','aria-pressed="false"')+
      btn('private:'+i,'私交'+x.private,'','aria-pressed="'+sealed+'"')+'</div>';
  }
  return '<small class="recipient">'+(x.private?'僅私交'+x.private:route()?.audience||'會上公開')+'</small>';
}
function present(){
  const rt=route();
  const fields=r.cards.map(i=>{
    const x=source(s,r,i),picked=r.selected.includes(i),sealed=r.sealed.includes(i);
    return '<div class="record '+(picked?'on':'')+'">'+btn('pick:'+i,
      '<span><small>'+(r.id&&x.private&&sealed?'僅你可見 · 原訊息':x.label)+'</small><b>'+(r.id&&x.private&&sealed?'密件已封存':x.fact)+'</b></span>'+icon(picked?'check':'ledger'),
      'pick','aria-pressed="'+picked+'"')+
      recipientLabel(x,picked,sealed,i)+
      '<details><summary>查看原始內容</summary>'+x.detail+'</details></div>';
  });
  const partial=r.cards.length<2;
  const guidance=partial?'證據不足兩份。可以選「'+s.routes[2].name+'」。':
    ['點選兩份證據，再看清楚誰能收到。','還差一份證據。再點已選的牌可以收回。','確認收件人後，出牌回答最後一問。'][r.selected.length];
  const submit=partial?'':btn('submit','出牌對質　'+r.selected.length+' / 2','primary',
    r.selected.length===2?'':'disabled');
  show('present',hearingSteps(1)+duo(6,ancient(4),'small')+
    box('<p class="quote">「'+(rt?.reply||s.trap)+'」</p>'+
      hint(guidance)+fields.join('')+submit+
      '<div class="choiceLinks">'+link('meeting','換個說法')+link('claim:2',s.routes[2].name)+'</div>',
      'evidenceForm'),'study','debate');
}
function objectionUI(msg,back){
  sound.cue('error');
  dialog('issue','尚未送出 · 可以修正','再想一想',
    duo(6,ancient(3),'small')+'<p>'+msg+'</p>',
    btn('dismiss',back==='cross'?'再答一次':'換證據')+
    (back==='cross'?link('present','換證據'):'')+link('meeting','換個說法')+link('claim:2',s.routes[2].name));
}
function evidence(){
  const rt=route();
  return '<div class="compare">'+rt.pair.map(i=>{
    const x=source(s,r,i);
    return '<div><small>'+x.label+'</small><strong>'+(x.private?'密件已封存':x.fact)+'</strong><em>'+
       (x.private?icon('lock')+'僅私交'+x.private:rt.audience||'會上公開')+'</em></div>';
  }).join('')+'</div>';
}
function cross(){
  const [ask,a,b]=d.test[r.claim];
  show('cross',hearingSteps(2)+duo()+
    box(evidence()+(r.id===0&&r.claim===0?'<div class="filter">本月辦理數　｜　入冊條件　☑ 已結案</div>':'')+
    title(ask)+pair(btn('answer:0',a,'answer'),btn('answer:1',b,'answer'))+
    link('present','換證據')),'study','debate');
}
function counts(){
  return '<div class="count">'+[8,6,4].map((v,j)=>'<div>'+['小真','志明','阿晴'][j]+'<b>'+v+' 件</b></div>').join('')+'</div>';
}
function reveal(){
  if(!r.id&&!r.claim){
    const dots=Array.from({length:18},(_,j)=>'<i style="--j:'+j+'"></i>').join('');
    return '<div class="ledgerfx">'+counts()+'<div class="slips">'+dots+'</div>'+
    '<div class="scoreline"><span>辦理中 <b>18</b> 件</span><span>已結案 <b>0</b> 件</span></div></div>';
  }
  return evidence();
}
function confirmRoute(){
  const rt=route();
  const gap=s.routes.slice(0,2).map(x=>missing(s,r,x));
  const block=rt.pair?reveal()+'<p>'+rt.link+'</p>':'<p>'+rt.reply+'</p>'+
    hint(gap.every(Boolean)?'還欠哪一步？'+gap[r.goal]:'資料足夠，仍可自己決定先不提出。');
  show('confirm',strip(rt.pair?'兩份證據 · 對照結果':'會議決定 · 不公開證據')+
    duo(rt.pair?7:6,ancient(rt.pair?4:3),'react small')+
    box(title(rt.name)+block+hint(rt.risk)+(r.id&&r.claim===2&&goalOpen(s,r,r.cards)&&r.cards.length===2?'<p class="warning">仍可達成本局目標。先保留判斷，這局就不會完成「'+goal()+'」。</p>':'')+btn('resolve',rt.pair || r.id!==0?'確認'+rt.name:'確認暫緩，之後補查')+
    link(rt.pair?'present':'meeting',rt.pair?'換證據':'換個說法'),'result'),'study','debate');
}
function resolve(){
  if(isTomorrow())return hearingWin();
  const rt=route();
  show('resolve',strip(rt.location||s.meeting)+duo(rt.pair?7:6,ancient(rt.pair?4:3),'react')+
    '<div class="theatre stampShow">'+reelArea+'</div>','study','debate');
  sequence([{html:line(d.alias,d.duel[r.claim],true,ancient(4)),actor:1,sound:'hit'},
    {html:line(s.speaker,rt.answer,false,rt.pair?7:6),actor:0,sound:'seal'}],'epilogue','看看會後');
}
function epilogue(){
  if(r.id)return returnChapter();
  if(isTomorrow())return thankYou();
  const happy=r.claim!==2,hero=ancient(happy?5:3),ally=r.id?2:8;
  show('epilogue',strip(['吏部 · 廊下','散會後 · 商號','散朝後 · 工部'][r.id])+
    duo(ally,hero,'parting')+'<div class="theatre">'+reelArea+'</div>','study','dawn');
  sequence(d.after[r.claim].map((t,i)=>({html:line(i===1?d.alias:['值班書吏','資深夥計','資深匠師'][r.id],t,i===1,i===1?hero:ally),actor:i===1?1:0,sound:i===1?'me':'ping'})),'return','回到現代');
}
function reality(){
  if(r.id)return returnChapter();
  if(isTomorrow())return correctReport();
  const [question,memo,action]=d.modern[r.claim];
  show('return',strip(['週一 23:01','月會前 08:55','檢討會前'][r.id]+'　／　回到現代')+
   stage(rolePic(),'mini wake')+box(chip(['人資系統','公司信箱','專案紀錄'][r.id])+title('這一次，由你回覆')+
   '<p>'+question+'</p><blockquote>'+memo+'</blockquote>'+btn('send',action+icon('arrow')),'memo'),'city','city');
}
function reply(){
  if(r.id)return answerChapter();
  if(isTomorrow())return groupChat();
  const rt=route();
  show('reply',strip(rt.when+'　／　'+rt.result)+'<div class="thread"><div class="update">'+rt.after+'</div>'+reelArea+'</div>','sun','dawn');
  sequence(rt.chat.map((t,i)=>({html:line(i%2?'我':rt.contact||s.contact,t,i%2===1,i%2?rolePic():r.id===2?1:2),sound:i%2?'me':'ping'})),
    'end','看看後續');
}
function end(){
  played.add(r.id);
  const rt=route(),win=r.goal===r.claim,nextRoute=s.routes[win?1-r.goal:r.goal];
  if(r.id)return roleEnding(win,nextRoute);
  const outcome=win?'已達成':'未達成';
  let explanation='';
  if(r.id===0 && !win){
    if(r.claim===1)explanation='重審多花了一個工作日，錯過會後更正的期限。';
    else if(r.claim===0)explanation='名單已更正，交辦來源仍待查明。';
    else explanation='名單還在等補件，這次先暫緩決定。';
  }
  const evaluation='<div class="evaluation"><b>本局目標'+outcome+'</b><span>'+goal()+'</span>'+
    (explanation?'<p>'+explanation+'</p>':'')+'</div>';
  if(isTomorrow())return storyResult(win,evaluation,nextRoute);
  const [when,name,quote,story]=d.final?.[r.claim]||[rt.when,rt.result,rt.chat.at(-1),rt.after];
  const motif=!r.id?(r.claim===1?'cup':'date'):'job';
  const prop=motif==='cup'?'<i class="tea"></i>半糖少冰':motif==='date'?'週五 · 補件':s.suit+' '+s.role;
  show('end',strip(when)+
    '<div class="finale '+motif+'"><div class="sunsplash"></div>'+pos(r.id?rolePic():r.claim===2?0:2)+'<div class="prop">'+prop+'</div></div>'+
    box(chip(rt.name)+title(name)+
    '<p class="quote">「'+quote+'」</p><p>'+story+'</p>'+evaluation+
    '<div class="retry"><b>下一局 · '+nextRoute.goal+'</b>'+nextRoute.tip+'</div>'+
    btn('retry',icon('repeat')+(win?' 換目標再玩':' 同案再試'))+
    link('home','換一個職位'),'letter'),'sun','dawn');
}
function desk(){folded=false;plan=null;searchDesk()}
function act(action){
  const [key,arg]=action.split(':'),i=Number(arg);
  switch(key){
    case 'lines':return reviewLines();
    case 'morning':return morning();
    case 'help':return guide();
    case 'sound':return soundMenu();
    case 'retryAudio':sound.toggle('retry');welcome();return closeDialog(true);
    case 'music':case 'fx':sound.toggle(key);welcome();return soundMenu();
    case 'home':return home();
    case 'restart':
      if(!r || page==='end')return home();
      return dialog('reset','回到選案首頁','離開這一局？',
        '<p>回到選案會清除這一局的進度，包括你查到的證據。</p>',
        btn('dismiss','繼續這一局')+link('home','回到選案'));
    case 'dismiss':return closeDialog(true);
    case 'open':return start(i);
    case 'draw':return start(randomCase(played,stories.length));
    case 'retry':return start(r.id,r.goal===r.claim?1-r.goal:r.goal,true,r.opening);
    case 'swap':return start(r.id,r.goal,true,1-r.opening);
    case 'pause':reel.paused=!reel.paused;controls();return schedule();
    case 'rewind':clearTimeout(clock);$('.beats').innerHTML='';reel.at=0;reel.paused=false;return addBeat();
    case 'skip':
      while(reel.at<reel.lines.length)addBeat(true);
      sound.cue('select');return;
    case 'step':return addBeat();
    case 'thought':return thought();
    case 'goals':if(!r.cards.length)return goals();return;
    case 'goal':return selectGoal(i);
    case 'enter':if(r.goalChosen)return travel();return;
    case 'arrive':return arrive();
    case 'desk':case 'cancelPlan':return desk();
    case 'fold':case 'unfold':folded=key==='fold';return searchDesk();
    case 'source':return chooseSrc(i);
    case 'take':
      if(!plan&&modalKey==='cost'&&uncover(s,r,i)){
        folded=false;searchDesk();sound.cue(s.sources[i].private?'secret':r.id===1?i===2?'stamp':'abacus':r.id===2?i===1?'gate':'drop':'card');read(i);
      }
      return;
    case 'ace':case 'replan':
      if(!r.cards.length){plan=[];folded=false;sound.cue('ace');return searchDesk()}
      return;
    case 'queue':if(plan&&!plan.length){plan.push(i);folded=false;return searchDesk()}return;
    case 'spend':
      if(plan&&spendAce(s,r,[...plan,i])){desk();sound.cue('ace');read(r.cards[0],true)}
      return;
    case 'nextRead':sound.cue('card');return read(r.cards[1]);
    case 'preview':return preview();
    case 'meeting':sound.cue('seal');return meeting();
    case 'file':{
      const file=recordFor(d,r,i);
      if(!file||page!=='return')return;
      return dialog('file',file.label,file.fact,'<p>'+file.detail+'</p>',btn('dismiss','回到我的資料'));
    }
    case 'recipient':return selectRecipient(i);
    case 'echo':return echoScene();
    case 'holdEcho':
      echoPaused=!echoPaused;
      $('[data-act=holdEcho]').textContent=echoPaused?'繼續':'暫停';
      return echoTimer();
    case 'reply':return answerChapter();
    case 'gap':return showGap(i);
    case 'claim':
      if(r.id)return chooseStatement(i);
      if(i===3 || i!==2 && missing(s,r,s.routes[i]))return showGap(i);
      r.claim=i;r.selected=[];r.sealed=[];r.inference=false;
      sound.cue('select');return i===2?confirmRoute():present();
    case 'pick':
      if(!r.cards.includes(i))return;
      r.selected=r.selected.includes(i)?r.selected.filter(x=>x!==i):[...r.selected,i];
      r.sealed=r.selected.filter(n=>s.sources[n].private);
      sound.cue(r.id===2&&i?'slot':'card');
      return r.id?hearing():present();
    case 'present':r.inference=false;return present();
    case 'submit':{
      if(r.id){
        if(r.selected.length!==r.cards.length)return;
        sound.cue('open');return question();
      }
      const msg=objection(s,r);
      if(msg)return objectionUI(msg,'present');
      sound.cue('open');return cross();
    }
    case 'answer':
      if(r.id)return answerProof(i);
      if(i!==d.test[r.claim][3])return objectionUI(d.test[r.claim][4],'cross');
      r.inference=true;sound.cue('hit');return confirmRoute();
    case 'resolve':
      if(objection(s,r)||(!r.inference&&r.claim!==2))return meeting();
      return resolve();
    case 'epilogue':return epilogue();
    case 'return':if(page!=='dispatch')sound.cue('portal');return reality();
    case 'send':if(r.id)return sendChapter();sound.cue('seal');return reply();
    case 'end':sound.cue(r.claim===2?'pending':r.claim?'sealed':'resolve');return end();
  }
}
// Host progress is optional. A file opened locally never needs storage or a connection.
function persist(){
  if(!window.openai?.setWidgetState)return;
  const {wantMusic,wantFx}=sound.state;
  const snap={ver:'storm-r6',round:r,played:[...played],page:page==='travel'?'arrive':page,wantMusic,wantFx};
  lastState=JSON.stringify(snap);
  try{window.openai.setWidgetState({modelContent:null,privateContent:snap}).catch(()=>{})}catch{}
}
function restore(state){
  const snap=state?.privateContent;
  if(!snap||!['storm-r1','storm-r2','storm-r3','storm-r4','storm-r5','storm-r6'].includes(snap.ver)||JSON.stringify(snap)===lastState)return;
  const valid=i=>Number.isInteger(i)&&i>=0&&i<3;
  if(!Array.isArray(snap.played)||!snap.played.every(valid))return;
  const q=snap.round;let view=snap.page;
  const screens={intro,thought,goals,arrive,office:desk,meeting,present,cross,confirm:confirmRoute,resolve,epilogue,return:reality,reply,morning,end};
  const eraSteps={meeting:hearing,cross:question,confirm:()=>question('confirm'),dispatch:previewStatement,receipt,echo:echoScene};
  if(q?.id)Object.assign(screens,eraSteps);
  if(view!=='home'){
    if(!Object.hasOwn(screens,view)||!valid(q?.id)||![0,1].includes(q.goal)||!Array.isArray(q.cards))return;
    if(q.opening!==undefined&&![0,1].includes(q.opening))return;
    const c=stories[q.id],draft=newRound(q.id,q.goal);
    if(!q.cards.every(i=>valid(i)&&uncover(c,draft,i))||(q.ace&&q.cards.length!==2))return;
    if(![null,0,1,2,3].includes(q.claim))return;
    if(q.id&&q.claim===3&&view!=='present')return;
    if(q.cards.length&&['intro','thought','goals','arrive'].includes(view))return;
    for(const name of ['selected','sealed'])if(!Array.isArray(q[name])||!q[name].every(i=>q.cards.includes(i)))return;
    if(q.id){
      if(!['storm-r5','storm-r6'].includes(snap.ver) && !['intro','thought','goals','arrive','office'].includes(view)){
        // A legacy claim can't represent consent to send in this version.
        view='meeting';
      }else{
        if(['present','epilogue','resolve','morning'].includes(view))return;
        const sent=['receipt','echo','reply','end'].includes(view);
        if(!!q.sent!==sent || new Set(q.selected).size!==q.selected.length)return;
        if(sent||view==='dispatch'){
          if(!valid(q.claim)||routeGap(c,q,q.claim))return;
          if(sent&&needsRecipient(q.id,q.claim)&&q.recipient!==true)return;
        }else if(q.claim!==null)return;
        if(['cross','confirm','return','dispatch'].includes(view)||sent){
          if(q.selected.length!==q.cards.length || (view!=='cross'&&!q.inference))return;
        }
      }
    }else{
      if(['present','cross'].includes(view)&&![0,1,3].includes(q.claim))return;
      if(view==='morning' && q.claim!==0)return;
      if(['cross','confirm','resolve','epilogue','return','reply','morning','end'].includes(view)){
        if(q.claim===null||objection(c,q)||(view!=='cross'&&q.claim!==2&&!q.inference))return;
      }
    }
  }
  lastState=JSON.stringify(snap);
  played.clear();snap.played.forEach(id=>played.add(id));
  sound.restore(snap.wantMusic!==false,snap.wantFx!==false);
  if(view==='home')return home();
  r=JSON.parse(JSON.stringify(q));s=stories[r.id];d=scenes[r.id];plan=null;folded=false;
  r.opening??=0;
  if(r.id&&view==='meeting'&&!['storm-r5','storm-r6'].includes(snap.ver)){r.sent=r.recipient=false;return meeting()}
  if(r.goalChosen===undefined)r.goalChosen=true;
  if(r.id===0)r.sealed=r.selected.filter(i=>s.sources[i].private);
  if(!r.id&&view==='present'&&(r.claim===3||missing(s,r,s.routes[r.claim])))return meeting();
  screens[view]();
}
let lastTap=null;
root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled||!b.isConnected)return;
  const key=b.dataset.act||({brand:'restart',help:'help',sound:'sound'})[b.id];
  if(!key)return;
  // Do not let a touch released on the old screen confirm a different action underneath.
  const now=performance.now();
  if(e.detail&&lastTap&&now-lastTap.t<235&&Math.hypot(lastTap.x-e.clientX,lastTap.y-e.clientY)<14)return;
  lastTap={t:now,x:e.clientX,y:e.clientY};
  if(page==='travel'&&['help','sound','restart'].includes(key))arrive();
  if(r&&!sound.state.enabled)sound.open();
  act(key);persist();
});
root.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&modalKey){e.preventDefault();closeDialog(true);persist()}
});
document.addEventListener('visibilitychange',()=>{
  if(page==='travel')return;
  if(page==='echo')echoTimer();
  else schedule();
});
window.addEventListener('openai:set_globals',e=>restore(e.detail?.globals?.widgetState));
$('#help').innerHTML=icon('help')+'怎麼玩';
soundUI();home();restore(window.openai?.widgetState);
$('header').hidden=false;
root.dataset.ready='yes';
