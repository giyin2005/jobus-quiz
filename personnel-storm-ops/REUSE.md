# 可沿用的做法與邊界

| 參考 | 採用與新作驗證 | 仍有限制 |
|---|---|---|
| [Game 01 REUSE](https://github.com/giyin2005/jobus-quiz/blob/9b9d634339487ddad46315a1fa5d131c1b09e06a/holiday48-ops/REUSE.md)、同版 TESTS | 手機觸控回歸、免傳資料也能完局。本作以瀏覽器攔看請求數及縮小畫面重走。 | 不接舊 API、不移植同意或邀請資料。 |
| [Game 01 L5 復盤](https://github.com/giyin2005/jobus-quiz/blob/9b9d634339487ddad46315a1fa5d131c1b09e06a/holiday48-ops/V0.3-REFINEMENT.md) | 局內資源用盡仍可繼續、先寫退件反例。試錯後可以修正或暫緩。 | 觸控腳本能走通與玩家能理解分開看。 |
| [Game 03 原型紀錄](https://github.com/giyin2005/jobus-quiz/tree/dev/game03-office-match-prototype/office-match-ops) 與 V0.2 規劃 | 同案再試與換案分開。清空舊證據及承諾，驗證下一局。 | 不沿用好友驗收或 3D 美術。第二局行為要獨立收集。 |
| 本作候選 | cases.schema.json、validate.py 的欄位及時序檢查、check.cjs 的紙上順序矩陣、browser.py 的自動走局。 | 三案各三來源、兩次限制與三個結局是本作範圍。不同案型須重寫驗收預期，尚未抽成共用引擎。 |

原型可直接開啟單檔。重建需 Python 3 與 jsonschema。測試另需 Node.js、Python Playwright、Chromium，錄影需 FFmpeg。版本不明、缺欄、錯誤索引、路徑衝突時停止建置並保留上次的 HTML。未提供舊版存檔，沒有跨版移轉。事件資料來源是使用者提供的《職場狼人殺劇本集》及核准修訂稿，角色造型參考職客原牌。三張原創圖由本次圖像生成，WebP 保留完整構圖，以 CSS 取景。圖片授權與公開商用審查留到上架前。無第三方執行期服務。
