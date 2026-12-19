# Jobus Play Lab 交接

## 所有遊戲開發與改版（Astra 與 Codex）

從 GitHub `giyin2005/jobus-quiz` 的 `docs/jobus-play-lab` 最新提交開始，即使遊戲分支沒有本文也要依[交接入口](HANDOVER.md)執行。所有新作、改版及精修須遵守[開發與精修流程](docs/play-lab/REFINEMENT_PROTOCOL.md)及[驗收與退件標準](docs/play-lab/QUALITY_GATE.md)。先讀[設計指導藍圖](docs/play-lab/GAME_DESIGN_BLUEPRINT.md)、[學習紀錄](docs/play-lab/LEARNING_LOG.md)、作品企劃、可追溯的決策及相關 REUSE、TESTS 與復盤。歷史 Plus 原型指令僅供追溯。

改程式前須核對基準與核准範圍，追溯核心玩法約束，走完受影響的流程，並依設計先寫可判定成敗的驗收條件。必要條件失敗即標 FAIL，修正後重驗。自動化結果須搭配指定版本的操作證據與體驗審查。L5 須做根因分析並由未參與方案撰寫或實作的審查者做反方審查。負責人保留的設計確認、超範圍變更及發布，均須取得明確核准。

新作另依[啟動規則](docs/play-lab/NEW_GAME_START.md)驗 BRIEF，執行 start、finish、published 三次檢查，保留輸出及人工核對證據。遊戲開發使用獨立候選分支。缺必要來源標 BLOCKED，未回歸、未回寫或未重讀不得結案。不改 main、正式站、既有 17 款、凍結版、資料庫安全政策或部署設定。

## 好友內測

處理好友內測前，先讀 [內測手冊](https://github.com/giyin2005/jobus-playtest/blob/main/README.md) 和 [Game 01、03 復盤與驗收紀錄](https://github.com/giyin2005/jobus-playtest/blob/main/docs/friends-retrospective.md)。遊戲登記、固定網址、邀請期限及發布檢查以內測庫為準。兩份文件都需要該庫的讀取權限。

- 在 `jobus-playtest` 處理好友入口與部署。這個文件分支的 [HANDOVER.md](HANDOVER.md) 保留 Holiday 48 舊版 Preview 的驗收歷史。
- 公開文件和自動測試只使用固定網址與假錯碼。請勿記錄邀請碼、金鑰或訪客授權網址。驗收時先核對部署，分開記錄匿名檢查、正確碼流程和實體手機結果。
