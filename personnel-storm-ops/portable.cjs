// Precompute a linked edition for readers without scripting, using the live case rules.
const allScenes=require('../personnel-storm/scenes.json');
const hr=allScenes[0];
const cases = require('../personnel-storm/cases.json');
const {venue,hearingGap,guidance,newRound, source, available, firstCost, deadline, objection, handCode,recordFor,needsRecipient,routeGap,chapterText,goalLoss,goalOpen} = require('../personnel-storm/rules.js');
const scenes = [];
function add(key, role, label, title, paragraphs, links) {
  if (key !== 'home' && !links.some(x=>x[0]==='home')) links.push(['home','重新選案']);
  scenes.push({key,role,label,title,paragraphs,links});
}
add('home',-1,'Jobus Play Lab','人事風暴',['選一則訊息，揭開明天會議的真相。'],cases.map((s,id)=>['case'+id,s.title,s.hook]));
cases.forEach((s,id)=>{
  for(const opening of (id?[0,1]:[0])){
  const entry='case'+id+(opening?'B':'');
  const other='case'+id+(opening?'':'B');
  const lines=rows=>rows.map(([who,text])=>who+'　'+text);
  const d=allScenes[id];
  const a=d.openings?.[opening];
  const intro=id?[...lines(a.chat),...(d.notes?[d.notes[opening].join('　')]:[])]:
    d.intro.map(([kind,who,t])=>who+'　'+t+(kind==='system'?'　小真、志明、阿晴均為 0 件':''));
  add(entry,id,s.time+(id?' · 開場 '+'AB'[opening]:''),s.title,intro,[[entry+'think','看看疑點']]);
  add(entry+'think',id,s.role,'心聲',id?[...lines(a.think),d.reminder]:d.thought,[[entry+'goals','決定目標']]);
  add(entry+'goals',id,s.title,'本局目標',['共 2 個查證點。確認查證或赴會前可以更換目標。'],
    d.goals.map(([name,desc],g)=>[entry+'portal'+g,name,desc]));
  for(let g=0;g<2;g++){
    add(entry+'portal'+g,id,s.role,d.goals[g][0],[d.goals[g][1]],[[entry+'arrive'+g,'翻開職務卡，穿越查證'],[entry+'goals','更換目標']]);
    const arrival=lines(id?a.ancient:d.arrival).map(t=>t.replace(/^我　/,d.alias+'　'));
    add(entry+'arrive'+g,id,id?d.setting:d.setting+' · '+d.oldTitle,s.role+' → '+d.alias,
      [id?a.crossing:d.crossing,d.tasks[g],...arrival],[[entry+'g'+g,'開始查證']]);
  }
  add(entry+'oldGoals',id,s.office,'更換目標',['確認第一份證據或赴會後便無法更換。'],(d.oldGoals||d.goals).map(([name,desc],g)=>[entry+'g'+g,name,desc]));
  for(let goal=0;goal<2;goal++){
    const prefix=entry+'g'+goal;
    const aim=s.routes[goal].goal;
    const pathKey=cards=>prefix+cards.join('');
    const reveal=(r,i)=>source(s,r,i);
    function walk(cards){
      const r={...newRound(id,goal),cards};
      const key=pathKey(cards), left=2-cards.length;
      const labels=cards.map(i=>reveal(r,i).label);
      const advice=phase=>{
        const step=guidance(s,d,r,phase);
        return (step.lost?'目標已無法達成。還能做什麼？':'')+(step.text||deadline(s,r));
      };
      const choices=[];
      for(let i=0;i<3;i++) {
        const x=reveal(r,i);
        if(available(s,r,i)){
          const q=key+'q'+i;
          const next=pathKey([...cards,i]);
          choices.push([q,x.name+(x.first?' · 限時線索 · 限第一輪':''),x.after===2?'只能查到謄錄時辰':x.hint]);
          const cost=cards.length?(x.afterCost?.[cards[0]]||x.cost):id?x.cost:firstCost(s,r,i);
          add(q,id,'翻牌前 · 剩 '+left+' 個查證點',x.name,[cost,goalOpen(s,r,cards)&&goalLoss(s,r,[...cards,i]),'確認後剩 '+(left-1)+' 個查證點。'].filter(Boolean),
            [[next+'read','確認查證，花 1 個查證點'],[key,'再想想']]);
          walk([...cards,i]);
        }else if(cards.includes(i)) {
          choices.push([key+'read'+i,'重看 · '+x.label,x.fact]);
        }
      }
      for(const i of cards){
        const x=reveal(r,i);
        const fields=[x.detail,x.limit,x.private?'僅私交'+x.private+'。':''].filter(Boolean);
        const view=[id,x.label+' · 剩 '+left+' 個查證點',x.fact,fields];
        add(key+'read'+i,...view,[[key,'回到本案']]);
        if(i===cards.at(-1))add(key+'read',...view,[[key,'回到本案']]);
      }
      if(id){
        const [ask,a,b,correct,reason,answer]=d.questions[handCode(cards)];

        const state=id===1?(cards[0]===2?'城南暫緩，其餘照傳。':'各房已收到城南這一筆。'):'昨夜時辰　酉時 → 戌時 → 亥時';
        const proofs=cards.map(i=>s.sources[i].private?'私述已封存，不呈堂。':reveal(r,i).fact);
        add(key,id,d.setting+' · '+d.alias,'夜間查證 · 剩 '+left+' 個查證點',
          ['目標　'+d.oldGoals[goal][0],advice('desk')],
          [...choices,[key+'pre','預覽赴會'],...(!cards.length?[[entry+'oldGoals','更換目標']]:[])]);
        const where=venue(s,r);
        const info=cards.map(i=>s.sources[i].private?'私下交辦訊息 · 僅供核實':recordFor(d,r,i).fact);
        if(id===1)info.unshift('昨天 17:50 寄送紀錄 · '+(cards[0]===2?'略過青禾百貨這筆':'含青禾百貨這筆'));
        if(!cards.length)info.push('尚無可引用的附件。');
        add(key+'pre',id,where,'準備赴會',[
          ...(id===1&&!cards.length?['各房將收到城南這一筆。']:[]),...labels,advice('meeting'),
          left?'赴會將放棄剩下的 '+left+' 個查證點，之後無法再查。':'查證點已用完。'],
          [[key+'meet','確認赴會'],[key,'回到本案']]);
        const actions=[];
        for(let claim=0;claim<3;claim++){
          const rt=s.routes[claim],item=d.endings[claim],gap=hearingGap(s,r,claim),target=key+'confirm'+claim;
          const back=[key+'meet','改選處置'];
          actions.push([target,item.action,gap||item.risk]);
          if(gap){add(target,id,where,'尚未處置',[gap],[back]);continue}
          const secret=needsRecipient(id,claim);
          const person=id===1?'業務協理':'專案經理';
          const files=(rt.pair||[]).filter(i=>!s.sources[i].private).map(i=>recordFor(d,r,i).fact);
          const {ancient,after,modern}=chapterText(d,{...r,claim,opening});
          add(target,id,where+' · '+item.action,ask,proofs.length?proofs:['手上沒有卷宗。'],
            [...[a,b].map((text,i)=>[target+(i===correct?'fact':'err'),text]),back]);
          add(target+'err',id,'可以重答','再看一次憑據',[reason],[[target,'再答一次'],back]);
          const warning=claim===2&&guidance(s,d,r,'meeting').option!==2?['已有足夠資料。選擇保留，這局不會達成原目標。']:[];
          if(id===2&&secret&&opening)warning.push('散會後先知會匠師，再把封袋私交監工官。');
          add(target+'fact',id,where,'查明的事',[answer,item.risk,...warning],[[target+'ruling','確認'+item.action],back]);
          const speak=rows=>lines(rows).map(t=>t.replace(/^我　/,d.alias+'　'));
          add(target+'ruling',id,where+' · 當場處置',item.action,speak(ancient),[[target+'after','看看會後']]);
          add(target+'after',id,item.place,item.decision,speak(after),[[target+'now','回到現代']]);
          add(target+'now',id,'回到現代 · '+s.title,rt.name,[item.wake,...info,rt.reply],[[target+'dispatch','核對送出內容']]);
          const note=id===2&&secret?['公開只附變更單。交辦訊息另行封存。',...(opening?['私下先提醒前輩，專案經理稍後會找他。']:[])]:[];
          const action=secret?'只交給'+person:id===1?claim===2?'只暫緩青禾百貨這筆':'在月會記錄更正':claim===2?'送交人資覆核':'把時間軸寫入會議紀錄';
          add(target+'dispatch',id,'送出前核對',rt.name,[rt.link||rt.reply,...files,...note,rt.risk],
            [...(secret?[[target+'blocked','發給全組']]:[]),[target+'sent',action],[target+'now','回去核對資料']]);
          if(secret)add(target+'blocked',id,'尚未送出','不能公開',['請只交給'+person+'。'],[[target+'dispatch','重選收件人']]);
          const result=id===1?['08:55 私送。09:10 首次公布為怡君 100%。09:30 月會依更正版確認。','月會紀錄已寫入更正。','只暫緩青禾百貨這筆，留待下週複核。']:
            ['20:00 上線，21:10 首次開單。相差 70 分鐘，事故原因待查。','密件僅交給專案經理。評核暫緩。','人資已收件，仍待覆核。'];
          add(target+'sent',id,'已送出',rt.name,[result[claim]],[[target+'new','看看後續回應']]);
          add(target+'new',id,rt.when,rt.result,[...lines(modern),rt.after,'本局目標'+(claim===goal?'已達成':'未達成')+' · '+aim],[[entry,'同案再玩，重選目標'],[other,'換開場再玩']]);
        }
        add(key+'meet',id,where,'選擇處置',[state,advice('meeting')],actions);
        return;
      }
      add(key,id,['第一輪查證','最後一輪查證','整理證據'][cards.length]+' · '+s.office,'夜間查證 · 剩 '+left+' 個查證點',[d.oldTitle,'目標　'+aim,advice('desk')],
        [...choices,[key+'pre','預覽赴會'],...(!cards.length?[[entry+'oldGoals','更換目標']]:[])]);
      add(key+'pre',id,'會前預覽',s.meeting,[labels.length?'你有「'+labels.join('」與「')+'」。':'還沒有證據，仍可選擇先不下結論。',
        advice('meeting'),left?'赴會將放棄 '+left+' 個查證點，之後無法再查。':'查證點已用完。'],
        [[key+'meet','確認赴會'],[key,'回到本案']]);
      const choicesAtMeeting=[];
      for(const claim of [0,3,1,2]){
        const rt=s.routes[claim];
        const name=rt?.name||s.confront;
        const reply=rt?.reply||s.trap;
        const decision=(id?key:prefix)+'confirm'+claim;
        const target=key+'claim'+claim;
        if(claim===2||claim===guidance(s,d,r,'meeting').option)choicesAtMeeting.unshift([claim===2?decision:target,name,d.stances[claim]]);
        else choicesAtMeeting.push([target,claim===3?'質疑具印人':'查看缺哪份 · '+name]);
        if(claim===2)continue;
        const restricted=cards.find(i=>s.sources[i].private);
        const result=objection(s,{...r,claim,selected:cards,sealed:[restricted]});
        const back=[[key+'meet','換個說法'],[(id?key:prefix)+'confirm2',s.routes[2].name]];
        const actions=[], hand=cards.map(i=>{const x=reveal(r,i);return x.label+'　'+x.fact;});
        if(result) {
          add(target,id,'資料尚未送出',name,['「'+reply+'」',...hand,result],back);
        }else{
          const selected=rt.pair.map(i=>reveal(r,i));
          if(id===0 && restricted!==undefined){
            actions.push([decision,'受理簿公開，紙條僅私交御史台']);
          }else if(restricted!==undefined){
            const receiver=s.sources[restricted].private;
            actions.push([target+'no','兩份都公開'],[decision,'只公開紀錄，訊息私交'+receiver]);
            add(target+'no',id,'資料尚未送出','先守住約定',[objection(s,{...r,claim,selected:cards})],
              [[target,'重選收件人'],...back]);
          }else actions.push([decision,'兩份都'+(rt.audience||'在會上公開')]);
          add(target,id,'確認證據與收件人',name,['「'+reply+'」',...hand],[...actions,...back]);
        }
      }
      add(key+'meet',id,s.speaker+' · '+s.meeting,'選開場說法',['「'+s.challenge+'」','目標　'+aim,advice('meeting')],choicesAtMeeting);
    }
    walk([]);
    if(!id)s.routes.forEach((rt,i)=>{
      const success=i===goal;
      const next=s.routes[success?1-goal:goal];
      add(prefix+'confirm'+i,id,'確認處置',rt.name,[rt.link||rt.reply,rt.risk],
        [[prefix+'reply'+i,i===2 && id===0?'確認暫緩，之後補查':'確認'+rt.name]]);
      if(id===0 && i===0){
        const t=hr.tomorrow;
        const dialogue=part=>part.map(([who,text])=>who?who+'　'+text:text);
        add(prefix+'reply0',id,s.speaker,rt.name,[...dialogue(t.court),'退回重擬・三人留任','吏部　／　廊下',...dialogue(t.hall)],
          [[prefix+'return','回到現代']]);
        add(prefix+'return',id,'週一 23:01　／　人資系統','這一次，由你回覆',[hr.modern[0][0],hr.modern[0][1]],
          [[prefix+'chat',hr.modern[0][2]]]);
        add(prefix+'chat',id,rt.when,rt.result,[rt.after,...dialogue(t.chat)],[[prefix+'morning','週三早晨，走進辦公室']]);
        add(prefix+'morning',id,'週三 08:58','三張座位',[...dialogue(t.morning.slice(0,5)),'週三 09:00',...dialogue(t.morning.slice(5))],[[prefix+'end0','看看三人的明天']]);
        add(prefix+'end0',id,'週三 09:00',hr.final[0][1],[hr.final[0][2],hr.final[0][3],'本局目標'+(success?'已達成':'未達成')+' · '+aim,t.unknown,'下一局 · '+next.goal+'　'+t.again],
          [[entry,'同案再玩，重選目標'],['home','換一個職位']]);
      }else{
        add(prefix+'reply'+i,id,s.speaker,rt.name,[hr.duel[i],'「'+rt.answer+'」','吏部 · 廊下',...hr.after[i]],[[prefix+'return'+i,'回到現代']]);
        add(prefix+'return'+i,id,'人資系統','這一次，由你回覆',hr.modern[i].slice(0,2),[[prefix+'end'+i,hr.modern[i][2]]]);
        add(prefix+'end'+i,id,rt.when,hr.final[i][1],
          [rt.after,...rt.chat.map((line,n)=>(n%2?'你':rt.contact||s.contact)+'　'+line),'本局目標'+(success?'已達成':'未達成')+' · '+aim,'下一局 · '+next.goal+'　'+next.tip],
          [[entry,'同案再玩，重選目標'],['home','換一個職位']]);
      }
    });
  }
  }
});
const ids=new Set(scenes.map(x=>x.key));
if(ids.size!==scenes.length||scenes.some(x=>x.links.some(([dest])=>!ids.has(dest))))throw Error('Invalid scene graph');
if(process.argv.includes('--json'))process.stdout.write(JSON.stringify(scenes));
else{
  const tag=(key,content)=>'<section class="leaf" id="'+key+'">'+content+'</section>';
  const cards=cases.map((s,i)=>`<a class="case c${i}" href="#case${i}"><span class="art"><span class="portrait p${i}"></span><span class="number">${'壹貳參'[i]}</span></span><span class="paper"><span class="role"><b>${s.suit} ${s.role}</b><small>${s.en}</small></span><strong>${s.title}</strong><span class="hook">${s.hook}</span><span class="open">${s.time}　查看訊息 →</span></span></a>`).join('');
  const home=`<div class="lobby"><div class="title"><div class="ornament"><i></i>職 場 狼 人 殺<i></i></div><h1>人事風暴</h1><p>兩次查證，你會替誰說話？</p></div><div class="deck">${cards}</div><small>翻頁版　·　靜態閱讀，不含配樂及動畫</small></div>`;
  const brand='<a class="readerHome" href="#home" aria-label="職 Jobus Play Lab，回到選案首頁">職 Jobus Play Lab</a>';
  process.stdout.write(brand+scenes.slice(1).map(({key,role,label,title,paragraphs,links})=>
    tag(key,`<div class="sheet"><div class="scene"><span class="portrait p${role}"></span><div><small>${label}</small><h2>${title}</h2></div></div><div class="inside">
    ${paragraphs.map(t=>'<p>'+t+'</p>').join('')}
    <div class="choices">${links.map(([dest,name,hint])=>`<a href="#${dest}" class="${dest==='home'?'link':'say'}"><span><b>${name}</b>${hint||''}</span>→</a>`).join('')}</div></div></div>`)).join('')+tag('home',home));
}
