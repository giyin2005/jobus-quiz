// Precompute a linked edition for readers without scripting, using the live case rules.
const cases = require('../personnel-storm/cases.json');
const {newRound, source, available, deadline, objection, missing} = require('../personnel-storm/rules.js');
const scenes = [];
function add(key, role, label, title, paragraphs, links) {
  if (key !== 'home' && !links.some(x=>x[0]==='home')) links.push(['home','重新選案']);
  scenes.push({key,role,label,title,paragraphs,links});
}
add('home',-1,'JobUs　職客卡牌','人事風暴',['選一則訊息，揭開明天會議的真相。'],cases.map((s,id)=>['case'+id,s.title,s.hook]));
cases.forEach((s,id)=>{
  const entry='case'+id;
  add(entry,id,s.time+'　'+s.from,s.title,['「'+s.message+'」',s.story,s.stakes,'這局最想做到哪件事？'],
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
          choices.push([q,x.name+(x.first?' · 限第一手':''),x.hint]);
          const cost=x.afterCost?.[cards[0]]||x.cost;
          const loss=!cards.length && !x.first && s.sources.some(y=>y.first) ? s.later[1] : '';
          add(q,id,'翻牌前 · 剩 '+left+' 次',x.name,[cost,loss,'確認後剩 '+(left-1)+' 次。'].filter(Boolean),
            [[next+'read','確認查證，花 1 次'],[key,'再想想']]);
          walk([...cards,i]);
        }else if(cards.includes(i)) {
          choices.push([key+'read'+i,'重看 · '+x.label,x.fact]);
        }
      }
      for(const i of cards){
        const x=reveal(r,i);
        const fields=[x.detail,x.limit,x.private?'原訊息限私交'+x.private+'。':''].filter(Boolean);
        const view=[id,x.label+' · 剩 '+left+' 次',x.fact,fields];
        add(key+'read'+i,...view,[[key,'回到本案']]);
        if(i===cards.at(-1))add(key+'read',...view,[[key,'回到本案']]);
      }
      add(key,id,'古代辦公室 · '+s.office,'夜間查證 · 剩 '+left+' 次',['目標　'+aim,deadline(s,r)],
        [...choices,[key+'pre','預覽會議'],...(!cards.length?[[entry,'更換目標']]:[])]);
      add(key+'pre',id,'會前預覽',s.meeting,[labels.length?'你有「'+labels.join('」與「')+'」。':'還沒有證據，仍可選擇保留判斷。',
        left?'入會將放棄剩下的 '+left+' 次查證。':'兩次查證都用完了。'],
        [[key+'meet',left?'放棄 '+left+' 次，進入會議':'進入會議'],[key,'回到本案']]);
      const choicesAtMeeting=[];
      for(const claim of [0,3,1,2]){
        const rt=s.routes[claim];
        const name=rt?.name||s.confront;
        const reply=rt?.reply||s.trap;
        const decision=prefix+'confirm'+claim;
        const target=key+'claim'+claim;
        choicesAtMeeting.push([claim===2?decision:target,name,reply]);
        if(claim===2)continue;
        const restricted=cards.find(i=>s.sources[i].private);
        const result=objection(s,{...r,claim,selected:cards,sealed:[restricted]});
        const back=[[key+'meet','改個說法'],[prefix+'confirm2',s.routes[2].name]];
        const actions=[], hand=cards.map(i=>{const x=reveal(r,i);return x.label+'　'+x.fact;});
        if(result) {
          add(target,id,'資料尚未送出',name,['「'+reply+'」',...hand,result],back);
        }else{
          const selected=rt.pair.map(i=>reveal(r,i));
          if(restricted!==undefined){
            const receiver=s.sources[restricted].private;
            actions.push([target+'no','兩份都公開'],[decision,'只公開紀錄，訊息私交'+receiver]);
            add(target+'no',id,'資料尚未送出','先守住約定',[objection(s,{...r,claim,selected:cards})],
              [[target,'重選收件人'],...back]);
          }else actions.push([decision,'兩份都'+(rt.audience||'在會上公開')]);
          add(target,id,'選擇證據的收件人',name,['「'+reply+'」',...hand],[...actions,...back]);
        }
      }
      add(key+'meet',id,s.speaker+' · '+s.meeting,'你怎麼回應？',['「'+s.challenge+'」','目標　'+aim],choicesAtMeeting);
    }
    walk([]);
    s.routes.forEach((rt,i)=>{
      const success=i===goal;
      const next=s.routes[success?1-goal:goal];
      add(prefix+'confirm'+i,id,'確認處置',rt.name,[rt.link||rt.reply,rt.risk],
        [[prefix+'reply'+i,'確認'+rt.name]]);
      add(prefix+'reply'+i,id,s.speaker,rt.name,['「'+rt.answer+'」'],[[prefix+'end'+i,'回到現代，查看後續']]);
      add(prefix+'end'+i,id,rt.when+' · '+(success?'目標達成':'目標未達成'),rt.result,
        [rt.after,...rt.chat.map((line,n)=>(n%2?'你':rt.contact||s.contact)+'　'+line),'再試一次　'+next.tip],
        [[entry,'同案再玩，重選目標'],['home','換一個職位']]);
    });
  }
});
const ids=new Set(scenes.map(x=>x.key));
if(ids.size!==scenes.length||scenes.some(x=>x.links.some(([dest])=>!ids.has(dest))))throw Error('Invalid scene graph');
if(process.argv.includes('--json'))process.stdout.write(JSON.stringify(scenes));
else{
  const tag=(key,content)=>'<section class="leaf" id="'+key+'">'+content+'</section>';
  const cards=cases.map((s,i)=>`<a class="case c${i}" href="#case${i}"><span class="art"><span class="portrait p${i}"></span><span class="number">${'壹貳參'[i]}</span></span><span class="paper"><span class="role"><b>${s.suit} ${s.role}</b><small>${s.en}</small></span><strong>${s.title}</strong><span class="hook">${s.hook}</span><span class="open">${s.time}　查看訊息 →</span></span></a>`).join('');
  const home=`<div class="lobby"><div class="title"><div class="ornament"><i></i>職 場 狼 人 殺<i></i></div><h1>人事風暴</h1><p>點選一張職務卡，開始查證。</p></div><div class="deck">${cards}</div><small>翻頁版　·　靜態閱讀，不含配樂及動畫</small></div>`;
  process.stdout.write(scenes.slice(1).map(({key,role,label,title,paragraphs,links})=>
    tag(key,`<div class="sheet"><div class="scene"><span class="portrait p${role}"></span><div><small>${label}</small><h2>${title}</h2></div></div><div class="inside">
    ${paragraphs.map(t=>'<p>'+t+'</p>').join('')}
    <div class="choices">${links.map(([dest,name,hint])=>`<a href="#${dest}" class="${dest==='home'?'link':'say'}"><span><b>${name}</b>${hint||''}</span>→</a>`).join('')}</div></div></div>`)).join('')+tag('home',home));
}
