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
let r,s,d,page='home',plan=null,folded=false,reel=null,clock,issueBack='',lastState='',modalKey='',oldFocus;
const sound=createScore(soundUI);
const remaining=()=>2-r.cards.length;
const goal=()=>s.routes[r.goal].goal;
const route=()=>s.routes[r.claim];
const rolePic=()=>r.id===0?0:'job'+r.id;
const ancient=(mood=3)=>r.id===0?mood:'job'+r.id;
const pos=(i)=>'<span class="actor a'+i+'" aria-hidden="true"></span>';
const badge=(i)=>'<span class="headpic">'+pos(i)+'</span>';
const chip=t=>'<div class="eyebrow">'+t+'</div>';
const hint=t=>'<p class="hint">'+t+'</p>';
const strip=t=>'<div class="ribbon">'+t+'</div>';
const title=(t,c='')=>'<h2 class="'+c+'">'+t+'</h2>';
const next=(a,t)=>btn(a,t+icon('arrow'));
const link=(a,t)=>btn(a,t,'bare');
const box=(html,cls='')=>'<div class="scroll '+cls+'">'+html+'</div>';
const card=(a,pic,name,desc,extra='',attr='')=>btn(a,
  '<span class="emblem">'+(icons[pic]?icon(pic):pic)+'</span><b>'+name+'</b><small>'+desc+'</small>','playcard '+extra,attr);
