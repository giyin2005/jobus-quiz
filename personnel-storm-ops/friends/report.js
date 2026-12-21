const playtestSchema = 'personnel-storm-r8-friends/1';
const playtestStages = {
  intro:'現代開場', thought:'看看疑點', goals:'選本局目標', travel:'穿越', arrive:'古代交接',
  office:'夜間查證', meeting:'選古代處置', present:'準備證據', cross:'最後一問', confirm:'確認處置',
  resolve:'當場處置', epilogue:'會後反應', return:'回到現代', dispatch:'確認現代送件',
  receipt:'送件回條', reply:'現代後續', morning:'隔日早晨', end:'結算'
};
const playtestCases = ['裁撤名單','年關前夕','試用期最後一週'];
const playtestEndings = [
  ['三個人的明天','守口如瓶','還沒蓋下的章'],
  ['業績悄悄改回','更正寫進紀錄','一筆業績待確認'],
  ['紀錄補上 70 分鐘','前輩出面說明','書面說明已收件']
];
const playtestReportLimit = 100;
function parsePlaytestReport(value) {
  if (value?.format !== playtestSchema || typeof value.sample !== 'string' ||
      !/^[0-9a-f]{32}$/.test(value.sample) || !Number.isSafeInteger(value.revision) || value.revision < 0 ||
      !Array.isArray(value.rounds) || value.rounds.length > playtestReportLimit) return null;
  const rounds = [];
  for (const row of value.rounds) {
    if (!row || ![0,1,2].includes(row.case) || ![0,1].includes(row.opening) ||
        (row.case === 0 && row.opening !== 0) || !Object.hasOwn(playtestStages,row.stage) ||
        ![null,0,1].includes(row.goal) || ![null,0,1,2].includes(row.ending) ||
        !Array.isArray(row.evidence) || row.evidence.length > 2 ||
        new Set(row.evidence).size !== row.evidence.length ||
        row.evidence.some(i => ![0,1,2].includes(i)) ||
        (row.stage === 'end') !== (row.ending !== null) ||
        (row.ending !== null && row.goal === null)) return null;
    rounds.push({case:row.case, opening:row.opening, stage:row.stage, goal:row.goal,
      evidence:[...row.evidence], ending:row.ending});
  }
  return {format:playtestSchema,sample:value.sample,revision:value.revision,rounds};
}
