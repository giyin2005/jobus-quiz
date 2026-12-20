// One hand, two readings. The desk and hearing never render a company file.
const openingStory=()=>d.openings[r.opening];
const sales=()=>r.id===1;
const roleLine=()=>s.title+' · 開場 '+(r.opening?'B':'A');
const oldView=()=>['arrive','office','meeting','cross','confirm','echo','travel'].includes(page)||page==='goals'&&r.entered;
const deskNote=(tag,content,tail='')=>'<div class="folio '+(sales()?'amber':'indigo')+'"><small>'+tag+'</small><strong>'+content+'</strong>'+(tail?'<span>'+tail+'</span>':'')+'</div>';
const oldGoal=()=>d.oldGoals[r.goal][0];
const hours=()=>sales()?'':'<div class="hours">昨夜的時辰　酉時　→　戌時　→　亥時</div>';
const proof=()=>d.questions[handCode(r.cards)];
const privatePath=()=>needsRecipient(r.id,r.claim);
const recipient=()=>sales()?'業務協理':'專案經理';
const privateNote='專案經理稍後會找你。我照說好的，只交給他。';
function chapterGuide(){
  const old=oldView(), echo=page==='echo';
  const stage=old ? d.alias+' · '+s.office : s.role+' · '+s.title;
  const steps=echo?[['回望','這是你剛才選擇的結果。看完會自動回去，重看不影響結果。']]:
    old?[
      ['選定目標',oldGoal()+'。確認查證或赴會後，目標就會鎖定。'],
      ['查卷宗',d.oldGuide[0]+' 點卡先看，確認後花 1 點，重看免費。'],
      ['出示卷宗',d.oldGuide[1]+' 帶幾份就放幾份，空手也能先聽問話。'],
      ['回答最後一問','只說憑據能證明的事。答錯可以再試，答完再決定怎麼做。']
    ]:[
      ['選本局目標',d.guide.goal+' 第一次看訊息免費。'],
      ['穿越查證','共 2 點，每份 1 點。'+d.guide.check],
      ['回公司選說法',d.guide.play+' 點開可看附件與收件範圍，確認後才送出。']
    ];
  const tips=steps.map(([name,text])=>'<li><b>'+name+'</b>'+text+'</li>').join('');
  dialog('help',stage,echo?'這一幕是回望':'怎麼玩？','<ol class="instructions">'+tips+'</ol>'+
    (echo?'':hint('提早赴會會放棄剩餘點數。提示王牌只在剩 2 點時可用，自選兩份，確認才一次扣完。'))+
    '<small>點左上「職 Jobus Play Lab」回到選案首頁。</small>',btn('dismiss',page==='end'?'回到結局':'繼續這一局'));
}
function portrait(who,old=false){
  if(who.startsWith('我')||who===d.alias)return old?ancient():rolePic();
  if(/怡君|資深夥計/.test(who))return staffPic(old?1:7);
  if(/阿傑|夥計|當班|匠師|書吏/.test(who))return staffPic(old?0:6);
  if(who==='人資專員')return 0;
  if(who==='專案經理')return 2;
  return old?6:1;
}
function scenePlay(view,label,heading,lines,next,cta,options={}){
  const {old=false,prop='',light=old?'study':'sun',song=old?'debate':'dawn',fx={},effect=''}=options;
  const cast='<div class="players '+effect+'"><div class="guest"></div><div class="hero">'+
    pos(old?ancient():rolePic())+'</div><i>'+s.suit+'</i></div>';
  show(view,strip(label)+cast+prop+storyRail(heading,'drama'),light,song);
  const first=lines.find(([who])=>!who.startsWith('我'))?.[0];
  sequence(lines.map(([who,text],i)=>{
    const mine=who.startsWith('我'), pic=portrait(who,old);
    const name=old&&mine?d.alias:who;
    return {who:name,text,html:line(name,text,mine,pic),delay:Math.max(1950,880+text.length*104),
      sound:fx[i]??(old?'card':mine?'me':'ping'),draw(){
        const players=$('.players');
        if(!mine||i===0)$('.guest').innerHTML=pos(mine?portrait(first,old):pic);
        players.dataset.side=mine?'right':'left';
        if(effect==='floor'){
          const after=who.includes('私訊');
          $('.ribbon').textContent=after?'月會後 · 私訊':label;
          players.classList.toggle('speak',who==='怡君');
        }
        if(effect==='erase')$('.folio').classList.toggle('filed',i>=1);
        if(effect==='summary')$('.folio span').textContent=i?'摘要已送出':'是我改的，當時……　草稿未送出';
      }};
  }),next,cta);
}
function openChapter(){
  const heading=sales()?r.opening?'阿傑 · 私訊':'業務部 · 怡君':r.opening?'當班前輩 · 私訊':'研發群組 · 有人提到你';
  const label=sales()?'月會前一天 17:45':'週三 18:05';
  const cta=sales()?r.opening?'打開阿傑的預覽':'對照排行草稿':r.opening?'查看前輩私訊':'展開提到我的訊息';
  const prop=(firstVisit()?'<p class="navHint">點左上「職 Jobus Play Lab」回選案</p>':'')+
    deskNote(label,sales()?'S17｜這筆大客戶業績':'R32｜試用期最後一週',sales()?'業績系統 · 年終排行':'昨晚上線後，客戶資料顯示異常。');
  scenePlay('intro',roleLine(),heading,openingStory().chat,'thought',cta,{light:'city',song:'city',prop});
}
function inspectChapter(){
  const prop=sales()?r.opening
    ?deskNote('S17 · 阿傑個別核對用','預覽　阿傑 100%','尚未寄給全組。實際歸屬要看核准分配。')
    :deskNote('S17 · 未寄出的排行草稿','報價單窗口　怡君　／　排行　阿傑','服務窗口是聯絡人。這筆業績算誰的？')
    :r.opening?deskNote('前輩私訊 · 僅你可見','願意私下說明','還沒取得交辦原話與時間。')
    :deskNote('週四 09:00｜上線檢討會','請說明 R32 修改經過','群組裡的半句話還沒送出。');
  const rows=openingStory().think;
  const label=strip('免費查看 · 不花查證點');
  show('thought',label+stage(rolePic(),'ponder mini')+prop+storyRail('會前疑點','drama'),'city','city');
  sequence(rows.map(([who,text])=>({who,text,html:line(who,text,who.startsWith('我'),portrait(who)),sound:'think'})),'goals','決定目標');
}
function arriveChapter(){
  scenePlay('arrive',d.setting,d.alias+' · '+(sales()?'論功前夜':'問責前夜'),openingStory().ancient,'desk','開始查證',
    {old:true,song:'night',prop:deskNote(d.alias+' · 本局目標',oldGoal(),d.oldGoals[r.goal][1])});
}
function goalWarning(order){
  const loss=goalLoss(s,r,order);
  return loss?'<p class="warning">'+loss+'</p>':'';
}
function officeStatus(){
  if(!r.id||!r.cards.length||goalOpen(s,r,r.cards))return '';
  let reason=sales()?(r.cards[0]===2?'城南尚未傳出，無從當眾訂正。':'各房已見到這一筆。')
    :r.goal?'無法查齊私述與公文。':'無法查齊兩份公卷。';
  if(sales()&&r.cards.join('')==='21'&&!r.goal)reason='只查到謄錄時辰，缺分功頁。';
  return '<small class="lost">目標已無法達成 · '+reason+'</small>';
}
function mailStatus(){
  if(!sales()||!r.cards.length)return '';
  return r.cards[0]===2?'<div class="sent">城南暫緩 · 其餘照傳</div>':
    '<div class="sent expired">'+icon('lock')+' 各房已收到城南這一筆</div>';
}
function earlyWarning(){
  if(!r.id||!remaining())return '';
  const mail=sales()&&!r.cards.length?'各房將收到城南這一筆。':'';
  return '<p class="warning">'+mail+(goalOpen(s,r,r.cards)?'現在赴會，本局目標將無法達成。':'')+'確認後目標鎖定。</p>';
}
function inspectScroll(i,x){
  const kind=sales()?['核','傳','緩'][i]:['密','誌','印'][i];
  const marks=!sales()&&i===1?'<div class="hours">酉時　換板完成　 →　 <b>戌時　開閘</b></div>':'';
  return '<div class="paperMark"><b>'+kind+'</b>'+x.label+'</div>'+marks+
    (x.private?stage(staffPic(0),'mini'):'')+'<p>'+x.detail+'</p>';
}
function oldPreview(){
  const n=remaining();
  dialog('preview',s.meeting,n?'現在就赴會？':'卷宗備齊了嗎？',
    '<p>'+(r.cards.map(i=>source(s,r,i).label).join('、')||'尚未查證。可先聽問話，不能憑空斷定。')+'</p>'+
    earlyWarning()+hint('赴會後無法再查。只需依手上的憑據回答一問。'),
    btn('meeting',n?'放棄 '+n+' 個查證點，確認赴會':'帶兩份證據赴會')+link('dismiss','回到本案'));
}
function hearingPaper(i,lock=false){
  const x=source(s,r,i),hidden=!!x.private,placed=lock||r.selected.includes(i);
  const title=hidden?'封袋 · 不呈堂':sales()?x.label:i===1?'開閘':'首次立文';
  const content='<span class="sealMini">'+(hidden?'密':sales()?['核','傳','緩'][i]:i===1?'誌':'印')+'</span>'+
    '<span><small>'+title+'</small><b>'+(hidden?'私述已封存':x.fact)+'</b></span>';
  return lock?'<div class="slip placed">'+content+'</div>':
    btn('pick:'+i,content+'<em>'+(placed?icon('check')+' 已放好':hidden?'放在案邊':'點按放卷')+'</em>','slip '+(placed?'placed':''),'aria-pressed="'+placed+'"');
}
function dossiers(lock=false){
  if(!r.cards.length)return '';
  const order=sales()?[2,0,1]:[1,2,0];
  return '<div class="papers">'+order.filter(i=>r.cards.includes(i)).map(i=>hearingPaper(i,lock)).join('')+'</div>';
}
function hearing(){
  const n=r.cards.length, ready=n===r.selected.length;
  const challenge=sales()?'城南的功勞簿有疑處？把你查到的攤開。':
    handCode(r.cards)==='12'?'這份文書，開閘前就立好了吧？':'昨夜的事，可有能呈堂的憑據？';
  const line2=!sales()&&r.cards.includes(0)?'<p class="aside">另有一段經過，請容我另呈。</p>':'';
  show('meeting',strip(s.meeting+'　／　'+(n?'出示卷宗':'先聽問話'))+duo(6,ancient(),'small')+
    box('<b>'+s.speaker+'</b><p>'+challenge+'</p>'+line2+
      (sales()?hint(r.cards[0]===2?'城南暫緩，其餘照傳。':'各房已收到城南這一筆。'):hours())+
      dossiers()+(n?hint(ready?'點已放好的卷宗可收回。':!sales()&&r.cards.includes(0)?'每份點一下。私下的話留在封袋裡。':'點一下卷宗，把它放上桌。'):'')+
      btn('submit',n?'回答最後一問　'+r.selected.length+' / '+n:'先聽問話','primary',ready?'':'disabled'),'tribunal'),'study','debate');
}
function question(view='cross'){
  const [ask,a,b,,,fact]=proof();
  const side=!sales()&&handCode(r.cards)==='02';
  const done=view==='confirm';
  show(view,strip((side?'案邊 · 私下核對':s.meeting)+'　／　'+(done?'核對結果':'最後一問'))+
    duo(6,ancient(),'small')+box(hours()+dossiers(true)+
      (done?chip('查明的事')+'<p class="verdict">'+fact+'</p>'+btn('return','回到現代，決定怎麼說'+icon('arrow')):
        title(ask)+pair(btn('answer:0',a,'answer'),btn('answer:1',b,'answer'))+hint('答錯可以再試，不扣點。')),'tribunal'),'study','debate');
}
function answerProof(i){
  if(i!==proof()[3]){
    sound.cue('error');
    return dialog('issue','還能再想想 · 不扣點','再看一次憑據',dossiers(true)+'<p>'+proof()[4]+'</p>',btn('dismiss','再答一次'));
  }
  r.inference=true;sound.cue('hit');question('confirm');
}
// My file drawer is private. Only the selected route's allowed records enter its preview.
function fileTile(i,interactive){
  const f=recordFor(d,r,i);
  const name=s.sources[i].private?'私下 · 交辦訊息':f.label;
  const content='<small>'+name+'</small><b>'+(s.sources[i].private?'僅自己查看':f.fact)+'</b>';
  return interactive?btn('file:'+i,content+'<em>查看</em>','fileTile'):'<div class="fileTile">'+content+'</div>';
}
function myFiles(){
  if(!r.cards.length)return hint('尚無可引用的附件。');
  const timeline=!sales()&&handCode(r.cards)==='12'?'<div class="interval">20:00 上線 → 21:10 首次開單　相差 70 分鐘</div>':'';
  return '<div class="papers">'+r.cards.map(i=>fileTile(i,true)).join('')+'</div>'+timeline+
    (r.ace?'<details class="advanced"><summary>重看提示王牌</summary>'+d.modernAce[handCode(r.cards)]+'</details>':'');
}
function returnChapter(){
  r.claim=null;r.recipient=false;
  const stamp=sales()?'隔日 08:55 · 業務部':'週四 09:00 · 上線檢討會';
  const status=sales()?'昨天 17:50 寄送紀錄 · '+(r.cards[0]===2?'略過 S17，其餘已寄':'已寄全組，含 S17'):'我的資料 · 尚未送出';
  const rows=s.routes.map((rt,i)=>{
    const gap=routeGap(s,r,i);
    return btn('claim:'+i,'<span><b>'+rt.name+'</b><span>'+rt.reply+'</span><small>'+(gap||'預覽送出內容')+'</small></span>'+icon('arrow'),'statement '+(gap?'unready':''));
  });
  show('return',strip('回到現代　／　'+stamp)+
    '<div class="mission">'+badge(rolePic())+'<div><small>本局目標</small><b>'+goal()+'</b></div></div>'+
    box('<b>'+status+'</b>'+myFiles(),'short drawer')+
    '<div class="caption">這句話，你要怎麼說？</div><div class="choicesNow">'+rows.join('')+'</div>','sun','city');
}
function previewStatement(){
  const rt=route(),i=r.claim,secret=privatePath();
  const gap=routeGap(s,r,i);
  const scope=sales()?['08:55 · 協理私訊','09:30 · 月會紀錄','09:30 · 月會中'][i]:
    ['週四 09:00 · 會議紀錄','週四 09:00 · 私下核實','週四 14:10 · 人資系統'][i];
  const send=sales()?['私下送出','在月會提出更正並記錄','只暫緩 S17'][i]:
    ['把時間軸寫入會議紀錄',r.opening?'通知前輩並私下送出':'私下送交專案經理','送交人資覆核'][i];
  let attachments='';
  if(i===2){
    const eligible=[0,1].some(k=>!routeGap(s,r,k));
    attachments=hint(sales()?'只標 S17 與下週複核日期，其他項目照常。':'僅附個人陳述，與原會議紀錄併存。')+
      (eligible?'<p class="warning">已有足夠資料。這次先保留，原目標將不會達成。</p>':'');
  }else{
    attachments='<b>'+(!sales()&&secret?'會議公開欄 · 只附變更單':secret?'私訊附件 · 兩份':'公開附件 · 兩份')+'</b>'+
      '<div class="papers">'+rt.pair.filter(n=>!s.sources[n].private).map(n=>fileTile(n,false)).join('')+'</div>';
    if(!sales()&&!secret)attachments+='<div class="interval">正式上線 → 首次開單　相差 70 分鐘</div>';
    if(secret){
      if(!sales())attachments+=hint('交辦訊息獨立封存，不放進會議紀錄。')+
        (r.opening?'<div class="notify"><b>先私訊前輩</b>　'+privateNote+'</div>':'');
      attachments+='<fieldset class="sendTo"><legend>這份私訊要交給誰？</legend>'+
        btn('recipient:0','發給全組','answer')+btn('recipient:1','僅'+recipient()+(r.recipient?' ✓':''),'answer','aria-pressed="'+r.recipient+'"')+'</fieldset>';
    }
  }
  show('dispatch',strip('送出前確認　／　'+scope)+box(title(rt.name)+
    '<p class="quote">「'+(rt.link||rt.reply)+'」</p>'+attachments+hint(rt.risk)+
    btn('send',send,'primary',secret&&!r.recipient?'disabled':'')+link('return','換個說法'),'dispatch'),'sun','city');
}
function chooseStatement(i){
  const gap=routeGap(s,r,i);
  if(gap)return dialog('gap','說法預覽 · 尚未送出',s.routes[i].name,'<p>'+s.routes[i].reply+'</p>'+hint(gap),btn('dismiss','回去選說法'));
  r.claim=i;r.recipient=false;sound.cue('select');previewStatement();
}
function selectRecipient(i){
  if(!privatePath())return;
  r.recipient=i===1;
  previewStatement();
  if(!r.recipient){
    sound.cue('error');
    return dialog('blocked','尚未送出 · 進度保留','不能公開',hint(sales()?'這筆仍在私下核對，請只寄給業務協理。':'密件不能傳到群組。請只交給專案經理。'),btn('dismiss','重選收件人'));
  }
  sound.cue('envelope');
}
function sendChapter(){
  if(page!=='dispatch'||r.sent||!r.inference||routeGap(s,r,r.claim)||privatePath()&&!r.recipient)return;
  r.sent=true;
  sound.cue(sales()?'stamp':privatePath()?'envelope':'receipt');
  receipt();
}
function receipt(){
  const i=r.claim;
  const rows=sales()?[
    ['08:55　已私送業務協理','09:10　首次公布 S17 · 怡君 100%','09:30　月會依更正版確認'],
    ['09:30　月會紀錄已更新','S17 依核准分配更正','阿傑 100%　→　怡君 100%'],
    ['會後　業績系統已更新','S17　下週複核','其他項目照常']
  ]:[
    ['會議紀錄已修正','20:00 上線　→　21:10 首次開單','已刪除「依單上線」 · 事故原因待查'],
    ['公開紀錄只附變更單','交辦訊息只交給專案經理','研發主管提出異議，評核暫緩。'],
    ['週四 14:10　人資系統','個人陳述已收件','併原會議紀錄 · 待覆核']
  ];
  show('receipt',strip(sales()?'業務部 · 已送出':'研發部 · 已送出')+stage(rolePic(),'mini')+
    deskNote(...rows[i])+(i===1&&!sales()&&r.opening?hint('已先私訊通知前輩。'):'')+btn('echo','看看另一邊發生了什麼'+icon('arrow'),'gold'),'sun','dawn');
}
function echoScene(){
  const [voice,move]=chapterText(d,r).ancient;
  const who=move[0],i=r.claim;
  const iconText=sales()?['正','功','候'][i]:['錄','密','收'][i];
  const actor=sales()&&i!==2?staffPic(4):portrait(who,true);
  show('echo',strip('回望・'+(sales()?'商號':'工部'))+
    '<div class="memory m'+r.id+i+'">'+pos(actor)+'<i>'+iconText+'</i></div>'+
    box(chip(voice[0])+'<p class="quote">「'+voice[1]+'」</p><p>'+who+move[1]+'</p>','memoryText')+
    '<div class="echoControls">'+link('holdEcho','暫停')+btn('reply','快轉'+icon('skip'),'glass')+'</div>','study','dawn');
  sound.cue(i===1&&!sales()?'gate':i===2?'stamp':'card');
  echoPaused=false;
  echoTimer();
}
let echoPaused=false;
function echoTimer(){
  clearTimeout(clock);
  if(document.hidden||modalKey||echoPaused||page!=='echo')return;
  clock=setTimeout(()=>{answerChapter();persist()},3000);
}
function answerChapter(){
  const i=r.claim,rows=chapterText(d,r).modern;
  const replay=link('echo','重看回望');
  if(sales()){
    const prop=[
      deskNote('09:30 · 月會依更正版確認','S17｜怡君 100%','給協理的說明草稿 ▤ ▤ ▤'),
      deskNote('月會紀錄 · 業績歸屬','S17｜怡君 100%','更正已寫進月會紀錄'),
      deskNote('會後 · 其他項目照常','S17｜下週複核',r.cards.includes(0)?'已知核准歸屬，本次尚未完成更正。':'歸屬待確認')
    ][i];
    scenePlay('reply',i===1?'09:30 · 月會發言':route().when,i===1?'月會發言與會後私訊':'業務部 · 私訊',rows,'end','看看後續',
      {prop,effect:['erase','floor','pending'][i],fx:i===1?{0:'stamp',1:'',2:'ping'}:{0:i?'card':'receipt',1:'thanks'}});
  }else{
    const label=['上線後補單｜事故原因待查','核實交辦｜評核暫緩','已收件｜待覆核'][i];
    const prop=deskNote(i===2?'人資系統':i===1?'私訊 · 僅雙方可見':'會議紀錄',label,i===1?'交辦訊息僅交給專案經理':i?'與原紀錄一併留存':'週二 20:00 上線 → 21:10 首次開單');
    const heading=i===1?'會後私訊':i===2?'人資回條'+(r.opening?'與私訊':''):r.opening?'會議後的私訊':'研發群組 · 公開摘要';
    scenePlay('reply',i===0?route().when:'週四 · '+route().when,heading,rows,'end','看看後續',
      {prop,fx:{0:i===1?'envelope':'receipt'},effect:!r.opening&&!i?'summary':''});
  }
  $('.chapterTitle').insertAdjacentHTML('afterbegin',replay);
}
function roleEnding(win,nextRoute){
  const rt=route(),i=r.claim;
  const why=sales()?['會前已更正，月會沒有公開更正紀錄。','全組先前已收到錯誤版本，錯過公布前更正。',r.cards.includes(0)?'已知核准歸屬，本次尚未完成更正。':'這次留下複核日期，還沒更正業績。']:
    ['已補上時間，交辦仍待核實。','交辦私下核實，沒有補上完整時間軸。','只送出了個人說明，原紀錄待覆核。'];
  const quote=sales()?['剛剛看到名字，我把那段刪掉了。謝謝你。','我準備了半年的東西，終於講出口了。','好。下週我們一起對。']:
    ['請讓我把後面的經過也說完。','你答應的是私下說。我只交給你同意的人。','評核時，你寫的這份會跟原紀錄放在一起看。'];
  const token=sales()?['首次公布','月會紀錄','下週複核'][i]:['相差 70 分鐘','僅專案經理','已收件 · 待覆核'][i];
  const portraitPic=sales()?staffPic(7):i===1?staffPic(6):rolePic();
  const reason=i===2&&routeGap(s,r,0)&&routeGap(s,r,1)?' '+routeGap(s,r,r.goal):'';
  const evaluation='<div class="evaluation"><b>本局目標'+(win?'已達成':'未達成')+'</b><span>'+goal()+'</span>'+(win?'':'<p>'+why[i]+reason+'</p>')+'</div>';
  show('end',strip(roleLine())+'<div class="finale"><div class="sunsplash"></div>'+pos(portraitPic)+'<div class="prop">'+token+'</div></div>'+
    box(chip(rt.when)+title(rt.result)+'<p class="quote">「'+quote[i]+'」</p><p>'+rt.after+'</p>'+evaluation+
    (r.ace?hint('提示王牌 · '+d.modernAce[handCode(r.cards)]):'')+
    '<div class="retry"><b>下一局 · '+nextRoute.goal+'</b>'+nextRoute.tip+'</div>'+
    btn('retry',icon('repeat')+(win?' 同開場，換目標':' 同開場，再試一次'))+
    btn('swap','換開場 '+(r.opening?'A':'B')+'，保留目標','gold')+link('home','換一個職位'),'letter'),'sun','dawn');
}
