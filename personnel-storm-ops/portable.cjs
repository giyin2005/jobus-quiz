// Precompute a linked edition for readers without scripting, using the live case rules.
const allScenes=require('../personnel-storm/scenes.json');
const hr=allScenes[0];
const cases = require('../personnel-storm/cases.json');
const {newRound, source, available, firstCost, deadline, objection, missing,chapterText,goalLoss,goalOpen} = require('../personnel-storm/rules.js');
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
  if(id){
    const a=d.openings[opening];
    add(entry,id,s.time+' · 開場 '+'AB'[opening],s.title,[...lines(a.chat),...lines(a.think),s.office,...lines(a.ancient),s.stakes,'先選目標。你有 2 個查證點。'],[0,1].map(g=>[entry+'g'+g,s.routes[g].goal]));
  }else
  add(entry,id,s.time+'　'+s.from,s.title,['「'+s.message+'」',s.story,s.stakes,'先選本局目標。你有 2 個查證點，確認查證才花 1 個。'],
    [0,1].map(g=>[entry+'g'+g,s.routes[g].goal]));
  for(let goal=0;goal<2;goal++){
    const prefix=entry+'g'+goal;
    const aim=s.routes[goal].goal;
    const pathKey=cards=>prefix+cards.join('');
    const reveal=(r,i)=>source(s,r,i);
    function walk(cards){
      const r={...newRound(id,goal),cards};
      const key=pathKey(cards), left=2-cards.length;
      const labels=cards.map(i=>reveal(r,i).fact);
      const choices=[];
      for(let i=0;i<3;i++) {
        const x=reveal(r,i);
        if(available(s,r,i)){
          const q=key+'q'+i;
          const next=pathKey([...cards,i]);
          choices.push([q,x.name+(x.first?' · 限時線索 · 限第一輪':''),x.hint]);
          const cost=cards.length?(x.afterCost?.[cards[0]]||x.cost):firstCost(s,r,i);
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
      add(key,id,['第一輪查證','最後一輪查證','整理證據'][cards.length]+' · '+s.office,'夜間查證 · 剩 '+left+' 個查證點',['目標　'+aim,deadline(s,r)],
        [...choices,[key+'pre','預覽會議'],...(!cards.length?[[entry,'更換目標']]:[])]);
      add(key+'pre',id,'會前預覽',s.meeting,[...(id===1&&!cards.length?['含 S17 的草稿將寄出。']:[]),labels.length?'你有「'+labels.join('」與「')+'」。':'還沒有證據，仍可選擇先不下結論。',
        left?'入會將放棄剩下的 '+left+' 個查證點，入會後無法再查。':'查證點已用完。'],
        [[key+'meet',left?'放棄 '+left+' 個查證點，確認入會':'進入會議'],[key,'回到本案']]);
      const choicesAtMeeting=[];
      for(const claim of (id?[0,1,2]:[0,3,1,2])){
        const rt=s.routes[claim];
        const name=rt?.name||s.confront;
        const reply=rt?.reply||s.trap;
        const decision=(id?key:prefix)+'confirm'+claim;
        if(id && (claim===2 || !missing(s,r,rt))){
          const {ancient,modern}=chapterText(d,{...r,claim,opening});
          add(decision,id,'確認處置',rt.name,[rt.link||rt.reply,rt.risk],[[decision+'old','確認'+rt.name],[key+'meet','回到會議']]);
          add(decision+'old',id,s.office,rt.name,lines(ancient),[[decision+'new','回到現代']]);
          add(decision+'new',id,rt.when,rt.result,[...lines(modern),rt.after,'本局目標'+(claim===goal?'已達成':'未達成')+' · '+aim],[[entry,'同案再玩，重選目標'],[other,'換開場再玩']]);
        }
        const target=key+'claim'+claim;
        choicesAtMeeting.push([claim===2?decision:target,name,reply]);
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
      add(key+'meet',id,s.speaker+' · '+s.meeting,'選開場說法',['「'+s.challenge+'」','目標　'+aim],choicesAtMeeting);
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
        add(prefix+'reply'+i,id,s.speaker,rt.name,['「'+rt.answer+'」'],[[prefix+'end'+i,'回到現代，查看後續']]);
        add(prefix+'end'+i,id,rt.when,rt.result,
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