const pair=(a,b)=>'<div class="twins">'+a+b+'</div>';
const line=(who,body,right=false,pic=0)=>'<div class="bubbleRow '+(right?'right':'')+'">'+badge(pic)+'<div><b>'+who+'</b><p>'+body+'</p></div></div>';
const stage=(pic,mode='',caption='')=>'<div class="stage '+mode+'">'+pos(pic)+(caption?'<span class="nameplate">'+caption+'</span>':'')+'</div>';
function soundUI(){
  const {wantFx:f,wantMusic:m,problem}=sound.state;
  $('#sound').innerHTML=icon(f||m?'sound':'mute')+'<span>'+(m?(f?'有聲':'音樂'):f?'音效':'靜音')+'</span>';
  $('#audioIssue').hidden=!problem;
}
function soundMenu(){
  const {wantFx:f,wantMusic:m,problem}=sound.state;
  const sw=(a,t,v)=>btn(a,icon(a==='music'?'music':'sound')+t+'<b>'+(v?'開啟':'關閉')+'</b>','switch','aria-pressed="'+v+'"');
  dialog('sound','聲音設定','九點的約定',sw('music','背景音樂',m)+sw('fx','操作音效',f)+
    hint(problem?'瀏覽器暫停了聲音。可以重試，也能靜音繼續。':'原創配樂隨場景變化。切換到其他分頁會暫停播放。'),
    btn('dismiss','回到遊戲')+link('retryAudio','重新啟動聲音'));
}
function guide(){
  dialog('help','JobUs · 職場狼人殺','怎麼玩？',
  '<p><b>選一個職位</b>　點職務卡或隨機抽案。對話能暫停、快轉。時間只看你的決定。</p>'+
  '<p><b>每局 2 點</b>　確認查一份才花 1 點。限首手的機會過了就回不來。看過的資料能免費重看。</p>'+
  '<p><b>暗示王牌</b>　只能在滿 2 點時預排兩份，一次查完，得到一句提示。無法中途改查。</p>'+
  '<p><b>會上出牌</b>　選說法、選兩證，再決定誰能看。遭反問可換牌、改口或保留判斷。少查也能完局。</p>'+
  hint('每案 3 個結局，沒有隨機換牌。案件為虛構，左上角可以重新選案。'),btn('dismiss','知道了'));
}
function closeDialog(focus=false){
  popup.hidden=true;app.hidden=false;modalKey='';
  if(focus&&oldFocus?.isConnected)oldFocus.focus({preventScroll:true});
  if(focus&&reel&&!reel.paused)schedule();
}
function dialog(key,tag,name,body,actions){
  clearTimeout(clock);
  if(!modalKey)oldFocus=document.activeElement;
  modalKey=key;
  popup.innerHTML=box(chip(tag)+title(name)+body+'<div class="actions">'+actions+'</div>','modal');
  app.hidden=true;popup.hidden=false;
  popup.querySelector('button')?.focus({preventScroll:true});
}
function show(view,html,light='study',song='night'){
  clearTimeout(clock);reel=null;closeDialog();
  page=view;root.dataset.view=view;root.dataset.light=light;
  app.innerHTML=html;
  sound.theme(song,r?.id||0);
  if(root.getBoundingClientRect().top < -80)root.scrollIntoView({block:'start',behavior:'instant'});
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
  if($('#welcomeSound'))$('#welcomeSound').textContent='單人推理  ·  2–3 分鐘  ·  '+(v.wantFx||v.wantMusic?'點卡有聲開始':'已選擇靜音');
}
function start(id,g=0){
  s=stories[id];d=scenes[id];r=newRound(id,g);plan=null;folded=false;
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
  if(page==='resolve'){
    const panel=$('.duo i');
    panel.classList.toggle('sealText',node.actor===0);
    panel.innerHTML=node.actor===0?(route().pair?'准':'查'):'對<br>質';
  }
  $('.beats').insertAdjacentHTML('beforeend',node.html);
  if(!silent)sound.cue(node.sound||'ping');
  controls();schedule();
}
function sequence(lines,act,cta){
  reel={lines,at:0,next:act,cta,paused:false};
  addBeat();
}
const reelArea='<div class="beats"></div><div class="transport"></div>';
function intro(){
  show('intro',strip(d.night+'　·　'+s.time)+
  '<div class="thread"><div class="threadTitle">'+icon('msg')+' 公司訊息　/　'+s.role+'</div>'+reelArea+'</div>','city','city');
  sequence(d.intro.map(([kind,who,t])=>kind==='system'?{
    html:'<div class="system"><small>'+who+'</small><b>'+t+'</b><div>'+['小真','志明','阿晴'].map(x=>'<span>'+x+'<strong>0 件</strong></span>').join('')+'</div></div>',sound:'think'
  }:{html:line(who,t,kind==='me',kind==='me'?rolePic():kind==='manager'?1:2),sound:kind==='me'?'me':'ping'}),'thought','看看疑點');
}
function thought(){
  show('thought',strip(s.role+'　·　心聲')+stage(rolePic(),'ponder')+
   '<div class="cloud">'+reelArea+'</div>','city','city');
  sequence(d.thought.map(t=>({html:'<div class="thought">'+t+'</div>',sound:'think'})),'goals','決定目標');
}
function goals(){
  show('goals',strip(s.title+'　·　本局目標')+stage(rolePic(),'ponder mini')+
   '<div class="caption">這次，你想先做到哪件事？</div>'+
   pair(...d.goals.map(([t,u],i)=>card('goal:'+i,i?'search':'shield',t,u,r.goal===i?'chosen':'','aria-pressed="'+(r.goal===i)+'"')))+
   hint('第一手確認前可以改選。未達目標也有完整結局。')+next(r.entered?'desk':'enter',r.entered?'回到本案':'翻開職務卡，穿越查證'),'city','city');
}
function travel(){
  r.entered=true;
  sound.cue('portal');
  if(reduced.matches)return arrive();
  show('travel','<div class="passage"><div class="token"><b>'+s.suit+'</b>'+d.alias+'</div>'+chip('時空交錯')+title(s.office+' · 入夜')+btn('arrive','略過穿越','glass')+'</div>','study','night');
  clock=setTimeout(()=>{arrive();persist()},1240);
}
function arrive(){
  show('arrive',strip(d.setting)+stage(ancient(),'big')+'<div class="theatre">'+reelArea+'</div>');
  sequence(d.arrival.map((t,i)=>({html:line(i===1?(r.id?['','總管事','工部上司'][r.id]:s.speaker):d.alias,t,i!==1,i===1?6:ancient()),
    pic:i===1?6:ancient(),sound:i===1?'seal':'me'})),'desk','開始查證');
}
function sourceCard(i){
  const item=source(s,{...r,cards:plan||r.cards},i);
  const pic=[['people','ledger','stamp'],['ledger','mail','stamp'],['people','ledger','stamp']][r.id][i];
  return card('source:'+i,pic,item.name,item.hint+(item.first?' · 限首手':''),'','');
}
function hintFor(){
  return d.ace[r.cards.slice().sort().join('')];
}
function collection(){
  return '<div class="records">'+r.cards.map(i=>btn('source:'+i,icon(s.sources[i].private?'lock':'ledger')+source(s,r,i).fact+' · 重看','glass')).join('')+'</div>';
}
function searchDesk(){
  const order=plan||r.cards, count=order.length, left=remaining(), stagePlan=plan!==null;
  const [idx,t,desc]=d.fork;
  const can=[0,1,2].filter(i=>available(s,{...r,cards:order},i));
  const before=stagePlan?'暗示王牌  ·  預排第 '+(count+1)+' 手':count===2?'整理證據':count?'第二手  ·  最後一次':'第一手  ·  你先查什麼？';
  const status='<div class="budget"><b>'+before+'</b><span>'+('◆'.repeat(left)+'◇'.repeat(2-left))+' '+left+' 點</span></div>';
  const warning=stagePlan?(count?'第一手選了「'+s.sources[order[0]].name+'」。確認前能重選。':'先排兩手再一次扣完 2 點。提示只幫你看資料，不替你選答案。'):deadline(s,r);
  let choices='';
  if(count!==2){
    if(can.length===3&&!folded)choices=pair(sourceCard(idx),card('fold','ledger',t,desc));
    else {
      const buttons=can.filter(i=>!folded||i!==idx).map(sourceCard);
      if(buttons.length===1)buttons.push(stagePlan?card('replan','back','重新安排','回到第一手'):card('preview','clock','準備入會','放棄最後 1 點'));
      choices=pair(...buttons);
    }
  }
  const help=r.ace?box(chip('暗示王牌 · 已使用')+'<b>'+hintFor()+'</b>','short'):
    left===2?btn('ace',icon('ace')+'暗示王牌 · 花完 2 點','ace'):'<span class="faded">暗示王牌需滿 2 點</span>';
  show('office',strip(d.setting+'　／　夜間查證')+
    '<div class="mission">'+badge(ancient())+'<div><small>目標</small><b>'+goal()+'</b></div>'+
    (!r.cards.length&&!stagePlan?link('goals','更換'):icon('lock'))+'</div>'+
    box(status+'<p>'+warning+'</p>','short')+choices+
    (folded?link('unfold',icon('back')+'回到查證選項'):'')+
    (stagePlan?'<div class="row">'+(count?link('replan','重選第一手'):'')+btn('cancelPlan','取消王牌，不扣點','glass')+'</div>':
      collection()+help+(left?hint('查一份花 1 點。重看免費，可提早入會。'):'')+
      btn('preview','預覽會議 '+icon('arrow'),left?'glass':'gold')));
}
function chooseSrc(i){
  if(r.cards.includes(i))return read(i);
  const order=plan||r.cards;
  if(!available(s,{...r,cards:order},i))return;
  const x=s.sources[i];
  if(plan&&plan.length===1){
    const first=s.sources[plan[0]];
    const price=x.afterCost?.[plan[0]]||x.cost;
    dialog('commitAce','暗示王牌 · 最後確認','兩手一起查',
      '<div class="order">'+first.name+icon('arrow')+x.name+'</div><p>'+first.cost+'</p><p>'+price+'</p>'+
      hint('確認後 2 → 0 點，途中不能改查。只能得到一句提示，證據不足仍要保留判斷。'),
      btn('spend:'+i,'花完 2 點，翻開兩份')+link('dismiss','重選第二手')+link('cancelPlan','取消王牌'));
    return;
  }
  let cost=x.afterCost?.[order[0]]||x.cost;
  if(!order.length&&!x.first&&s.sources.some(a=>a.first))cost+=' '+s.later[1];
  dialog('cost',plan?'暗示王牌 · 預排第一手':'查證前 · 剩 '+remaining()+' 點',x.name,
    '<p>'+cost+'</p>'+hint(plan?'排好第二手後才扣點，現在不翻牌。':'確認後剩 '+(remaining()-1)+' 點，不能撤銷。'),
    btn((plan?'queue:':'take:')+i,plan?'排在第一手':'確認查證，花 1 點')+link('dismiss','再想想'));
}
function read(i,firstAce=false){
  const x=source(s,r,i),priv=!!x.private;
  const witness=priv?stage(r.id===0?8:ancient(),'mini'):r.id===0&&i===1?counts():'';
  dialog('read',x.label+'　·　剩 '+remaining()+' 點',x.fact,
    witness+'<p>'+x.detail+'</p>'+(priv?'<b class="locked">'+icon('lock')+' 限私交'+x.private+'</b>':'')+hint(x.limit),
    firstAce?btn('nextRead','翻開第二份證據'):btn('desk',remaining()?'回本案選資料':'回本案整理證據'));
}
function preview(){
  const n=remaining();
  dialog('preview',s.meeting,'現在進入會議？',
    '<p>'+(r.cards.length?r.cards.map(i=>source(s,r,i).label).join('、'):'還沒查到資料，也能選擇保留判斷。')+'</p>'+
    hint((n?'會放棄剩下的 '+n+' 點。':'兩點已用完。')+'正式入會後無法再查。'),
    btn('meeting',n?'放棄 '+n+' 點，進入會議':'進入會議')+link('dismiss','回到本案'));
}
function duo(boss=6,me=ancient(4),cls=''){
  return '<div class="duo '+cls+'"><div class="side">'+pos(boss)+'</div><i>對<br>質</i><div class="side">'+pos(me)+'</div></div>';
}
function meeting(){
  r.claim=null;r.selected=[];r.sealed=[];r.inference=false;
  show('meeting',strip(s.meeting)+duo()+
    '<div class="speech"><b>'+s.speaker+'</b><p>'+s.challenge+'</p></div>'+
    pair(...s.routes.slice(0,2).map((rt,i)=>card('claim:'+i,i?'search':'shield',rt.name,rt.reply)))+
    btn('claim:2',s.routes[2].name+'　'+s.routes[2].reply,'glass defer')+
    link('claim:3','另作指控 · '+s.confront),'study','debate');
}
function present(){
  const rt=route(),target=rt?.audience||'會上公開';
  const fields=r.cards.map(i=>{
    const x=source(s,r,i),picked=r.selected.includes(i),sealed=r.sealed.includes(i);
    return '<div class="record '+(picked?'on':'')+'">'+btn('pick:'+i,
     '<span><small>'+x.label+'</small><b>'+x.fact+'</b></span>'+icon(picked?'check':'ledger'),'pick','aria-pressed="'+picked+'"')+
    (picked&&x.private?'<div class="recipients">'+btn('public:'+i,'會上公開','','aria-pressed="'+!sealed+'"')+
      btn('private:'+i,'私交'+x.private,'','aria-pressed="'+sealed+'"')+'</div>':
      '<small>'+(x.private?'限私交'+x.private:target)+'</small>')+
    '<details><summary>查看原始內容</summary>'+x.detail+'</details></div>';
  });
  show('present',strip(rt?.location||'選擇證據')+duo(6,ancient(4),'small')+
    box('<p class="quote">「'+(rt?.reply||s.trap)+'」</p>'+
    hint(r.cards.length<2?'少於兩份不能證明這個主張。可以先保留判斷。':'點兩張牌，確認誰能看到。再點一次就能收回。')+
    fields.join('')+btn('submit','出牌對質　'+r.selected.length+' / 2')+
    link('meeting','改個說法')+link('claim:2',s.routes[2].name)),'study','debate');
}
function objectionUI(msg,back){
  issueBack=back;sound.cue('error');
  dialog('issue','尚未送出 · 可以改口','再想一想',duo(6,ancient(3),'small')+'<p>'+msg+'</p>',
    btn('dismiss',back==='cross'?'再看一次欄位':'再選一次證據')+link('meeting','改個說法')+link('claim:2',s.routes[2].name));
}
function evidence(){
  const rt=route();
  return '<div class="compare">'+rt.pair.map(i=>{
    const x=source(s,r,i);
    return '<div><small>'+x.label+'</small><strong>'+(x.private?'密件已封存':x.fact)+'</strong><em>'+
       (x.private?icon('lock')+'私交'+x.private:rt.audience||'會上公開')+'</em></div>';
  }).join('')+'</div>';
}
function cross(){
  const [ask,a,b]=d.test[r.claim];
  show('cross',strip('最後一問　／　選出關鍵')+duo()+
    box(evidence()+(r.id===0&&r.claim===0?'<div class="filter">本月辦理數　｜　入冊條件　☑ 已結案</div>':'')+
    title(ask)+pair(btn('answer:0',a,'answer'),btn('answer:1',b,'answer'))+
    link('present','返回選牌')),'study','debate');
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
    box(title(rt.name)+block+hint(rt.risk)+btn('resolve','確認'+rt.name)+
    link(rt.pair?'present':'meeting',rt.pair?'返回選牌':'改個說法'),'result'),'study','debate');
}
function resolve(){
  const rt=route();
  show('resolve',strip(rt.location||s.meeting)+duo(rt.pair?7:6,ancient(rt.pair?4:3),'react')+
    '<div class="theatre stampShow">'+reelArea+'</div>','study','debate');
  sequence([{html:line(d.alias,d.duel[r.claim],true,ancient(4)),actor:1,sound:'hit'},
    {html:line(s.speaker,rt.answer,false,rt.pair?7:6),actor:0,sound:'seal'}],'epilogue','看看會後');
}
function epilogue(){
  const happy=r.claim!==2,hero=ancient(happy?5:3),ally=r.id?2:8;
  show('epilogue',strip(['吏部 · 廊下','散會後 · 商號','散朝後 · 工部'][r.id])+
    duo(ally,hero,'parting')+'<div class="theatre">'+reelArea+'</div>','study','dawn');
  sequence(d.after[r.claim].map((t,i)=>({html:line(i===1?d.alias:['值班書吏','資深夥計','資深匠師'][r.id],t,i===1,i===1?hero:ally),actor:i===1?1:0,sound:i===1?'me':'ping'})),'return','回到現代');
}
function reality(){
  const [question,memo,action]=d.modern[r.claim];
  show('return',strip(['週一 23:01','月會前 08:55','檢討會前'][r.id]+'　／　回到現代')+
   stage(rolePic(),'mini wake')+box(chip(['人資系統','公司信箱','專案紀錄'][r.id])+title('這一次，由你回覆')+
   '<p>'+question+'</p><blockquote>'+memo+'</blockquote>'+btn('send',action+icon('arrow')),'memo'),'city','city');
}
function reply(){
  const rt=route();
  show('reply',strip(rt.when+'　／　'+rt.result)+'<div class="thread"><div class="update">'+rt.after+'</div>'+reelArea+'</div>','sun','dawn');
  sequence(rt.chat.map((t,i)=>({html:line(i%2?'我':rt.contact||s.contact,t,i%2===1,i%2?rolePic():r.id===2?1:2),sound:i%2?'me':'ping'})),
    'end',!r.id&&!r.claim?'週三，接起電話':'看看後續');
}
function end(){
  played.add(r.id);
  const rt=route(),win=r.goal===r.claim,nextRoute=s.routes[win?1-r.goal:r.goal];
  const [when,name,quote,story]=d.final?.[r.claim]||[rt.when,rt.result,rt.chat.at(-1),rt.after];
  const motif=!r.id?['phone','cup','date'][r.claim]:'job';
  const prop=motif==='phone'?icon('phone')+' 通話中':motif==='cup'?'<i class="tea"></i>半糖少冰':motif==='date'?'週五 · 補件':s.suit+' '+s.role;
  show('end',strip(when)+
    '<div class="finale '+motif+'"><div class="sunsplash"></div>'+pos(r.id?rolePic():r.claim===2?0:2)+'<div class="prop">'+prop+'</div></div>'+
    box(chip((win?'本局目標達成':'本局目標未達成')+'　·　'+rt.name)+title(name)+
    '<p class="quote">「'+quote+'」</p><p>'+story+'</p>'+
    '<div class="retry"><b>再試一次 · '+nextRoute.goal+'</b>'+nextRoute.tip+'</div>'+
    btn('retry',icon('repeat')+(win?' 換目標再玩':' 同案再試'))+
    link('home','換一個職位'),'letter'),'sun','dawn');
}
function desk(){folded=false;plan=null;searchDesk()}
function act(action){
  const [key,arg]=action.split(':'),i=Number(arg);
  switch(key){
    case 'help':return guide();
    case 'sound':return soundMenu();
    case 'retryAudio':sound.toggle('retry');welcome();return closeDialog(true);
    case 'music':case 'fx':sound.toggle(key);welcome();return soundMenu();
    case 'home':return home();
    case 'restart':
      if(!r||['intro','end'].includes(page))return home();
      if(page==='travel')return arrive();
      return dialog('reset','重新選案','離開這一局？','<p>這次的證據和決定不會留到下一局。</p>',btn('dismiss','繼續這一局')+link('home','清除本局，回到選案'));
    case 'dismiss':return closeDialog(true);
    case 'open':return start(i);
    case 'draw':return start(randomCase(played,stories.length));
    case 'retry':return start(r.id,r.goal===r.claim?1-r.goal:r.goal);
    case 'pause':reel.paused=!reel.paused;controls();return schedule();
    case 'rewind':clearTimeout(clock);$('.beats').innerHTML='';reel.at=0;reel.paused=false;return addBeat();
    case 'skip':
      while(reel.at<reel.lines.length)addBeat(true);
      sound.cue('select');return;
    case 'step':return addBeat();
    case 'thought':return thought();
    case 'goals':if(!r.cards.length)return goals();return;
    case 'goal':
      if(r.cards.length)return;
      r.goal=i;sound.cue('select');
      root.querySelectorAll('.playcard').forEach((el,n)=>{el.classList.toggle('chosen',n===i);el.setAttribute('aria-pressed',n===i)});
      return;
    case 'enter':return travel();
    case 'arrive':return arrive();
    case 'desk':case 'cancelPlan':return desk();
    case 'fold':case 'unfold':folded=key==='fold';return searchDesk();
    case 'source':return chooseSrc(i);
    case 'take':
      if(!plan&&modalKey==='cost'&&uncover(s,r,i)){
        folded=false;searchDesk();sound.cue(s.sources[i].private?'secret':'card');read(i);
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
    case 'claim':
      r.claim=i;r.selected=[];r.sealed=[];r.inference=false;
      sound.cue('select');return i===2?confirmRoute():present();
    case 'pick':
      if(!r.cards.includes(i))return;
      r.selected=r.selected.includes(i)?r.selected.filter(x=>x!==i):[...r.selected,i];
      r.sealed=r.sealed.filter(x=>r.selected.includes(x));
      sound.cue('card');return present();
    case 'public':case 'private':
      r.sealed=r.sealed.filter(x=>x!==i);
      if(key==='private'){r.sealed.push(i);sound.cue('secret')}
      return present();
    case 'present':r.inference=false;return present();
    case 'submit':{
      const msg=objection(s,r);
      if(msg)return objectionUI(msg,'present');
      sound.cue('open');return cross();
    }
    case 'answer':
      if(i!==d.test[r.claim][3])return objectionUI(d.test[r.claim][4],'cross');
      r.inference=true;sound.cue('hit');return confirmRoute();
    case 'resolve':
      if(objection(s,r)||(!r.inference&&r.claim!==2))return meeting();
      return resolve();
    case 'epilogue':return epilogue();
    case 'return':sound.cue('portal');return reality();
    case 'send':sound.cue('seal');return reply();
    case 'end':sound.cue(r.claim===2?'pending':r.claim?'sealed':r.id?'resolve':'call');return end();
  }
}
// Host progress is optional. A file opened locally never needs storage or a connection.
function persist(){
  if(!window.openai?.setWidgetState)return;
  const {wantMusic,wantFx}=sound.state;
  const snap={ver:'storm-r1',round:r,played:[...played],page:page==='travel'?'arrive':page,wantMusic,wantFx};
  lastState=JSON.stringify(snap);
  try{window.openai.setWidgetState({modelContent:null,privateContent:snap}).catch(()=>{})}catch{}
}
function restore(state){
  const snap=state?.privateContent;
  if(!snap||snap.ver!=='storm-r1'||JSON.stringify(snap)===lastState)return;
  const valid=i=>Number.isInteger(i)&&i>=0&&i<3;
  if(!Array.isArray(snap.played)||!snap.played.every(valid))return;
  const q=snap.round,view=snap.page;
  const screens={intro,thought,goals,arrive,office:desk,meeting,present,cross,confirm:confirmRoute,resolve,epilogue,return:reality,reply,end};
  if(view!=='home'){
    if(!Object.hasOwn(screens,view)||!valid(q?.id)||![0,1].includes(q.goal)||!Array.isArray(q.cards))return;
    const c=stories[q.id],draft=newRound(q.id,q.goal);
    if(!q.cards.every(i=>valid(i)&&uncover(c,draft,i))||(q.ace&&q.cards.length!==2))return;
    if(![null,0,1,2,3].includes(q.claim))return;
    for(const name of ['selected','sealed'])if(!Array.isArray(q[name])||!q[name].every(i=>q.cards.includes(i)))return;
    if(['present','cross'].includes(view)&&![0,1,3].includes(q.claim))return;
    if(['cross','confirm','resolve','epilogue','return','reply','end'].includes(view)){
      if(q.claim===null||objection(c,q)||(view!=='cross'&&q.claim!==2&&!q.inference))return;
    }
  }
  lastState=JSON.stringify(snap);
  played.clear();snap.played.forEach(id=>played.add(id));
  sound.restore(snap.wantMusic!==false,snap.wantFx!==false);
  if(view==='home')return home();
  r=JSON.parse(JSON.stringify(q));s=stories[r.id];d=scenes[r.id];plan=null;folded=false;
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
  if(page==='travel'&&['help','sound'].includes(key))arrive();
  if(r&&!sound.state.enabled)sound.open();
  act(key);persist();
});
root.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&modalKey){e.preventDefault();closeDialog(true);persist()}
});
document.addEventListener('visibilitychange',schedule);
window.addEventListener('openai:set_globals',e=>restore(e.detail?.globals?.widgetState));
$('#help').innerHTML=icon('help');
soundUI();home();restore(window.openai?.widgetState);
$('header').hidden=false;
root.dataset.ready='yes';
