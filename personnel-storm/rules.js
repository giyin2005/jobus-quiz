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
  return card.alternate && round.cards[0] === 2 ? { ...card, ...card.alternate } : card;
}
function deadline(story, round) {
  if (!round.cards.length) return story.stakes;
  return story.later[story.sources[round.cards[0]].first || round.cards.includes(0) && round.id === 2 ? 0 : 1];
}
function missing(story, round, route) {
  const gap = route.pair.find(i => !round.cards.includes(i));
  if (gap !== undefined) {
    if (round.id === 1 && round.cards[0] === 2 && gap === 1)
      return '全組收到的草稿略過 S17，沒有可公開更正的這一筆。';
    return story.sources[gap].need;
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
if (typeof module !== 'undefined') module.exports = {newRound, available, uncover, source, deadline, missing, objection, randomCase};
