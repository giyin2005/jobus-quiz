# Holiday 48 V0.2.2 驗收紀錄

2026-12-17（台北）。此頁保留隔離驗收及重現方式。好友版已完成[最終線上驗收](LIVE-ACCEPTANCE.md)，凍結期間遵循 [HANDOVER.md](../HANDOVER.md)。

## 已取得的證據

| 驗收項目 | 結果及範圍 |
|---|---|
| GitHub | 由 3b799ba 建立 dev/holiday48-acceptance，實際推送並讀回遠端版本。 |
| Vercel | 5061eab 的隔離 Preview 為 READY。部署 ID 為 dpl_Emrqr3Y6iUgQH82eQ6Q8U4afKvNx。 |
| API 離線測試 | 29 種代碼、13 種拒收或設定缺漏、錯誤回應、測試範圍強制標記、資料最小化及內容衝突測試通過。使用模擬遠端回應。 |
| SQL 離線測試 | PGlite 隔離 PostgreSQL 通過建表、RLS、角色存取、29 種代碼重送及衝突、測試隔離、摘要、分布和批次對帳。沒有使用線上玩家資料。 |
| 瀏覽器離線測試 | Chromium 桌面 1280×900 及手機觸控模擬 390×844，各測勾選與未勾選，共四種通過。用攔截回應測試失敗與重送，未連線 Supabase。 |
| 玩法路徑 | 開局、選首卡、撤銷後改選、自由安排結算、匿名投票、重試、重玩、重開、突發事件及完整花完 48 小時。核對「行程失蹤人口」及「棉被常駐居民」。 |
| 隱私 | 未勾選時僅主動投票送出一個邏輯事件。重試沿用相同 ID。勾選時每個測試流程為八個邏輯事件。 |

## 隔離分支線上實測

1. 既有 Supabase 專案 jobus-analytics 為 ACTIVE_HEALTHY。遷移後確認 events、writers 兩表啟用且強制 RLS。anon、authenticated 無直接表存取權，寫入角色沒有登入、超級使用者或繞過 RLS 能力。既有 rls_auto_enable 的兩則安全顧問提醒未增加。
2. 使用限時分享連結，從無登入狀態的 Chromium 桌面及手機觸控模擬直接操作線上 V0.2.2，無攔截、無本機資料庫替代。四次流程皆完成，未同意者只送主動票。沒有使用實體手機。
3. 第一批開局 2、首卡 4、結局 4、投票 4、重玩 2、重開 2，共 18 個不同 ID。另重送 4 次，資料庫查詢結果 18 筆、全部為測試、混入好友資料 0 筆，check_qa 通過。
4. 第二批經線上 API 實測 29 個代碼，同一開局並行 3 次，31 次成功回應對應 29 筆唯一記錄。相同 ID 改碼回傳 409，非法結局及同意類別不符回傳 400。兩批合計 47 筆測試記錄，真實好友報表計數為零。

## 重現方法

在專案根目錄執行下列指令。Node 測試需支援原生 fetch 的 Node，瀏覽器測試需 Python Playwright 與 Chromium。

```sh
npm ci --prefix holiday48-ops/tests --ignore-scripts --no-audit
npm test --prefix holiday48-ops/tests
python3 holiday48-ops/tests/browser.py
```

**隔離 Preview 線上模式**須先核對專案、部署 SHA、分支與資料庫 test_only=true，僅在核准的受控環境執行。以秘密管理工具提供 H48_GUEST_URL，路徑限驗收分支的 /holiday48/。不要把授權網址放在命令列。H48_QA_IDS 指向儲存庫以外的全新私有檔案，供核對合成事件。測試不使用登入狀態、不攔截 API，並要求所有回應屬於 test。

```sh
python3 holiday48-ops/tests/browser.py --preview
```

好友分支驗證使用同一腳本的 --friends-test 選項，必須有該分支有效的分享授權。腳本確認測試標記後才操作頁面，若標記遺失立即停止。

預期桌機及手機模擬各兩種同意狀態，合計 18 個不同事件 ID，另重送四次。將該批次 ID 以 UUID 陣列帶入 check_qa.sql，必須得到 18 筆測試資料、0 筆好友資料且 passed=true。另檢查 friends_daily 定義與報表。若出現登入頁、錯誤版本、缺少 scope、403、503、入庫不符或無法查核，維持未通過。驗收完成前不移動原好友分支或發送連結。
