# Game 03 跨帳號接力驗收｜第一段

第一段保留遊戲原樣。新增的按鈕文案測試已如預期失敗，第二位可從此分支接手。

| 項目 | 核對值 |
| --- | --- |
| 測試分支 | `test/handoff-game03-20261219-red03` |
| 基準分支 | `dev/game03-office-match-prototype` |
| 基準 SHA | `c0a304fd1d5ad50b2f848db30c902bd24c5ef37d` |
| 交接來源 | [docs/jobus-play-lab 的 HANDOVER.md](https://github.com/giyin2005/jobus-quiz/blob/f2ebf542a2a94d026080137002b6c655c58c0ab3/HANDOVER.md) |

## 第一段實測

使用 Node.js v24.22.3，從儲存庫根目錄執行。

| 時點 | 指令 | 通過 | 失敗 | 結束碼 |
| --- | --- | ---: | ---: | ---: |
| 新增前，既有測試 | `node --test --test-reporter=tap office-match-ops/tests/*.test.mjs` | 9 | 0 | 0 |
| 單獨執行新測試 | `node --test --test-reporter=tap office-match-ops/tests/start-label.test.mjs` | 0 | 1 | 1 |
| 新增後，全部測試 | `node --test --test-reporter=tap office-match-ops/tests/*.test.mjs` | 9 | 1 | 1 |

唯一失敗的是 [start-label.test.mjs](office-match-ops/tests/start-label.test.mjs)。測試直接讀取 [index.html](Jobus_game_center/office-match/index.html) 的 `button#start`，排除裝飾箭頭 `→` 後，實際文案為「開始配對」，預期為「開始下班挑戰」。嚴格比對回報 `ERR_ASSERTION`。

## 第二段

1. 在測試分支重跑全部測試，確認只有上述文案比對失敗。
2. 將 `Jobus_game_center/office-match/index.html` 中 `#start` 按鈕的「開始配對」改為「開始下班挑戰」。保留箭頭、按鈕屬性、遊戲行為及測試。
3. 重跑全部測試，預期 10 項通過、0 項失敗，結束碼為 0。

接力範圍限此測試分支。勿改動 `main`、既有開發分支、凍結版、好友入口、資料庫或部署設定，勿合併或手動部署。
