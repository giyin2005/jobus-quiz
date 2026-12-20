// Two perspectives on one incident. A free introduction never adds a card.
const openingStory=()=>d.openings[r.opening];
const sales=()=>r.id===1;
const roleLine=()=>s.title+' · 開場 '+(r.opening?'B':'A');
const sends=[null,['私下送出分配表','在月會提出更正','標為待確認'],['送出時間軸','私下請求核實','送交人資覆核']];
const deskNote=(tag,content,tail='')=>'<div class="folio '+(sales()?'amber':'indigo')+'"><small>'+tag+'</small><strong>'+content+'</strong>'+(tail?'<span>'+tail+'</span>':'')+'</div>';
function portrait(who,old){
  if(who.startsWith('我'))return rolePic();
  if(/怡君|資深夥計/.test(who))return staffPic(old?1:7);
  if(/阿傑|夥計|當班|匠師/.test(who))return staffPic(old?0:6);
  if(who==='人資專員')return 0;
  if(who==='專案經理')return 2;
  return old?who==='監工官'?7:6:1;
}
function scenePlay(view,label,heading,lines,next,cta,options={}){
  const {old=false,prop='',light=old?'study':'sun',song=old?'debate':'dawn',fx={},effect=''}=options;
  const cast='<div class="players '+effect+'"><div class="guest"></div><div class="hero">'+
    pos(rolePic())+'</div><i>'+s.suit+'</i></div>';
  show(view,strip(label)+cast+prop+storyRail(heading,'drama'),light,song);
  const first=lines.find(([who])=>!who.startsWith('我'))?.[0] || (sales()?'怡君':'專案經理');
  sequence(lines.map(([who,text],i)=>{
    const mine=who.startsWith('我'), pic=portrait(who,old);
    const draft=view==='intro'&&!sales()&&!r.opening&&i===1;
    const title=draft?'我 · 草稿未送出':who;
    return {who:title,text,html:line(title,text,mine,pic),delay:Math.max(1950,880+text.length*104),
      sound:fx[i]??(mine?'me':'ping'),draw(){
        const players=$('.players');
        if(!mine||i===0)$('.guest').innerHTML=pos(mine?portrait(first,old):pic);
        players.dataset.side=mine?'right':'left';
        players.dataset.beat=i;
        if(effect==='floor'&&i===2)players.classList.add('speak');
        if(effect==='floor'&&!old)$('.folio span').textContent=i<1?'提請更正':'更正已寫進月會紀錄';
        if(effect==='privacy')$('.ribbon').textContent=i>=2?'工部 · 偏室':label;
        if(effect==='contract')$('.ribbon').textContent=i>=2?'午後 · 帳房':label;
        if(!i)players.classList.remove('speak');
        if(effect==='privacy')players.classList.toggle('closed',i>=2);
        if(effect==='erase')$('.folio').classList.toggle('filed',i>=1);
      }};
  }),next,cta);
}
function openChapter(){
  const heading=sales()?r.opening?'阿傑 · 私訊':'業務部 · 怡君':r.opening?'當班前輩 · 私訊':'研發群組 · 有人提到你';
  const label=sales()?'前一工作日 17:45':'週三 18:05';
  const cta=sales()?r.opening?'查看未寄出的預覽':'對照排行草稿':r.opening?'查看前輩私訊':'展開提到我的訊息';
  const prop=(firstVisit()?'<p class="navHint">點左上「職 Jobus Play Lab」回選案</p>':'')+
    deskNote(label,sales()?'S17｜這筆大客戶業績':'R32｜試用期最後一週',sales()?'業績系統 · 年終排行':'昨晚上線後，客戶資料顯示錯誤。');
  scenePlay('intro',roleLine(),heading,openingStory().chat,'thought',cta,{light:'city',song:'city',prop});
}
function inspectChapter(){
  const prop=sales()?r.opening
    ?deskNote('S17 · 阿傑個別核對用','預覽　阿傑 100%','全組尚未收到，實際歸屬要看核准分配。')
    :deskNote('S17 · 草稿尚未寄出','服務窗口　怡君　／　排行　阿傑','窗口是聯絡人。這筆業績算誰的？')
    :r.opening?deskNote('前輩私訊 · 僅你可見','願意私下說明','還沒取得交辦原話與時間。')
    :deskNote('週四 09:00｜上線檢討會','請說明 R32 修改經過','評核將近，群組裡的半句話還沒送出。');
  const rows=openingStory().think;
  if(rows.length)return scenePlay('thought','免費查看 · 不花查證點','會前疑點',rows,'goals','決定目標',{song:'city',light:'city',prop});
  show('thought',strip('免費查看 · 不花查證點')+stage(rolePic(),'ponder')+prop+
    box(title('先想想，想替誰說話？')+hint('選一個目標。你有 2 個查證點。帶支持你說法的證據去開會。')+
      btn('goals','決定目標'+icon('arrow'))),'city','city');
}
function arriveChapter(){
  scenePlay('arrive',sales()?'商號帳房 · 入夜':r.opening?'工部 · 閘房外':'工部 · 閘房',
    d.alias+' · '+(sales()?'論功前夜':'問責前夜'),openingStory().ancient,'desk','開始查證',
    {old:true,song:'night',prop:deskNote('本局目標',goal(),sales()?'報價單成了契書，功勞簿上卻另有其人。':'開閘與立文書，對應上線與開單。')});
}
function goalWarning(order){
  if(!r.id||!goalOpen(s,r,r.cards))return '';
  const loss=goalLoss(s,r,order);
  return loss?'<p class="warning">'+loss.replace('花這 1 點後',plan?'用完 2 點後':'花這 1 點後')+'</p>':'';
}
function officeStatus(){
  if(!r.id||!r.cards.length)return '';
  const missed=!goalOpen(s,r,r.cards);
  let reason=sales()?(r.cards[0]===2?'已略過 S17，無法公開更正。':'全組已收到 S17，錯過公布前更正。')
    :r.goal?'點數不足，無法查齊交辦原話與變更單。':'點數不足，無法查齊兩張公開時間證據。';
  if(sales()&&r.cards.join('')==='21'&&!r.goal)reason='查到儲存時間，缺核准分配表。';
  return missed?'<small class="lost">目標已無法達成 · '+reason+'</small>':'';
}
function mailStatus(){
  if(!sales()||!r.cards.length)return '';
  return r.cards[0]===2?'<div class="sent">已寄全組 · 略過 S17</div>':
    '<div class="sent expired">'+icon('lock')+'草稿已寄，暫緩公布已關閉</div>';
}
function earlyWarning(){
  if(!r.id||!remaining())return '';
  const mail=sales()&&!r.cards.length?'含 S17 的草稿將寄出。':'';
  return '<p class="warning">'+mail+(goalOpen(s,r,r.cards)?'現在入會，本局目標將無法達成。':'')+'確認後目標鎖定。</p>';
}
function choosePosition(){
  const options=s.routes.slice(0,2).map((rt,i)=>{
    let gap=missing(s,r,rt);
    if(sales()&&i===0&&r.cards[0]!==2)gap='草稿已寄，第一輪未暫緩公布。';
    if(sales()&&i===1&&r.cards[0]===2)gap='草稿已略過 S17，沒有這筆的已寄版本。';
    const needs=sales()?i?'核准分配＋已寄版本':'暫緩通知＋核准分配':i?'交辦原話＋變更單':'上線版本＋變更單';
    return card('claim:'+i,i?'search':'shield',rt.name,needs+'<span class="reason">'+(gap||'證據齊全 · 出牌')+'</span>',
      'argument',gap?'disabled':'');
  });
  const notice=sales()?(r.cards[0]===2?'全組收到草稿 · 略過 S17':'含 S17 的草稿已寄全組'):'公開紀錄只放可公開的證據';
  show('meeting',hearingSteps(0)+duo(6,ancient(),'small')+
    '<div class="speech"><b>'+s.meeting+' · '+s.speaker+'</b><p>'+s.challenge+'</p></div>'+
    hint(notice)+pair(...options)+btn('claim:2',s.routes[2].name+'　'+s.routes[2].reply,'glass defer'),'study','debate');
}
function proofSlots(){
  if(r.id!==2)return '';
  const slots=route().pair.map(i=>{
    const set=r.selected.includes(i);
    const locked=r.sealed.includes(i);
    const fact=i===0?(locked?'密件已封存':'選私下收件人'):set?s.sources[i].fact.replace(/ (上線|首次開單)$/,'<br>$1'):'待放入';
    return '<div class="'+(set&&(i||locked)?'filled':'')+'"><small>'+['私交專案經理','公開 · 上線版本','公開 · 變更單'][i]+'</small>'+fact+'</div>';
  });
  return '<div class="slots">'+slots.join('')+'</div>'+(r.claim===0&&r.selected.length===2?'<p class="interval">上線在前 · 相差 70 分鐘</p>':'');
}
function newHearing(){
  const {ancient}=chapterText(d,r);
  const i=r.claim;
  const loc=sales()?['論功會前 · 總管事桌邊','年終論功會','年終論功會'][i]:'工部 · 問責堂上';
  const tag=sales()?['核章的分功頁','核章頁與傳閱簿','七日後複核'][i]:['開閘在前 · 文書在後','堂上呈時辰 · 偏室聽陳述','已收件 · 待覆核'][i];
  scenePlay('resolve',loc,d.alias+' · '+route().name,ancient,'return','回到現代',
    {old:true,prop:deskNote(sales()?'商號帳房':'閘房案卷',tag),
      effect:i===1?sales()?'floor':'privacy':sales()&&i===0?'contract':'',fx:{1:'stamp',2:i===1?'envelope':'card'}});
}
function modernFile(){
  const i=r.claim;
  if(sales())return [
    deskNote('隔日 08:55 · 協理私訊','核准分配　怡君 100%','月會先略過 S17，由協理私下核對。'),
    '<div class="compare"><div>全組收到 · S17<strong>阿傑 100%</strong></div><div>核准分配 · S17<strong>怡君 100%</strong></div></div>',
    deskNote('月會後 · 業績系統','S17　下週複核','這筆先不核定，其他項目照常。')
  ][i];
  return [
    deskNote('週二 20:00 上線 → 21:10 首次開單','相差 70 分鐘','事故原因待查'),
    deskNote('公開　週二 21:10 首次開單','密件已封存','收件人　僅專案經理'),
    deskNote('人資系統 · 個人陳述','只寫我經手的部分','與原會議紀錄一併留存')
  ][i];
}
function returnChapter(){
  const i=r.claim,cta=sends[r.id][i];
  if(!sales()&&i!==2)return scenePlay('return','週四 09:00 · 檢討會','公開會議',chapterText(d,r).modern.slice(0,2),'send',cta,{prop:modernFile(),song:'city',fx:{0:i?'envelope':'slot'}});
  show('return',strip(sales()?['隔日 08:55 · 月會前','月會中','月會後'][i]:'週四 · 檢討會後')+stage(rolePic(),'ponder mini')+
    box(chip('回到現代 · '+s.role)+title(route().name)+modernFile()+hint(route().risk)+btn('send',cta+icon('arrow'),'gold')),'city','city');
}
function answerChapter(){
  const i=r.claim,rows=chapterText(d,r).modern;
  if(sales()){
    const prop=[
      deskNote('14:30 · 全組首次收到','S17｜怡君 100%','給協理的說明草稿 ▤ ▤ ▤'),
      deskNote('月會紀錄 · 業績歸屬','S17｜怡君 100%','更正已寫進月會紀錄'),
      deskNote('10:10 · 其他項目照常','S17｜下週複核','歸屬待確認')
    ][i];
    scenePlay('reply',i===1?'月會中 → 會後 10:00':route().when,i===1?'月會發言與會後私訊':'業務部 · 私訊',rows,'end','看看後續',
      {prop,effect:['erase','floor','pending'][i],fx:i===1?{1:'stamp',2:'',3:'ping',4:'receipt'}:{0:i?'card':'receipt',1:'thanks'}});
  }else{
    const privateChat=i===1||r.opening;
    const label=['上線後補單｜事故原因待查','核實交辦｜評核暫緩','已收件｜待覆核'][i];
    const prop=deskNote(i===2?'人資系統':'會議紀錄',label,i===1?'公開欄　週二 21:10 首次開單 · 密件已封存':i?'原紀錄一併留存':'週二 20:00 上線 → 21:10 首次開單');
    scenePlay('reply','週四 · 檢討會後',i===2?'人資系統'+(privateChat?'與會後私訊':''):privateChat?'會後私訊':'研發群組 · 公開摘要',i===2?rows:rows.slice(2),'end','看看後續',
      {prop,fx:{0:i===1?'envelope':'receipt'},effect:i===2?'pending':'summary'});
  }
}
function roleEnding(win,nextRoute){
  const rt=route(),i=r.claim;
  const why=sales()?['會前已更正，月會沒有公開更正紀錄。','全組已收到錯誤版本，錯過公布前更正。','留下複核日期，業績還沒核定。']:
    ['已補上時間，交辦仍待核實。','交辦私下核實，沒有補上完整時間軸。','只送出了個人說明，原紀錄待覆核。'];
  const quote=sales()?['我把那段刪了。謝謝你先幫我對清楚。','我準備了半年的東西，終於講出口了。','到時我把第一次聯絡到簽回的紀錄也帶來。']:
    ['我想把後面的經過也補進去。','你答應的是私下說。我只送給你同意的人。','評核時會把你的說明一起看。'];
  const token=sales()?['首次公布','月會紀錄','下週複核'][i]:['相差 70 分鐘','僅專案經理','已收件 · 待覆核'][i];
  const portraitPic=sales()?staffPic(7):i===1?staffPic(6):rolePic();
  const evaluation='<div class="evaluation"><b>本局目標'+(win?'已達成':'未達成')+'</b><span>'+goal()+'</span>'+(win?'':'<p>'+why[i]+'</p>')+'</div>';
  show('end',strip(roleLine())+'<div class="finale"><div class="sunsplash"></div>'+pos(portraitPic)+'<div class="prop">'+token+'</div></div>'+
    box(chip(rt.when)+title(rt.result)+'<p class="quote">「'+quote[i]+'」</p><p>'+rt.after+'</p>'+evaluation+
    (r.ace?hint('提示王牌 · '+d.ace[r.cards.slice().sort().join('')]):'')+
    '<div class="retry"><b>下一局 · '+nextRoute.goal+'</b>'+nextRoute.tip+'</div>'+
    btn('retry',icon('repeat')+(win?' 同開場，換目標':' 同開場，再試一次'))+
    btn('swap','換開場 '+(r.opening?'A':'B')+'，保留目標','gold')+link('home','換一個職位'),'letter'),'sun','dawn');
}
