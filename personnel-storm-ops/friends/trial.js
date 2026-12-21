function createPlaytest(gameRoot) {
  const storageKey = 'personnel-storm-friends-r8-v1';
  let report = null;
  let activeRound = null;
  let canPersist = true;
  try {
    report = parsePlaytestReport(JSON.parse(localStorage.getItem(storageKey)));
  } catch {
    canPersist = false;
  }

  gameRoot.insertAdjacentHTML('beforebegin', `
    <style>
      #storm-test{max-width:1060px;margin:auto;padding:6px 12px;box-sizing:border-box;color:#fff1cf;
        background:#153632;font:14px/1.5 system-ui,sans-serif}
      #storm-test>div{display:flex;align-items:center;justify-content:space-between;gap:8px}
      #storm-test button{background:#254c44;color:#fff1cf;border:1px solid #c4a971;border-radius:7px;
        min-height:44px;padding:6px 10px;font:inherit;cursor:pointer}
      #storm-test button:disabled{opacity:.5;cursor:default}
      #storm-test dialog{box-sizing:border-box;max-width:min(460px,calc(100% - 26px));border:1px solid #c4a971;
        border-radius:12px;background:#fbf4e4;color:#252a24;font:16px/1.65 system-ui,sans-serif;padding:16px}
      #storm-test dialog::backdrop{background:#0a1919bc}
      #storm-test h2{font-size:20px;margin:0}
      #storm-test p{margin:.6em 0}
      #storm-test form{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
    </style>
    <section id="storm-test" aria-label="好友內測">
      <div><span>好友內測</span><button type="button" id="storm-test-settings"></button></div>
      <dialog aria-labelledby="storm-test-title">
        <h2 id="storm-test-title">匿名試玩統計</h2>
        <p>開啟後，從下一次選職務開始記錄案件、開場、目標、查證順序、最後畫面、結局及重玩。資料只存在這個瀏覽器。你可以自行匯出 JSON 交給邀請你的人。</p>
        <p>遊戲不蒐集姓名、聯絡資料、IP、裝置資訊、精確時間或自由輸入。試玩代號由瀏覽器隨機產生，用來合併同一份試玩的多次匯出。</p>
        <p id="storm-test-status" role="status"></p>
        <form method="dialog">
          <button type="button" id="storm-test-enable">同意並開始記錄</button>
          <button type="button" id="storm-test-export">匯出匿名紀錄</button>
          <button type="button" id="storm-test-stop">停止並清除本機紀錄</button>
          <button value="close" id="storm-test-close">關閉</button>
        </form>
      </dialog>
    </section>
  `);
  const panel = document.getElementById('storm-test');
  const dialog = panel.querySelector('dialog');
  const settings = panel.querySelector('#storm-test-settings');
  const enable = panel.querySelector('#storm-test-enable');
  const download = panel.querySelector('#storm-test-export');
  const stop = panel.querySelector('#storm-test-stop');
  const status = panel.querySelector('#storm-test-status');

  function render() {
    settings.textContent = report ? '匿名統計 · 匯出' : '匿名統計 · 未開啟';
    enable.hidden = Boolean(report);
    download.hidden = stop.hidden = !report;
    download.disabled = !report?.rounds.length;
    let message = '統計預設關閉，你也可以直接玩。';
    if (report) {
      const finished = report.rounds.filter(row => row.ending !== null).length;
      message = '已記錄 ' + report.rounds.length + ' 局，' + finished + ' 局已結算。';
      if (report.rounds.length >= playtestReportLimit) message += ' 已達本輪記錄上限。';
      if (!canPersist) message += ' 這個瀏覽器限制儲存，關閉頁面前請先匯出。';
    }
    status.textContent = message;
  }

  function save() {
    report.revision++;
    try {
      localStorage.setItem(storageKey, JSON.stringify(report));
      canPersist = true;
    } catch {
      canPersist = false;
    }
    render();
  }

  settings.onclick = () => {
    render();
    dialog.showModal();
  };
  enable.onclick = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    const sample = Array.from(bytes, byte => byte.toString(16).padStart(2,'0')).join('');
    report = {format:playtestSchema,sample,revision:0,rounds:[]};
    save();
    dialog.close();
  };
  stop.onclick = () => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      status.textContent = '瀏覽器未能清除儲存。已停止記錄，可在瀏覽器清除這個網站的資料。';
      report = null;
      activeRound = null;
      settings.textContent = '匿名統計 · 未開啟';
      download.hidden = stop.hidden = true;
      enable.hidden = false;
      return;
    }
    report = null;
    activeRound = null;
    render();
  };
  download.onclick = () => {
    if (!report?.rounds.length) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = '人事風暴-R8-匿名試玩-' + report.sample.slice(0,8) + '.json';
    dialog.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  };

  render();
  return {
    begin(round) {
      activeRound = null;
      if (!report || report.rounds.length >= playtestReportLimit) return;
      activeRound = {case:round.id,opening:round.opening,stage:'intro',goal:null,evidence:[],ending:null};
      report.rounds.push(activeRound);
      save();
    },
    scene(view,round) {
      if (view === 'home') activeRound = null;
      if (!activeRound || !round || !Object.hasOwn(playtestStages,view)) return;
      activeRound.stage = view;
      activeRound.goal = round.goalChosen ? round.goal : null;
      activeRound.evidence = [...round.cards];
      if (view === 'end') {
        activeRound.ending = round.claim;
        activeRound = null;
      }
      save();
    }
  };
}
let trial;
try {
  trial = createPlaytest(root);
} catch (error) {
  // The game remains playable when a browser disables the statistics UI.
  trial = {begin(){},scene(){}};
  console.warn('試玩統計無法初始化',error.name);
}
