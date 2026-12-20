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
if(typeof module!=='undefined')module.exports={newRound,available,uncover,source,firstCost,deadline,missing,objection,randomCase,spendAce};
