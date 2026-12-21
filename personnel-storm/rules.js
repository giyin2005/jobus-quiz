// The case files use source indexes. Slot order is chosen by the player.
function newRound(id, goal = 0) {
  return { id, goal, cards: [], selected: [], sealed: [], claim: null };
}
function available(story, round, i) {
  return !!story.sources[i] && round.cards.length < 2 && !round.cards.includes(i)
    && (!story.sources[i].first || !round.cards.length);
}
function uncover(story, round, i) {
  if (!available(story, round, i)) return false;
  round.cards.push(i);
  return true;
}
function source(story, round, i) {
  const card = story.sources[i];
  return card.alternate && round.cards[0] === card.alternate.after ? { ...card, ...card.alternate } : card;
}
// Show the consequence while the first source can still be changed.
function firstCost(story, round, index, ace=false) {
  const item=story.sources[index];
  if(round.id===0 && item.first && round.goal===0){
    const choice=ace?'留住書吏會占一輪，':'留住書吏後只剩 1 個查證點，';
    return choice+'今晚無法把兩份公卷都查完。'+item.cost;
  }
  if(!item.first && story.sources.some(card=>card.first)){
    const loss=round.id===0?'確認後書吏就會交班，這局無法再問他。':story.later[1];
    return item.cost+' '+loss;
  }
  return item.cost;
}
function deadline(story, round) {
  if (!round.cards.length) return story.stakes;
  return story.later[round.cards.includes(story.deadlineSource) ? 0 : 1];
}
function missing(story, round, route) {
  const gap = route.pair.find(i => !round.cards.includes(i));
  if (gap !== undefined) {
    return source(story, round, gap).need;
  }
  return '';
}
function objection(story, round) {
  const { claim, selected, sealed, cards } = round;
  if (claim === 2) return '';
  for (const i of selected) {
    if (!cards.includes(i)) return '這張資料還沒查證，無法引用。';
    const recipient = story.sources[i].private;
    if (recipient && !sealed.includes(i)) return '這份原訊息不能公開。請改成私交' + recipient + '，或把這張牌收回。';
  }
  if (claim === 3) return story.rebuke;
  const route = story.routes[claim];
  const gap = missing(story, round, route);
  if (gap) return gap;
  if (!route.pair.every(i => selected.includes(i))) return '還沒把兩張證據都放上桌。點一下手裡的資料，再試一次。';
  return '';
}
function randomCase(played, count) {
  const all = Array.from({ length: count }, (_, i) => i);
  const pending = all.filter(i => !played.has(i));
  const pool = pending.length ? pending : all;
  return pool[Math.floor(Math.random() * pool.length)];
}
// The helper never chooses evidence. Commit both legal picks atomically in time order.
function spendAce(story, round, order) {
  if(round.cards.length || round.ace || order.length!==2) return false;
  const draft = newRound(round.id,round.goal);
  if(!order.every(i=>Number.isInteger(i) && uncover(story,draft,i))) return false;
  round.ace = true;
  round.cards = draft.cards;
  return true;
}
// Use the same valid evidence orders for one-at-a-time and ace previews.
function goalOpen(story, round, cards) {
  const pair=story.routes[round.goal].pair;
  return cards.every(i=>pair.includes(i)) &&
    (!cards.length || !pair.some(i=>story.sources[i].first && i!==cards[0]));
}
// A confirmation costs the whole pending order. Warn only on the first lost option.
function goalLoss(story, round, cards) {
  if(!goalOpen(story,round,round.cards) || goalOpen(story,round,cards))return '';
  const both=cards.length-round.cards.length===2;
  if(!round.id){
    if(!round.goal)return '本局無法在會後更正名單。';
    return cards[0]===0?'缺了受理簿，這局無法保密追查交辦。':'書吏交班後，這局無法保密追查交辦。';
  }
  if(round.id===1){
    if(round.goal===1)return '各房拿到的抄本會略過這一筆，便沒有傳錯的那一頁可當眾訂正。';
    if(cards[0]===2)return '只能查到謄錄時辰。點數用完，就查不到分功頁了。';
    return '各房就會收到城南這一筆。這局來不及在傳出前改好。';
  }
  if(both)return '這兩份查完，'+(round.goal?'無法再私下核對吩咐與公文。':'便湊不齊日誌和公文。');
  if(cards.length===2 && !cards.includes(2))return '用完這一點就查不到修繕公文，無法核對'+(round.goal?'交辦。':'先後。');
  if(round.goal===0)return cards.length===1?'私下的話不能呈堂。花下這一點，便湊不齊日誌和公文。':'用完這一點，就查不到另一份公卷了。';
  return cards.length===1?'查了日誌，剩下的點數不夠同時問匠師、查公文。':'用完這一點，就沒法再問匠師了。';
}
const handCode=cards=>cards.slice().sort().join('')||'none';
function recordFor(scene,round,i){
  if(!round.cards.includes(i))return null;
  const file=scene.records[i];
  return round.id===1 && round.cards[0]===2 && i===1?file.alternate:file;
}
function routeGap(story,round,i){
  if(i===2)return '';
  if(round.id===1){
    if(!i && round.cards[0]!==2)return '全組已收到青禾百貨這筆，錯過公布前更正。';
    if(i && round.cards[0]===2)return '全組收到的版本略過青禾百貨，沒有這筆可公開更正。';
  }
  return missing(story,round,story.routes[i]);
}
const needsRecipient=(id,claim)=>id===1?claim===0:claim===1;
// A held copy is corrected in the accounts office, before public circulation.
function venue(story,round){
  return round.id===1 && round.cards[0]===2?'商號 · 帳房':story.meeting;
}
function hearingGap(story,round,i){
  if(!routeGap(story,round,i))return '';
  if(round.id===1){
    if(!i && round.cards[0]!==2)return '城南已傳到各房，錯過傳閱前更正的時機。';
    if(i && round.cards[0]===2)return '各房的抄本略過了城南，沒有傳錯的名字可當眾訂正。';
  }
  return '還缺'+story.routes[i].pair.filter(n=>!round.cards.includes(n)).map(n=>story.sources[n].label).join('和')+'。';
}
function chapterText(scene,round){
  const {id,claim,opening}=round;
  const {ancient,modern,after}=JSON.parse(JSON.stringify(scene.endings[claim]));
  if(id===1){
    if(!opening && claim!==1)modern.pop();
    if(claim===1){
      if(opening)modern[0][1]='能讓她接著說嗎？';
      else modern.splice(1,1);
    }
  }else if(!opening){
    if(claim===0)modern[1]=['我・已送出摘要','是我改的，當時是週二 18:15 提交。20:00 上線，21:10 才開單。事故原因仍待查。'];
    if(claim===1)modern.pop();
    if(claim===2)modern.splice(1);
  }
  return {ancient,modern,after:after[opening]};
}
// A preview projects the hand at the hearing. No action here changes the chosen goal.
function guidance(story,scene,round,phase='desk'){
  const {id,cards,goal}=round;
  const open=phase==='desk' && cards.length<2;
  const viable=i=>open ? goalOpen(story,{...round,goal:i},cards)
    : story.routes[i].pair.every(n=>cards.includes(n));
  const lost=!viable(goal);
  const option=!lost?goal:viable(1-goal)?1-goal:2;
  let text='';
  if(open){
    if(lost)text=scene.lostFirst[cards[0]];

  }else{
    text=scene.options[option];
    if(option===2){
      if(!id && cards.length===2)text='缺少受理簿，無法證明三人的辦案數。'+text;
      if(id===1 && cards.includes(0))text='只知核准歸屬。先說明分功頁，傳閱的名字仍待核對。';
      if(id===1 && cards.length===2)text='抄本只剩謄錄時辰，缺核章分功頁。'+text;
      if(id===2 && cards.includes(2))text='缺開閘日誌。可先說明首次立文的時辰。';
      if(id===2 && cards.includes(0))text+='封袋放案邊，不公開。';
    }
  }
  return {lost,option,text};
}
if(typeof module!=='undefined')module.exports={venue,hearingGap,guidance,newRound,available,uncover,source,firstCost,deadline,missing,objection,randomCase,spendAce,goalOpen,goalLoss,chapterText,handCode,recordFor,routeGap,needsRecipient};
