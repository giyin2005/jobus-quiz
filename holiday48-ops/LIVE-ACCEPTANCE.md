# Holiday 48 V0.2.2 最終技術驗收

2026-12-17（台北時間）｜**好友內測核心功能線上驗收通過。** 本次只更新 Git 開發分支和 Vercel Preview，沒有合併 main 或正式發布，也沒有寄出邀請。

## 發布基準

| 項目 | 驗證結果 |
|---|---|
| 好友分支 | [dev/holiday48-friends · f0b6a870f4adfe59f7f53805959ce84839d9c944](https://github.com/giyin2005/jobus-quiz/commit/f0b6a870f4adfe59f7f53805959ce84839d9c944) |
| 好友 Preview | [dpl_6BbcYXA4UJYqYJtoiVFstKfREiWm](https://vercel.com/giyin2005s-projects/jobus-quiz/6BbcYXA4UJYqYJtoiVFstKfREiWm)，READY。已核對主機別名、來源分支與完整 SHA。 |
| 免登入連結 | 使用經授權的七天訪客連結，實測由 HTTP 307 轉到 200。到期時間為 2026-12-24 00:54:08（UTC+8）。連結單獨交付，不寫入版本控制。 |
| 隔離驗收 | dev/holiday48-acceptance · 5061eab，部署 dpl_Emrqr3Y6iUgQH82eQ6Q8U4afKvNx。與最終好友版的遊戲 HTML 及 API 完全相同。 |
| 正式站保護 | main 及 Production 保持 5ef011d，部署 dpl_GgXnbnD4N5aj8kYdsC69BaG2wPJS。首頁與原有 17 款遊戲比對無差異。 |
| 雲端 | 原 13 個自訂網域加兩個分支別名共 15 個，規則已套用。使用 Supabase 外掛執行查核及遷移，無須再提供管理憑證。 |

## 線上資料庫及權限

在既有 jobus-analytics（PostgreSQL 17.12）查到原本沒有遊戲統計表或同名物件，套用遷移 20261216164920。每個分支分別使用 Sensitive 設定，僅作用於對應 Preview。沒有使用 Service Role Key。

- h48_private.events 只存事件 UUID、伺服器接收時間、版本、測試旗標及代碼。h48_private.writers 存寫入驗證摘要與是否僅供測試。
- 兩張表的 RLS 均已啟用及強制執行。實查 anon、authenticated 均無私有 schema 使用及資料表讀寫權限。公開函式以呼叫者權限執行，內部函式要求額外驗證，寫入角色不可登入、無超級使用者權限、不可繞過 RLS。
- 每次邏輯事件使用獨立 UUID。重送不重複入庫，相同 UUID 改用另一事件回傳 409。結局完成及稱號使用同一筆 finish 事件，不建立持久玩家 ID。
- 本次查核前後均有與既有 rls_auto_enable 函式相關的兩則安全顧問提醒，未新增此類提醒，亦未修改原有平台函式。後續由專案管理員檢視 [anon 執行權限](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable) 及 [authenticated 執行權限](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable)。

## 瀏覽器及資料庫對帳

直接使用線上 Vercel、Node API、Supabase 及全新未登入的 Chromium 工作階段。測試包含桌面 1280×900、手機觸控模擬 390×844，分別勾選與不勾選統計。沒有使用實體手機。試玩包括開局、選卡、撤銷改選、提前結算、主動投票、重玩、重開、突發事件、完整玩滿 48 小時，確認「行程失蹤人口」與「棉被常駐居民」兩種實際稱號。

| 批次 | 線上結果 |
|---|---|
| 隔離預覽瀏覽器 | 18 個唯一事件，另重送 4 次。SQL 以同批 UUID 核對 18 筆測試，混入好友 0 筆。 |
| 隔離預覽全部代碼 | 29 種事件。同一開局並行送出三次，31 次成功回應只存 29 筆。相同 ID 改碼 409，非法稱號和同意類別不符各 400。 |
| 好友預覽第一輪 | 手機勾選統計情境最後檢查出現斷言失敗。資料庫總數從 47 增加至 65，這 18 筆是測試資料。該輪不列為通過證據。 |
| 好友預覽完整重測 | 驗收腳本改為等待末筆事件及回應。四情境均通過，18 個唯一 ID，另重送 4 次，逐 ID 對帳 18 筆測試且混入好友 0 筆。沒有修改已部署的遊戲或 API。 |
| 實際分享網址 | 不附加測試標記，桌面及手機模擬均載入 V0.2.2、12 張卡、結算並重玩回到 48 小時。未勾選且未點選投票，遊戲自行送出的統計請求為 0。另查 API GET 回傳 405 且 Allow 為 POST。 |

驗收結束時合計 83 筆、83 個不同事件 ID，全部為測試，其中 15 筆投票。好友資料 0 筆。每日摘要計數為零，首卡、稱號及回饋共 26 個分布項目全部為零。數字為驗收時點快照。沒有用未標記的合成事件測試好友統計。

## 後續讀取統計與注意事項

在 [jobus-analytics SQL Editor](https://supabase.com/dashboard/project/fuxgvvdfnbjqpkrnlaww/sql/new) 以授權帳號分別執行 [summary.sql](sql/summary.sql) 及 [breakdown.sql](sql/breakdown.sql)。兩者只讀取排除測試資料的 h48_private.friends_daily。前者為總計、台北日期及版本摘要，後者為首選活動、稱號及主動回饋分布。未同意自動統計者仍可自願投票，故好玩票比例以總票數為分母。事件數不代表獨立玩家數。

1. 訪客連結適用該預覽部署，持有人可免登入，請只交給預定對象。到期或更新部署後需重新確認分享授權。不要直接發送受保護的裸網址或 QA 連結。
2. 仍應抽測實體 iOS 與 Android。對不同 UUID 的重複投票無法做身分層級判斷，未新增裝置指紋。離線過久且有限次重試失敗會漏計。
3. 永久儲存指寫入資料庫，不代表無限期備份。後續確認保留、備份和平台日誌政策。舊 Plus 原始規格及完整交接包仍待補交。
