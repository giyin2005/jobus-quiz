# 共用技術與來源核對

**V0.2 更新**　沿用遊戲內的滑動、表情、音訊、匿名同意與純函式規則。新增 [本機進度](../Jobus_game_center/office-match/progress.mjs) 與 [重玩測試](tests/replay.py)，目前只供 Game 03，未動共用引擎與其他遊戲。

**盤點於 2026-12-17。** 依據 GitHub 遠端各分支、凍結標籤解除參照結果、可存取的工作區與專案文件。

| 基準 | SHA 或結論 |
| --- | --- |
| main | `5ef011dfd5e18c22f447844dad87ae122de874b5`。新分支從這個提交分出 |
| docs/jobus-play-lab | `d1dc50604b6e13e3f34fed09f3d5b32b4b0a2604` |
| dev/game-02 | 盤點時與文件分支同一提交，未見 Game 02 獨立程式、資產或可匯入的共用引擎 |
| dev/holiday48-friends 與 holiday48-v0.2.2-friends | `f0b6a870f4adfe59f7f53805959ce84839d9c944` |
| dev/holiday48-acceptance | `4d48158f490c983a4d2f847c56f5cbc7f04266c6` |
| 文件分支 Jobus_game_center | `b1e44947df489c04c0de175dda6bd93a8f0ab489`，與凍結規格一致 |
| Game 03 遊戲目錄 | `bcec21ad7c52ab9d55a67693540e6c6ad767269b`，對應通過測試的 84eea77，另有獨立統計函式 |

已核讀 [HANDOVER.md](https://github.com/giyin2005/jobus-quiz/blob/d1dc50604b6e13e3f34fed09f3d5b32b4b0a2604/HANDOVER.md)、[歷史索引](https://github.com/giyin2005/jobus-quiz/blob/d1dc50604b6e13e3f34fed09f3d5b32b4b0a2604/holiday48-ops/history/PLUS-INDEX.md)、[待補清單](https://github.com/giyin2005/jobus-quiz/blob/d1dc50604b6e13e3f34fed09f3d5b32b4b0a2604/holiday48-ops/PLUS-GAPS.md) 與 [Holiday 48 技術文件](https://github.com/giyin2005/jobus-quiz/tree/d1dc50604b6e13e3f34fed09f3d5b32b4b0a2604/holiday48-ops)中的 SPEC、REUSE 及維運、設定、測試相關章節。

**原文缺口**　可讀分支、Git 追蹤檔案歷史、工作區及可搜尋頁面未取得 MASTER_BLUEPRINT V1.0 或 MASTER_PROMPT.md 原件。歷史索引所列 703 bytes 是 Holiday 48 早期提示詞，原件留在另存的 Plus 備份。長版指令仍列待補。本次以負責人 Game 03 V0.1 指令為產品基準。沒有推定缺失文件的內容，也沒有推定其他工作環境的開發狀態。

## 直接沿用與保留獨立的部分

- 沿用現有遊戲中心的靜態子目錄慣例、原生前端、Preview 與正式站分流、實機與模擬分列、先驗證再部署及同意前零統計的做法。
- 既有事件傳輸與 SQL 綁定 Holiday 48 的代碼、資料表與分支。沒有複製既有程式、遊戲資產、API、密鑰、統計、好友連結或資料庫政策。
- 本作的渲染圖、表情座標、名稱、台詞、狀態效果、角色關係和結局規則獨立維護。執行期所需的 22 張角色圖、兩張裝飾圖與兩張 SVG 已隨遊戲附上。原型交付不含可編輯 Blender 工程。

## 等下一款有同樣需求時再抽取

| 候選 | 已存在的位置 | 抽取前要確認 |
| --- | --- | --- |
| 方向判定、鎖定與取消 | engine.mjs 的 gesture、app.mjs 指標事件 | 另一款遊戲的方向、門檻、瀏覽器邊緣手勢和輔助輸入 |
| 洗牌、可注入亂數、事件佇列 | begin、choose | 各遊戲局長、不重複規則、結束條件、插入上限 |
| JSON 檢查 | validate | 欄位契約、錯誤訊息、跨遊戲版本相容性 |
| 圖片備援、表情、音效 | checkArt、faces.mjs、audio.mjs | 素材權利、不同座標系統、背景分頁與靜音 |
| 瀏覽器驗收 | tests/browser.py、tests/small.py | 抽出測試輸入與尺寸，獨立保留每款的選擇器及預期結果 |

本輪沒有建立共用套件。檢查修改範圍可在儲存庫根目錄執行下列指令。最後一行應為空。

```sh
git rev-parse HEAD:Jobus_game_center/office-match
git diff --name-only 5ef011dfd5e18c22f447844dad87ae122de874b5 HEAD -- . ':(exclude)Jobus_game_center/office-match/**' ':(exclude)Jobus_game_center/api/office-match.js' ':(exclude)office-match-ops/**'
```
