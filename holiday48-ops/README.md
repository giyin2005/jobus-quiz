# Holiday 48｜服務設定與復原參考

請先讀 [HANDOVER.md](../HANDOVER.md)。V0.2.2 已凍結於好友分支 f0b6a87，詳見[線上驗收](LIVE-ACCEPTANCE.md)及[部署與重新授權](OPERATIONS.md)。下列設定供查核和經授權的事故復原參考。

- [開發規格與版本紀錄](SPEC.md)
- [測試紀錄與通過條件](TESTS.md)
- [每日摘要及全部統計](sql/summary.sql)
- [首卡、結局與回饋分布](sql/breakdown.sql)

## 目前線上狀態

2026-12-17 已在既有 jobus-analytics 套用遷移 `20261216164920`。兩條 Preview 分支均使用各自的敏感環境變數及寫入摘要。請勿重建資料庫、重跑建表或覆蓋憑證。兩張表均強制啟用 RLS，匿名及一般登入角色均無直接讀寫權。公開 RPC 使用呼叫者權限，私有寫入函式採不可登入且不可繞過 RLS 的專用角色。

## 接手與復原順序

1. 核對凍結標籤與好友分支。執行 `git diff --name-only 3b799ba holiday48-v0.2.2-friends` 應僅有 Holiday 48 網頁、專用 API 和本目錄。不要把 main 或文件分支當作好友版。
2. 在既有 jobus-analytics 核對組織、專案、遷移及結構。以 [001_holiday48.sql](sql/001_holiday48.sql) 作為已套用的定義參考，遇到差異先確認原因，勿重跑。不要將 h48_private 或 h48_ingest 加入 Data API 暴露的 schema。
3. 在 [check_access.sql](sql/check_access.sql) 檢查表權限、函式所有者與 RLS。檢閱實際政策和 default privileges，確保 anon 與 authenticated 皆不能直接讀寫兩張表。只有 anon 需要透過發佈金鑰呼叫寫入函式，還必須持有伺服器專用驗證值。確認 Data API 已啟用且 public RPC 可用。
4. 僅在 Vercel Preview 的指定 Git 分支配置下表三個名稱，不得設定 Production 或提交任何實值。先完成驗收分支，再考慮好友分支。每一分支使用**獨立**的隨機寫入憑證。Vercel 設定更新後需部署新 Preview 才會生效。
5. 在受控環境產生 32 個密碼學隨機位元組，轉為 64 字元小寫十六進位字串，存至分支限定的 Sensitive 環境變數。只把該字串 UTF-8 位元組的 SHA-256 摘要以 bytea 參數寫至 h48_private.writers.digest。驗收分支必須設 test_only 為 true。若只有密文而無可確認的摘要，應由授權人員輪替專用憑證，不可讀取或輸出舊值。不得使用 Service Role Key。已設定的分支憑證不可重複建立。
6. 照 [測試紀錄](TESTS.md) 驗證受保護的 Preview、實際未登入分享體驗及 SQL 入庫。完成隔離驗收才可將候選版更新到原好友開發分支。先確認該分支仍與基準相容，禁止強制覆寫。好友分支需要獨立憑證及 test_only=false 的對應摘要。再以標記測試的請求確認好友版資料仍然隔離。不得合併 main 或執行 Production 部署。

| 分支限定名稱 | 用途 |
|---|---|
| H48_SUPABASE_URL | 既有專案的 HTTPS Supabase 根網址，不加結尾斜線 |
| H48_PUBLISHABLE_KEY | 同一專案的 publishable 類型金鑰，用於 Data API |
| H48_INGEST_SECRET | 專供 Vercel Node 函式送往 RPC，分支各自獨立，勿交給瀏覽器 |

## 如何讀報表

七天結案請用[本輪限定查詢](ANALYSIS.md)。以下說明僅適用於上方的每日摘要及全期分布，請在已授權的 jobus-analytics SQL Editor 開啟。查詢需具有私有 schema 讀權，玩家無法讀取。摘要首列為總計，其餘按台北日與版本分組。重玩和重開均代表新局。回饋不要求同意自動統計，所以好玩票佔比的分母是全部有效票。結局分布的分母是完成事件，首卡分布的分母是選過卡的事件。沒有資料時比例為 NULL。

報表固定讀取 h48_private.friends_daily，不含任何 is_test=true 資料。禁止把驗收數字或執行日誌當作真實好友結果。可按 [check_qa.sql](sql/check_qa.sql) 對帳獨立測試批次。沒有持久玩家或局別識別碼，所以不能推斷獨立玩家人數、留存率或個別玩家路徑。

## 停用和復原

若寫入異常，停用相應寫入授權並保留資料供核對。只對受影響的 Preview 回復前一個已核對版本，勿變更正式站、清空資料表或撤銷其他服務的權限。

**2026-12-17 交接更新。** 原始規格、703 bytes 的 MASTER_PROMPT、歷次測試、版歷與可辨識底稿已隨交接包驗收。見[歷史文件索引](history/PLUS-INDEX.md)與[待補清單](PLUS-GAPS.md)。舊日誌工具只供考證，復原仍依本頁的 V0.2.2 設定。
