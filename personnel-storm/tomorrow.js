// Public correction only. The secret and pending routes keep their own endings.
function isTomorrow(){return r?.id===0 && r.claim===0}
const colleagues=['志明','阿晴','小真'];
const staffPic=i=>'worker w'+i;
function castStrip(period){
  return '<div class="castStrip '+period+'">'+colleagues.map((who,i)=>
    '<div class="colleague" style="--order:'+i+'">'+
    (period==='desks'?'<span class="seat"></span><span class="helloTag">'+d.tomorrow.morning[i+1][1]+'</span>':'')+
    pos(staffPic(i+(period==='hall'?0:6)))+
    (period==='desks'?'<i class="monitor"></i>':'')+
    (period==='hall'?'<b class="tokenTag">值牌</b>':period==='desks'?'<b class="staffTag">'+who+'</b>':
      '<div class="nameFlip"><b>值牌</b><strong>'+who+'</strong></div>')+
    '</div>').join('')+'</div>';
}
function tomorrowPanel(rows,build,next,cta){
  const frames=rows.map(([who,text,delay],i)=>({
    who,text,delay,...build(who,text,i)
  }));
  sequence(frames,next,cta);
}
function storyRail(label,kind=''){
  return '<div class="chapter '+kind+'"><div class="chapterTitle"><b>'+label+'</b>'+
    link('lines','回看對話')+'</div>'+reelArea+'</div>';
}
function reviewLines(){
  if(!reel?.lines[0]?.text)return;
  const context=page==='arrive'?'<div class="recap"><b>'+s.role+' → '+d.alias+'</b><p>'+
    crossingText()+'</p><b>'+d.tasks[r.goal]+'</b></div>':'';
  const entries=reel.lines.slice(0,reel.at).map(n=>
    '<p>'+(n.who?'<b>'+n.who+'</b>　':'')+n.text+'</p>').join('');
  dialog('transcript',r.id&&oldView()?s.office:caseTitle(),'回看對話','<div class="readback">'+context+entries+'</div>',btn('dismiss','繼續這一幕'));
}
function hearingWin(){
  show('resolve',strip('吏部大堂　／　早朝')+duo(6,ancient(4),'react small')+
    '<div class="ruling"><div class="scoreline"><span>辦理中 <b>18</b> 件</span><span>已結案 <b>0</b> 件</span></div>'+
    '<strong>退回重擬・三人留任</strong></div>'+storyRail('當庭陳情'),'study','debate');
  tomorrowPanel(d.tomorrow.court,(who,text,i)=>({
    html:line(who,text,i<4,i<4?4:7),actor:i<4?1:0,
    sound:['me','hit','card','hit','think','seal'][i],
    draw:()=>{
      const verdict=i===5;
      $('.duo i').textContent=verdict?'准':'質';
      $('.duo i').classList.toggle('sealText',verdict);
      $('.ruling').classList.toggle('approved',verdict);
      $('.ruling').classList.toggle('marked',i>0);
      $('.duo .side .actor').className='actor a'+(i>=4?7:6);
      sound.theme(verdict?'quiet':'debate',0);
    }
  }),'epilogue','看看會後');
}
function thankYou(){
  show('epilogue',strip('吏部　／　廊下')+castStrip('hall')+storyRail('三枚值牌'),'study','dawn');
  const speaker=[2,5,0,5,2,1,4,5];
  tomorrowPanel(d.tomorrow.hall,(who,text,i)=>({
    html:line(who,text,i===1||i===3||i===7,[1,3,7].includes(i)?5:staffPic(speaker[i])),
    sound:['ping','me','ping','resolve','ping','ping','thanks','portal'][i],
    draw:()=>{
      const band=$('.castStrip');
      band.classList.toggle('relieved',i>=3);
      band.classList.toggle('bow',i>=6);
      band.querySelectorAll('.colleague').forEach((el,j)=>{
        el.classList.toggle('turn',i<6&&speaker[i]===j);
        el.querySelector('.actor').className='actor a'+staffPic(j+(i>=3?3:0));
      });
    }
  }),'return','回到現代');
}
function correctReport(){
  const [question,memo,action]=d.modern[0];
  show('return',strip('週一 23:01　／　回到現代')+
    '<div class="deskWake">'+stage(0,'mini ponder')+'<div class="mind">'+question+'</div></div>'+
    box(chip('人資系統 · 組織調整名單')+title('這一次，由你回覆')+
    '<div class="headcount">'+['小真','志明','阿晴'].map(who=>'<div>'+who+'<b>0 件</b></div>').join('')+'</div>'+
    '<blockquote>'+memo+'</blockquote>'+btn('send',action+icon('arrow')),'memo'),'city','city');
}
function groupChat(){
  sound.cue('open');
  show('reply',strip('週二 15:00　／　三人移出名單')+
    box(chip('人資系統 · 退回補正已送出')+'<p>名單已更新。以下三位同仁已移出裁撤名單。</p>'+
      '<div class="cleared">'+['小真','志明','阿晴'].map((who,i)=>'<b style="--order:'+i+'">'+icon('check')+who+'</b>').join('')+'</div>','short notice')+
    storyRail('客服同事群組　·　4 人','teamChat'),'sun','dawn');
  tomorrowPanel(d.tomorrow.chat,(who,text,i)=>({
    html:who?line(who,text,who==='我',who==='我'?0:staffPic(6+colleagues.indexOf(who))):
      '<small class="typing">'+text+'</small>',
    sound:who==='我'?'me':i===4?'':i>=10?['helloA','helloB','helloC'][i-10]:'ping',
    draw:()=>{
      const typing=$('.typing');
      if(typing)typing.remove();
    }
  }),'morning','週三早晨，走進辦公室');
}
function morning(){
  if(!isTomorrow())return;
  show('morning',strip('週三 08:58　／　客服部')+
    '<div class="workplace">'+castStrip('desks')+'</div>'+storyRail('三張座位','morningScene'),'sun','dawn');
  tomorrowPanel(d.tomorrow.morning,(who,text,i)=>({
    html:!i?'<p class="openDoor">'+text+'</p>':
      line(who,text,i===6,i===6?'smile':staffPic(i<4?5+i:8)),
    sound:['open','seatA','seatB','seatC','me','tick','thanks'][i],
    draw:()=>{
      $('.ribbon').textContent=i<5?'週三 08:58　／　客服部':'週三 09:00　／　客服部';
      $('.chapterTitle b').textContent=i<5?'早晨的辦公室':i===5?'小真正在回電':'九點的約定';
      $('.workplace').classList.toggle('calling',i>=5);
      $('.castStrip').querySelectorAll('.colleague').forEach((el,j)=>{
        el.classList.toggle('arrived',i>j);
        el.classList.toggle('speaking',i===j+1);
      });
    }
  }),'end','看看三人的明天');
}
function morningPortrait(){
  return '<div class="morningPhoto"><div class="sunsplash"></div>'+castStrip('photo')+
    '<div class="portraitMe">'+pos('smile')+'</div></div>';
}
function storyResult(win,evaluation,nextRoute){
  const [when,name,quote,story]=d.final[0];
  show('end',strip(when+'　／　客服部')+morningPortrait()+
    box(chip(route().name)+title(name)+'<p class="quote">「'+quote+'」</p><p>'+story+'</p>'+evaluation+
    '<div class="retry"><p>'+d.tomorrow.unknown+'</p><b>下一局 · '+nextRoute.goal+'</b>'+d.tomorrow.again+'</div>'+
    btn('retry',icon('repeat')+(win?' 換目標再玩':' 同案再試'))+
    link('home','換一個職位'),'letter tomorrowLetter'),'sun','dawn');
}
