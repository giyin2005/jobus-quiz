# Holiday 48｜凍結、技術架構與營運

[回到 HANDOVER](../HANDOVER.md) · 有效期間以 [Vercel 好友部署](https://vercel.com/giyin2005s-projects/jobus-quiz/6BbcYXA4UJYqYJtoiVFstKfREiWm) 的分享設定為準。

## 已驗收的程式與資料流

| 層次 | 實作及依賴 | 驗收時確認的行為 |
|---|---|---|
| 靜態頁面 | [holiday48/index.html](../Jobus_game_center/holiday48/index.html) 位於 `Jobus_game_center`。原生 HTML、CSS、JavaScript、Canvas、Web Audio | 48 小時、4 個狀態、12 張卡、每三次安排若仍有時間且剩餘事件可用就觸發一次，每局最多四次、11 種稱號。可撤銷、提前結算或正常用完時間。音訊失敗仍可玩 |
| 瀏覽器 | `makeEvent`、`postEvent`、`recordOnce`、`feedbackPanel` | 同意後才產生自動統計，投票獨立。每個邏輯事件一個 UUID v4，重送沿用。無玩家識別碼 |
| 入口 | [api/holiday48.js](../Jobus_game_center/api/holiday48.js)，Vercel Node Function | 同源 JSON POST。驗收分支強制 test，好友分支允許標記測試。非 Preview 或非兩條指定分支回 404 |
| 存取控制 | Supabase Data API → `public.h48_record_v1` → `h48_ingest.record_v1` | 公開入口為 invoker，私有函式使用固定空搜尋路徑與受限角色。伺服器驗證值與資料庫摘要相符才可新增 |
| 寫入 | `h48_private.events` | UUID 主鍵防重送。相同內容重送視為成功，不一致回 409。無法確認資料庫提交回 503 |
| 分析 | `h48_private.friends_daily` 與[七天查詢](ANALYSIS.md) | 每日檢視表按台北日、版本、代碼彙總。七天查詢直接依伺服器收件時間切窗。兩者均排除測試 |

**還原依據。** 凍結標籤和驗收分支的整個 `Jobus_game_center` Git tree 應為 `b1e44947df489c04c0de175dda6bd93a8f0ab489`。可用 `git rev-parse holiday48-v0.2.2-friends:Jobus_game_center` 比對。以下 SHA-256 是原始檔雜湊，部署身分仍以 Git SHA 為準。

| 原始檔 | SHA-256 |
|---|---|
| holiday48/index.html | `91bc941c57dfdc5361fa1c3937c60bd7b6dc53f60913de21e33439331ec6df74` |
| api/holiday48.js | `fc7ec3c0676c581e7e90d0956f7244e1d98e7408185896de90524bb63e266bc7` |

### 資料字典與權限

| 物件 | 欄位或權限 |
|---|---|
| events | `event_id uuid` 主鍵、`received_at timestamptz` 伺服器時間、`version text` 預設 0.2.2、`is_test boolean` 預設 true、`code text` 限定 29 個值。所有欄位不得為空 |
| writers | `digest bytea` 為 32 位元組摘要主鍵，`test_only boolean` 預設 true。驗收與好友分支各一筆。不要匯出表內容 |
| h48_rpc_writer | 不可登入、不可繞過 RLS。能查寫入授權摘要與去重必要欄位，僅能新增事件 ID、代碼及測試標記，無更新或刪除權 |
| anon / authenticated | 均無直接表讀寫權。只有 anon 有應用 RPC 執行權，仍須通過伺服器驗證。兩表皆強制 RLS |
| friends_daily | 呼叫者權限檢視表。輸出 day、version、code、events。報表只從有權查詢的管理環境執行 |

可查 [SQL 定義](sql/001_holiday48.sql)、[事件契約](SPEC.md)及[測試報告](LIVE-ACCEPTANCE.md)。**版本欄位由資料庫預設值填入**，未來另開版本前要先確認版本標記及舊 Preview 並存的寫入歸屬，避免把新舊事件混算。不要在本階段變更結構。

## 雲端與部署對照

- Vercel 由 GitHub 提交建立 Preview。儲存庫內的應用程式目錄為 `Jobus_game_center`，已在線上確認對外路徑 `/holiday48/` 與 `/api/holiday48`。部署查詢沒有回傳 Root Directory 欄位。若需復原，先到 Project Settings → Build and Deployment 查明 Root Directory 與建置設定，不要為了驗證推測而修改專案。
- Codex Cloud 當時的網路規則有 15 個主機。原 13 個為 air-quality-api.open-meteo.com、api.dicebear.com、api.open-meteo.com、archive-api.open-meteo.com、cdn.tailwindcss.com、cdnjs.cloudflare.com、fonts.googleapis.com、fonts.gstatic.com、geocoding-api.open-meteo.com、images.unsplash.com、nominatim.openstreetmap.org、prediction-game-api.giyin2005.workers.dev、unpkg.com。另兩個為驗收和好友分支別名，經 Vercel 管理頁核對。這是整個工作區的清單，沒有要求每款遊戲載入這些服務。GitHub 以所選儲存庫的 HTTPS Git 操作，資料庫與部署由已授權外掛查核。
- 先前雲端啟動檢查中，3000 埠未自動監聽。手動開靜態服務可核對首頁與 17 個舊頁，預設 checkout 的好友路徑曾回 404。新實例和休眠恢復後的自動啟動均待獨立驗證。先查分支、工作目錄和埠，再查頁面版本。只有符合指定 Preview 分支條件的 Node API 才預期 GET 回 405 且 Allow 為 POST。勿把私人設定複製到本機或將 API 原始碼當靜態網站提供。
- [最終驗收](LIVE-ACCEPTANCE.md)記錄的是 Vercel 線上結果。雲端工作目錄和本機埠狀態不會決定好友能否打開該 Preview。

## 重新授權與到期處理

本輪授權自 2026-12-17 01:20:42 起至 **2026-12-24 01:20:42 台北時間**止，對應 UTC 2026-12-16 17:20:42 至 2026-12-23 17:20:42。原授權已在 iPhone 實機驗收通過後換發。到期影響該分享授權，並不刪除部署或歷史資料。不要假定已開啟的分頁或行動裝置快取會同時失效。

1. **先區分連線與訪客授權。** Business 工作區的「設定 → 外掛程式／Apps」檢查 GitHub、Vercel、Supabase。確認目前對話真的能讀取目標資源。Codex Cloud 的「設定 → Environments → jobus-quiz」核對現有網路規則是否套用到執行中實例；保存新版本後仍要確認實例觀測結果。當前允許 13 個既有資源主機及兩個分支預覽主機。可在 Vercel 後台比對主機名稱，無需取得分享參數。
2. **只需延長試玩時，保留相同部署。** 確認負責人同意新期限與接收範圍後，開啟 Vercel → giyin2005s-projects → jobus-quiz → Deployments，篩選 Preview 與 dev/holiday48-friends。核對 SHA、READY、部署 ID 及好友分支別名，排除驗收分支與 Production。
3. **查看或重建限時授權。** 在對應 Preview 的 Share 管理分享連結，確認有效期。如果 UI 沒有指定期限選項，可由具權限者使用 Vercel 的 `patch_url_protection_bypass`，只操作已核對的好友別名 ID，七天 TTL 為 604800 秒；不可省略 TTL。若回 409 protection_bypass_conflict，表示該別名已有分享連結。先核對現有授權和替換範圍，獲授權後可在同一請求撤銷舊連結並重新生成，指定七天 TTL，讀回生效與到期時間。舊網址將無法建立新的訪客工作階段。一般臨時擷取工具可能只建立 23 小時連結。不要選擇全站公開。若疑似外洩，撤銷受影響的單一分享授權，記錄影響，重新確認收件範圍。
4. **驗證正常入口。** 保留平台的授權參數與遊戲路徑 `/holiday48/`。透過 LINE 時保留完整分享參數並附加 `openExternalBrowser=1`，請求交給外部瀏覽器開啟。只複製原始訊息內的完整網址。重新導向後網址列會移除授權參數，若未保留第一方 Cookie 也可能轉往登入頁。用全新未登入瀏覽器開啟，確認 V0.2.2、12 張卡、結算與重玩。未勾選且不投票時檢查遊戲事件請求為零。直接開啟無授權的一般網址可能導向登入。只私下交付，勿在 GitHub、工單、截圖、終端歷史或報告留下網址。
5. **驗證統計時**使用[測試步驟](TESTS.md)，先確認測試標記有效。若重導後標記遺失，立即停止。新授權須記錄起訖、時區、分支、SHA 與驗證結果。延長期另開資料窗，不覆蓋本輪快照。

## 凍結期變更與重新部署

凍結涵蓋玩法、數值、UI、文案、音效、事件定義、權限與資料庫結構。標籤是比對基準，沒有強制鎖住 GitHub 寫入。只有進不去、無法完成主要流程、系統性漏存或重複入庫、未同意追蹤、授權外洩、越權等重大事故可進入例外流程。低分、偏好集中或單一改善建議均先列入待辦。

1. 記錄時間、裝置、重現步驟、預期與實際結果、影響範圍和遮蔽證據。先判斷是否僅為登入、到期、網路或設定問題，避免無故改版。
2. 必須修正時，從凍結標籤建立修補分支，只改必要範圍。先比對歷史，保留其他人的提交。不要移動凍結標籤。修補分支的統計預設停用，須將核准修補帶入既有驗收分支完成整合測試，不要放寬 API 分支限制。
3. Vercel Git 整合會依推送建立 Preview。若只需套用更新過的分支變數，在該 **Preview** 的部署選單執行 Redeploy，確認目標與來源提交。核對應用程式根目錄能同時提供遊戲及同源 API，檢查 [三個分支限定環境變數](README.md) 的名稱與作用域。靜態 Python 服務無法取代 Node 函式。禁止選擇 Promote to Production。
4. 在隔離環境核對勾選與拒絕、主動投票、重送與衝突、18 筆對帳，以及主站和 17 款舊遊戲零差異。通過後才可用非強制更新將修補帶入好友開發分支。記錄修補提交、部署 ID、前後差異與資料分界。不要混用不同版本的統計。
5. 更新後比對分享權限是否仍在。若失敗，保留原始資料，停止分送，將受影響的 Preview 回復到已核對的安全版本，再重做驗收。不得回滾正式站、清表、停用整個專案保護，或在缺少明確授權時建立新分享。
