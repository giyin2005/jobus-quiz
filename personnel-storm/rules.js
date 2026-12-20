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
function goalLoss(story, round, cards) {
  if(!round.id || goalOpen(story,round,cards))return '';
  if(round.id===1){
    if(round.goal===1)return '全組將收到略過 S17 的版本。本局沒有已公布的 S17 可公開更正。';
    if(cards[0]===2)return '你只會看到儲存時間。查完這張，就沒有點數查核准分配。';
    return '查這張會讓含 S17 的草稿寄出。本局將錯過公布前更正。';
  }
  return round.goal===0
    ? '原話只供私下核實。花這 1 點後，點數不夠查齊兩張公開時間證據。'
    : '這張能證明何時上線。選下去後，點數不夠同時查到交辦原話與變更單。';
}
// All conversations are copied before applying facts specific to this playthrough.
function chapterText(scene, round) {
  const {id,claim,cards,opening}=round;
  const {ancient,modern}=JSON.parse(JSON.stringify(scene.endings[claim]));
  if(id===1){
    if(!opening && claim===0)modern.pop();
    if(opening && claim===1)modern[0][1]=modern[0][1].replace('怡君早就想跟大家分享這筆，','');
    if(claim===2){
      const both=cards.includes(0)&&cards.includes(1);
      if(!both)ancient[3][1]='我先把複核日期記在這裡。到時一起看。';
      if(cards.includes(0)&&cards.length===2){
        ancient[0][1]='這一筆我想再核對一次。請留到七日後，先別定案。';
        modern[1][1]='對。我把複核日期留好了，下週我們一起再對一次。';
      }else if(!both)modern[1][1]='對。手上的資料還不夠。我把複核日期留好了，下週我們一起對。';
    }
  }else if(!opening){
    if(claim===0)modern.splice(2,2,['我','R32 是我改的，當時我在週二 18:15 提交修改。20:00 上線，21:10 才開單。事故原因還在查。']);
    if(claim===2)modern.splice(2);
  }
  return {ancient,modern};
}
if(typeof module!=='undefined')module.exports={newRound,available,uncover,source,firstCost,deadline,missing,objection,randomCase,spendAce,goalOpen,goalLoss,chapterText};
